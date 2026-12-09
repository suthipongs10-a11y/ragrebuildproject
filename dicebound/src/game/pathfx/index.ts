import type { PathKey } from '../anim/pathTuning';
import { bloodFx, brambleFx, fateFx, galeFx, gateFx, thornFx } from './classFx';
import { fireFx } from './fire';
import { frostFx } from './frost';
import { lanternFx } from './lantern';
import { stormFx } from './storm';
import { sunFx } from './sun';
import type { PathFxDraw } from './types';

/** The drawn ultimate effect of each path (the knight, warrior and archer ones live in `classFx.ts`) (the stand-in while its `fx_ult_<class>_<key>` sheet is not drawn). */
export const PATH_FX_DRAW: Record<PathKey, PathFxDraw> = {
  fire: fireFx, frost: frostFx, storm: stormFx, lantern: lanternFx, sun: sunFx, gate: gateFx, thorn: thornFx, blood: bloodFx, fate: fateFx, bramble: brambleFx, gale: galeFx,
};
