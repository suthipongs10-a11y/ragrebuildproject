import type { Mods, Rarity } from '../data/gameSchema';
import type { DustId, ItemSlot, ItemStat } from '../data/itemSchema';
import type { DifficultyId } from '../data/difficultySchema';
import type { GameEvent } from './events';
import type { FrostcrustState, PoolState } from './frostTypes';
import type { RngState } from './rng';
import type { EnemyStatus, Tide, TideState, UnitStatus } from './statusTypes';
import type { BountyState, HareGift, RoamerRunState, WandererState } from './roamerTypes';
import type { Blessing, ComboKind, Gift, GiftSource, SpiritId, SpiritState } from './spiritTypes';
import type { FieldFamiliar, OwnedFamiliar } from './familiarTypes';
import type { PathRunState } from './pathTypes';

export type { EnemyStatus, FrostcrustState, PoolState, Tide, TideState, UnitStatus };

export type { DifficultyId, DustId, ItemSlot, ItemStat };
export type { BountyState, HareGift, WandererState };
export type { Blessing, ComboKind, Gift, GiftSource, SpiritId, SpiritState };
export type { FieldFamiliar, OwnedFamiliar };

/** One rolled piece of equipment. `id` is unique within the run; numbers come from items.json via the run's rng. */
export interface ItemInstance {
  id: number;
  baseId: string;
  slot: ItemSlot;
  rarity: Rarity;
  stats: Partial<Record<ItemStat, number>>;
  /** Special power (items.json affixes), legendary and mythic items only. */
  affix: string | null;
}

/** What a unit wears, one item (or nothing) per slot. */
export type Equipment = Record<ItemSlot, ItemInstance | null>;

export interface UnitState extends UnitStatus {
  uid: number;
  unitId: string;
  xp: number;
  /** 1-based. */
  tier: number;
  hp: number;
  /** Absorbs damage before HP; cleared at the end of every turn. */
  shield: number;
  /** Poison stacks: each round deals this much damage, then drops by one. */
  poison: number;
  /** No longer used: units stay 'common' (rarity lives on items now). Kept so saves and views keep their shape. */
  rarity: Rarity;
  /** The class skill the player picked (units.json `skills`); null = the class's first one. */
  skillId: string | null;
  /** Worn items; they stay on a fallen unit and work again once it is back up. */
  equipment: Equipment;
  /** Skill gauge; the class skill fires on the unit's first action once it is full. Emptied when a fight begins. */
  charge: number;
  /** Single-target enemy attacks this unit still draws onto itself; cleared at the end of every turn. */
  taunt: number;
}

/** An elite rolled with the wave it belongs to: the monster at `index` of the wave, its affixes and a summoner's minion. */
export interface ElitePlan {
  index: number;
  affixes: string[];
  minion?: string;
}

export interface EnemyState extends EnemyStatus {
  uid: number;
  monsterId: string;
  hp: number;
  maxHp: number;
  atk: number;
  armor: number;
  /** Rounds this enemy has fought; drives the boss special cycle. */
  age: number;
  windingUp: boolean;
  enraged: boolean;
  /** Skill gauge (only monsters with a skill fill it). */
  charge: number;
  /** Poison stacks from the team: each round deals this much damage, then drops by one. */
  poison: number;
  /** Elite affix ids (elites.json); absent on ordinary monsters. */
  affixes?: string[];
  /** The monster a summoner elite calls (the weakest of its lap's wave pool). */
  minion?: string;
  /** Absorbs a unit's hits before HP (ward, run modifier); absent = none. */
  shield?: number;
  /** Key of difficulties.json `skills` used instead of the monster's own skill (granted skill, boss second phase). */
  skillRef?: string;
  /** Its skill gauge is this much smaller (Hell, boss second phase); absent = 0. */
  chargeCut?: number;
}

/** A helper the run owns (crafted at the altar). */
export interface OwnedHelper {
  helperId: string;
  /** 1-based; each star above the first adds helpers.json starBonusPct to HP and ATK. */
  stars: number;
}

