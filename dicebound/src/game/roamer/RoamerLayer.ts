import { Container, Graphics } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import { bountyReward } from '../../sim/bounty';
import type { WandererId, WandererIntent } from '../../sim/roamerTypes';
import type { RunState } from '../../sim/types';
import { ROAMER_ART } from '../anim/roamerArt';
import { ROAMER_TUNING } from '../anim/roamerTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { arc } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT } from '../layout';
import type { BoardView } from '../views/BoardView';
import { IntentMarks } from './IntentMarks';
import { PurseHint } from './PurseHint';
import { RoamerSprite } from './RoamerSprite';
import { purseParts, purseValue, type PurseValue } from './purseValue';
import { ValueTag } from './ValueTag';

const R = ROAMER_TUNING;
const S = R.sprite;
const TAU = Math.PI * 2;
/** A tile's drawn size on the board (as BoardView draws it). */
const TILE = LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize);
const WANDERERS: readonly WandererId[] = ['mossbell', 'tollgnaw', 'glimmerhare'];
const NO_PARTS: readonly [] = [];

export interface WandererView {
  id: WandererId;
  sprite: RoamerSprite;
  marks: IntentMarks;
  /** Tollgnaw's sack value under its feet. */
  sack: ValueTag;
  tile: number;
  intent: WandererIntent | null;
  active: boolean;
}

/**
 * Everything the roamers put on the board, built once per run and reused: the purse with its value tag, growth pips,
 * reach glow and the hint by the die; each wanderer with its intent marks and (Tollgnaw) sack tag. Places them on
 * their tiles (side by side when they share one with each other or the resting pawn) and keeps them idling.
 * Cues animate the sprites away from their slots; `sync` puts everything back on exactly what the state says.
 */
