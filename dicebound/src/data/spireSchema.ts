import { z } from 'zod';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/, 'ids are snake_case');

/** What a die must show to be placed in a skill slot. `pair` takes two dice of the same value. */
export const slotRuleSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('any') }),
  z.object({ kind: z.literal('min'), n: z.number().int() }),
  z.object({ kind: z.literal('max'), n: z.number().int() }),
  z.object({ kind: z.literal('exact'), n: z.number().int() }),
  z.object({ kind: z.literal('even') }),
  z.object({ kind: z.literal('odd') }),
  z.object({ kind: z.literal('pair') }),
]);

/** Amounts are `base + perPip * pips`, then scaled by slot level and the turn's combo. */
export const slotEffectSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('damage'), target: z.enum(['front', 'back', 'all']), base: z.number(), perPip: z.number() }),
  z.object({ kind: z.literal('shield'), base: z.number(), perPip: z.number() }),
  z.object({ kind: z.literal('heal'), scope: z.enum(['lowest', 'team']), base: z.number(), perPip: z.number() }),
  z.object({ kind: z.literal('poison'), base: z.number(), perPip: z.number() }),
  z.object({ kind: z.literal('gold'), base: z.number(), perPip: z.number() }),
  z.object({ kind: z.literal('weaken'), pct: z.number().positive() }),
  z.object({ kind: z.literal('combo'), add: z.number().positive() }),
  z.object({ kind: z.literal('reroll'), count: z.number().int().positive() }),
]);

export const heroSchema = z.object({
  id,
  /** Frames are `<sprite>_<pose>`. */
  sprite: id,
  portrait: id,
  hp: z.number().positive(),
  /** `flip`: once a turn, turn one die over (a 2 becomes a 5). */
  passive: z.enum(['flip']).optional(),
  slots: z.array(z.object({ id, rule: slotRuleSchema, effects: z.array(slotEffectSchema).min(1) })).min(1),
});

export const dieSchema = z.object({
  id,
  blank: id,
  /** 0 is the skull face of a cursed die. */
  faces: z.array(z.number().int().min(0).max(6)).length(6),
  /** Gone for the rest of the run if it is locked or stolen. */
  fragile: z.boolean().optional(),
  skullDamage: z.number().positive().optional(),
  goldPerPip: z.number().positive().optional(),
  /** Rolls one bonus die this turn when it matches another die. */
  echo: z.boolean().optional(),
});

export const intentSchema = z.object({
  kind: z.enum(['attack', 'attack_all', 'defend', 'heal', 'buff', 'lock_low', 'steal', 'dim', 'reroll_high', 'seal_slot', 'charge', 'explode', 'windup']),
  value: z.number().optional(),
});

export const spireEnemySchema = z.object({
  id,
  sprite: id,
  zone: z.number().int().positive(),
  hp: z.number().positive(),
  atk: z.number().nonnegative(),
  gold: z.number().int().nonnegative(),
  rank: z.enum(['elite', 'boss']).optional(),
  passive: z.enum(['armored_low', 'shield_from_unused', 'reflect_odd', 'flying']).optional(),
  /** A boss's house rule, announced before the fight. */
  rule: z.enum(['snake_eyes', 'lock_highest', 'shifting']).optional(),
  /** What it does each turn, in a loop. Shown to the player before they place dice. */
  pattern: z.array(intentSchema).min(1),
});

export const zoneSchema = z.object({
  zone: z.number().int().positive(),
  theme: id,
  waves: z.array(z.array(id).min(1)).min(1),
  elite: z.array(id).min(1),
  boss: z.array(id).min(1),
  /** Die types this zone can hand out. */
  dice: z.array(id).min(1),
});

export const spireModsSchema = z
  .object({
    dmgPct: z.number(), shieldPct: z.number(), healPct: z.number(), goldPct: z.number(), maxHpPct: z.number(),
    freeRerolls: z.number(), comboAdd: z.number(), startShield: z.number(), overdrivePct: z.number(), bloodCostCutPct: z.number(),
  })
  .partial()
  .strict();
export const spireRelicSchema = z.object({ id, icon: id, mods: spireModsSchema });

export const ITEM_RARITIES = ['common', 'rare', 'legendary'] as const;
export const itemRaritySchema = z.enum(ITEM_RARITIES);

/** What a hero's one item does. Everything applies to the holder's own slots and dice, and only while the holder stands. */
export const itemEffectSchema = z.discriminatedUnion('kind', [
  /** A die showing `face` in the holder's slots counts as `as` pips. */
  z.object({ kind: z.literal('faceAs'), face: z.number().int().min(1).max(6), as: z.number().int().min(1).max(12) }),
  /** Each of the holder's firing slots counts `add` extra pips. */
  z.object({ kind: z.literal('pips'), add: z.number().int().positive() }),
  /** The holder's damage +pct. */
  z.object({ kind: z.literal('damagePct'), pct: z.number().positive() }),
  /** Each die of that kind in a firing holder slot gives `amount` team shield, or heals the most hurt hero. */
  z.object({ kind: z.literal('onDie'), match: z.enum(['even', 'odd', 'six']), gain: z.enum(['shield', 'heal']), amount: z.number().positive() }),
  /** When the turn has a combo, everything the holder's slots do +pct. */
  z.object({ kind: z.literal('comboPct'), pct: z.number().positive() }),
  /** The holder's slots fire twice during the first `turns` turns of each fight. */
  z.object({ kind: z.literal('opener'), turns: z.number().int().positive() }),
  /** Gold for every die in a firing holder slot. */
  z.object({ kind: z.literal('goldPerDie'), gold: z.number().int().positive() }),
  /** Team-wide relic bonuses while the holder stands. Max HP is left out: it would change as heroes fall. */
  z.object({ kind: z.literal('teamMods'), mods: spireModsSchema.omit({ maxHpPct: true }) }),
]);

