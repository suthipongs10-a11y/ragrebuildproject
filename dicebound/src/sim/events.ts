import type { CharmHook, CharmRule } from '../data/charmSchema';
import type { Rarity } from '../data/gameSchema';
import type { Combo, DustId, ElitePlan, ItemInstance, ItemSlot, RewardOption, ShopOffer, Wind } from './types';
import type { TideEvent } from './tideEvents';
import type { RoamerEvent } from './roamerEvents';
import type { SpiritEvent } from './spiritEvents';
import type { FamiliarEvent } from './familiarTypes';
import type { PathEvent } from './pathTypes';

/** Where an item came from: a landing (its tile chance, or a combo), a won wave or gate, the bazaar, a charm, or a Glimmerhare gift. */
export type DropSource = 'tile' | 'combo' | 'wave' | 'gate' | 'shop' | 'charm' | 'gift';

export type Side = 'team' | 'enemy';

/** Where dust found off the forge came from. */
export type DustGainSource = 'shatter' | 'slag_vent' | 'kill' | 'pearl_bed' | 'elite' | 'bounty' | 'spirit';

/** Which version of a skill went off: a caster with a legendary weapon adds an extra effect, a mythic weapon casts the ultimate. */
export type SkillTier = 'normal' | 'legendary' | 'mythic';
export type SkillLevelSource = 'recruit_tile' | 'triple' | 'shop' | 'charm' | 'spirit';

/** Enough for a view to put the enemy on screen without reading the state. */
export interface SpawnedEnemy {
  uid: number;
  monsterId: string;
  hp: number;
}