export class RoamerLayer {
  /** Under the pawn: footprints, the purse's glow, then the roamers themselves. */
  readonly under = new Container();
  /** Over the pawn: tags, badges and the hint by the die. */
  readonly over = new Container();
  private readonly ground = new Container();
  private readonly actors = new Container();
  readonly purse: RoamerSprite;
  readonly purseTag: ValueTag;
  readonly hint: PurseHint;
  private readonly glow = new Graphics();
  private readonly views = new Map<WandererId, WandererView>();
  purseTile: number | null = null;
  /** What the purse's tag shows (null: no purse). */
  purseValue: PurseValue | null = null;
  /** Where the pawn rests (null while it walks): a roamer sharing its tile steps aside. */
  pawnTile: number | null = null;
  /** The roll in hand catches the purse: it jumps and its tile glows. */
  excited = false;
  private clock = 0;
  private seed = 1;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly board: BoardView,
  ) {
    this.purse = new RoamerSprite('purse', assets, this.seed++);
    this.purseTag = new ValueTag(assets, R.colors.purse);
    this.hint = new PurseHint(assets.frame(ROAMER_ART.purse.idle[0]));
    const half = TILE / 2 + R.reach.glowPad;
    this.glow.roundRect(-half, -half, half * 2, half * 2, R.reach.glowRadius).stroke({ width: R.reach.glowLine, color: R.colors.purse });
    this.glow.blendMode = 'add';
    this.glow.visible = false;
    this.actors.sortableChildren = true;
    this.under.addChild(this.ground, this.glow, this.actors);
    this.over.addChild(this.purseTag, this.hint);
    this.under.eventMode = 'none';
    this.over.eventMode = 'none';
    this.purse.visible = false;
    this.purseTag.visible = false;
    this.actors.addChild(this.purse);
  }

  /** Keeps our two layers on either side of the pawn (the board builds its children on its first sync). */
  mount(): void {
    this.board.aroundPawn(this.under, this.over);
  }

  wanderer(id: WandererId): WandererView {
    let view = this.views.get(id);
    if (!view) {
      const color = R.colors[id];
      view = { id, sprite: new RoamerSprite(id, this.assets, this.seed++), marks: new IntentMarks(), sack: new ValueTag(this.assets, color), tile: 0, intent: null, active: false };
      view.sprite.visible = false;
      view.marks.hide();
      view.sack.visible = false;
      this.views.set(id, view);
      this.ground.addChild(view.marks.ground);
      this.actors.addChild(view.sprite);
      this.over.addChild(view.marks.badge, view.sack);
    }
    return view;
  }

  /** An active wanderer view (null if it is not on the board). */
  find(id: WandererId): WandererView | null {
    const view = this.views.get(id);
    return view?.active ? view : null;
  }

  activate(id: WandererId, tile: number): WandererView {
    const view = this.wanderer(id);
    view.active = true;
    view.tile = tile;
    view.sprite.visible = true;
    view.sprite.alpha = 1;
    view.sprite.grow = 1;
    return view;
  }

  deactivate(view: WandererView): void {
    this.front(view.sprite, false);
    view.active = false;
    view.intent = null;
    view.sprite.visible = false;
    view.marks.hide();
    view.sack.visible = false;
  }

  /** A roamer meeting the pawn steps in front of it for its moment (and back among the others after). */
  front(sprite: RoamerSprite, on: boolean): void {
    const target = on ? this.over : this.actors;
    if (sprite.parent === target) return;
    if (on) this.over.addChildAt(sprite, 0);
    else this.actors.addChild(sprite);
  }

  /** Paw dots and badge for the intent the wanderer shows now (none while it is mid-move). */
  showIntent(view: WandererView): void {
    const intent = view.intent;
    if (!view.active || !intent) return view.marks.hide();
    const path = intent.kind === 'move' ? intent.path.map((index) => this.board.center(index)) : [];
    const text = intent.kind === 'move' ? t('intent.short.move', { n: intent.steps }) : t(`intent.short.${intent.kind}`);
    view.marks.show(path, R.colors[view.id], text);
    const lying = intent.kind === 'rest' || intent.kind === 'hidden' || intent.kind === 'fading';
    view.sprite.alpha = intent.kind === 'hidden' || intent.kind === 'fading' ? R.intent.hiddenAlpha : 1;
    view.marks.badge.alpha = lying ? R.intent.hiddenAlpha + (1 - R.intent.hiddenAlpha) / 2 : 1;
  }

  /** Who stands where: alone in the middle of a tile; sharing, each to a side (the pawn keeps the middle), smaller. */
  layout(snap: boolean): void {
    const sprites: RoamerSprite[] = [];
    const tiles: number[] = [];
    if (this.purse.visible && this.purseTile !== null) {
      sprites.push(this.purse);
      tiles.push(this.purseTile);
    }
    for (const view of this.views.values()) {
      if (!view.active) continue;
      sprites.push(view.sprite);
      tiles.push(view.tile);
    }
    sprites.forEach((sprite, i) => {
      const tile = tiles[i] ?? 0;
      const mates = tiles.filter((other) => other === tile).length + (this.pawnTile === tile ? 1 : 0);
      const rank = tiles.slice(0, i).filter((other) => other === tile).length;
      const at = this.board.center(tile);
      const side = mates <= 1 ? 0 : rank % 2 === 0 ? 1 : -1;
      sprite.setHome(at.x + side * S.shareSide, at.y + S.feet, mates <= 1 ? 1 : S.shareScale);
      sprite.zIndex = at.y + side;
      if (snap) sprite.settle();
    });
  }

  update(deltaMs: number): void {
    this.clock += deltaMs;
    const calm = prefersReducedMotion();
    this.purse.update(deltaMs);
    // The purse in reach hops on the spot, again and again; its tile glows gold.
    if (this.excited && this.purse.still && !calm) {
      const k = R.reach;
      const phase = this.clock % k.hopEvery;
      this.purse.lift = phase < k.hopTime ? k.hopHeight * arc(phase / k.hopTime) : 0;
    }
    if (this.glow.visible) this.glow.alpha = R.reach.glowAlpha * (calm ? 1 : 1 - R.reach.glowDepth * (0.5 + 0.5 * Math.sin((this.clock / R.reach.glowPeriod) * TAU)));
    this.purseTag.position.set(this.purse.x + R.tag.dx, this.purse.y + R.tag.dy - this.purse.lift);
    this.purseTag.alpha = this.purse.alpha;
    this.hint.update(deltaMs);
    for (const view of this.views.values()) {
      if (!view.active) continue;
      const sprite = view.sprite;
      sprite.update(deltaMs);
      view.marks.placeBadge(sprite.x, sprite.y - sprite.lift);
      view.sack.position.set(sprite.x + R.tag.dx, sprite.y + R.tag.dy - sprite.lift);
      view.sack.alpha = sprite.alpha;
    }
  }

  /** Purse on `tile` (null takes it away), what it pays and its pips. */
  setPurse(tile: number | null, value: PurseValue | null, stacks: number): void {
    this.purseTile = tile;
    this.purseValue = tile === null ? null : value;
    this.purse.visible = tile !== null;
    if (tile !== null) this.purse.alpha = 1;
    this.purseTag.set(this.purseValue ? purseParts(this.purseValue) : NO_PARTS, stacks, this.content.bounty.growth.maxStacks);
    if (tile === null) this.setExcited(false);
  }

  setExcited(on: boolean): void {
    this.excited = on && this.purse.visible;
    this.glow.visible = this.excited;
    if (this.excited && this.purseTile !== null) {
      const at = this.board.center(this.purseTile);
      this.glow.position.set(at.x, at.y);
    }
    if (!this.excited) this.purse.lift = 0;
  }

  setSack(view: WandererView, gold: number): void {
    view.sack.set(view.id === 'tollgnaw' && gold > 0 ? [{ icon: 'icon_gold', text: String(gold) }] : NO_PARTS);
    const k = R.sack;
    view.sprite.grow = 1 + Math.min(k.maxGrow, gold * k.growPerGold);
  }

  /** Puts everything on what the state says (a loaded save, the end of every batch). */
  sync(state: RunState): void {
    this.mount();
    if (state.phase === 'ended') return this.clear();
    this.pawnTile = state.position;
    const bounty = state.bounty;
    this.setPurse(bounty?.tile ?? null, bounty ? purseValue(bountyReward(this.content, state, bounty)) : null, bounty?.stacks ?? 0);
    for (const id of WANDERERS) {
      const w = state.wanderers.find((other) => other.id === id);
      const view = this.views.get(id);
      if (!w) {
        if (view?.active) this.deactivate(view);
        continue;
      }
      const live = view?.active ? view : this.activate(id, w.tile);
      live.tile = w.tile;
      live.intent = w.intent;
      this.setSack(live, w.sack);
    }
    this.layout(true);
    for (const view of this.views.values()) this.showIntent(view);
  }

  /** A new run or a loaded save: nothing left on the board until the state says so. */
  clear(): void {
    this.setPurse(null, null, 0);
    this.purse.settle();
    this.hint.show('', false);
    for (const view of this.views.values()) this.deactivate(view);
  }
}
