import { Container, Graphics } from 'pixi.js';
import type { ItemRarity } from '../../data/spireSchema';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import { arc, easeOut, type Tweener } from '../anim/tween';
import { RARITY_COLOR } from './spireText';

const DROP = { size: 96, glow: 70, ring: 62, legendaryRing: 84, ringLine: 4, glowAlpha: 0.32, startScale: 0.3, popScale: 1.15, fadeRise: 30 };

/** An item popping out of a fallen enemy: a toss, a bounce, a short rest, then it fades. `icon` is the item's frame view. */
export async function playDrop(parent: Container, tweener: Tweener, icon: Container, at: { x: number; y: number }, rarity: ItemRarity): Promise<void> {
  const color = RARITY_COLOR[rarity];
  const view = new Container();
  const ring = new Graphics().circle(0, 0, DROP.glow).fill({ color, alpha: DROP.glowAlpha }).circle(0, 0, DROP.ring).stroke({ width: DROP.ringLine, color });
  if (rarity === 'legendary') ring.circle(0, 0, DROP.legendaryRing).stroke({ width: DROP.ringLine, color });
  icon.pivot.set(icon.width / 2, icon.height / 2);
  icon.scale.set(DROP.size / icon.width);
  view.addChild(ring, icon);
  view.position.set(at.x, at.y);
  parent.addChild(view);
  const calm = prefersReducedMotion();
  const { dropToss, dropHeight, dropDrift, dropBounce, dropBounceHeight, dropHold, dropFade } = TUNING.spire;
  const lift = calm ? 0 : dropHeight;
  await tweener.run(dropToss, (p) => {
    if (view.destroyed) return;
    view.scale.set(DROP.startScale + (DROP.popScale - DROP.startScale) * easeOut(Math.min(1, p * 2)));
    view.x = at.x + dropDrift * p;
    view.y = at.y - lift * arc(p);
  });
  await tweener.run(dropBounce, (p) => {
    if (view.destroyed) return;
    view.scale.set(DROP.popScale - (DROP.popScale - 1) * p);
    view.y = at.y - (calm ? 0 : dropBounceHeight) * arc(p);
  });
  await tweener.wait(dropHold);
  await tweener.run(dropFade, (p) => {
    if (view.destroyed) return;
    view.alpha = 1 - p;
    view.y = at.y - DROP.fadeRise * p;
  });
  if (!view.destroyed) view.destroy({ children: true });
}