/** A helper standing on the field during one fight; built at the fight's start and dropped at its end. */
export interface FieldHelper {
  /** Negative, fixed per helper kind (see helperUid), so it never meets a unit's or a monster's uid. */
  uid: number;
  helperId: string;
  hp: number;
  maxHp: number;
  atk: number;
  /** Damage hits it has landed this fight (firstHitCrit reads it). */
  hits: number;
  /** Fell this fight and its on-death effect still has to go off. */
  burstDue: boolean;
}

export interface TileState {
  tileId: string;
  /** 1-based star level. */
  stars: number;
  /** Hazard lying on the tile until someone lands on it, or null. */
  hazard: string | null;
  /** Frostcrust (maps.json `frostcrust`): frozen until landed on, then molten until used or the lap ends. Absent = plain. */
  frost?: 'frozen' | 'molten';
}


/** Modifiers that only last for the turn being played. */
export interface TurnState {
  roll: number | null;
  crit: boolean;
  /** Special die face that came up, if any. */
  face: string | null;
  /** Multiplies what the landed tile gives (a crit and the Twin Face both raise it). */
  tileBoost: number;
  /** The Warp Face lets this roll be replaced by any face for free. */
  warp: boolean;
  teamAtkPct: number;
  enemyAtkPct: number;
  passedGate: boolean;
  /** How this turn's roll came: absent = rolled, 'free' / 'paid' = a reroll (read when the purse is claimed). */
  rerolled?: 'free' | 'paid';
  /** Free rerolls the purse paid this turn: a gate fight's new lap resets the count, so it adds them back. */
  bountyRerolls?: number;
}

/** Which way a wind map's wind blows this lap: a tailwind lengthens every move, a headwind shortens it. */
export type Wind = 'tailwind' | 'headwind';

/** The wind on a wind map: this lap's, and the next lap's (already drawn, so it can be forecast). */
export interface WindState {
  current: Wind;
  forecast: Wind;
}

/** A pattern in the last die values the pawn moved with, weakest first. */
export type Combo = 'pair' | 'straight' | 'triple';

/**
 * 'charm': a charm offer (state.charmOffer) waits for a pick or a skip; a camp drawn at the same gate follows it.
 * 'gift': the gifts of a caught Glimmerhare or a fortune spirit (state.giftOffer, from state.giftSource) wait for
 * state.giftPicks picks (chooseReward); the turn then goes on.
 * 'path': a class reached its path level; the paths of state.pendingPathChoices[0] wait for choosePath.
 */
export type Phase = 'roll' | 'decide' | 'shop' | 'upgrade' | 'reward' | 'placeTile' | 'placeFace' | 'charm' | 'gift' | 'path' | 'ended';

export type RewardOption = { kind: 'tile'; tileId: string } | { kind: 'relic'; relicId: string } | { kind: 'face'; faceId: string };

export interface ShopOffer {
  itemId: string;
  /** Set when the item is a relic crate: the relic inside is shown before buying. */
  relicId: string | null;
  /** Set when the item is a skill scroll: the class it raises, chosen when the bazaar opens. */
  unitId: string | null;
  /** Set when the offer is a piece of equipment (shop item `equipment`): the item itself, rolled when the bazaar opens. */
  item: ItemInstance | null;
  cost: number;
  sold: boolean;
  /** Set on the offers of Mossbell's stall (sold at his discount). */
  stall?: true;
}

