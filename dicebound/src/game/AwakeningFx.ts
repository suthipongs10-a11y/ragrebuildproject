import { Container, Graphics } from 'pixi.js';
import { TUNING } from './anim/tuning';
import { easeIn, easeOut, type Tweener } from './anim/tween';

const WHITE = 0xffffff;
/** Pillar slice brightness climbs towards the feet, so the column dissolves upwards. */
const FADE_CURVE = 0.9;
const RING_START = 0.3;

export interface BeamShape {
  /** Width and height as shares of the awakening pillar. */
  width: number;
  height: number;
  grow: number;
  hold: number;
  fade: number;
}

/**
 * The column of light and the shock rings of the old awakening, now the light of an item drop.
 * Pillar and rings are drawn once and reused; `play` only places, tints and animates them.
 */
export class AwakeningFx {
  private readonly stage = new Container();
  private readonly pillar = new Graphics();
  private readonly rings = [new Graphics(), new Graphics()];

  constructor(private readonly tweener: Tweener) {
    const { width, height, slices, layers, layerAlpha } = TUNING.awaken.pillar;
    const slice = height / slices;
    this.pillar.blendMode = 'add';
    for (const [layer, share] of layers.entries()) {
      for (let i = 0; i < slices; i++) {
        const strength = ((i + 1) / slices) ** FADE_CURVE;
        this.pillar.rect((-width * share) / 2, -height + i * slice, width * share, slice).fill({ color: WHITE, alpha: (layerAlpha[layer] ?? 0) * strength });
      }
    }
    const { rx, ry, line } = TUNING.awaken.shock;
    for (const ring of this.rings) {
      ring.blendMode = 'add';
      ring.ellipse(0, -ry / 2, rx, ry).stroke({ width: line, color: WHITE });
      ring.visible = false;
    }
    this.stage.addChild(this.pillar, ...this.rings);
    this.pillar.visible = false;
    this.stage.eventMode = 'none';
  }

  /** Raises a column of light on `layer` at (x, y); resolves once the column has faded. `rings` adds the two shock rings. */
  async play(layer: Container, x: number, y: number, color: number, beam: BeamShape, rings: boolean): Promise<void> {
    // Just above the layer's first child (a dark wash), so the light is not dimmed by it and stays under the card.
    layer.addChildAt(this.stage, Math.min(1, layer.children.length));
    this.stage.position.set(x, y);
    this.pillar.tint = color;
    for (const ring of this.rings) ring.tint = color;
    const tasks: Array<Promise<void>> = [this.light(beam)];
    if (rings) tasks.push(this.shock(0, 0), this.shock(1, TUNING.awaken.shock.second));
    await Promise.all(tasks);
    layer.removeChild(this.stage);
  }

  private async light(beam: BeamShape): Promise<void> {
    const { startScaleY } = TUNING.awaken.pillar;
    this.pillar.visible = true;
    await this.tweener.run(beam.grow, (v) => {
      this.pillar.scale.set(beam.width * v, beam.height * (startScaleY + (1 - startScaleY) * v));
      this.pillar.alpha = 1;
    }, easeOut);
    await this.tweener.wait(beam.hold);
    await this.tweener.run(beam.fade, (v) => {
      this.pillar.scale.x = beam.width * (1 - v);
      this.pillar.alpha = 1 - v;
    }, easeIn);
    this.pillar.visible = false;
  }

  /** A flat ring that races outward along the ground. */
  private async shock(index: number, delay: number): Promise<void> {
    const ring = this.rings[index];
    if (!ring) return;
    const { scale, duration } = TUNING.awaken.shock;
    await this.tweener.wait(delay);
    ring.visible = true;
    await this.tweener.run(duration, (v) => {
      ring.scale.set(RING_START + (scale - RING_START) * v);
      ring.alpha = 1 - v;
    }, easeOut);
    ring.visible = false;
  }
}
