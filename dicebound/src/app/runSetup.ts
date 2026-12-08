import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import { difficultyUnlocked } from '../sim/difficulty';
import { mapAllows, mapUnlocked } from '../sim/maps';
import { t } from './i18n';
import { available, type Profile } from './profile';

export interface RunSetupChoice {
  mapId: string;
  ascension: number;
  boardId: string;
  difficulty: DifficultyId;
}

/** Why the current pick cannot start, or null when it can. */
export function blockedReason(content: Content, profile: Profile, pick: RunSetupChoice): string | null {
  if (!mapUnlocked(content, profile, pick.mapId)) return t('setup.map_locked', { how: t(`map.${pick.mapId}.unlock`) });
  if (!difficultyUnlocked(content, profile, pick.difficulty)) return t('setup.difficulty_locked', { how: t(`difficulty.${pick.difficulty}.unlock`) });
  if (!mapAllows(content, pick.mapId, pick.difficulty)) return t('setup.map_difficulty', { map: t(`map.${pick.mapId}.name`) });
  return null;
}

/** The pick the setup screen starts from, on the given map (Normal, no ascension, the first available board). */
export function defaultRunSetup(content: Content, profile: Profile, mapId: string): RunSetupChoice {
  return { mapId, ascension: 0, boardId: available(content, profile, 'board')[0] ?? content.rules.startingBoard, difficulty: 'normal' };
}