/** The whole run. Plain JSON: `JSON.parse(JSON.stringify(state))` is a valid save. */
export interface RunState extends RoamerRunState, PathRunState {
  seed: number;
  rng: RngState;
  leaderId: string;
  /** The map (maps.json) the run is played on; it decides the board, the laps and any board rules. */
  map: string;
  /** Null unless the map has wind (maps.json `wind`). */
  wind: WindState | null;
  /** Only on a map with frostcrust (maps.json `frostcrust`). */
  frostcrust?: FrostcrustState;
  /** A burning pool left by a monster in the current fight; absent = none. */
  pool?: PoolState;
  /** Only on a map with a tide (maps.json `tide`). */
  tide?: TideState;
  /** The team's line as a monster reordered it this fight (uids, front first); absent = the usual row order. */
  lineOrder?: number[];
  /** 0 = normal; each level stacks one more handicap. */
  ascension: number;
  /** Difficulty level picked at creation (difficulties.json); decides the lap list and the mechanics switched on. */
  difficulty: DifficultyId;
  /** Run modifier ids rolled at creation (Hell), in roll order; empty otherwise. */
  modifiers: string[];
  /** Bone Chip tree node ids owned when the run started (chip_tree.json). */
  perks: string[];
  /** What the tree gave this run, frozen at the start: later purchases or fork switches never reach a run in progress. */
  chip: ChipRunState;
  /** What gate rewards may offer in this run (fixed at the start from what the profile has unlocked). */
  rewardTiles: string[];
  rewardFaces: string[];
  relics: string[];
  /** Special face installed on each side of the die (index = pips - 1), or null. */
  dieFaces: Array<string | null>;
  /** Wipes that will not cost a heart (Phoenix Feather). */
  wipeShields: number;
  /** Only while the final gate is being fought again: which retry (1, 2, ...) scales the guardian; absent otherwise. */
  gateRetry?: number;
  /** What the current reward / shop / placement phase is offering. */
  rewardOptions: RewardOption[];
  /** Rewards already taken at the current camp (the first is free, the second costs gold). */
  rewardsTaken: number;
  /** Times the reward choices were redrawn at the current camp. */
  rewardRerolls: number;
  /** Extra rerolls bought this lap; each one costs more than the last. */
  paidRerolls: number;
  /** One heart can be bought back per run. */
  heartBought: boolean;
  /** Gold waiting on Devil's Dice. */
  jackpot: number;
  shop: ShopOffer[];
  pendingTile: string | null;
  pendingFace: string | null;
  phase: Phase;
  result: 'won' | 'lost' | null;
  /** 1-based lap being played. */
  lap: number;
  turn: number;
  hearts: number;
  gold: number;
  rerollsLeft: number;
  forceDice: number;
  position: number;
  board: TileState[];
  team: UnitState[];
  enemies: EnemyState[];
  /** Monster ids of the wave after the current one (the NEXT WAVE panel). */
  nextWave: string[];
  /** Which monsters of `nextWave` come as elites (absent = none): the panel shows them before they spawn. */
  nextElites?: ElitePlan[];
  /** Elites slain since the last wave clear: that clear's drop is sure and lifted (absent = none). */
  eliteSpoils?: number;
  /** Synergy id -> active tier (1-based); absent = inactive. */
  synergies: Record<string, number>;
  turnState: TurnState;
  nextUid: number;
  /**
   * Drawn in [0, 1) with every natural roll and reroll (forced and warped faces keep it);
   * decides the rarity a recruit tile grants, so the player sees it before choosing to move.
   */
  omen: number;
  /**
   * Drawn in [0, 1) right after the omen (1 before the first roll): a landing drops an item when this is
   * under the tile's drop chance. Together with the omen it lets the board show what a move will drop.
   */
  dropOmen: number;
  /** Items found but not worn, oldest first (capped by items.json inventoryMax). */
  inventory: ItemInstance[];
  /** Id for the next item rolled. */
  nextItemId: number;
  /** Forge dust by kind (smelted items); a run saved before the forge existed lacks the field, so read it with `dustOf`. */
  dust: Record<DustId, number>;
  /**
   * What the forge has seen this run. Absent until the first flag is set (and in runs saved before it existed):
   * read it with `forgeFlagsOf`. `smeltedLegendary`: a legendary or mythic item was smelted (wakes the dragons).
   */
  forgeFlags?: { smeltedLegendary?: boolean };
  /** Helpers owned, in craft order; a run saved before helpers existed lacks the field, so read it with `helpersOf`. */
  helpers: OwnedHelper[];
  /** Only present while a fight resolves inside one action (never between actions, never in a save). */
  helperField?: FieldHelper[];
  /** Familiars owned, in craft order (at most one of each kind); read it with `familiarsOf` (tests may drop it). */
  familiars: OwnedFamiliar[];
  /** Only present while a fight resolves inside one action, like `helperField`. */
  familiarField?: FieldFamiliar[];
  /**
   * The last die values the pawn actually moved with, oldest first (a force die counts with its
   * face, a warp neither counts nor breaks it). Patterns in it are roll combos.
   */
  rollHistory: number[];
  /** Fortune spirits (fortune_spirits.json); null until the first combo needs them (and in runs saved before them). */
  spirits: SpiritState | null;
  /** Skill level (1-based) of each class, by unit id: every unit of the class casts at it. */
  skillLevels: Record<string, number>;
  /** Nudges left this lap: each shifts a pending roll by one before moving. */
  nudges: number;
  /** Charm ids held, in pick order (a stackable charm may appear more than once). */
  charms: string[];
  /** Charm ids on offer while the phase is 'charm' (empty otherwise). */
  charmOffer: string[];
  /**
   * Every counter the charms keep, one flat map: `<charmId>.<effect>.n` counts towards an `every` trigger,
   * `<charmId>.<effect>.lap` / `<charmId>.rule.<rule>.lap` count uses this lap, `visit.<tileIndex>` marks tiles landed on this lap.
   * Per-lap keys are cleared when a lap begins.
   */
  charmCounters: Record<string, number>;
}

