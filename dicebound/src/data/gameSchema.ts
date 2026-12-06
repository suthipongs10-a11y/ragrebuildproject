import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** Passive bonuses. Synergy tiers, relics and leaders all speak this one vocabulary. */
export const modsSchema = z
  .object({
    teamAtkPct: z.number(), teamHpPct: z.number(), healPct: z.number(), goldPct: z.number(), teamArmor: z.number(), thorns: z.number(),
    rerollsPerLap: z.number(), forceDicePerGate: z.number(), upgradeDiscountPct: z.number(), shopDiscountPct: z.number(),
    critMultiplierBonus: z.number(), luckPct: z.number(), enemyHpPct: z.number(), xpBonus: z.number(), tileGoldFlat: z.number(), lapInterestPct: z.number(),
    enemyAtkPct: z.number(), hazardCount: z.number(), startGold: z.number(), hearts: z.number(),
  })
  .partial()
  .strict();
export type Mods = z.infer<typeof modsSchema>;
export type ModKey = keyof Mods;

/** Something that happens once, right now. Tiles, fate cards, shop items, relic pickups and die faces all use these. */
export const instantSchema = z.object({
  kind: z.enum(['gold', 'heal_pct', 'damage_pct', 'team_atk_pct', 'team_shield', 'enemy_atk_pct', 'force_die', 'reroll', 'xp_all', 'poison_all']),
  value: z.number(),
});
export type Instant = z.infer<typeof instantSchema>;

/** Unit rarity levels, lowest first: a unit's rarity only ever moves up this list. */
export const RARITIES = ['common', 'advanced', 'rare', 'legendary', 'mythic'] as const;
export const raritySchema = z.enum(RARITIES);
export type Rarity = z.infer<typeof raritySchema>;

const PERCENT_TOTAL = 100;
const WEIGHT_TOLERANCE = 1e-6;

/** Every level must be listed, so a lookup by rarity can never miss. */
const rarityRulesSchema = z.object({
  /** Bonus a unit of each rarity has on top of its tier stats. */
  bonus: z.record(raritySchema, z.object({ hpPct: z.number().nonnegative(), atkPct: z.number().nonnegative() })),
  /** Chance (percent, summing to 100) of each rarity, by the recruit tile's stars. */
  weightsByStars: z.array(z.record(raritySchema, z.number().nonnegative())).min(1),
  /** An omen of `from` landing on a unit that already is `from` lifts it to `to`: the top level is earned, not rolled. */
  awaken: z.object({ from: raritySchema, to: raritySchema }),
});

/** Patterns in the last few die values the pawn actually moved with. */
const rollCombosSchema = z.object({
  /** Moves remembered; a triple or a straight needs this many in a row (a pair needs two). */
  history: z.number().int().min(3),
  /** A pair multiplies what the landed tile gives. */
  pairMultiplier: z.number().positive(),
  /** A straight shields every living unit for this share of its max HP. */
  straightShieldShare: z.number().positive().max(1),
  /** A triple pays this much gold (raised by gold bonuses like tile gold). */
  tripleGold: z.number().int().nonnegative(),
  /** A triple lifts the landing's omen this many rarity levels, never past the highest rollable one. */
  tripleOmenSteps: z.number().int().nonnegative(),
});

/** Tile effect kinds the code knows how to arc into a neighbour; anything else stops an arc. */
export const CHAINABLE_KINDS = ['recruit', 'xp_all', 'gold', 'heal_pct', 'team_atk_pct', 'team_shield'] as const;
export type ChainableKind = (typeof CHAINABLE_KINDS)[number];

/** A landing arcs along the ring, hop by hop, into the nearest tiles of the same tile type. */
const chainSchema = z.object({
  maxLinksPerSide: z.number().int().nonnegative(),
  /** How many steps a hop may jump, over any tiles but the gate, to the next tile of the same type. */
  reach: z.number().int().positive(),
  /** Share of a linked tile's own value it gives, by hop number (1st, 2nd, ...). */
  shares: z.array(z.number().positive().max(1)),
  /** Which effect kinds chain at all. */
  kinds: z.array(z.enum(CHAINABLE_KINDS)),
});

/** Skill gauges: every actor fills at these rates (a normal action / each hit taken); each skill sets its own gauge size. Levels run 1..maxLevel. */
const skillRulesSchema = z.object({ maxLevel: z.number().int().min(1), chargeOnAct: z.number().int().nonnegative(), chargeOnHurt: z.number().int().nonnegative() });

