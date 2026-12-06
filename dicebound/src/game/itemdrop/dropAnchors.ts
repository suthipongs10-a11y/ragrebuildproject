import { Graphics } from 'pixi.js';
import { LAYOUT } from '../layout';
import { drawItemIcon, ICON_BOX, ICON_TILT } from '../ui/inventory/itemIcons';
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
 * SEAM for item art: the picture an item card, the flying orb and the equip pop show. It is the inventory's own icon
 * drawing (itemIcons.ts), so a sword looks the same in the card, in the bag and on the unit's sheet.
 */
export class DropIcon extends Graphics {
  /** Draws the icon of an item base in a rarity colour, centred on the origin, `size` px across. */
  show(baseId: string, accent: number, size: number): void {
    drawItemIcon(this, baseId, accent);
    this.pivot.set(ICON_BOX / 2);
    this.scale.set(size / ICON_BOX);
    this.rotation = ICON_TILT[baseId] ?? 0;
  }
}
