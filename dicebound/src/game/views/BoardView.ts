import { tileFrameId } from '../tileArt';
import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import type { Content } from '../../data/content';
import type { RunState } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeInOut, easeOut, linear, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT, TEXT, tileCenter } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import { FxLayer } from './FxLayer';
import { BoardShake } from './BoardShake';
import { BoardShimmer } from './BoardShimmer';
import { LandingFx } from './LandingFx';
import type { ShakeWeight } from './landingStyles';
import { arcBetween } from './arcMath';
import { PathLight } from './PathLight';
import { RarityGlow } from './RarityGlow';
import { TileMotion } from './TileMotion';

/** What the walk does around each hop: how long it takes, and what to show as it leaves and lands. */
export interface PawnWalk {
  hopTime(step: number, steps: number): number;
  beginHop(step: number, to: number, steps: number, time: number): void;
  landHop(step: number, to: number, steps: number): void;
}

const HIGHLIGHT_LINE = 6;
const HIGHLIGHT_PAD = 6;
const TILE_FX_SCALE = 0.9;
const HAZARD_ALPHA = 0.8;
/** The pawn stands this share of its size below a tile's centre. */
const PAWN_LIFT = 0.36;
/** Share of a step's tile bounce spent squashing down. */
const BOUNCE_DIP = 0.3;

