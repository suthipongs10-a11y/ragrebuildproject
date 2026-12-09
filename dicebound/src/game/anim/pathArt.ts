import type { Content } from '../../data/content';
import { artStore } from '../artStore';
import { firstArt, type PickedArt } from './livingBoardArt';
import { PATH_FX, type UltArtLook } from './pathFxTuning';
import { PATH_TUNING, type MarkName, type PathKey } from './pathTuning';

/** Single images the paths use (class cut-in portraits); loaded at boot like every other image, absent until drawn. */
export const PATH_IMAGES = ['portrait_mage_cutin', 'portrait_cleric_cutin', 'portrait_knight_cutin', 'portrait_warrior_cutin', 'portrait_archer_cutin'];

export const keyOfPath = (pathId: string): PathKey => PATH_TUNING.keys[pathId] ?? 'sun';
export const emblemArtId = (key: PathKey): string => `path_emblem_${key}`;
export const statusArtId = (name: MarkName): string => `status_${name}`;
/** Pack 16's cut-in portraits; `portrait_<class>` alone is the older small portrait from pack 01. */
export const portraitArtId = (classId: string): string => `portrait_${classId}_cutin`;

/** `#E8572A` -> 0xe8572a. */
export const hexColor = (hex: string): number => Number.parseInt(hex.replace('#', ''), 16);

export const pathColor = (content: Content, pathId: string): number => hexColor(content.paths.byId[pathId]?.color ?? '#ffffff');

/** The placement of look `key`'s drawn ultimate sheet: the shared values with its own changes over them. */
export const ultArtLook = (key: PathKey): UltArtLook => ({ ...PATH_FX.art, ...PATH_FX.artLook[key] });

/** The drawn ultimate sheet `fx_ult_<class>_<key>` (6 frames, additive), or null while it is not drawn. */
export function pickUltArt(content: Content, pathId: string): PickedArt | null {
  const store = artStore();
  const def = content.paths.byId[pathId];
  if (!store || !def) return null;
  const look = ultArtLook(keyOfPath(pathId));
  return firstArt(store, [{ id: `fx_ult_${def.class}_${keyOfPath(pathId)}`, size: look.size, frameMs: look.frameMs }]);
}

/** The cue a path event plays (`PATH_TUNING.cue.knack`). */
export type KnackKind = keyof typeof PATH_TUNING.cue.knack;

/** A small cue's effect: the drawn `fx_path_*` sheet when it is in the atlas, else the existing effect to play tinted in the path colour. */
export function knackArt(has: (id: string) => boolean, kind: KnackKind): { prefix: string; scale: number; tinted: boolean; frameMs?: number } {
  const k = PATH_TUNING.cue.knack[kind];
  return has(`${k.fx}_0`) ? { prefix: k.fx, scale: k.scale, tinted: false, frameMs: PATH_TUNING.cue.knackFrameMs } : { prefix: k.fallback, scale: k.fallbackScale, tinted: true };
}
