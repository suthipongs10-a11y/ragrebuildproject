import { t } from '../app/i18n';
import type { PathTier } from '../sim/pathTypes';

/** The locale stem of a path tier's skill, trait or ultimate row. */
const STEM: Record<PathTier, string> = { skill: 'skill', trait: 'pathtrait', empowered: 'skill', ultimate: 'ultimate' };

/** Values from this size up read as whole numbers ("61%"); smaller ones keep one decimal ("4.4%", "1.5x"). */
const WHOLE_FROM = 10;

/** The sim's numbers as a player reads them: power multipliers leave values like 60.5, which show as 61. */
export function tidyNumbers(numbers: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(numbers)) out[key] = Math.abs(value) >= WHOLE_FROM ? Math.round(value) : Math.round(value * 10) / 10;
  return out;
}

export function tierText(tier: PathTier, id: string, numbers: Record<string, number>): { name: string; desc: string } {
  return { name: t(`${STEM[tier]}.${id}.name`), desc: t(`${STEM[tier]}.${id}.desc`, tidyNumbers(numbers)) };
}

export const pathName = (pathId: string): string => t(`path.${pathId}.name`);
