import type { CharmHook, CharmRule } from '../data/charmSchema';
import type { Rarity } from '../data/gameSchema';
import type { ItemSlot, ItemStat } from '../data/itemSchema';
import type { RngState } from './rng';

export type { ItemSlot, ItemStat };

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

export interface UnitState {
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

export interface EnemyState {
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
}

export interface TileState {
  tileId: string;
  /** 1-based star level. */
  stars: number;
  /** Hazard lying on the tile until someone lands on it, or null. */
  hazard: string | null;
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
}

/** A pattern in the last die values the pawn moved with, weakest first. */
export type Combo = 'pair' | 'straight' | 'triple';

/** 'charm': a charm offer (state.charmOffer) waits for a pick or a skip; a camp drawn at the same gate follows it. */
export type Phase = 'roll' | 'decide' | 'shop' | 'upgrade' | 'reward' | 'placeTile' | 'placeFace' | 'charm' | 'ended';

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
}

/** The whole run. Plain JSON: `JSON.parse(JSON.stringify(state))` is a valid save. */
export interface RunState {
  seed: number;
  rng: RngState;
  leaderId: string;
  /** 0 = normal; each level stacks one more handicap. */
  ascension: number;
  /** What gate rewards may offer in this run (fixed at the start from what the profile has unlocked). */
  rewardTiles: string[];
  rewardFaces: string[];
  relics: string[];
  /** Special face installed on each side of the die (index = pips - 1), or null. */
  dieFaces: Array<string | null>;
  /** Wipes that will not cost a heart (Phoenix Feather). */
  wipeShields: number;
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
  /**
   * The last die values the pawn actually moved with, oldest first (a force die counts with its
   * face, a warp neither counts nor breaks it). Patterns in it are roll combos.
   */
  rollHistory: number[];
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
  | { type: 'chooseSkill'; uid: number; skillId: string };

/** Where an item came from: a landing (its tile chance, or a combo), a won wave or gate, or the bazaar. */
export type DropSource = 'tile' | 'combo' | 'wave' | 'gate' | 'shop' | 'charm';

export type Side = 'team' | 'enemy';

/** Which version of a skill went off: a caster with a legendary weapon adds an extra effect, a mythic weapon casts the ultimate. */
export type SkillTier = 'normal' | 'legendary' | 'mythic';
export type SkillLevelSource = 'recruit_tile' | 'triple' | 'shop' | 'charm';

/** Enough for a view to put the enemy on screen without reading the state. */
export interface SpawnedEnemy {
  uid: number;
  monsterId: string;
  hp: number;
}

export type GameEvent =
  | { type: 'RunStarted'; seed: number }
  | { type: 'DiceRolled'; value: number; crit: boolean; source: 'roll' | 'reroll' | 'forced' | 'warp'; face: string | null }
  | { type: 'ForceDiceChanged'; delta: number; total: number }
  | { type: 'RerollsChanged'; delta: number; total: number }
  | { type: 'NudgesChanged'; delta: number; total: number }
  /** The pending roll was shifted by a nudge; `left`: nudges still in hand. The move follows. */
  | { type: 'RollNudged'; from: number; to: number; left: number }
  | { type: 'CharmOffered'; options: string[] }
  | { type: 'CharmGained'; charmId: string }
  | { type: 'CharmSkipped'; gold: number }
  /** A charm visibly did something: `hook` is the hook or rule that fired it; `count`/`every` for counting charms. */
  | { type: 'CharmTriggered'; charmId: string; hook: CharmHook | CharmRule; count?: number; every?: number }
  | { type: 'FateDrawn'; fateId: string; good: boolean }
  | { type: 'ShopOpened'; offers: ShopOffer[] }
  | { type: 'ItemBought'; index: number; itemId: string }
  | { type: 'RelicGained'; relicId: string }
  | { type: 'RewardOffered'; options: RewardOption[] }
  | { type: 'JackpotChanged'; total: number }
  | { type: 'JackpotWon'; amount: number }
  | { type: 'HeartGained'; hearts: number }
  | { type: 'TilePlaced'; index: number; tileId: string }
  | { type: 'FacePlaced'; face: number; faceId: string }
  | { type: 'WipePrevented'; shieldsLeft: number }
  | { type: 'PoisonApplied'; uid: number; stacks: number }
  | { type: 'PoisonTick'; uid: number; damage: number }
  | { type: 'MonsterSummoned'; source: number; enemy: SpawnedEnemy }
  | { type: 'MonsterExploded'; uid: number }
  | { type: 'EnemyHealed'; source: number; target: number; amount: number }
  | { type: 'EnemyEnraged'; uid: number }
  | { type: 'HazardsPlaced'; kind: string; indices: number[] }
  | { type: 'HazardTriggered'; index: number; kind: string }
  | { type: 'ThornsDamage'; source: number; target: number; damage: number }
  | { type: 'PawnMoved'; from: number; to: number; steps: number; passedGate: boolean }
  | { type: 'TileLanded'; index: number; tileId: string; stars: number }
  | { type: 'RollCombo'; kind: Combo; values: number[] }
  | { type: 'TeamShielded'; amounts: Array<{ uid: number; amount: number }> }
  | { type: 'TileChained'; from: number; to: number; share: number }
  | { type: 'GoldChanged'; delta: number; total: number; reason: 'tile' | 'gamble' | 'kill' | 'stolen' | 'upgrade' | 'shop' | 'interest' | 'effect' | 'reroll' | 'camp' | 'jackpot' | 'sell' }
  | { type: 'UnitRecruited'; uid: number; unitId: string; hp: number }
  | { type: 'UnitXpGained'; uid: number; xp: number }
  | { type: 'UnitTierUp'; uid: number; tier: number }
  | { type: 'UnitRarityUp'; uid: number; rarity: Rarity; awakened: boolean }
  | { type: 'TeamHealed'; amounts: Array<{ uid: number; amount: number }> }
  | { type: 'TeamDamaged'; amounts: Array<{ uid: number; amount: number }> }
  | { type: 'BuffApplied'; kind: 'team_atk_pct' | 'team_shield' | 'enemy_atk_pct'; value: number }
  | { type: 'GambleResolved'; won: boolean }
  | { type: 'TileUpgraded'; index: number; stars: number }
  | { type: 'SynergyActivated'; id: string; tier: number }
  | { type: 'WaveSpawned'; enemies: SpawnedEnemy[]; nextWave: string[] }
  | { type: 'GateFightStarted'; kind: 'elite' | 'boss'; enemies: SpawnedEnemy[] }
  | { type: 'RoundStarted'; round: number }
  /** `crit`: a critical hit from a unit's crit stat (only set when true). */
  | { type: 'UnitAttacked'; side: Side; source: number; target: number; damage: number; absorbed: number; area: boolean; crit?: boolean }
  /** A unit's speed won it a second plain action this round; the action's own events follow. */
  | { type: 'ExtraAction'; uid: number }
  | { type: 'ItemDropped'; item: ItemInstance; source: DropSource; tileIndex?: number }
  /** `replaced`: what was in the slot before (it went back to the inventory). `auto`: equipped by the game on a drop. */
  | { type: 'ItemEquipped'; uid: number; slot: ItemSlot; item: ItemInstance; replaced: ItemInstance | null; auto: boolean }
  | { type: 'ItemUnequipped'; uid: number; slot: ItemSlot; item: ItemInstance }
  /** `auto`: sold because the inventory overflowed. */
  | { type: 'ItemSold'; item: ItemInstance; gold: number; auto: boolean }
  | { type: 'SkillChosen'; uid: number; skillId: string }
  | { type: 'UnitHealed'; source: number; target: number; amount: number }
  | { type: 'UnitDied'; side: Side; uid: number }
  /** A skill gauge moved (gain, or emptied by a cast or a new fight). Only actors with a skill have one. */
  | { type: 'UnitCharge'; side: Side; uid: number; charge: number; max: number }
  /** Comes before the hits, heals and shields the skill causes, which use their usual events. `targets`: every uid it reaches, in effect order. */
  | { type: 'SkillCast'; side: Side; source: number; skillId: string; level: number; tier: SkillTier; targets: number[] }
  | { type: 'TauntApplied'; uid: number; attacks: number }
  | { type: 'SkillLevelUp'; unitId: string; level: number; source: SkillLevelSource }
  | { type: 'BossWindup'; uid: number }
  | { type: 'BossSpecial'; uid: number }
  | { type: 'WaveCleared' }
  | { type: 'TeamWiped' }
  | { type: 'HeartLost'; hearts: number }
  | { type: 'TeamRevived' }
  | { type: 'UnitRevived'; uid: number; hp: number }
  | { type: 'GateFightEnded'; won: boolean }
  | { type: 'LapStarted'; lap: number }
  | { type: 'RunEnded'; result: 'won' | 'lost' };

export interface StepResult {
  state: RunState;
  events: GameEvent[];
}
