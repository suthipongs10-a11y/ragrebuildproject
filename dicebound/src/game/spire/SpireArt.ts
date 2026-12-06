import { Container, Sprite, type Texture } from 'pixi.js';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../app/viewport';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';

const LOGO = { height: 470, x: 330, y: 560 };
const POP = { size: 170, startScale: 0.4 };

/** Centres a picture on the screen and scales it to cover it, the way the zone scenes are drawn. */
export function fitCover(sprite: Sprite, texture: Texture): void {
  sprite.anchor.set(0.5);
  sprite.texture = texture;
  sprite.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
  sprite.scale.set(Math.max(DESIGN_WIDTH / texture.width, DESIGN_HEIGHT / texture.height));
}

/** The Spire logo for the team-pick menu, parked left of its list; null while the art is missing. */
export function spireLogo(assets: GameAssets): Sprite | null {
  if (!assets.has('ui_spire_logo')) return null;
  const logo = new Sprite(assets.frame('ui_spire_logo'));
  logo.anchor.set(0.5);
  logo.scale.set(LOGO.height / logo.texture.height);
  logo.position.set(LOGO.x, LOGO.y);
  return logo;
}

/** A picture that pops in, holds, and fades: used for the mystery event's icon. */
export async function popPicture(parent: Container, tweener: Tweener, texture: Texture, at: { x: number; y: number }): Promise<void> {
  const view = new Sprite(texture);
  view.anchor.set(0.5);
  const full = POP.size / Math.max(texture.width, texture.height);
  view.position.set(at.x, at.y);
  parent.addChild(view);
  const { eventIn, eventHold, eventFade } = TUNING.spire;
  await tweener.run(eventIn, (p) => { if (!view.destroyed) view.scale.set(full * (POP.startScale + (1 - POP.startScale) * p)); }, easeOut);
  await tweener.wait(eventHold);
  await tweener.run(eventFade, (p) => { if (!view.destroyed) view.alpha = 1 - p; });
  if (!view.destroyed) view.destroy();
}
