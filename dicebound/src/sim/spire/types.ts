import type { ItemRarity } from '../../data/spireSchema';
import type { RngState } from '../rng';

export interface SlotRef { hero: number; slot: number }

export interface SpireHero {
  id: string; hp: number; maxHp: number; alive: boolean;
  /** Level of each skill slot, from 1. */
  levels: number[];
  /** The one item this hero holds. It does nothing while the hero is down. */
  item: string | null;
}

export interface OwnedDie { uid: number; type: string }

/** A die on the table this turn. `value` 0 is a cursed die's skull. */
export interface PoolDie { uid: number; type: string; value: number; locked: boolean; slot: SlotRef | null }

export interface SpireEnemy {
  uid: number; id: string; hp: number; maxHp: number; atk: number; shield: number; poison: number;
  /** Percent taken off its next attack. */
  weakPct: number;
  /** Index into its intent pattern. */
  step: number;
  charge: number;
}

export type DoorKind = 'fight' | 'elite' | 'treasure' | 'shop' | 'shrine' | 'mystery';
export type FightKind = 'fight' | 'elite' | 'boss';

export type RewardOption =
  | { kind: 'gold'; amount: number }
  | { kind: 'heal' }
  | { kind: 'die'; die: string }
  | { kind: 'relic'; relic: string }
  | { kind: 'upgrade'; hero: number; slot: number }
  | { kind: 'hero'; hero: string };

export interface Combat {
  kind: FightKind;
  enemies: SpireEnemy[];
  pool: PoolDie[];
  turn: number;
  freeRerolls: number;
  rerollsUsed: number;
  /** Extra free rerolls earned for the next turn. */
  bonusRerolls: number;
  flipped: boolean;
  sealed: SlotRef[];
  /** Gold dropped by enemies killed so far. */
  bounty: number;
  /** Items dropped this fight, held to the per-fight cap. */
  drops: number;
}

export type SpirePhase = 'door' | 'combat' | 'reward' | 'shop' | 'shrine' | 'bargain' | 'gamble' | 'loot' | 'ended';

export interface SpireStats { fights: number; turns: number; bloodRerolls: number; combos: Record<string, number>; doors: Record<string, number> }

/** The whole run. Plain data: it must survive JSON.stringify. */
export interface SpireState {
  mode: 'spire';
  rng: RngState;
  phase: SpirePhase;
  floor: number;
  hearts: number;
  gold: number;
  team: SpireHero[];
  dice: OwnedDie[];
  relics: string[];
  nextUid: number;
  /** Team shield; gone at the start of the player's next turn. */
  shield: number;
  overdrive: number;
  /** Fights won in a row without visiting a shrine. */
  momentum: number;
  doors: DoorKind[];
  combat: Combat | null;
  rewards: RewardOption[];
  shop: { id: 'potion' | 'die' | 'upgrade' | 'relic'; cost: number; sold: boolean }[];
  /** Handicaps accepted for the coming boss. */
  bargains: string[];
  /** Boss gold waiting on Double or Nothing. */
  pot: number;
  won: boolean | null;
  stats: SpireStats;
  /** Dropped items waiting to be equipped or sold, first one first. */
  loot: string[];
  /** Where the run goes once the loot is dealt with. */
  afterLoot: SpirePhase | null;
}

export type SpireAction =
  | { type: 'chooseDoor'; index: number }
  | { type: 'reroll'; dice: number[] }
  | { type: 'assign'; die: number; hero: number; slot: number }
  | { type: 'unassign'; die: number }
  | { type: 'flip'; die: number }
  | { type: 'overdrive' }
  | { type: 'endTurn' }
  | { type: 'chooseReward'; index: number }
  | { type: 'skipReward' }
  | { type: 'buy'; index: number; hero?: number; slot?: number }
  | { type: 'leaveShop' }
  | { type: 'shrineHeal' }
  | { type: 'shrineUpgrade'; hero: number; slot: number }
  | { type: 'toggleBargain'; id: string }
  | { type: 'enterBoss' }
  | { type: 'gamble'; accept: boolean }
  | { type: 'equipLoot'; hero: number }
  | { type: 'sellLoot' };

export type SpireEvent =
  | { type: 'floor'; floor: number; zone: number }
  | { type: 'doors'; doors: DoorKind[] }
  | { type: 'fightStart'; kind: FightKind; enemies: number[] }
  | { type: 'rolled'; dice: number[] }
  | { type: 'diceHit'; kind: string; die: number | null; by: number | null }
  | { type: 'dieBroken'; die: number }
  | { type: 'bonusDie'; die: number }
  | { type: 'overdrive' }
  | { type: 'combo'; id: string | null; mult: number }
  | { type: 'slot'; hero: number; slot: number; pips: number }
  | { type: 'damage'; side: 'enemy' | 'hero'; target: number; amount: number; blocked: number }
  | { type: 'heal'; side: 'enemy' | 'hero'; target: number; amount: number }
  | { type: 'shield'; side: 'enemy' | 'hero'; target: number; amount: number }
  | { type: 'status'; target: number; kind: 'poison' | 'weaken' | 'buff' | 'charge' }
  | { type: 'enemyActs'; enemy: number; kind: string }
  | { type: 'death'; side: 'enemy' | 'hero'; target: number }
  | { type: 'gold'; amount: number; source: string }
  | { type: 'heart'; left: number }
  | { type: 'fightWon'; kind: FightKind }
  | { type: 'gained'; what: 'relic' | 'die' | 'hero' | 'upgrade'; id: string }
  | { type: 'mystery'; id: string }
  | { type: 'gamble'; roll: number; won: boolean }
  | { type: 'drop'; enemy: number; item: string; rarity: ItemRarity }
  | { type: 'equipped'; hero: number; item: string; replaced: string | null }
  | { type: 'sold'; item: string; gold: number }
  | { type: 'ended'; won: boolean };

export interface SpireStep { state: SpireState; events: SpireEvent[] }
