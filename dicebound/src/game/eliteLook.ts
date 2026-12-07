import { t } from '../app/i18n';
import type { Content } from '../data/content';
import { UI_COLOR } from './theme';

const HEX = 16;

/** How an elite shows on screen: its affix names, the first affix's colour, and every affix's icon. */
export interface EliteLook {
  label: string;
  color: number;
  icons: string[];
}

export const affixColor = (hex: string): number => parseInt(hex.slice(1), HEX);

export function eliteLook(content: Content, affixes: string[]): EliteLook {
  const defs = affixes.flatMap((id) => {
    const def = content.elites.affixes[id];
    return def ? [def] : [];
  });
  return {
    label: defs.map((def) => t(`elite.${def.id}.name`)).join(' · '),
    color: defs[0] ? affixColor(defs[0].color) : UI_COLOR.gold,
    icons: defs.map((def) => def.icon),
  };
}

/** One line per affix, for hints: name, then what it does and how to beat it. */
export function eliteHint(content: Content, monsterId: string, affixes: string[]): string {
  const lines = [`${t('elite.tag')}: ${t(`monster.${monsterId}.name`)}`];
  for (const id of affixes) if (content.elites.affixes[id]) lines.push(`${t(`elite.${id}.name`)}: ${t(`elite.${id}.desc`)}`);
  return lines.join('\n');
}
