import { z } from 'zod';
import { ContentError } from './content';
import bargainsJson from './spire/bargains.json';
import diceJson from './spire/dice.json';
import enemiesJson from './spire/enemies.json';
import eventsJson from './spire/events.json';
import heroesJson from './spire/heroes.json';
import relicsJson from './spire/relics.json';
import rulesJson from './spire/rules.json';
import zonesJson from './spire/zones.json';
import {
  bargainSchema, dieSchema, heroSchema, spireEnemySchema, spireEventSchema, spireRelicSchema, spireRulesSchema, zoneSchema,
  type BargainDef, type DieDef, type HeroDef, type SpireEnemyDef, type SpireEventDef, type SpireRelicDef, type SpireRules, type ZoneDef,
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
}

export interface RawSpireContent {
  rules: unknown; heroes: unknown; dice: unknown; enemies: unknown; zones: unknown; relics: unknown; bargains: unknown; events: unknown;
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
  if (problems.length > 0) throw new ContentError(problems);
  return { rules, heroes, dice, enemies, zones, relics, bargains, events };
}

export const RAW_SPIRE_CONTENT: RawSpireContent = {
  rules: rulesJson, heroes: heroesJson, dice: diceJson, enemies: enemiesJson, zones: zonesJson, relics: relicsJson, bargains: bargainsJson, events: eventsJson,
};

export function loadSpireContent(): SpireContent {
  return parseSpireContent(RAW_SPIRE_CONTENT);
}