export type GameEvent =
  | TideEvent
  | RoamerEvent
  | SpiritEvent
  | FamiliarEvent
  | PathEvent
  | { type: 'RunStarted'; seed: number }
  | { type: 'DiceRolled'; value: number; crit: boolean; source: 'roll' | 'reroll' | 'forced' | 'warp'; face: string | null }
  | { type: 'ForceDiceChanged'; delta: number; total: number }
  | { type: 'RerollsChanged'; delta: number; total: number }
  | { type: 'NudgesChanged'; delta: number; total: number }
  /** The pending roll was shifted by a nudge; `left`: nudges still in hand. The move follows. */
  | { type: 'RollNudged'; from: number; to: number; left: number }
  /** The wind changed: a new lap brought its forecast wind ('lap'), a Wind Vane turned it ('vane'), or a boss skill did ('boss'). */
  | { type: 'WindChanged'; wind: Wind; forecast: Wind; source: 'lap' | 'vane' | 'boss' }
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
  /** The final gate was lost with a heart to spare: its guardian is fought again at once. */
  | { type: 'FinalGateRetry'; hearts: number; retry: number; atkPct: number; hpPct: number }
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
  | { type: 'GoldChanged'; delta: number; total: number; reason: 'tile' | 'gamble' | 'kill' | 'stolen' | 'upgrade' | 'shop' | 'interest' | 'effect' | 'reroll' | 'camp' | 'jackpot' | 'sell' | 'bounty' | 'wanderer' }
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
  /** `nextElites`: only present when the announced wave carries elites. */
  | { type: 'WaveSpawned'; enemies: SpawnedEnemy[]; nextWave: string[]; nextElites?: ElitePlan[] }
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
  /** An item was melted down into `amount` dust of kind `dust`. */
  | { type: 'ItemSmelted'; item: ItemInstance; dust: DustId; amount: number }
  /** `uid`: the unit wearing the item, null when it was in the bag; `spent`: dust paid (of the item's slot kind). */
  | { type: 'ItemUpgraded'; before: ItemInstance; after: ItemInstance; uid: number | null; dust: DustId; spent: number }
  /** A helper was crafted (`stars` 1) or starred up; `spent`: the dust paid. */
  | { type: 'HelperCrafted'; helperId: string; stars: number; spent: Partial<Record<DustId, number>> }
  | { type: 'HelperDismissed'; helperId: string }
  /** Helpers take the field at a fight's start, at full HP; their hits, heals and deaths use the unit events. */
  | { type: 'HelpersSummoned'; helpers: Array<{ uid: number; helperId: string; hp: number; stars: number }> }
  /** The fight was lost: the helpers still standing leave the field. */
  | { type: 'HelpersLeft'; uids: number[] }
  /** A helper uses its `special` this round; the hits, shields or heals of it follow as their own events. */
  | { type: 'HelperSpecial'; uid: number; helperId: string; round: number }
  | { type: 'SkillChosen'; uid: number; skillId: string }
  | { type: 'UnitHealed'; source: number; target: number; amount: number }
  | { type: 'UnitDied'; side: Side; uid: number }
  /** A skill gauge moved (gain, or emptied by a cast or a new fight). Only actors with a skill have one. */
  | { type: 'UnitCharge'; side: Side; uid: number; charge: number; max: number }
  /** Comes before the hits, heals and shields the skill causes, which use their usual events. `targets`: every uid it reaches, in effect order. */
  | { type: 'SkillCast'; side: Side; source: number; skillId: string; level: number; tier: SkillTier; targets: number[] }
  | { type: 'TauntApplied'; uid: number; attacks: number }
  | { type: 'SkillLevelUp'; unitId: string; level: number; source: SkillLevelSource }
  /** A boss telegraphs its big move. A signature move names itself (`move`) and the heroes it will strike (`targets`). */
  | { type: 'BossWindup'; uid: number; move?: string; targets?: number[] }
  /** The telegraphed move lands now; its rolls, hits and statuses follow as their own events. */
  | { type: 'BossSpecial'; uid: number; move?: string }
  /**
   * A signature move's luck: dice (`faces` 1-6 each, no outcome), a coin (`outcome` 'heads' / 'tails', no faces) or a wheel
   * (`faces` [the segment's index], `outcome` the segment's id).
   */
  | { type: 'BossRolled'; uid: number; move: string; faces: number[]; outcome?: string }
  | { type: 'WaveCleared' }
  | { type: 'TeamWiped' }
  | { type: 'HeartLost'; hearts: number }
  | { type: 'TeamRevived' }
  | { type: 'UnitRevived'; uid: number; hp: number }
  | { type: 'GateFightEnded'; won: boolean }
  | { type: 'LapStarted'; lap: number }
  | { type: 'RunEnded'; result: 'won' | 'lost' }
  /** Hell: the run modifiers rolled for this run, right after RunStarted. */
  | { type: 'RunModifiers'; ids: string[] }
  /** A wave monster came as an elite (after its WaveSpawned): its affixes, and its HP and attack with the elite bonus. */
  | { type: 'EliteAppeared'; uid: number; affixes: string[]; hp: number; atk: number }
  /** An elite affix went off (`warn`: a summoner announcing its call for next round). The effect's own events follow. */
  | { type: 'EliteAffixTriggered'; uid: number; affix: string; warn?: true }
  /** An elite died: the dust and gold it paid on top of its bounty. */
  | { type: 'EliteSlain'; uid: number; affixes: string[]; dust: DustId; amount: number; gold: number }
  /** Monsters entering the field behind a shield (run modifier), after their spawn event. */
  | { type: 'EnemyShielded'; amounts: Array<{ uid: number; amount: number }> }
  /** A boss dropped below its phase threshold: from now on it casts `skillId` with a smaller gauge. */
  | { type: 'BossPhaseShift'; uid: number; skillId: string; charge: number }
  /** Frostcrust: these tiles froze as the lap began (`faded`: molten tiles left unused from the lap before, now gone). */
  | { type: 'TilesFrozen'; indices: number[]; faded: number[] }
  /** A frozen tile was landed on: its effect and drop were skipped, it shattered for dust and turned molten. */
  | { type: 'TileShattered'; index: number; dust: DustId; amount: number }
  /** A molten tile was landed on: its gifts and drops came `multiplier` times; it is plain again. */
  | { type: 'TileMoltenUsed'; index: number; multiplier: number }
  /** Board burn (molten landing or a slag vent); never lethal, capped per lap. */
  | { type: 'BoardBurn'; source: 'molten' | 'slag_vent'; amounts: Array<{ uid: number; amount: number }> }
  | { type: 'SlagVentResolved'; won: boolean }
  /** Dust found off the forge: a shattered tile, a slag vent, or a monster that drops it when killed. */
  | { type: 'DustGained'; dust: DustId; amount: number; source: DustGainSource }
  /** A monster made off with dust (`uid`: the thief). */
  | { type: 'DustStolen'; uid: number; dust: DustId; amount: number }
  /** A monster left the field alive (no bounty, no death). */
  | { type: 'MonsterFled'; uid: number }
  | { type: 'UnitChilled'; uid: number; pct: number; rounds: number }
  /** A rally raised a monster's attack bonus to `atkBonusPct`. */
  | { type: 'EnemyRallied'; uid: number; atkBonusPct: number }
  /** Burn damage past armor and shields: a monster's burn skill or a burning pool. */
  | { type: 'UnitBurned'; uid: number; damage: number; source: 'skill' | 'pool' }
  /** A burning pool now lies on the field (laid or refreshed by the dead monster `uid`). */
  | { type: 'PoolLaid'; uid: number; maxHpPct: number; rounds: number }
  /** A monster's plates changed: one swallowed a hit, one grew back, or all broke in its phase change. */
  | { type: 'PlatesChanged'; uid: number; plates: number; reason: 'block' | 'regen' | 'break' }
  /** A boss (mechanics.phase2BelowPct) entered phase 2: the view's awakening moment. */
  | { type: 'BossPhaseChanged'; uid: number; monsterId: string; phase: 2 }
  /** After RunEnded, for every finished run: the currency it banks (the app layer adds it to the profile). */
  | { type: 'RunReward'; shards: number; breakdown: RunRewardBreakdown };

/** How a run's currency was worked out: (laps x perLap + winBonus) x multiplier, rounded. */
export interface RunRewardBreakdown {
  laps: number;
  perLap: number;
  /** 0 on a loss. */
  winBonus: number;
  multiplier: number;
}

