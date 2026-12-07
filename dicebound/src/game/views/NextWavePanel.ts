import { Container, Graphics, Sprite } from 'pixi.js';
import type { Content } from '../../data/content';
import type { ElitePlan } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import type { GameAssets } from '../assets';
import { eliteHint, eliteLook } from '../eliteLook';
import { LAYOUT } from '../layout';
import { monsterRestFrame } from '../unitLook';

/**
 * The NEXT WAVE icons. An elite sits in a ring of its affix colour with its affix icons in the corner, and its
 * hint names the affixes and how to beat them, so the player can aim the next rolls at an answer.
 */
export class NextWavePanel extends Container {
  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    /** Makes a node show (and pin, on touch) a hint. */
    private readonly bindHint: (node: Container, hint: string) => void,
  ) {
    super();
  }

  set(monsterIds: string[], elites: ElitePlan[] = []): void {
    this.removeChildren();
    const { iconSize, iconGap } = LAYOUT.nextWave;
    monsterIds.forEach((monsterId, i) => {
      const def = this.content.monsters[monsterId];
      if (!def) return;
      const x = i * iconGap;
      const plan = elites.find((p) => p.index === i);
      if (plan) this.ring(x, iconSize, plan.affixes);
      const icon = new Sprite(this.assets.frame(monsterRestFrame(def)));
      icon.width = iconSize;
      icon.height = iconSize;
      icon.x = x;
      this.addChild(icon);
      if (!plan) return;
      this.badges(x, iconSize, plan.affixes);
      this.bindHint(icon, eliteHint(this.content, monsterId, plan.affixes));
    });
  }

  private ring(x: number, size: number, affixes: string[]): void {
    const w = TUNING.difficulty.wave;
    const color = eliteLook(this.content, affixes).color;
    const r = size / 2 - w.ringPad;
    const ring = new Graphics().circle(x + size / 2, size / 2, r).fill({ color, alpha: w.fill }).stroke({ width: w.ring, color, alpha: w.ringAlpha });
    this.addChild(ring);
  }

  private badges(x: number, size: number, affixes: string[]): void {
    const w = TUNING.difficulty.wave;
    eliteLook(this.content, affixes).icons.forEach((frame, i) => {
      const icon = new Sprite(this.assets.frame(frame));
      icon.width = icon.height = w.icon;
      icon.position.set(x + size - w.icon + w.iconInset - i * w.icon, -w.iconInset);
      icon.eventMode = 'none';
      this.addChild(icon);
    });
  }
}
