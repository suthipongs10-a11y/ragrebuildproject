// Validates everything under src/data against its schema. Run by `npm run check`.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ContentError, loadContent } from '../src/data/content';
import { loadSpireContent } from '../src/data/spireContent';
import { DEFAULT_LOCALE, LOCALES } from '../src/data/locales';
import { localeSchema, type LocaleTable } from '../src/data/schema';
import { RARITIES } from '../src/data/gameSchema';
import { ITEM_SLOTS, ITEM_STATS } from '../src/data/itemSchema';
import { charmParams } from '../src/data/charmSchema';
import { PATH_ROLES } from '../src/data/pathSchema';
import { synergyNumbers, tierCard, traitNumbers } from '../src/sim/paths';
import { PATH_TIERS } from '../src/sim/pathTypes';

const errors: string[] = [];

const locales = new Map<string, LocaleTable>();
for (const locale of LOCALES) {
  const parsed = localeSchema.safeParse(locale.table);
  if (parsed.success) locales.set(locale.id, parsed.data);
  else errors.push(`locales/${locale.id}.json: ${parsed.error.message}`);
}

const reference = locales.get(DEFAULT_LOCALE);
if (reference) {
  for (const [id, table] of locales) {
    for (const [key, english] of Object.entries(reference)) {
      const text = table[key];
      if (text === undefined) {
        errors.push(`locales/${id}.json: missing key "${key}"`);
        continue;
      }
      // A translation that drops or renames {placeholders} would show raw braces in the game.
      const need = [...english.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
      const got = [...text.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort().join();
      if (need !== got) errors.push(`locales/${id}.json: "${key}" has placeholders ${got || 'none'}, expected ${need || 'none'}`);
    }
    for (const key of Object.keys(table)) {
      if (!(key in reference)) errors.push(`locales/${id}.json: unknown key "${key}"`);
    }
  }
}

let gameSummary = '';
try {
  const content = loadContent();
  const assetIds = new Set(Object.keys((JSON.parse(readFileSync(fileURLToPath(new URL('../assets/manifest.json', import.meta.url)), 'utf8')) as { frames: object }).frames));
  const named: Array<[string, string[]]> = [
    ['unit', Object.keys(content.units)],
    ['monster', Object.keys(content.monsters)],
    ['tile', Object.keys(content.tiles)],
    ['synergy', content.synergies.map((s) => s.id)],
    ['leader', Object.keys(content.leaders)],
    ['relic', Object.keys(content.relics)],
    ['face', Object.keys(content.faces)],
    ['shop', Object.keys(content.shopItems)],
    ['fate', content.fates.map((f) => f.id)],
    ['item', Object.keys(content.itemBases)],
    ['affix', Object.keys(content.affixes)],
  ];
  for (const [kind, ids] of named) {
    for (const id of ids) if (reference && !(`${kind}.${id}.name` in reference)) errors.push(`locales: missing "${kind}.${id}.name"`);
  }
  // Skills live on their owners (units.json / monsters.json); several monsters may share one skill id.
  const skills = [...Object.values(content.units).flatMap((unit) => unit.skills), ...Object.values(content.monsters).flatMap((monster) => (monster.skill ? [monster.skill] : [])), ...Object.values(content.difficulty.skills)];
  for (const id of new Set(skills.map((skill) => skill.id))) {
    for (const part of ['name', 'desc']) if (reference && !(`skill.${id}.${part}` in reference)) errors.push(`locales: missing "skill.${id}.${part}"`);
  }
  // Boss signature moves (monsters.json `signature`): a name and a description each.
  for (const id of new Set(Object.values(content.monsters).flatMap((monster) => (monster.signature ? [monster.signature.id] : [])))) {
    for (const part of ['name', 'desc']) if (reference && !(`signature.${id}.${part}` in reference)) errors.push(`locales: missing "signature.${id}.${part}"`);
  }
  for (const unit of Object.values(content.units)) {
    for (const skill of unit.skills) if (skill.powerByLevel.length !== content.rules.skills.maxLevel) errors.push(`units.json: ${unit.id} skill ${skill.id} needs ${content.rules.skills.maxLevel} powerByLevel entries`);
  }
  for (const affix of Object.keys(content.affixes)) if (reference && !(`affix.${affix}.desc` in reference)) errors.push(`locales: missing "affix.${affix}.desc"`);
  for (const key of [...ITEM_SLOTS.map((slot) => `slot.${slot}`), ...ITEM_STATS.map((stat) => `stat.${stat}`), ...RARITIES.map((rarity) => `rarity.${rarity}`)]) {
    if (reference && !(key in reference)) errors.push(`locales: missing "${key}"`);
  }
  for (const item of [...Object.values(content.tiles), ...content.synergies, ...Object.values(content.relics), ...Object.values(content.faces), ...Object.values(content.shopItems), ...Object.values(content.itemBases)]) {
    if (!assetIds.has(item.icon)) errors.push(`${item.id}: icon "${item.icon}" is not in assets/manifest.json`);
  }
  // Charms: name + description, every {placeholder} filled from the charm's own numbers, and a real icon.
  for (const charm of Object.values(content.charms)) {
    for (const part of ['name', 'desc']) if (reference && !(`charm.${charm.id}.${part}` in reference)) errors.push(`locales: missing "charm.${charm.id}.${part}"`);
    const params = charmParams(charm);
    for (const [, name] of (reference?.[`charm.${charm.id}.desc`] ?? '').matchAll(/\{(\w+)\}/g)) {
      if (name !== undefined && !(name in params)) errors.push(`locales: "charm.${charm.id}.desc" uses {${name}} but the charm has no such number`);
    }
    if (!assetIds.has(charm.icon)) errors.push(`charm ${charm.id}: icon "${charm.icon}" is not in assets/manifest.json`);
  }
  // Difficulties: names, descriptions and unlock hints; elite traits and run modifiers named and described; modifier icons real.
  const described: string[] = [
    ...Object.keys(content.difficulty.levels).flatMap((id) => [`difficulty.${id}.name`, `difficulty.${id}.desc`, `difficulty.${id}.unlock`]),
    ...Object.keys(content.difficulty.eliteTraits).flatMap((id) => [`elite.${id}.name`, `elite.${id}.desc`]),
    ...Object.keys(content.difficulty.modifiers).flatMap((id) => [`modifier.${id}.name`, `modifier.${id}.desc`]),
    'currency.shards.name',
    ...content.chipTree.branches.map((b) => `chip.branch.${b}`),
    ...content.chipTree.order.flatMap((id) => [`chip.${id}.name`, `chip.${id}.desc`]),
    // Fork sides and loadout options are named and described too.
    ...content.chipTree.order.flatMap((id) => (content.chipTree.byId[id]?.kind === 'fork' ? ['a', 'b'].flatMap((side) => [`chip.${id}.${side}.name`, `chip.${id}.${side}.desc`]) : [])),
    ...Object.keys(content.chipTree.loadouts).flatMap((id) => [`loadout.${id}.name`, `loadout.${id}.desc`]),
    ...content.maps.order.flatMap((id) => [`map.${id}.name`, `map.${id}.desc`, `map.${id}.unlock`]),
    ...Object.keys(content.boards).map((id) => `board.${id}.name`),
  ];
  for (const key of described) if (reference && !(key in reference)) errors.push(`locales: missing "${key}"`);
  // A map lap's backdrop must be a real picture (assets/manifest.json images).
  const imageIds = new Set(Object.keys((JSON.parse(readFileSync(fileURLToPath(new URL('../assets/manifest.json', import.meta.url)), 'utf8')) as { images: object }).images));
  for (const [set, laps] of Object.entries(content.maps.laps)) {
    for (const lap of laps) if (lap.backdrop && !imageIds.has(`bg_${lap.backdrop}`)) errors.push(`laps_${set}.json: lap ${lap.lap} backdrop "bg_${lap.backdrop}" is not in assets/manifest.json`);
  }
  // Bone Chip nodes reuse existing pictures: every node, fork side and loadout option icon must be a real frame.
  for (const node of Object.values(content.chipTree.byId)) {
    const icons = [node.icon, ...(node.kind === 'fork' ? [node.a.icon, node.b.icon] : node.kind === 'loadout' ? node.options.map((o) => o.icon) : [])];
    for (const icon of icons) if (!assetIds.has(icon)) errors.push(`chip node ${node.id}: icon "${icon}" is not in assets/manifest.json`);
  }
  for (const modifier of Object.values(content.difficulty.modifiers)) if (!assetIds.has(modifier.icon)) errors.push(`modifier ${modifier.id}: icon "${modifier.icon}" is not in assets/manifest.json`);
  const tierCount = content.rules.unitXpForTier.length;
  for (const unit of Object.values(content.units)) {
    for (let tier = 1; tier <= tierCount; tier++) {
      for (const pose of ['idle', 'attack', 'hurt', 'victory']) {
        if (!assetIds.has(`${unit.sprite}_t${tier}_${pose}`)) errors.push(`${unit.id}: missing frame ${unit.sprite}_t${tier}_${pose}`);
      }
    }
  }
  for (const monster of Object.values(content.monsters)) {
    // Idle and attack are required; other poses fall back to the nearest one the creature has.
    for (const pose of ['idle', 'attack']) {
      if (!assetIds.has(`${monster.sprite}_${pose}`)) errors.push(`${monster.id}: missing frame ${monster.sprite}_${pose}`);
    }
  }
  // Familiars: name, description, and the small idle / attack art drawn on the hero's shoulder.
  for (const familiar of Object.values(content.helpers.familiars.byId)) {
    for (const part of ['name', 'desc']) if (reference && !(`helper.${familiar.id}.${part}` in reference)) errors.push(`locales: missing "helper.${familiar.id}.${part}"`);
    for (const pose of ['idle', 'attack']) if (!assetIds.has(`summon_small_${familiar.id}_${pose}`)) errors.push(`familiar ${familiar.id}: missing frame summon_small_${familiar.id}_${pose}`);
  }
  // Helpers: name, description, and the idle / attack art the altar and the battle draw.
  for (const helper of Object.values(content.helpers.byId)) {
    for (const part of ['name', 'desc']) if (reference && !(`helper.${helper.id}.${part}` in reference)) errors.push(`locales: missing "helper.${helper.id}.${part}"`);
    const frame = (pose: string): boolean => assetIds.has(`summon_${helper.tier}_${helper.id}_${pose}`);
    // A strike may be drawn with an attack or a cast frame; dragons also swoop in and flinch on their own frames.
    const poses = helper.tier === 'dragon' ? ['idle', 'enter', 'hurt'] : ['idle'];
    for (const pose of poses) if (!frame(pose)) errors.push(`helper ${helper.id}: missing frame summon_${helper.tier}_${helper.id}_${pose}`);
    if (!frame('attack') && !frame('cast')) errors.push(`helper ${helper.id}: missing frame summon_${helper.tier}_${helper.id}_attack (or _cast)`);
  }
  // Skill paths: every name, line and rule text, each {placeholder} filled from the numbers the sim sends with it.
  const placed = (key: string, numbers: Record<string, number>): void => {
    if (!reference) return;
    if (!(key in reference)) errors.push(`locales: missing "${key}"`);
    for (const [, name] of (reference[key] ?? '').matchAll(/\{(\w+)\}/g)) {
      if (name !== undefined && !(name in numbers)) errors.push(`locales: "${key}" uses {${name}} but paths.json gives no such number`);
    }
  };
  for (const path of Object.values(content.paths.byId)) {
    for (const part of ['name', 'tagline', 'tip']) placed(`path.${path.id}.${part}`, {});
    for (const [skill, level] of [[path.skill, content.paths.tiers.skill], [path.empowered, content.paths.tiers.empowered]] as const) {
      placed(`skill.${skill.id}.name`, {});
      placed(`skill.${skill.id}.desc`, tierCard(content, path, skill === path.skill ? 'skill' : 'empowered', level).numbers);
    }
    placed(`ultimate.${path.ultimate.id}.name`, {});
    placed(`ultimate.${path.ultimate.id}.desc`, tierCard(content, path, 'ultimate', content.paths.tiers.ultimate).numbers);
    for (const { trait } of path.traits) {
      placed(`pathtrait.${trait.id}.name`, {});
      placed(`pathtrait.${trait.id}.desc`, traitNumbers(trait));
    }
    placed(`pathsynergy.${path.synergy.id}.name`, {});
    placed(`pathsynergy.${path.synergy.id}.desc`, synergyNumbers(path));
    placed(`pathtrigger.${path.trigger}`, {});
  }
  for (const key of [...PATH_ROLES.map((r) => `pathrole.${r}`), ...PATH_TIERS.map((t) => `path.tier.${t}`), ...['scorch', 'chill', 'mark', 'brand', 'frozen', 'surge', 'thorns', 'guard'].flatMap((s) => [`status.${s}.name`, `status.${s}.desc`])]) placed(key, {});
  gameSummary = `, ${Object.keys(content.itemBases).length} item bases, ${Object.keys(content.affixes).length} affixes, ${Object.keys(content.units).length} units, ${Object.keys(content.monsters).length} monsters, ${Object.keys(content.tiles).length} tiles, ${content.laps.length} laps (hard ${content.difficulty.laps.hard.length}, hell ${content.difficulty.laps.hell.length}), ${Object.keys(content.charms).length} charms, ${Object.keys(content.difficulty.modifiers).length} run modifiers, ${content.chipTree.order.length} chip nodes (${content.chipTree.gated.charms.length} charms, ${content.chipTree.gated.relics.length} relics, ${content.chipTree.gated.fates.length} fates gated)`;
  const spire = loadSpireContent();
  for (const item of Object.values(spire.items)) {
    if (!assetIds.has(item.icon)) errors.push(`spire item ${item.id}: icon "${item.icon}" is not in assets/manifest.json`);
  }
  gameSummary += `; spire: ${Object.keys(spire.heroes).length} heroes, ${Object.keys(spire.enemies).length} enemies, ${Object.keys(spire.items).length} items, ${spire.rules.floors} floors`;
} catch (error) {
  if (error instanceof ContentError) errors.push(...error.problems);
  else throw error;
}

if (errors.length > 0) {
  console.error(`Data validation failed (${errors.length}):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`Data OK: ${locales.size} locales, ${reference ? Object.keys(reference).length : 0} keys each${gameSummary}.`);
