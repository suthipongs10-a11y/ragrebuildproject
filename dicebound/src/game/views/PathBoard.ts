import type { Content } from '../../data/content';
import type { PathStatus } from '../../sim/pathTypes';
import type { RunState } from '../../sim/types';
import { keyOfPath, pathColor } from '../anim/pathArt';
import type { MarkName } from '../anim/pathTuning';
import type { Tweener } from '../anim/tween';
import type { Actor } from './Actor';
import type { BattleView } from './BattleView';
import { PathMark } from './PathMark';
import { StatusRow } from './StatusRow';

/** Path statuses are wearing the status icon of the same name. */
export const markOf = (status: PathStatus): MarkName => status;

/**
 * The path marks the battlefield carries: an emblem and ultimate pips on every hero that walks a path, and a row of status
 * icons on whoever carries one. Everything can be rebuilt from the state (`sync`), so a loaded run shows them at once;
 * events then keep them in step. A mark belongs to its actor: when the battle swaps the actor (a new fight, a resume) the
 * mark is rebuilt.
 */
export class PathBoard {
  private readonly marks = new Map<number, { actor: Actor; mark: PathMark }>();
  private readonly rows = new Map<number, { actor: Actor; row: StatusRow }>();
  private clock = 0;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
  ) {}

  /** The hero's pips, made on first use; null when its actor is not on the field. */
  mark(uid: number, pathId: string): PathMark | null {
    const actor = this.battle.actor(uid);
    const held = this.marks.get(uid);
    if (held && (held.actor !== actor || held.mark.key !== keyOfPath(pathId))) this.dropMark(uid);
    if (!actor) return null;
    let entry = this.marks.get(uid);
    if (!entry) {
      entry = { actor, mark: new PathMark(this.tweener, keyOfPath(pathId), pathColor(this.content, pathId)) };
      actor.addChild(entry.mark);
      this.marks.set(uid, entry);
    }
    return entry.mark;
  }

  /** The fighter's status row, made on first use. */
  row(uid: number): StatusRow | null {
    const actor = this.battle.actor(uid);
    const held = this.rows.get(uid);
    if (held && held.actor !== actor) {
      held.row.destroy({ children: true });
      this.rows.delete(uid);
    }
    if (!actor) return null;
    let entry = this.rows.get(uid);
    if (!entry) {
      entry = { actor, row: new StatusRow(actor, this.battle.monsterIdOf(uid) !== undefined && this.content.monsters[this.battle.monsterIdOf(uid) ?? '']?.traits.includes('boss') === true, this.tweener) };
      this.rows.set(uid, entry);
    }
    return entry.row;
  }

  private dropMark(uid: number): void {
    this.marks.get(uid)?.mark.destroy({ children: true });
    this.marks.delete(uid);
  }

  /** Puts every mark in line with the state, without animation. */
  sync(state: RunState): void {
    const max = this.content.paths.gauge.max;
    for (const unit of state.team) {
      const pathId = this.content.paths.enabled ? state.pathByClass?.[unit.unitId] : undefined;
      if (pathId === undefined) {
        this.dropMark(unit.uid);
      } else {
        this.mark(unit.uid, pathId)?.set(state.ultGauge?.[String(unit.uid)] ?? 0, max, false);
      }
      this.setStatuses(unit.uid, { surge: (unit.surge?.rounds ?? 0) > 0 });
    }
    for (const enemy of state.enemies) {
      this.setStatuses(enemy.uid, {
        scorch: enemy.scorch !== undefined, chill: enemy.chill !== undefined, mark: enemy.mark !== undefined,
        brand: enemy.brand !== undefined, frozen: enemy.frozen !== undefined,
      });
    }
  }

  private setStatuses(uid: number, on: Partial<Record<MarkName, boolean>>): void {
    const any = Object.values(on).some(Boolean);
    const row = any || this.rows.has(uid) ? this.row(uid) : null;
    if (!row) return;
    for (const [name, value] of Object.entries(on)) row.set(name as MarkName, value, false);
  }

  /** Every frame, in ms: the full-gauge glow runs on the game clock the scene passes in. */
  update(deltaMs: number): void {
    this.clock += deltaMs;
    for (const { mark } of this.marks.values()) mark.update(this.clock);
  }
}
