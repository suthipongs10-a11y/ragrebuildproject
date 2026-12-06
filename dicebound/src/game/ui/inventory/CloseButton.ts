import { Container, Rectangle, Sprite } from 'pixi.js';
import { realFrame } from '../../artStore';
import { Btn } from './kit';

/** The close mark (`ui_close_normal` / `_pressed`) fitted into a `w` x `h` tap target; a plain button with a cross when the art is missing. */
export class CloseButton extends Container {
  constructor(w: number, h: number, onPress: () => void) {
    super();
    const normal = realFrame('ui_close_normal');
    const pressed = realFrame('ui_close_pressed');
    if (!normal || !pressed) {
      this.addChild(new Btn(w, h, '✕', onPress));
      return;
    }
    const face = new Sprite(normal);
    face.anchor.set(0.5);
    face.scale.set(Math.min(w, h) / normal.width);
    face.position.set(w / 2, h / 2);
    this.addChild(face);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.hitArea = new Rectangle(0, 0, w, h);
    this.on('pointertap', onPress);
    this.on('pointerdown', () => (face.texture = pressed));
    for (const name of ['pointerup', 'pointerupoutside', 'pointerout'] as const) this.on(name, () => (face.texture = normal));
  }
}
