// One-off generator: docs/ART_REQUEST_09.md summary table -> raw/09_gear_fx/manifest.csv.
// Usage: npx tsx tools/assets/gen-manifest-09.ts   (the table gives file, canvas, background and slicing;
// piece names and final sizes come from the prompts' stated object order and are declared below).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));
const RARITIES = ['common', 'advanced', 'rare', 'legendary', 'mythic'];
/** Order stated in ART_REQUEST_09 section A: row 1 sword, bow, staff, dagger; row 2 plate, robe, leather, ring; row 3 amulet, charm, hourglass. */
const ITEM_BASES = ['sword', 'bow', 'staff', 'dagger', 'plate', 'robe', 'leather', 'ring', 'amulet', 'charm', 'hourglass'];
const withPrefix = (prefix: string, names: string[]): string[] => names.map((name) => `${prefix}_${name}`);

interface Spec {
  /** Full asset ids in reading order (grid sheets). */
  ids?: string[];
  /** Pose names (row sheets of one creature); ids become <file>_<name>. */
  poses?: string[];
  final: string;
}

const FX = '256x256 per frame';
const SPECS: Record<string, Spec> = {
  'item_bases_sheet.png': { ids: withPrefix('item_base', ITEM_BASES), final: '128x128 each' },
  'item_slot_icons.png': { ids: withPrefix('item_slot_icons', ['weapon', 'armor', 'accessory']), final: '128x128 each' },
  'item_chests.png': {
    ids: [...RARITIES.map((r) => `item_chests_${r}_closed`), ...RARITIES.map((r) => `item_chests_${r}_open`)],
    final: '256x256 per cell',
  },
  'dice_faces_sheet.png': { ids: [1, 2, 3, 4, 5, 6].map((n) => `dice_face_${n}`), final: '128x128 each' },
  'dice_tumble_sheet.png': { ids: Array.from({ length: 8 }, (_, i) => `dice_tumble_${i}`), final: '192x192 each' },
  'fx_roll_omen_glow.png': { ids: withPrefix('fx_roll_omen_glow', ['white', 'green', 'blue', 'gold', 'crimson']), final: '256x256 per cell' },
  'fx_chain_lightning.png': { final: '768x128 per frame' },
  'ui_rarity_frames.png': { ids: withPrefix('ui_rarity_frames', RARITIES), final: '128x128 per cell' },
  'ui_rarity_ribbons.png': { ids: withPrefix('ui_rarity_ribbons', RARITIES), final: '~300x100 each (native size)' },
  'ui_bag_button.png': { ids: withPrefix('ui_bag_button', ['normal', 'pressed', 'new_item']), final: '128x128 each' },
  'ui_inventory_panel.png': { final: '1024 wide' },
  'ui_character_sheet_panel.png': { final: '1024 wide' },
  'ui_stat_icons.png': { ids: withPrefix('ui_stat_icons', ['atk', 'hp', 'def', 'speed', 'magic', 'crit']), final: '128x128 each' },
  'ui_charm_card.png': { ids: withPrefix('ui_charm_card', RARITIES), final: '~300x460 each (native size)' },
  'ui_difficulty_emblems.png': { ids: withPrefix('ui_difficulty_emblems', ['bronze', 'steel', 'crimson']), final: '128x128 each' },
  'ui_bone_chip.png': { ids: withPrefix('ui_bone_chip', ['1', '5', '15']), final: '128x128 each' },
  'ui_wind_indicator.png': { ids: withPrefix('ui_wind_indicator', ['right', 'left']), final: '128x128 each' },
  'ui_buttons_small.png': { ids: withPrefix('ui_buttons_small', ['reroll', 'force', 'left', 'right', 'speed', 'close']), final: '128x128 each' },
  'ui_banner_level_up_en.png': { final: '768 wide' },
  'ui_banner_level_up_th.png': { final: '768 wide' },
  'tile_wind_vane.png': { final: '256x256' },
  'boss_storm_tyrant_a.png': { poses: ['idle', 'attack', 'hurt', 'windup'], final: '512x512 per cell' },
  'boss_storm_tyrant_b.png': { poses: ['cast', 'p2_idle', 'p2_attack', 'p2_ultimate'], final: '512x512 per cell' },
  'boss_storm_tyrant_portrait.png': { final: '768x768' },
  'monster_gale_minions.png': { poses: ['squall_idle', 'squall_attack', 'spark_idle', 'spark_attack'], final: '256x256 per cell' },
};
for (const rarity of RARITIES) SPECS[rarity === 'common' ? 'item_set_common.png' : `item_set_${rarity}.png`] = { ids: withPrefix(`item_${rarity}`, ITEM_BASES), final: '128x128 each' };

