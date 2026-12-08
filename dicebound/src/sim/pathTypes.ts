import type { PathRole } from '../data/pathSchema';
import type { Phase } from './types';

/** The four steps of a path (paths.json `tiers`): Lv2 skill, Lv3 trait, Lv4 empowered skill, and the ultimate. */
export type PathTier = 'skill' | 'trait' | 'empowered' | 'ultimate';
export const PATH_TIERS: readonly PathTier[] = ['skill', 'trait', 'empowered', 'ultimate'];

/** Statuses the paths lay: on monsters scorch, chill, mark, brand, frozen; on heroes surge, thorns and guard (The Last Gate). */
export type PathStatus = 'scorch' | 'chill' | 'mark' | 'brand' | 'frozen' | 'surge' | 'thorns' | 'guard';

/**
 * One row of a path card, fully worked out: `id` is the skill / trait / ultimate id (locale keys `skill.<id>`,
 * `pathtrait.<id>`, `ultimate.<id>`), `numbers` fill the placeholders of its `.desc`, at the class level the card is for
 * (a locked row: at the level it unlocks).
 */
export interface PathTierCard {
  tier: PathTier;
  level: number;
  unlocked: boolean;
  id: string;
  numbers: Record<string, number>;
}

/** A path as the choice screen shows it (locale keys `path.<pathId>.name` / `.tagline` / `.tip`). */
export interface PathCard {
  pathId: string;
  color: string;
  strong: PathRole[];
  weak: PathRole[];
  /** Locale key stem of the dice synergy: `pathsynergy.<id>.name` / `.desc`, its numbers alongside. */
  synergyId: string;
  synergyNumbers: Record<string, number>;
  tiers: PathTierCard[];
}

/**
 * A fight's path bookkeeping, built as a fight opens when any class walks a path and dropped as it ends (never in a
 * save, like helperField). `fired`: heroes whose ultimate went off this fight; `critBonus`: Charged Sky by uid;
 * `echo` / `sun`: heroes whose first path skill this fight is boosted; `vigils`: telegraphs a Vigil already answered;
 * `action`: the hero action in progress; `castCrit`: the crit chance a bolt or barrage gives its hits right now.
 */
export interface PathField {
  fired: number[];
  critBonus: Record<string, number>;
  echo: number[];
  sun: number[];
  vigils: string[];
  action: { uid: number; crit: boolean; fateCounted?: boolean; sureFate?: boolean } | null;
  castCrit: { uid: number; pct: number } | null;
  /** A fork arc is landing: it cannot crit. */
  noCrit: boolean;
  /** The knight, warrior and archer paths' fight state (pathKnight.ts, pathWarrior.ts, pathArcher.ts). */
  kwa: ClassPathField;
}

/**
 * By hero uid unless said: `guard` Intercept pips (and a mythic chill on whoever they catch); `gate` The Last Gate (rounds
 * left, damage cut); `thorns` active Thorns; `thornProcs` thorn payouts this round by `<hero>:<monster>`; `redirected`
 * the hero who took the monster action in progress in someone's place, and the cut it gets; `rally` rally stacks;
 * `taken` damage taken this fight (HP and shield) and `debtPaid` the 'debt' pips it paid; `bloodied` heroes whose
 * Bloodied pip paid; `fate` Fate Die faces; `forceFate` a hero whose every hit is Fated right now (its ultimate);
 * `counters` archers that shot back this round (one entry per shot); `counterQueue` shots waiting for the monster's
 * action to end; `tailwind` heroes whose first path cast pays extra pips.
 */
export interface ClassPathField {
  guard: Record<string, { pips: number; chillPct: number; chillRounds: number }>;
  gate: Record<string, { rounds: number; cutPct: number }>;
  thorns: Record<string, { atkPct: number; rounds: number; shielded: boolean; poison: number; burn: boolean }>;
  thornProcs: Record<string, number>;
  redirected: { uid: number; cutPct: number } | null;
  rally: Record<string, number>;
  taken: Record<string, number>;
  debtPaid: Record<string, number>;
  bloodied: number[];
  fate: Record<string, number>;
  forceFate: number | null;
  counters: number[];
  counterQueue: Array<{ uid: number; target: number }>;
  tailwind: number[];
}

export const emptyClassPathField = (): ClassPathField => ({
  guard: {}, gate: {}, thorns: {}, thornProcs: {}, redirected: null, rally: {}, taken: {}, debtPaid: {}, bloodied: [], fate: {}, forceFate: null, counters: [], counterQueue: [], tailwind: [],
});

/** Where a finished path choice hands the turn back: 'continue' goes on with the landing (shop, upgrade, fight). */
export type PathResume = 'continue' | Phase;