export const itemSchema = z.object({
  id,
  rarity: itemRaritySchema,
  icon: id,
  /** Gold for selling it, or for the old item when another replaces it. */
  sell: z.number().int().nonnegative(),
  effects: z.array(itemEffectSchema).min(1),
});

const rarityWeightsSchema = z
  .object({ common: z.number().nonnegative(), rare: z.number().nonnegative(), legendary: z.number().nonnegative() })
  .refine((w) => w.common + w.rare + w.legendary > 0, 'weights must not all be zero');
const share = z.number().min(0).max(1);

export const bargainSchema = z.object({
  id,
  effect: z.object({ bossHpPct: z.number().optional(), bossAtkPct: z.number().optional(), noFreeRerolls: z.boolean().optional() }),
  reward: z.enum(['relic', 'die', 'gold']),
});

export const spireEventSchema = z.object({
  id,
  good: z.boolean(),
  effect: z.object({ kind: z.enum(['gold', 'heal_pct', 'damage_pct', 'upgrade', 'die']), value: z.number(), die: id.optional() }),
});

export const spireRulesSchema = z.object({
  floors: z.number().int().positive(),
  zoneLength: z.number().int().positive(),
  hearts: z.number().int().positive(),
  teamStart: z.number().int().positive(),
  teamMax: z.number().int().positive(),
  startDice: z.number().int().positive(),
  maxDice: z.number().int().positive(),
  startGold: z.number().int().nonnegative(),
  freeRerolls: z.number().int().nonnegative(),
  /** Team HP lost (percent of each hero's max) for the 1st, 2nd... paid reroll in a turn; the last repeats. */
  bloodRerollPct: z.array(z.number().positive()).min(1),
  unusedDieShieldShare: z.number().nonnegative(),
  slotLevelBonus: z.number().nonnegative(),
  maxSlotLevel: z.number().int().positive(),
  overdriveNeeded: z.number().positive(),
  reviveHpShare: z.number().positive().max(1),
  /** HP a hero who fell during a won fight gets back up with. */
  fallenReviveShare: z.number().positive().max(1),
  enemyGrowthPerFloor: z.number().nonnegative(),
  maxTurns: z.number().int().positive(),
  /** Gold multiplier by fights won in a row without resting; the last value repeats. */
  momentum: z.array(z.number().positive()).min(1),
  rewardGold: z.number().int().nonnegative(),
  bossGold: z.number().int().nonnegative(),
  shrineHealShare: z.number().positive().max(1),
  /** Best first: the first combo a turn's dice satisfy is the one that counts. */
  combos: z.array(z.object({ id, mult: z.number().min(1) })).min(1),
  doorWeights: z.record(z.enum(['fight', 'treasure', 'shop', 'shrine', 'mystery', 'elite']), z.number().nonnegative()),
  shop: z.array(z.object({ id: z.enum(['potion', 'die', 'upgrade', 'relic']), cost: z.number().int().positive() })).min(1),
  /** Which floor of each zone always holds that zone's elite. */
  eliteFloorInZone: z.number().int().positive(),
  /** Dice at or below this do nothing to an armoured enemy. */
  armoredLowMax: z.number().int(),
  shieldPerUnusedDie: z.number().nonnegative(),
  reflectDamage: z.number().nonnegative(),
  snakeEyesFace: z.number().int().min(1).max(6),
  maxBargains: z.number().int().nonnegative(),
  healRewardShare: z.number().positive().max(1),
  potionHealShare: z.number().positive().max(1),
  bargainGold: z.number().int().nonnegative(),
  treasureGold: z.number().int().nonnegative(),
  doorsShown: z.number().int().positive(),
  rewardsShown: z.number().int().positive(),
  gambleWinFrom: z.number().int().min(1).max(6),
  loot: z.object({
    /** Most items one fight can drop. */
    maxPerFight: z.number().int().nonnegative(),
    /** Chance a dying enemy of each rank drops an item. */
    chance: z.object({ normal: share, elite: share, boss: share }),
    /** Rarity odds per enemy rank, one entry per zone. */
    weights: z.object({ normal: z.array(rarityWeightsSchema).min(1), elite: z.array(rarityWeightsSchema).min(1), boss: z.array(rarityWeightsSchema).min(1) }),
  }),
});

export type SlotRule = z.infer<typeof slotRuleSchema>;
export type SlotEffect = z.infer<typeof slotEffectSchema>;
export type HeroDef = z.infer<typeof heroSchema>;
export type DieDef = z.infer<typeof dieSchema>;
export type Intent = z.infer<typeof intentSchema>;
export type SpireEnemyDef = z.infer<typeof spireEnemySchema>;
export type ZoneDef = z.infer<typeof zoneSchema>;
export type SpireMods = z.infer<typeof spireModsSchema>;
export type SpireModKey = keyof SpireMods;
export type SpireRelicDef = z.infer<typeof spireRelicSchema>;
export type ItemRarity = z.infer<typeof itemRaritySchema>;
export type ItemEffect = z.infer<typeof itemEffectSchema>;
export type ItemDef = z.infer<typeof itemSchema>;
export type BargainDef = z.infer<typeof bargainSchema>;
export type SpireEventDef = z.infer<typeof spireEventSchema>;
export type SpireRules = z.infer<typeof spireRulesSchema>;
