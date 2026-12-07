import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import type { Content } from '../../data/content';
import type { RunState } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import type { GameAssets } from '../assets';
import { LAYOUT, TEXT } from '../layout';
import { UI_COLOR } from '../theme';
import { label } from '../ui/widgets';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';

const S = TUNING.reach.status;
const C = TUNING.reach.colors;
const WHITE = 0xffffff;
const HALF = 0.5;

/** Icon statuses of the Reach fights, in the order they stack upward beside the HP bar. */
export type StatusIcon = 'shell_guard' | 'mark' | 'entangle' | 'surge';
const ICON_ORDER: StatusIcon[] = ['shell_guard', 'mark', 'entangle', 'surge'];

/** Word badges over a fighter's HP bar. */
export type StatusBadge = 'sheltered' | 'exposed' | 'untargetable';

interface Shown {
  sprite: Sprite;
  /** Rounds left (counted down as rounds begin, the landing round included); null lasts until cleared. */
  left: number | null;
}

interface Badge {
  root: Container;
  plate: Graphics;
  text: Text;
}

/**
 * Lasting marks of the Ebbing Reach fights, kept in step with events and corrected by the state after each action:
 * icons beside the HP bar (shell, lure mark, entangle with its green tint, surge) and word badges above it
 * (sheltered, exposed, submerged).
 */
export class StatusMarks {
  private readonly icons = new Map<number, Map<StatusIcon, Shown>>();
  private readonly badges = new Map<number, Map<StatusBadge, Badge>>();

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly battle: BattleView,
  ) {}

  private barWidth(uid: number): number {
    const id = this.battle.monsterIdOf(uid);
    const traits = id ? (this.content.monsters[id]?.traits ?? []) : [];
    return traits.includes('boss') || traits.includes('elite') ? LAYOUT.hpBar.bossWidth : LAYOUT.hpBar.width;
  }

  /** Shows an icon on `uid` for `rounds` more rounds after this one (null: until cleared). */
  set(uid: number, kind: StatusIcon, rounds: number | null): void {
    const actor = this.battle.actor(uid);
    if (!actor || actor.dead) return;
    let mine = this.icons.get(uid);
    if (!mine) this.icons.set(uid, (mine = new Map()));
    let shown = mine.get(kind);
    if (!shown || shown.sprite.destroyed || shown.sprite.parent !== actor) {
      const sprite = new Sprite(this.assets.frame(`icon_status_${kind}`));
      sprite.anchor.set(HALF);
      sprite.width = sprite.height = S.icon;
      actor.addChild(sprite);
      shown = { sprite, left: null };
      mine.set(kind, shown);
    }
    // The round it lands in is counted on top of the rounds it lasts.
    shown.left = rounds === null ? null : rounds + 1;
    shown.sprite.visible = true;
    this.layout(uid);
  }

  clear(uid: number, kind: StatusIcon): void {
    const shown = this.icons.get(uid)?.get(kind);
    if (!shown) return;
    shown.sprite.visible = false;
    if (kind === 'entangle') {
      const actor = this.battle.actor(uid);
      if (actor && actor.body.tint === C.entangleTint) actor.body.tint = WHITE;
    }
    this.layout(uid);
  }

  has(uid: number, kind: StatusIcon): boolean {
    return this.icons.get(uid)?.get(kind)?.sprite.visible === true;
  }

  /** Visible icons stack upward from the left end of the HP bar. */
  private layout(uid: number): void {
    const mine = this.icons.get(uid);
    if (!mine) return;
    let i = 0;
    for (const kind of ICON_ORDER) {
      const shown = mine.get(kind);
      if (!shown?.sprite.visible) continue;
      shown.sprite.position.set(-this.barWidth(uid) / 2 - S.x, LAYOUT.hpBar.offsetY + S.y - i * S.stack);
      i++;
    }
  }

  /** A word badge over the HP bar (null text takes it away); `lift` raises it above other marks there. Cheap when unchanged. */
  badge(uid: number, kind: StatusBadge, text: string | null, color: number = WHITE, lift = 0): void {
    const actor = this.battle.actor(uid);
    let mine = this.badges.get(uid);
    let badge = mine?.get(kind);
    if (text === null || !actor || actor.dead) {
      if (badge) badge.root.visible = false;
      return;
    }
    if (badge?.root.visible && badge.root.parent === actor && badge.text.text === text) return;
    if (!mine) this.badges.set(uid, (mine = new Map()));
    if (!badge || badge.root.destroyed || badge.root.parent !== actor) {
      const root = new Container();
      const plate = new Graphics();
      const word = label('', TEXT.small, color, true);
      word.anchor.set(HALF);
      root.addChild(plate, word);
      actor.addChild(root);
      badge = { root, plate, text: word };
      mine.set(kind, badge);
    }
    badge.text.text = text;
    badge.text.style.fill = color;
    const w = badge.text.width + S.badgePadX * 2;
    const h = badge.text.height + S.badgePadY * 2;
    badge.plate.clear().roundRect(-w / 2, -h / 2, w, h, h / 2).fill({ color: UI_COLOR.black, alpha: S.badgeAlpha }).stroke({ color, width: 2 });
    badge.root.position.set(S.badgeX, LAYOUT.hpBar.offsetY - S.badgeLift - lift);
    badge.root.visible = true;
  }

  /** A round begins: timed icons count down and go when they run out. */
  roundStarted(round: number): void {
    if (round <= 1) return;
    for (const [uid, mine] of this.icons) {
      for (const [kind, shown] of mine) {
        if (shown.left === null || !shown.sprite.visible) continue;
        shown.left--;
        if (shown.left <= 0) this.clear(uid, kind);
      }
    }
  }

  /** A new fight: everyone's marks but `keep`'s (the team) go with the old enemies. */
  forgetAllBut(keep: number[]): void {
    for (const map of [this.icons, this.badges]) for (const uid of [...map.keys()]) if (!keep.includes(uid)) map.delete(uid);
  }

  /** After every action: the state's truth for marks, entangles, surges and shells. */
  sync(state: RunState): void {
    for (const unit of state.team) {
      const alive = unit.hp > 0;
      this.mirror(unit.uid, 'mark', alive && unit.mark ? unit.mark.rounds - 1 : null);
      this.mirror(unit.uid, 'entangle', alive && unit.chill ? unit.chill.rounds - 1 : null);
    }
    for (const enemy of state.enemies) {
      const alive = enemy.hp > 0;
      this.mirror(enemy.uid, 'surge', alive && enemy.surge ? enemy.surge.rounds - 1 : null);
      const shell = this.content.monsters[enemy.monsterId]?.mechanics?.shell;
      if (shell && alive && !enemy.shellSpent) this.set(enemy.uid, 'shell_guard', null);
      else if (shell) this.clear(enemy.uid, 'shell_guard');
    }
  }

  private mirror(uid: number, kind: StatusIcon, rounds: number | null): void {
    if (rounds === null) this.clear(uid, kind);
    else this.set(uid, kind, rounds);
  }

  /** Every frame: an entangled unit keeps its green tint through hurt flashes. */
  update(): void {
    for (const [uid, mine] of this.icons) {
      if (!mine.get('entangle')?.sprite.visible) continue;
      const actor: Actor | undefined = this.battle.actor(uid);
      if (actor && !actor.dead && actor.body.tint === WHITE) actor.body.tint = C.entangleTint;
    }
  }
}