export type Action =
  | { type: 'roll' }
  | { type: 'move' }
  | { type: 'reroll' }
  | { type: 'forceDie'; face: number }
  | { type: 'warp'; face: number }
  /** Shift the pending roll by one (see nudgeOptions) and move with it. */
  | { type: 'nudge'; dir: 1 | -1 }
  /** Pass on a charm offer for rules.charms skip gold (a pick reuses chooseReward). */
  | { type: 'skipCharm' }
  | { type: 'buy'; index: number }
  | { type: 'leaveShop' }
  | { type: 'chooseReward'; index: number }
  | { type: 'rerollReward' }
  | { type: 'buyHeart' }
  | { type: 'leaveCamp' }
  | { type: 'placeTile'; index: number }
  | { type: 'placeFace'; face: number }
  | { type: 'upgrade' }
  | { type: 'skipUpgrade' }
  /** Equipment and skill choices: allowed whenever the player has control (any phase but 'ended'). */
  | { type: 'equipItem'; itemId: number; uid: number }
  | { type: 'unequipItem'; uid: number; slot: ItemSlot }
  | { type: 'sellItem'; itemId: number }
  /** Bag items only (like selling): turn the item into dust of its slot's kind. */
  | { type: 'smeltItem'; itemId: number }
  /** Bag or worn: spend dust to raise the item one rarity. */
  | { type: 'upgradeItem'; itemId: number }
  /** Summoning Altar: pay the helper's dust cost to gain it, or one more star if already owned. */
  | { type: 'craftHelper'; helperId: string }
  /** Lets an owned helper go (no refund), freeing its place. */
  | { type: 'dismissHelper'; helperId: string }
  /** Summoning Altar: pay a familiar's dust cost. A first craft perches it on hero `uid`; a star-up passes null. */
  | { type: 'craftFamiliar'; familiarId: string; uid: number | null }
  /** Moves an owned familiar onto hero `uid` (free); a familiar already there takes its old place. */
  | { type: 'attachFamiliar'; familiarId: string; uid: number }
  | { type: 'chooseSkill'; uid: number; skillId: string }
  /** Phase 'path': the class on offer learns `pathId` for the rest of the run (a first one is active at once). */
  | { type: 'choosePath'; pathId: string }
  /** Free, whenever the player has control outside the 'path' phase: class `classId` acts with its learned `pathId`. */
  | { type: 'setActivePath'; classId: string; pathId: string };

export type { DropSource, GameEvent, Side, SkillLevelSource, SkillTier, SpawnedEnemy, RunRewardBreakdown } from './events';
export interface StepResult {
  state: RunState;
  events: GameEvent[];
}

/** The Bone Chip tree as one run sees it (fixed at creation). */
export interface ChipRunState {
  /** Fork sides and the loadout's numbers, summed: mod() adds them like a relic's. */
  mods: Mods;
  /** Fork side picked on each owned fork node. */
  forks: Record<string, 'a' | 'b'>;
  /** Loadout option picked at the start, or null. */
  loadout: string | null;
  /** Charms, relics and fate cards kept out of this run's random pools (their unlock node was not owned). */
  locked: { charms: string[]; relics: string[]; fates: string[] };
}
