import { Container, Sprite, type Text } from 'pixi.js';
import type { DustId } from '../../data/itemSchema';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import { realFrame } from '../artStore';
import { label } from '../ui/widgets';

const P = TUNING.cinder.dustPop;

/** One pooled pop: the dust icon with a number beside it. */
interface Pop {
  root: Container;
  icon: Sprite;
  text: Text;
}

/**
 * "+2 [dust]" (or "-2 [dust]") rising from a point and fading: a shattered tile, a monster's dust, a thief's haul.
 * Nodes are pooled; the layer is whatever container the pop should sit in (the board's or the battle's effects).
 */
export class DustPop {
  private readonly pool: Pop[] = [];

  constructor(
    private readonly layer: Container,
    private readonly tweener: Tweener,
  ) {}

  show(dust: DustId, text: string, color: number, x: number, y: number): Promise<void> {
    const pop = this.pool.pop() ?? this.make();
    const tex = realFrame(`icon_dust_${dust}`);
    pop.icon.visible = tex !== null;
    if (tex) {
      pop.icon.texture = tex;
      pop.icon.scale.set(P.icon / Math.max(tex.width, tex.height));
    }
    pop.text.text = text;
    pop.text.style.fill = color;
    // Number then icon, centred together on x.
    const width = pop.text.width + (tex ? P.gap + P.icon : 0);
    pop.text.position.set(-width / 2, 0);
    pop.icon.position.set(-width / 2 + pop.text.width + P.gap + P.icon / 2, 0);
    pop.root.position.set(x, y);
    pop.root.alpha = 1;
    this.layer.addChild(pop.root);
    return this.tweener
      .run(P.time, (t) => {
        pop.root.y = y - P.rise * t;
        pop.root.alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
      }, easeOut)
      .then(() => {
        this.layer.removeChild(pop.root);
        if (this.pool.length < P.pool) this.pool.push(pop);
        else pop.root.destroy({ children: true });
      });
  }

  private make(): Pop {
    const root = new Container();
    root.eventMode = 'none';
    const icon = new Sprite();
    icon.anchor.set(0.5);
    const text = label('', P.font, 0xffffff, true);
    text.anchor.set(0, 0.5);
    root.addChild(text, icon);
    return { root, icon, text };
  }
}
