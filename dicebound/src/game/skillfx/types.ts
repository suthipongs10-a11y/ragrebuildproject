import type { GameEvent } from '../../sim/types';
import type { Actor } from '../views/Actor';
import type { FxKit } from './kit';

export type SkillCastEvent = Extract<GameEvent, { type: 'SkillCast' }>;
export type UnitAttackedEvent = Extract<GameEvent, { type: 'UnitAttacked' }>;

/** Everything an effect needs to know about the cast it belongs to. */
export interface CastCtx {
  kit: FxKit;
  event: SkillCastEvent;
  caster: Actor;
  /** Actors on the other side the skill reaches, in effect order. */
  foes: Actor[];
  /** Actors on the caster's side the skill reaches (the caster itself included when it is a target). */
  friends: Actor[];
  /** +1 when the caster hits to the right (the team), -1 for the enemy. */
  dir: 1 | -1;
  /** Level and tier growth: 1 at level 1, normal tier. */
  size: number;
  /** Accent colour of the cast (side, or the tier's colour). */
  color: number;
  /** Struck target uid -> how many hits this cast has already landed on it. */
  hits: Map<number, number>;
  /** A travelling wave (slash, ground shock) that staggered hits wait for. */
  wave: { x: number; live: boolean };
  /** A count scaled by size, kept sane. */
  n(base: number): number;
  /** Deterministic 0..1 for this cast. */
  rand(): number;
}

/** One skill's own effect. Hooks run in place of the plain hit / heal visuals; the numbers and HP are applied by the caller. */
export interface SkillFxDef {
  /** Caster steps forward and flashes first (default true). */
  step?: boolean;
  /** Plays at the cast; resolves when the first hit may land (the effect may keep running). */
  windup(c: CastCtx): Promise<void>;
  /** Per struck target, before its damage shows. May wait (a wave passing). */
  hit?(c: CastCtx, target: Actor, event: UnitAttackedEvent): Promise<void> | void;
  heal?(c: CastCtx, target: Actor, amount: number): void;
  shield?(c: CastCtx, target: Actor): void;
  enrage?(c: CastCtx, target: Actor): void;
  poison?(c: CastCtx, target: Actor): void;
  /** Pause after each hit, ms. */
  hitGap?: number;
}
