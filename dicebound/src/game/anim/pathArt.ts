import type { Content } from '../../data/content';
import { artStore } from '../artStore';
import { firstArt, type PickedArt } from './livingBoardArt';
import { PATH_TUNING, type MarkName, type PathKey } from './pathTuning';

/** Single images the paths use (class cut-in portraits); loaded at boot like every other image, absent until drawn. */
export const PATH_IMAGES = ['portrait_mage_cutin', 'portrait_cleric_cutin'];

/** Frame time of a drawn ultimate sheet (6 frames over about a second). */
const ULT_FRAME_MS = 170;
/** Width of a drawn ultimate sheet on screen. */
const ULT_ART_SIZE = 860;

export const keyOfPath = (pathId: string): PathKey => PATH_TUNING.keys[pathId] ?? 'sun';
export const emblemArtId = (key: PathKey): string => `path_emblem_${key}`;
export const statusArtId = (name: MarkName): string => `status_${name}`;
/** Pack 16's cut-in portraits; `portrait_<class>` alone is the older small portrait from pack 01. */
export const portraitArtId = (classId: string): string => `portrait_${classId}_cutin`;

/** `#E8572A` -> 0xe8572a. */
export const hexColor = (hex: string): number => Number.parseInt(hex.replace('#', ''), 16);

export const pathColor = (content: Content, pathId: string): number => hexColor(content.paths.byId[pathId]?.color ?? '#ffffff');

/** The drawn ultimate sheet `fx_ult_<class>_<key>` (6 frames, additive), or null while it is not drawn. */
export function pickUltArt(content: Content, pathId: string): PickedArt | null {
  const store = artStore();
  const def = content.paths.byId[pathId];
  if (!store || !def) return null;
  return firstArt(store, [{ id: `fx_ult_${def.class}_${keyOfPath(pathId)}`, size: ULT_ART_SIZE, frameMs: ULT_FRAME_MS }]);
}