export const rulesSchema = z.object({
  rarity: rarityRulesSchema,
  skills: skillRulesSchema,
  rollCombos: rollCombosSchema,
  chain: chainSchema,
  startingLeader: id,
  rewardOptions: z.number().int().positive(),
  shopOffers: z.number().int().positive(),
  /** Price cut at a 1/2/3-star bazaar. */
  shopDiscountByStars: z.array(z.number().nonnegative()),
  /** Chance (percent) that a fate card is a good one, by the Fate Deck's stars. */
  fateGoodChanceByStars: z.array(z.number().min(0).max(100)),
  lapInterestCap: z.number().int().nonnegative(),
  maxDiscountPct: z.number().min(0).max(100),
  /** Enemies on the field at once; summons and splits stop at this. */
  maxEnemies: z.number().int().positive(),
  poisonMax: z.number().int().positive(),
  /** Price of each extra reroll bought in one lap, in order; the last price repeats. */
  paidRerollCosts: z.array(z.number().int().positive()).min(1),
  /** The pot that Devil's Dice pays out: it starts here and takes a share of all gold spent. */
  jackpot: z.object({ start: z.number().int().nonnegative(), sharePct: z.number().min(0).max(100) }),
  /** Gold options at the camp after a won gate. */
  camp: z.object({
    rewardRerollCosts: z.array(z.number().int().positive()).min(1),
    secondRewardCost: z.number().int().positive(),
    heartCost: z.number().int().positive(),
  }),
  hearts: z.number().int().positive(),
  teamMax: z.number().int().positive(),
  tileReviveShare: z.number().positive().max(1),
  die: z.object({
    min: z.number().int(),
    max: z.number().int(),
    critFace: z.number().int(),
    critMultiplier: z.number().positive(),
    forcedDieCanCrit: z.boolean(),
  }),
  rerollsPerLap: z.number().int().nonnegative(),
  startForceDice: z.number().int().nonnegative(),
  forceDicePerGateWon: z.number().int().nonnegative(),
  startGold: z.number().int().nonnegative(),
  battleRoundsPerTurn: z.number().int().positive(),
  gateMaxRounds: z.number().int().positive(),
  maxStars: z.number().int().positive(),
  /** Cost to go from star n to n+1; length = maxStars - 1. */
  upgradeCosts: z.array(z.number().int().positive()),
  /** XP a unit needs to be at tier n+1; length = number of tiers. */
  unitXpForTier: z.array(z.number().int().nonnegative()),
  minDamage: z.number().int().nonnegative(),
  startingBoard: id,
  startingUnits: z.array(id),
}).superRefine((rules, ctx) => {
  if (rules.chain.shares.length < rules.chain.maxLinksPerSide) ctx.addIssue({ code: 'custom', path: ['chain', 'shares'], message: 'needs a share for every link up to maxLinksPerSide' });
  if (rules.rarity.weightsByStars.length !== rules.maxStars) ctx.addIssue({ code: 'custom', path: ['rarity', 'weightsByStars'], message: 'needs maxStars entries' });
  rules.rarity.weightsByStars.forEach((weights, i) => {
    const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
    if (Math.abs(total - PERCENT_TOTAL) > WEIGHT_TOLERANCE) ctx.addIssue({ code: 'custom', path: ['rarity', 'weightsByStars', i], message: `weights sum to ${total}, not 100` });
  });
});

