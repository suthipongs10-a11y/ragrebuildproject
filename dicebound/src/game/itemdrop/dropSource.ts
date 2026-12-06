import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import type { DropSource } from '../../sim/types';
import { LAYOUT } from '../layout';
import type { BoardView } from '../views/BoardView';
import type { Anchor } from './dropAnchors';

/** Where the foes were standing: the enemy half of the battlefield, around chest height. */
const ENEMY_SHARE = 0.72;
const ENEMY_LIFT = 100;

/** Scene pixels of the place a drop pops out of: the tile it was found on, the defeated enemies, or the shop. */
export function dropSource(board: BoardView, source: DropSource, tileIndex: number | undefined): Anchor {
  if ((source === 'tile' || source === 'combo') && tileIndex !== undefined) {
    const at = board.center(tileIndex);
    return { x: LAYOUT.board.x + at.x, y: LAYOUT.board.y + at.y };
  }
  if (source === 'wave' || source === 'gate') {
    const { battle } = LAYOUT;
    return { x: battle.x + battle.width * ENEMY_SHARE, y: battle.y + battle.ground - ENEMY_LIFT };
  }
  return { x: DESIGN_WIDTH / 2, y: DESIGN_HEIGHT / 2 };
}