/**
 * The paths' part of a run. `pathByClass`: the active path of each class, the only one that acts in a fight (a class
 * without one is absent); `learnedPaths`: every path a class has learned, first learned first (the active one among
 * them; at most two, see paths.json `tiers.secondPath`);
 * `pendingPathChoices`: classes waiting for their choice, the first one is on offer while the phase is 'path';
 * `ultGauge`: ultimate pips by hero uid; `pathPrimed`: dice synergies waiting for the next fight, by path id
 * (`<pathId>.lanterns` / `<pathId>.pair` / `<pathId>.triple` for the cleric extras).
 */
export interface PathRunState {
  pathByClass: Record<string, string>;
  learnedPaths: Record<string, string[]>;
  pendingPathChoices: string[];
  pathResume: PathResume | null;
  ultGauge: Record<string, number>;
  pathPrimed: Record<string, number>;
  pathField?: PathField;
}

export type GaugeReason = 'cast' | 'gate' | 'trigger' | 'synergy' | 'fired';

/** Events of the skill paths; only ever sent while paths.json is enabled and a class walks (or is offered) a path. */
export type PathEvent =
  /**
   * The phase 'path' opened (answered with choosePath): pick one of `options` for class `unitId`; `queued`: classes after
   * it; `second`: the class already walks a path and this is its second ("Second Path").
   */
  | { type: 'PathOffered'; unitId: string; level: number; options: PathCard[]; queued: string[]; second: boolean }
  /**
   * Class `unitId` learned `pathId`; `uids`: its heroes. PathTierUnlocked follows for every tier its level reached. A first
   * path is active at once; a `second` one waits until setActivePath.
   */
  | { type: 'PathChosen'; unitId: string; pathId: string; level: number; uids: number[]; second: boolean }
  /** setActivePath: class `classId` now acts with path `to` instead of `from` (its heroes keep their ultimate gauges). */
  | { type: 'PathSwitched'; classId: string; from: string; to: string }
  | { type: 'PathTierUnlocked'; unitId: string; pathId: string; tier: PathTier; level: number; id: string; numbers: Record<string, number> }
  | { type: 'UltGaugeChanged'; uid: number; pathId: string; gauge: number; max: number; delta: number; reason: GaugeReason }
  /** Comes before the hits, heals and statuses it causes (their own events). `targets`: every uid it reaches. */
  | { type: 'UltimateFired'; uid: number; pathId: string; ultimateId: string; level: number; targets: number[] }
  /** `side` 'enemy' for monsters, 'team' for a surged hero; `from`: a Scorch that leapt from a dying foe (Wildfire). */
  | { type: 'PathStatusApplied'; side: 'team' | 'enemy'; uid: number; status: PathStatus; pct: number; rounds: number; source: number; from?: number }
  | { type: 'PathStatusTicked'; uid: number; status: 'scorch'; damage: number }
  | { type: 'PathStatusExpired'; side: 'team' | 'enemy'; uid: number; status: PathStatus }
  /** Armor- and shield-free damage on a monster: a burn effect or a Hearthbrand hit. */
  | { type: 'EnemyBurned'; uid: number; damage: number; cause: 'burn' | 'hearthbrand' }
  /** A heal on a branded monster: `heal` would have been healed, `damage` hurt it instead (bosses: a share). */
  | { type: 'BrandInverted'; uid: number; heal: number; damage: number }
  /** A Frozen monster lost its action (no charge from it either); `source` froze it. */
  | { type: 'FrozenSkipped'; uid: number; source: number }
  /** A drain on a monster's skill gauge: `before` -> `after` (UnitCharge follows). */
  | { type: 'ChargeDrained'; uid: number; before: number; after: number }
  /** Vigil: cleric `uid` casts at once to meet monster `telegraph`'s wind-up. The SkillCast follows. */
  | { type: 'VigilCast'; uid: number; telegraph: number }
  /** A trait changed a plain action: `targets` it reached, `amount` the number it showed (burn, chill %, shield, heal, charge). */
  | { type: 'PathTraitTriggered'; uid: number; pathId: string; traitId: string; targets: number[]; amount: number }
  /** A dice synergy: 'primed' on the board (for the next fight), 'fired' when it pays; `value` its number, `uids` the heroes. */
  | { type: 'PathSynergy'; pathId: string; synergyId: string; stage: 'primed' | 'fired'; value: number; uids: number[] }
  /** Intercept: hero `uid` took monster `source`'s single-target attack meant for `ally`; `pips` left (null: The Last Gate, no pip spent). */
  | { type: 'Intercepted'; uid: number; ally: number; source: number; pips: number | null }
  /** A hero's path counter changed: Intercept pips, rally stacks, the Fate Die face. */
  | { type: 'PathCounter'; uid: number; pathId: string; counter: 'pips' | 'rally' | 'fate'; value: number }
  /** Bloom: monster `uid` took `damage` (past armor; `absorbed` by its shield) for its `stacks` poison stacks, from hero `source`. */
  | { type: 'PoisonBloomed'; uid: number; source: number; stacks: number; damage: number; absorbed: number };