const quote = (text: string): string => (/[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

const doc = readFileSync(`${root}docs/ART_REQUEST_09.md`, 'utf8');
const rows: string[][] = [];
for (const line of doc.split('\n')) {
  const m = /^\| (\d+) \| ([^|]+) \| `([^`]+)` \| (\d+x\d+) \| (magenta|black|scene) \| ([^|]+) \|$/.exec(line);
  if (!m) continue;
  const [, no, title, file, canvas, background, how] = m as unknown as string[];
  const spec = SPECS[file as string] ?? { final: '' };
  const stem = (file as string).replace(/\.png$/, '');
  const grid = /(\d+) (?:ชิ้น|เฟรม) (\d+)x(\d+)/.exec(how as string);
  let slice: string;
  let count = 1;
  if (grid) {
    const [, n, cols, rowCount] = grid;
    count = Number(n);
    const used = count < Number(cols) * Number(rowCount) ? ` used ${count}` : '';
    if (spec.poses) slice = `slice ${count} cells: ${spec.poses.join(', ')}`;
    else if (spec.ids) slice = `slice ${cols}x${rowCount}${used}: ${spec.ids.join(', ')}`;
    else slice = `slice ${cols}x${rowCount}${used}`;
    if (spec.poses && spec.poses.length !== count) throw new Error(`${file}: ${spec.poses.length} poses for ${count}`);
    if (spec.ids && spec.ids.length !== count) throw new Error(`${file}: ${spec.ids.length} ids for ${count}`);
  } else if ((how as string).includes('ภาพเดี่ยว')) slice = 'single image';
  else throw new Error(`cannot read slicing for ${file}: ${how}`);
  let final = spec.final;
  if (!final) final = background === 'black' ? FX : background === 'scene' ? (canvas as string) : '';
  if (!final) throw new Error(`no final size for ${file}`);
  const [w, h] = (canvas as string).split('x').map(Number) as [number, number];
  if (background === 'black' && !grid) throw new Error(`${file}: black sheet must be sliced`);
  if (Number.isNaN(w + h)) throw new Error(`bad canvas for ${file}`);
  const kind = (file as string).startsWith('fx_') && background === 'black' ? 'fx' : 'art';
  rows.push([
    '09_gear_fx',
    `G${String(no).padStart(2, '0')}-${stem}`,
    `ข้อ ${no}: ${(title as string).trim()}${grid ? ` (${count} ${kind === 'fx' || /เฟรม/.test(how as string) ? 'เฟรม' : 'ชิ้น'})` : ''}`,
    file as string,
    canvas as string,
    background as string,
    slice,
    final,
    `docs/ART_REQUEST_09.md#${no}`,
  ]);
}
if (rows.length !== 68) throw new Error(`expected 68 rows, found ${rows.length}`);
const header = 'pack,prompt_id,title_th,save_as,gen_size,background,slice,final_size,prompt_file';
const csv = `\uFEFF${[header, ...rows.map((row) => row.map(quote).join(','))].join('\n')}\n`;
writeFileSync(`${root}raw/09_gear_fx/manifest.csv`, csv);
console.log(`wrote ${rows.length} rows`);