/** Skill targets seen from the caster. `foe_front`: whom a plain attack would hit (a taunt pulls it); `foe_rest`: foes the first damage missed. */
const allyTarget = z.enum(['self', 'ally_all']);
const foeTarget = z.enum(['foe_front', 'foe_back', 'foe_all', 'foe_most_hp', 'foe_rest']);
const [damageFx, healFx] = [z.object({ kind: z.literal('damage'), target: foeTarget, atkPct: z.number().positive() }), z.object({ kind: z.literal('heal'), target: allyTarget, maxHpPct: z.number().positive() })];
/** Skill building blocks, each one an existing battle mechanic; percentages scale with the skill level. Units and monsters own different ones. */
const unitSkillEffect = z.discriminatedUnion('kind', [
  damageFx, healFx,
  z.object({ kind: z.literal('shield'), target: allyTarget, maxHpPct: z.number().positive() }),
  /** Cleanse washes poison off every living ally; taunt draws the next `attacks` single-target enemy attacks this turn. */
  z.object({ kind: z.literal('cleanse') }),
  z.object({ kind: z.literal('taunt'), attacks: z.number().int().positive() }),
]);
/** Enrage is the existing once-per-monster enrage, at this attack bonus. */
const monsterSkillEffect = z.discriminatedUnion('kind', [
  damageFx, healFx,
  z.object({ kind: z.literal('poison'), target: foeTarget, stacks: z.number().int().positive() }),
  z.object({ kind: z.literal('enrage'), target: allyTarget, atkPct: z.number().positive() }),
]);
export type SkillEffect = z.infer<typeof unitSkillEffect> | z.infer<typeof monsterSkillEffect>;
const skillBase = {
  /** Locale key stem: `skill.<id>.name` / `.desc`. Monsters may share an id (each keeps its own numbers). */
  id,
  /** Gauge size: the skill fires on the caster's first action with this much charge. */
  charge: z.number().int().positive(),
  /** 'hurt' holds a full gauge until a heal has someone to heal (or a cleanse someone poisoned). */
  castWhen: z.enum(['always', 'hurt']).default('always'),
};
/** A class skill: `powerByLevel` multiplies every percentage (index 0 = level 1); a legendary caster adds `legendary`, a mythic one `mythic` instead. */
export const unitSkillSchema = z.object({
  ...skillBase,
  effects: z.array(unitSkillEffect).min(1),
  powerByLevel: z.array(z.number().positive()).min(1),
  legendary: z.array(unitSkillEffect),
  mythic: z.array(unitSkillEffect),
});
export const monsterSkillSchema = z.object({ ...skillBase, effects: z.array(monsterSkillEffect).min(1) });
export type UnitSkillDef = z.infer<typeof unitSkillSchema>;
export type MonsterSkillDef = z.infer<typeof monsterSkillSchema>;
export type SkillDef = UnitSkillDef | MonsterSkillDef;

const unitTier = z.object({ hp: z.number().positive(), atk: z.number().nonnegative(), armor: z.number().nonnegative(), heal: z.number().positive().optional() });
export const unitSchema = z.object({
  id,
  /** Asset id prefix: frames are `<sprite>_t<tier>_<pose>`. */
  sprite: id,
  /** Formation slot: lower rows stand in front and get hit first. */
  row: z.number().int().nonnegative(),
  role: z.enum(['melee', 'backline', 'aoe', 'healer']),
  aoeShare: z.number().positive().max(1).optional(),
  /** Signature skill, cast automatically when the gauge is full. */
  skill: unitSkillSchema.optional(),
  tiers: z.array(unitTier).min(1),
});

export const monsterSchema = z.object({
  id,
  /** Asset id prefix: frames are `<sprite>_<pose>`. */
  sprite: id,
  act: z.number().int().positive(),
  hp: z.number().positive(),
  atk: z.number().nonnegative(),
  armor: z.number().nonnegative(),
  gold: z.number().int().nonnegative(),
  traits: z.array(z.enum(['flying', 'thief', 'elite', 'boss'])),
  stealGold: z.number().int().positive().optional(),
  /** Bosses telegraph for one round, then hit the whole team. */
  special: z.object({ period: z.number().int().min(2), damageMultiplier: z.number().positive(), poison: z.number().int().positive().optional() }).optional(),
  /** Poison stacks added to whoever this monster hits. A stack deals 1 damage per round and then fades by one. */
  poison: z.number().int().positive().optional(),
  /** Heals the most hurt ally for this much instead of attacking. */
  healAllies: z.number().positive().optional(),
  /** Calls a helper every `every` rounds while fewer than `max` of them are alive. */
  summon: z.object({ monster: id, every: z.number().int().positive(), max: z.number().int().positive() }).optional(),
  onDeath: z.object({ spawn: z.array(id).optional(), explode: z.number().positive().optional() }).optional(),
  /** Hits harder once its HP drops below a share. */
  enrage: z.object({ belowPct: z.number().min(1).max(99), atkPct: z.number().positive() }).optional(),
  /** Cast when its gauge is full; a boss's special still runs on its own cycle. */
  skill: monsterSkillSchema.optional(),
});

const values = z.array(z.number().nonnegative());
export const tileEffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('none') }),
  z.object({ kind: z.literal('recruit'), unit: id, values }),
  z.object({ kind: z.literal('team_atk_pct'), values }),
  z.object({ kind: z.literal('team_shield'), values }),
  z.object({ kind: z.literal('gold'), values }),
  z.object({ kind: z.literal('heal_pct'), values }),
  z.object({ kind: z.literal('damage_pct'), values }),
  z.object({ kind: z.literal('enemy_atk_pct'), values }),
  z.object({ kind: z.literal('xp_all'), values }),
  z.object({ kind: z.literal('force_die'), values }),
  z.object({ kind: z.literal('shop'), values }),
  z.object({ kind: z.literal('fate'), values }),
  z.object({ kind: z.literal('gamble'), winChance: z.number().min(0).max(1), values, loseGold: z.number().int().nonnegative() }),
]);
export const tileSchema = z.object({
  id,
  /** Asset id of the tile picture (assets/manifest.json). */
  icon: id,
  type: z.enum(['gate', 'recruit', 'buff', 'economy', 'heal', 'risk']),
  upgradable: z.boolean(),
  /** Can be offered as a gate reward. */
  reward: z.boolean(),
  effect: tileEffectSchema,
});

