import type { Rarity } from '../../data/gameSchema';
import { LAYOUT } from '../layout';
import { ItemIcon } from '../ui/inventory/ItemIcon';
import { INV } from '../ui/inventory/tuning';

export interface Anchor {
  x: number;
  y: number;
}

type AnchorFn = () => Anchor | null;

let bagAnchor: AnchorFn | null = null;
let bagReceive: (() => void) | null = null;

/**
 * SEAM for the bag button: register where it sits (scene pixels, the middle of the button) and, optionally,
 * what it should do when an item arrives (a little pop). Pass null to unregister.
 * Without one, drops fly to where the inventory's BAG button is laid out by default.
 */
export function registerBagAnchor(where: AnchorFn | null, onReceive: (() => void) | null = null): void {
  bagAnchor = where;
  bagReceive = onReceive;
}

/** Where items go when they are not worn: the registered bag button, else the default BAG button spot, else the top bar. */
export function bagPosition(): Anchor {
  const here = bagAnchor?.();
  if (here) return here;
  const { x, y, size } = INV.bagButton;
  if (size > 0) return { x: x + size / 2, y: y + size / 2 };
  return { x: LAYOUT.board.x + LAYOUT.board.size, y: LAYOUT.topBar.y + LAYOUT.topBar.iconSize / 2 };
}

export function bagArrived(): void {
  bagReceive?.();
}

/**
 * The picture an item card, the flying orb and the equip pop show: the item sprite (pack 09), optionally inside its
 * rarity frame with the aura behind. `size` is the side in px; the icon is centred on the origin.
 */
export class DropIcon extends ItemIcon {
  showItem(rarity: Rarity, baseId: string, size: number, framed = false): void {
    this.show(rarity, baseId, size, framed ? { frame: true, aura: 'all' } : {});
  }
}