/** The left-hand board: 16 tiles on a ring, the pawn, target highlight and synergy links. */
export class BoardView extends Container {
  readonly fx: FxLayer;
  private readonly tiles: Sprite[] = [];
  private readonly frames: Sprite[] = [];
  private readonly links = new Graphics();
  private readonly highlight = new Graphics();
  private readonly pawn = new Sprite();
  private readonly size = LAYOUT.board.size;
  private readonly tileHalf = (LAYOUT.board.tileSize * (LAYOUT.board.size / LAYOUT.board.sourceSize)) / 2;
  private readonly glow = new RarityGlow(this.tileHalf, LAYOUT.board.size);
  /** The running light over the path the pawn will walk. */
  readonly path: PathLight;
  /** Idle shimmer round the frame while the board waits for a roll. */
  readonly shimmer = new BoardShimmer(this.tileHalf, LAYOUT.board.size);
  /** Landing bursts, rings and flashes; sits above the pawn and under the floating numbers. */
  readonly landing: LandingFx;
  private readonly shaker: BoardShake;
  /** Dips, pops and hops of single tiles. */
  readonly motion: TileMotion;

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    boardImageId: string,
    /** Hover (index or null) and click callbacks for the tiles. */
    private readonly onHover: (index: number | null) => void,
    private readonly onPick: (index: number) => void,
  ) {
    super();
    this.setBoardImage(boardImageId);
    this.frameArt.visible = false;
    this.addChild(this.backdrop, this.frameArt, this.links);
    this.fx = new FxLayer(assets, tweener);
    this.landing = new LandingFx(tweener, this.tileHalf);
    this.shaker = new BoardShake(this, tweener);
    this.path = new PathLight(this.tileHalf, tweener);
    this.motion = new TileMotion(this.tiles, this.frames, tweener, (index) => this.center(index));
    this.pawn.anchor.set(0.5, 0.92);
  }

  private pawnPrefix = '';
  private readonly backdrop = new Sprite();
  /** A map's own frame round the board, over the painting and under the tiles. */
  private readonly frameArt = new Sprite();
  /** Board-rule marks drawn over the tiles (frost and molten overlays); their owner fills it. */
  readonly overlays = new Container();
  private readonly hazards: Sprite[] = [];
  private readonly pots: Text[] = [];

  /** Each act has its own board painting. */
  setBoardImage(imageId: string): void {
    this.backdrop.texture = this.assets.image(imageId);
    this.backdrop.width = this.size;
    this.backdrop.height = this.size;
  }

  /** A map's frame picture round the board; null (or missing art) takes it away. */
  setFrameImage(imageId: string | null): void {
    this.frameArt.visible = imageId !== null && this.assets.hasImage(imageId);
    if (!imageId || !this.frameArt.visible) return;
    this.frameArt.texture = this.assets.image(imageId);
    this.frameArt.width = this.size;
    this.frameArt.height = this.size;
  }

  /** The pawn is the run's leader. */
  setPawn(prefix: string): void {
    this.pawnPrefix = prefix;
    this.showPawn('idle');
  }

  private showPawn(pose: string): void {
    this.pawn.texture = this.assets.frame(`${this.pawnPrefix}_${pose}`);
    this.pawn.width = LAYOUT.board.pawnSize;
    this.pawn.height = LAYOUT.board.pawnSize;
  }

  center(index: number): { x: number; y: number } {
    return tileCenter(index, this.size);
  }

  /** Builds the tile sprites once the board layout is known, then keeps stars in step with the state. */
  sync(state: RunState): void {
    const tileSize = LAYOUT.board.tileSize * (this.size / LAYOUT.board.sourceSize);
    if (this.tiles.length === 0) {
      state.board.forEach((_, index) => {
        const { x, y } = this.center(index);
        const icon = new Sprite();
        icon.anchor.set(0.5);
        icon.position.set(x, y);
        icon.eventMode = 'static';
        icon.cursor = 'pointer';
        icon.on('pointerover', () => this.onHover(index));
        icon.on('pointerout', () => this.onHover(null));
        icon.on('pointertap', () => this.onPick(index));
        const frame = new Sprite();
        frame.anchor.set(0.5);
        frame.position.set(x, y);
        const hazard = new Sprite();
        hazard.anchor.set(0.5);
        hazard.position.set(x, y);
        hazard.alpha = HAZARD_ALPHA;
        hazard.eventMode = 'none';
        const pot = label('', TEXT.small, UI_COLOR.gold, true);
        pot.anchor.set(0.5, 0);
        pot.position.set(x, y - tileSize / 2);
        pot.eventMode = 'none';
        this.tiles.push(icon);
        this.frames.push(frame);
        this.hazards.push(hazard);
        this.pots.push(pot);
        this.addChild(icon, hazard, frame, pot);
      });
      this.addChild(this.overlays, this.shimmer, this.path, this.glow, this.highlight, this.pawn, this.landing, this.fx);
    }
    state.board.forEach((tile, index) => {
      const def = this.content.tiles[tile.tileId];
      const icon = this.tiles[index];
      const frame = this.frames[index];
      if (!def || !icon || !frame) return;
      icon.texture = this.assets.frame(tileFrameId(def.id, def.icon, this.assets));
      icon.width = tileSize;
      icon.height = tileSize;
      const hazardDef = tile.hazard ? this.content.hazards[tile.hazard] : undefined;
      const overlay = this.hazards[index];
      if (overlay) {
        overlay.visible = hazardDef !== undefined;
        if (hazardDef) {
          overlay.texture = this.assets.frame(hazardDef.icon);
          overlay.width = tileSize;
          overlay.height = tileSize;
        }
      }
      frame.texture = this.assets.frame(def.type === 'risk' || hazardDef ? 'frame_danger' : `frame_star${tile.stars}`);
      frame.width = tileSize * 1.12;
      frame.height = tileSize * 1.12;
      frame.visible = def.type !== 'gate';
    });
    this.drawLinks(state);
    this.placePawn(state.position);
    this.setJackpot(state, state.jackpot);
  }

  private drawLinks(state: RunState): void {
    const { width, glow, glowAlpha, alpha, dot, bulge, bulgeMax, inset } = TUNING.synergyLink;
    const middle = { x: LAYOUT.board.size / 2, y: LAYOUT.board.size / 2 };
    this.links.clear();
    for (const synergy of this.content.synergies) {
      if (!state.synergies[synergy.id]) continue;
      // Link the copies that carry the stars, not whichever copy comes first on the ring.
      const ends = synergy.tiles.map((tileId) => {
        let best = -1;
        state.board.forEach((t, i) => {
          if (t.tileId === tileId && (best < 0 || t.stars > (state.board[best]?.stars ?? 0))) best = i;
        });
        return best;
      });
      const [a, b] = ends;
      if (a === undefined || b === undefined || a < 0 || b < 0) continue;
      // An arc bowed through the open middle with a dot on each tile: it reads as a bond, not as a stray line.
      const curve = arcBetween(this.center(a), this.center(b), middle, bulge, bulgeMax, inset);
      for (const [w, al] of [[glow, glowAlpha], [width, alpha]] as const) {
        this.links.moveTo(curve.a.x, curve.a.y).quadraticCurveTo(curve.c.x, curve.c.y, curve.b.x, curve.b.y).stroke({ width: w, color: UI_COLOR.gold, alpha: al, cap: 'round' });
      }
      for (const end of [curve.a, curve.b]) this.links.circle(end.x, end.y, dot).fill({ color: UI_COLOR.gold });
    }
  }

  /** Puts `under` just below the pawn and `over` just above it (board roamers); does nothing until the pawn is on the board. */
  aroundPawn(under: Container, over: Container): void {
    const at = this.pawn.parent === this ? this.getChildIndex(this.pawn) : -1;
    if (at < 0 || (under.parent === this && over.parent === this && this.getChildIndex(under) === at - 1 && this.getChildIndex(over) === at + 1)) return;
    for (const layer of [under, over]) if (layer.parent === this) this.removeChild(layer);
    const pawn = this.getChildIndex(this.pawn);
    this.addChildAt(under, pawn);
    this.addChildAt(over, pawn + 2);
  }

  placePawn(index: number): void {
    const { x, y } = this.center(index);
    this.pawn.position.set(x, y + LAYOUT.board.pawnSize * PAWN_LIFT);
  }

  /** Carries the pawn tile by tile along `path` without hopping (water pushing or pulling it); `onTile` as it reaches each. */
  async slidePawn(path: number[], stepTime: number, onTile: (index: number) => void): Promise<void> {
    const lift = LAYOUT.board.pawnSize * PAWN_LIFT;
    for (const index of path) {
      const a = { x: this.pawn.x, y: this.pawn.y };
      const b = this.center(index);
      await this.tweener.run(stepTime, (t) => this.pawn.position.set(a.x + (b.x - a.x) * t, a.y + (b.y + lift - a.y) * t));
      onTile(index);
    }
  }

  /** The pot is written on every tile that can pay it out. */
  setJackpot(state: RunState, total: number): void {
    state.board.forEach((tile, index) => {
      const pot = this.pots[index];
      if (pot) pot.text = this.content.tiles[tile.tileId]?.effect.kind === 'gamble' ? String(total) : '';
    });
  }

  /** Shows where the current roll would land (null hides it). */
  setTarget(index: number | null, rarity: Rarity | null = null): void {
    this.highlight.clear();
    if (index === null) return this.glow.show(0, 0, null);
    const { x, y } = this.center(index);
    this.glow.show(x, y, rarity);
    const half = this.tileHalf + HIGHLIGHT_PAD;
    this.highlight.roundRect(x - half, y - half, half * 2, half * 2, 12).stroke({ width: HIGHLIGHT_LINE, color: UI_COLOR.text });
  }

  update(deltaMs: number): void {
    this.glow.update(deltaMs);
    this.shimmer.update(deltaMs);
    this.landing.update(deltaMs);
  }

  /** Shakes the board (and only the board). */
  shake(weight: ShakeWeight, scale = 1): void {
    this.shaker.shake(weight, scale);
  }

  /** Hops the pawn tile by tile so the player can count the steps; `walk` adds the juice round each hop. */
  async movePawn(from: number, steps: number, boardLength: number, walk?: PawnWalk): Promise<void> {
    this.showPawn('hop');
    const lift = LAYOUT.board.pawnSize * PAWN_LIFT;
    for (let step = 1; step <= steps; step++) {
      const to = (from + step) % boardLength;
      const a = this.center((from + step - 1) % boardLength);
      const b = this.center(to);
      const time = walk?.hopTime(step, steps) ?? TUNING.pawn.hop;
      walk?.beginHop(step, to, steps, time);
      // Slowed hops ease in and out so the last steps read as the pawn choosing where to stop.
      await this.tweener.run(time, (t) => {
        this.pawn.position.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + lift - TUNING.pawn.hopHeight * arc(t));
      }, time > TUNING.pawn.hop ? easeInOut : linear);
      // The last tile is the landing's: it gets the full punch instead of the passing dip.
      if (step < steps) this.stepOn(to);
      walk?.landHop(step, to, steps);
    }
    this.showPawn('idle');
  }

  /** Pawn passing over a tile: a short light, and the tile squashes then springs back past rest. */
  private stepOn(index: number): void {
    const { step } = TUNING.landing;
    const { squash, squashTime } = TUNING.living.walk;
    void this.landing.flash(this.center(index), 0xfff0c4, step.flash, step.flashTime);
    if (!prefersReducedMotion()) void this.motion.scale(index, squashTime, (t) => (t < BOUNCE_DIP ? 1 - (1 - squash) * easeOut(t / BOUNCE_DIP) : 1 + (squash - 1) * (1 - t) * Math.cos(((t - BOUNCE_DIP) / (1 - BOUNCE_DIP)) * Math.PI * 1.5)));
  }

  pulse(index: number, peak: number = TUNING.tile.pulseScale, time: number = TUNING.tile.pulse): Promise<void> {
    return this.motion.scale(index, time, (t) => 1 + (peak - 1) * arc(t), easeOut);
  }

  playAt(index: number, prefix: string): Promise<void> {
    const { x, y } = this.center(index);
    return this.fx.play(prefix, x, y, TILE_FX_SCALE);
  }
}
