import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import { difficultyEmblem } from '../game/ui/emblems';
import type { MenuRow } from '../game/ui/MenuView';
import { difficultyOrder, difficultyUnlocked } from '../sim/difficulty';
import { defaultMapId, listedMaps, mapAllows, mapDef, mapUnlocked } from '../sim/maps';
import { t } from './i18n';
import { ascensionText } from './menus';
import { available, type Profile } from './profile';

export interface RunSetupChoice {
  mapId: string;
  ascension: number;
  boardId: string;
  difficulty: DifficultyId;
}

/** Why the current pick cannot start, or null when it can. */
function blocked(content: Content, profile: Profile, pick: RunSetupChoice): string | null {
  if (!mapUnlocked(content, profile, pick.mapId)) return t('setup.map_locked', { how: t(`map.${pick.mapId}.unlock`) });
  if (!difficultyUnlocked(content, profile, pick.difficulty)) return t('setup.difficulty_locked', { how: t(`difficulty.${pick.difficulty}.unlock`) });
  if (!mapAllows(content, pick.mapId, pick.difficulty)) return t('setup.map_difficulty', { map: t(`map.${pick.mapId}.name`) });
  return null;
}

/** The pick the setup screen starts from, on the given map (Normal, no ascension, the first available board). */
export function defaultRunSetup(content: Content, profile: Profile, mapId: string): RunSetupChoice {
  return { mapId, ascension: 0, boardId: available(content, profile, 'board')[0] ?? content.rules.startingBoard, difficulty: 'normal' };
}

/** The rows of the new-run screen: map, difficulty, ascension, board, then Start and Back. */
export function runSetupRows(content: Content, profile: Profile, start: (pick: RunSetupChoice) => void, back: () => void): MenuRow[] {
  const boards = available(content, profile, 'board');
  const maps = listedMaps(content);
  const levels = difficultyOrder(content);
  const pick: RunSetupChoice = { mapId: defaultMapId(content), ascension: 0, boardId: boards[0] ?? content.rules.startingBoard, difficulty: levels[0] ?? 'normal' };
  const cycle = <T>(list: readonly T[], at: T, direction: number): T => list[(list.indexOf(at) + direction + list.length) % list.length] ?? at;
  const lockTag = (open: boolean): string => (open ? '' : `  (${t('setup.locked')})`);
  const rows: MenuRow[] = [
    {
      label: t('setup.map'),
      value: () => `${t(`map.${pick.mapId}.name`)}${lockTag(mapUnlocked(content, profile, pick.mapId))}`,
      hint: () => (mapUnlocked(content, profile, pick.mapId) ? t(`map.${pick.mapId}.desc`) : t('setup.map_locked', { how: t(`map.${pick.mapId}.unlock`) })),
      icon: () => mapDef(content, pick.mapId).art?.emblem ?? null,
      picture: () => mapDef(content, pick.mapId).art?.card ?? null,
      adjust: (direction) => {
        pick.mapId = cycle(maps, pick.mapId, direction);
      },
    },
    {
      label: t('setup.difficulty'),
      value: () => `${t(`difficulty.${pick.difficulty}.name`)}${lockTag(difficultyUnlocked(content, profile, pick.difficulty) && mapAllows(content, pick.mapId, pick.difficulty))}`,
      hint: () => blocked(content, profile, pick) ?? t(`difficulty.${pick.difficulty}.desc`),
      icon: () => difficultyEmblem(levels.indexOf(pick.difficulty)),
      adjust: (direction) => {
        pick.difficulty = cycle(levels, pick.difficulty, direction);
      },
    },
  ];
  if (profile.ascensionUnlocked > 0) {
    rows.push({
      label: t('setup.ascension'),
      value: () => String(pick.ascension),
      hint: () => ascensionText(pick.ascension),
      adjust: (direction) => {
        pick.ascension = Math.min(profile.ascensionUnlocked, Math.max(0, pick.ascension + direction));
      },
    });
  }
  if (boards.length > 1) {
    rows.push({
      label: t('setup.board'),
      // A map with a board of its own shows it here; the picker only turns on the original map.
      value: () => t(`board.${mapDef(content, pick.mapId).board ?? pick.boardId}.name`),
      adjust: (direction) => {
        if (mapDef(content, pick.mapId).board === null) pick.boardId = cycle(boards, pick.boardId, direction);
      },
    });
  }
  rows.push(
    {
      label: t('setup.start'),
      hint: () => blocked(content, profile, pick) ?? '',
      activate: () => {
        if (blocked(content, profile, pick) === null) start({ ...pick });
      },
    },
    { label: t('menu.back'), activate: back },
  );
  return rows;
}