export const boardSchema = z.object({ id, tiles: z.array(id).min(2) });

export const synergySchema = z.object({
  id,
  icon: id,
  tiles: z.tuple([id, id]),
  /** tiers[0] needs both tiles at 2 stars, tiers[1] at 3 stars, and so on. */
  tiers: z.array(modsSchema).min(1),
});

export const wavePoolSchema = z.object({ id, waves: z.array(z.array(id).min(1)).min(1) });

export const lapSchema = z.object({
  lap: z.number().int().positive(),
  act: z.number().int().positive(),
  /** Picks the board and backdrop art: `board_<theme>` and `bg_<theme>`. */
  theme: id,
  wavePool: id,
  /** Multiplies enemy HP and attack: the sawtooth difficulty curve (CLAUDE.md §5). */
  enemyScale: z.number().positive(),
  gate: z.object({ kind: z.enum(['elite', 'boss']), monsters: z.array(id).min(1) }),
  /** Dangerous ground laid over random tiles when the lap begins. */
  hazard: z.object({ kind: id, count: z.number().int().positive() }).optional(),
});

export const hazardSchema = z.object({
  id,
  icon: id,
  /** The tile underneath gives nothing while the hazard lies on it. */
  blocksTile: z.boolean(),
  instants: z.array(instantSchema).min(1),
});
export type HazardDef = z.infer<typeof hazardSchema>;

export const leaderSchema = z.object({ id, icon: id, pawn: id, portrait: id, startingUnits: z.array(id), mods: modsSchema });

export const relicSchema = z.object({
  id,
  icon: id,
  mods: modsSchema,
  onPickup: z.array(instantSchema).optional(),
  /** Each one cancels a heart loss from a team wipe. */
  wipeShields: z.number().int().positive().optional(),
});

export const faceSchema = z.object({
  id,
  icon: id,
  effect: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('crit') }),
    z.object({ kind: z.literal('warp') }),
    z.object({ kind: z.literal('double_tile') }),
    z.object({ kind: z.literal('instants'), instants: z.array(instantSchema).min(1) }),
  ]),
});

export const shopItemSchema = z.object({
  id,
  icon: id,
  cost: z.number().int().positive(),
  effect: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('instant'), instant: instantSchema }),
    z.object({ kind: z.literal('relic') }),
    /** +1 skill level for a class on the team, chosen when the bazaar opens. */
    z.object({ kind: z.literal('skill_scroll') }),
  ]),
});

export const fateSchema = z.object({ id, good: z.boolean(), instant: instantSchema });

/** Ascension: each level adds one more handicap on top of all the lower ones. */
export const ascensionSchema = z.object({ level: z.number().int().positive(), mods: modsSchema });

/** Meta progression unlocks options, never raw power (CLAUDE.md §5). */
export const unlockSchema = z.object({
  id,
  kind: z.enum(['leader', 'tile', 'face', 'board']),
  target: id,
  condition: z.discriminatedUnion('type', [
    z.object({ type: z.literal('reach_lap'), lap: z.number().int().positive() }),
    z.object({ type: z.literal('wins'), count: z.number().int().positive() }),
  ]),
});

export type AscensionDef = z.infer<typeof ascensionSchema>;
export type UnlockDef = z.infer<typeof unlockSchema>;
export type LeaderDef = z.infer<typeof leaderSchema>;
export type RelicDef = z.infer<typeof relicSchema>;
export type FaceDef = z.infer<typeof faceSchema>;
export type ShopItemDef = z.infer<typeof shopItemSchema>;
export type FateDef = z.infer<typeof fateSchema>;
export type Rules = z.infer<typeof rulesSchema>;
export type UnitDef = z.infer<typeof unitSchema>;
export type MonsterDef = z.infer<typeof monsterSchema>;
export type TileDef = z.infer<typeof tileSchema>;
export type TileEffect = z.infer<typeof tileEffectSchema>;
export type BoardDef = z.infer<typeof boardSchema>;
export type SynergyDef = z.infer<typeof synergySchema>;
export type WavePoolDef = z.infer<typeof wavePoolSchema>;
export type LapDef = z.infer<typeof lapSchema>;
