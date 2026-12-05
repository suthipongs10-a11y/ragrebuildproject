import { z } from 'zod';
import { ContentError } from './content';
import bargainsJson from './spire/bargains.json';
import diceJson from './spire/dice.json';
import enemiesJson from './spire/enemies.json';
import eventsJson from './spire/events.json';
import heroesJson from './spire/heroes.json';
import itemsJson from './spire/items.json';
import relicsJson from './spire/relics.json';
import rulesJson from './spire/rules.json';
import zonesJson from './spire/zones.json';
import {
  ITEM_RARITIES, bargainSchema, dieSchema, heroSchema, itemSchema, spireEnemySchema, spireEventSchema, spireRelicSchema, spireRulesSchema, zoneSchema,
  type BargainDef, type DieDef, type HeroDef, type ItemDef, type SpireEnemyDef, type SpireEventDef, type SpireRelicDef, type SpireRules, type ZoneDef,
} from './spireSchema';

/** Everything the Spire mode's sim needs, validated and indexed by id. */
export interface SpireContent {
  rules: SpireRules;
  heroes: Record<string, HeroDef>;
  dice: Record<string, DieDef>;
  enemies: Record<string, SpireEnemyDef>;
  /** zones[0] is zone 1. */
  zones: ZoneDef[];
  relics: Record<string, SpireRelicDef>;
  bargains: BargainDef[];
  events: SpireEventDef[];
  /** What enemies drop; each hero holds one. */
  items: Record<string, ItemDef>;
}

/** Items that only carry team-wide relic bonuses stay a small minority: items are meant to be about dice. */
const MAX_TEAM_MOD_ITEMS = 4;

export interface RawSpireContent {
  rules: unknown; heroes: unknown; dice: unknown; enemies: unknown; zones: unknown; relics: unknown; bargains: unknown; events: unknown; items: unknown;
}

export function parseSpireContent(raw: RawSpireContent): SpireContent {
  const problems: string[] = [];
  const parse = <T>(file: string, schema: z.ZodType<T>, value: unknown, fallback: T): T => {
    const result = schema.safeParse(value);
    if (result.success) return result.data;
    for (const issue of result.error.issues) problems.push(`spire/${file}: ${issue.path.join('.')} ${issue.message}`);
    return fallback;
  };
  const index = <T extends { id: string }>(file: string, list: T[]): Record<string, T> => {
    const out: Record<string, T> = {};
    for (const item of list) {
      if (item.id in out) problems.push(`spire/${file}: duplicate id "${item.id}"`);
      out[item.id] = item;
    }
    return out;
  };
  const rules = parse('rules.json', spireRulesSchema, raw.rules, null as unknown as SpireRules);
  const heroes = index('heroes.json', parse('heroes.json', z.array(heroSchema), raw.heroes, []));
  const dice = index('dice.json', parse('dice.json', z.array(dieSchema), raw.dice, []));
  const enemies = index('enemies.json', parse('enemies.json', z.array(spireEnemySchema), raw.enemies, []));
  const zones = parse('zones.json', z.array(zoneSchema), raw.zones, []);
  const relics = index('relics.json', parse('relics.json', z.array(spireRelicSchema), raw.relics, []));
  const bargains = parse('bargains.json', z.array(bargainSchema), raw.bargains, []);
  const events = parse('events.json', z.array(spireEventSchema), raw.events, []);
  const items = index('items.json', parse('items.json', z.array(itemSchema), raw.items, []));
  if (problems.length > 0 || !rules) throw new ContentError(problems);

  const need = (file: string, what: string, table: Record<string, unknown>, ref: string): void => {
    if (!(ref in table)) problems.push(`spire/${file}: unknown ${what} "${ref}"`);
  };
  if (!('bone' in dice)) problems.push('spire/dice.json: the starting die "bone" is required');
  if (zones.length * rules.zoneLength !== rules.floors) problems.push('spire/zones.json: zones x zoneLength must equal floors');
  if (Object.keys(heroes).length < rules.teamStart) problems.push('spire/heroes.json: fewer heroes than the starting team');
  zones.forEach((zone, i) => {
    if (zone.zone !== i + 1) problems.push(`spire/zones.json: entry ${i} should be zone ${i + 1}`);
    for (const enemyId of [...zone.waves.flat(), ...zone.elite, ...zone.boss]) need('zones.json', 'enemy', enemies, enemyId);
    for (const dieId of zone.dice) need('zones.json', 'die', dice, dieId);
  });
  for (const event of events) if (event.effect.die) need('events.json', 'die', dice, event.effect.die);
  for (const rarity of ITEM_RARITIES) {
    if (!Object.values(items).some((item) => item.rarity === rarity)) problems.push(`spire/items.json: no ${rarity} item`);
  }
  for (const [rank, table] of Object.entries(rules.loot.weights)) {
    if (table.length !== zones.length) problems.push(`spire/rules.json: loot.weights.${rank} needs one entry per zone`);
  }
  for (const item of Object.values(items)) {
    for (const effect of item.effects) if (effect.kind === 'faceAs' && effect.face === effect.as) problems.push(`spire/items.json: ${item.id} turns a ${effect.face} into itself`);
  }
  const modItems = Object.values(items).filter((item) => item.effects.some((effect) => effect.kind === 'teamMods')).length;
  if (modItems > MAX_TEAM_MOD_ITEMS) problems.push(`spire/items.json: ${modItems} items carry team mods, at most ${MAX_TEAM_MOD_ITEMS}`);
  if (problems.length > 0) throw new ContentError(problems);
  return { rules, heroes, dice, enemies, zones, relics, bargains, events, items };
}

export const RAW_SPIRE_CONTENT: RawSpireContent = {
  rules: rulesJson, heroes: heroesJson, dice: diceJson, enemies: enemiesJson, zones: zonesJson, relics: relicsJson, bargains: bargainsJson, events: eventsJson, items: itemsJson,
};

export function loadSpireContent(): SpireContent {
  return parseSpireContent(RAW_SPIRE_CONTENT);
}
