import { TUNING } from '../anim/tuning';
import { easeInOut, easeOut, type Ease, type Tweener } from '../anim/tween';
import { FxKit } from '../skillfx/kit';
import { SKILL_COLOR } from '../theme';
import type { Actor } from './Actor';
import type { BattleView } from './BattleView';
import type { Spot } from './formation';

const WHITE = 0xffffff;

/** Where a fighter stands when at rest: restored by the run back. */
interface Home {
  x: number;
  y: number;
  z: number;
  scale: number;
  ground: number | null;
}

/**
 * The duel style's runs: a fighter leaves its slot, stops in front of its target and later returns. Every fighter that is
 * away has a pending return, and `settle` waits for all of them, so no cue ever starts with someone out of place.
 */
export class DuelMoves {
  private readonly homes = new Map<Actor, Home>();
  private readonly returns = new Map<Actor, Promise<void>>();
  private readonly kit: FxKit;

  constructor(
    private readonly battle: BattleView,
    private readonly tweener: Tweener,
  ) {
    this.kit = new FxKit(battle, tweener);
  }

  /** Forgets everyone (a new run clears the field). */
  reset(): void {
    this.homes.clear();
    this.returns.clear();
  }

  /** A fighter that is away gets its new slot as the place to return to, and stays where it is. True when it did. */
  rehome(actor: Actor, spot: Spot, scale: number): boolean {
    const home = this.homes.get(actor);
    if (!home) return false;
    const air = spot.air ?? 0;
    home.x = spot.x;
    home.y = spot.y - air;
    home.z = spot.y;
    if (air > 0) home.ground = spot.y;
    home.scale = scale;
    return true;
  }

  private homeOf(actor: Actor): Home {
    return this.homes.get(actor) ?? { x: actor.x, y: actor.y, z: actor.zIndex, scale: actor.scale.x, ground: actor.groundY };
  }

  /** Runs to the contact spot in front of `target`; resolves on arrival. */
  async runIn(actor: Actor, target: Actor, flyer: boolean, wide: boolean): Promise<void> {
    await this.returns.get(actor);
    const { run, swoop } = TUNING.duel;
    const from = this.homeOf(actor);
    this.homes.set(actor, from);
    const at = this.homeOf(target);
    const toZ = at.z + 1;
    // A ground runner stands on the ground line below a hovering target; a flyer meets it in the air.
    const toY = flyer ? at.y : (at.ground ?? at.y);
    const toX = this.contactX(actor, target, at, toY, wide);
    const dist = Math.hypot(toX - from.x, toY - from.y);
    const time = Math.min(run.max, Math.max(run.min, (dist / run.speed) * 1000));
    // The runner takes on the target's depth (perspective) scale, not its size: each sprite has its own fit scale, so a
    // hero running into a small-drawn monster would otherwise shrink to that monster's factor.
    const toScale = actor.layoutScale * (at.scale / Math.max(Number.EPSILON, target.layoutScale));
    await this.travel(actor, { x: from.x, y: from.y, z: from.z, scale: from.scale, ground: from.ground }, { x: toX, y: toY, z: toZ, scale: toScale, ground: toY }, time, flyer ? swoop.arc : 0, easeOut);
  }

  /**
   * Where on the target's own depth line the runner stops: the first distance from the tuning's list that keeps it clear
   * of every other fighter standing at that depth, else the one that leaves the most room.
   */
  private contactX(actor: Actor, target: Actor, at: Home, lineY: number, wide: boolean): number {
    const { contact } = TUNING.duel;
    const offsets = wide ? contact.bossOffsets : contact.offsets;
    let best = at.x - actor.facing * (offsets[0] ?? contact.x);
    let bestRoom = -1;
    for (const offset of offsets) {
      const x = at.x - actor.facing * offset;
      let room = Infinity;
      for (const other of this.battle.fighters) {
        if (other === actor || other === target || other.dead || !other.visible || Math.abs((other.groundY ?? other.y) - lineY) > contact.lane) continue;
        room = Math.min(room, Math.abs(other.x - x));
      }
      if (room >= contact.clear) return x;
      if (room > bestRoom) {
        bestRoom = room;
        best = x;
      }
    }
    return best;
  }

  /** Starts the run back to the slot without waiting; `settle` (or the next run of this fighter) waits for it. */
  back(actor: Actor, flyer: boolean): void {
    const home = this.homes.get(actor);
    if (!home) return;
    const { back, swoop } = TUNING.duel;
    const from = { x: actor.x, y: actor.y, z: actor.zIndex, scale: actor.scale.x, ground: actor.groundY };
    const time = Math.min(back.max, Math.max(back.min, (Math.abs(home.x - actor.x) / back.speed) * 1000));
    const done = this.travel(actor, from, home, time, flyer ? swoop.arc : 0, easeInOut).then(() => {
      this.homes.delete(actor);
      this.returns.delete(actor);
      actor.zIndex = home.z;
    });
    this.returns.set(actor, done);
  }

  /** Waits until everyone is back in their slot. */
  async settle(): Promise<void> {
    while (this.returns.size > 0) await Promise.all([...this.returns.values()]);
  }

  private async travel(actor: Actor, from: Home, to: Home, time: number, arc: number, ease: Ease): Promise<void> {
    const { run } = TUNING.duel;
    const hops = Math.max(1, Math.round((time / 100) * run.hopRate));
    actor.setRunning(true, to.x - from.x);
    await this.tweener.run(time, (t) => {
      const k = ease(t);
      actor.x = from.x + (to.x - from.x) * k;
      actor.y = from.y + (to.y - from.y) * k - arc * Math.sin(t * Math.PI);
      actor.zIndex = from.z + (to.z - from.z) * k;
      const s = from.scale + (to.scale - from.scale) * k;
      actor.scale.set(s);
      if (actor.groundY !== null) actor.groundY = (from.ground ?? from.y) + ((to.ground ?? to.y) - (from.ground ?? from.y)) * k;
      const hop = Math.abs(Math.sin(t * Math.PI * hops));
      actor.setStride(hop * run.hop, 1 - hop * 2);
    });
    actor.setStride(0, 0);
    actor.setRunning(false, 1);
  }

  /** The shot of a ranged fighter: an arrow (archers) or a spark of the fighter's colour; resolves when it lands. */
  async shoot(source: Actor, target: Actor, arrow: boolean, color: number): Promise<void> {
    const { shot } = TUNING.duel;
    const sx = source.x + source.facing * shot.size * 0.3;
    const sy = source.y - shot.sourceLift;
    const dx = target.x - sx;
    const dy = target.y - shot.targetLift - sy;
    const life = shot.flight * 1.25;
    this.kit.parts.emit({ x: sx, y: sy, vx: (dx / shot.flight) * 1000, vy: (dy / shot.flight) * 1000, life, size: arrow ? shot.size : shot.spark, endSize: arrow ? shot.size : shot.spark * 0.6, color: arrow ? WHITE : color, shape: arrow ? 'arrow' : 'spark', add: !arrow });
    await this.tweener.wait(shot.flight);
  }
}

/** Colour of a spell or shot by class id. */
export function shotColor(unitId: string | undefined): number {
  if (unitId === 'cleric') return SKILL_COLOR.holy;
  if (unitId === 'mage') return SKILL_COLOR.fire;
  return SKILL_COLOR.enemy;
}
