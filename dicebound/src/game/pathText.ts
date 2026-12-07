import { t } from '../app/i18n';
import type { PathTier } from '../sim/pathTypes';

/** The locale stem of a path tier's skill, trait or ultimate row. */
const STEM: Record<PathTier, string> = { skill: 'skill', trait: 'pathtrait', empowered: 'skill', ultimate: 'ultimate' };

export function tierText(tier: PathTier, id: string, numbers: Record<string, number>): { name: string; desc: string } {
  return { name: t(`${STEM[tier]}.${id}.name`), desc: t(`${STEM[tier]}.${id}.desc`, numbers) };
}

export const pathName = (pathId: string): string => t(`path.${pathId}.name`);
