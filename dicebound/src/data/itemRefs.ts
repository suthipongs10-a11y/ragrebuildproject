import { ITEM_SLOTS, type ItemsDef } from './itemSchema';
import { RARITIES, type Rules, type TileDef, type UnitDef } from './gameSchema';

const PERCENT_TOTAL = 100;
const WEIGHT_TOLERANCE = 1e-6;

/** Cross-checks items.json against the rest of the data (and the class skill lists). Returns every problem found. */
export function validateItems(items: ItemsDef, rules: Rules, units: Record<string, UnitDef>, tiles: Record<string, TileDef>): string[] {
  const problems: string[] = [];
  const { drops } = items;
  if (drops.weightsByStars.length !== rules.maxStars) problems.push('items.json: drops.weightsByStars needs maxStars entries');
  drops.weightsByStars.forEach((weights, i) => {
    const total = RARITIES.reduce((sum, rarity) => sum + weights[rarity], 0);
    if (Math.abs(total - PERCENT_TOTAL) > WEIGHT_TOLERANCE) problems.push(`items.json: drops.weightsByStars[${i}] sums to ${total}, not 100`);
  });
  for (const [tileId, chances] of Object.entries(drops.tiles)) {
    if (!(tileId in tiles)) problems.push(`items.json: unknown tile "${tileId}"`);
    if (chances.length !== rules.maxStars) problems.push(`items.json: drops.tiles.${tileId} needs maxStars entries`);
  }
  for (const [tileId, slot] of Object.entries(drops.tileSlots)) {
    if (!(tileId in tiles)) problems.push(`items.json: drops.tileSlots names unknown tile "${tileId}"`);
    if (!items.bases.some((base) => base.slot === slot)) problems.push(`items.json: drops.tileSlots.${tileId} names slot "${slot}" with no base item`);
  }
  if (drops.bazaarCountByStars.length !== rules.maxStars) problems.push('items.json: drops.bazaarCountByStars needs maxStars entries');
  for (const stars of [drops.wave.stars, drops.gate.elite.stars, drops.gate.boss.stars]) {
    if (stars > rules.maxStars) problems.push(`items.json: star row ${stars} is past maxStars`);
  }
  for (const slot of ITEM_SLOTS) if (!items.bases.some((base) => base.slot === slot)) problems.push(`items.json: no base item for slot "${slot}"`);
  for (const base of items.bases) for (const unitId of base.classes) if (!(unitId in units)) problems.push(`items.json: ${base.id} names unknown class "${unitId}"`);
  // Every class needs at least one weapon it can hold, or its weapon slot (and its skill tier) would be dead.
  for (const unitId of Object.keys(units)) {
    if (!items.bases.some((base) => base.slot === 'weapon' && (base.classes.length === 0 || base.classes.includes(unitId)))) problems.push(`items.json: no weapon fits ${unitId}`);
  }
  if (items.affixRarities.length > 0 && items.affixes.length === 0) problems.push('items.json: affixRarities is set but there are no affixes');
  for (const slot of ITEM_SLOTS) if (!(slot in items.forge.dustBySlot)) problems.push(`items.json: forge.dustBySlot has no dust for slot "${slot}"`);
  // Every rarity but the top can be raised; the top one must not name a cost (nothing above it).
  RARITIES.forEach((rarity, i) => {
    const top = i === RARITIES.length - 1;
    if (!top && items.forge.upgradeCost[rarity] === undefined) problems.push(`items.json: forge.upgradeCost has no price for "${rarity}"`);
    if (top && items.forge.upgradeCost[rarity] !== undefined) problems.push(`items.json: forge.upgradeCost must not price the top rarity "${rarity}"`);
  });
  for (const unit of Object.values(units)) {
    const ids = unit.skills.map((skill) => skill.id);
    if (new Set(ids).size !== ids.length) problems.push(`units.json: ${unit.id} lists a skill twice`);
  }
  return problems;
}
