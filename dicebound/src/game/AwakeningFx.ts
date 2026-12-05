import { Container, Graphics } from 'pixi.js';
import { t } from '../app/i18n';
import { prefersReducedMotion, TUNING } from './anim/tuning';
import { easeIn, easeOut, type Tweener } from './anim/tween';
import { TEXT } from './layout';
import { RARITY_COLOR } from './theme';
import type { Actor } from './views/Actor';
import { DIM_Z, type BattleView } from './views/BattleView';

const WHITE = 0xffffff;
const HEAD_OFFSET = 150;
const BEAM_LIFT = 110;
/** Existing audio ids (src/app/audio.ts): a jackpot chime at the start, the crit hit at the climax. */
const OPEN_SOUND = 'jackpot';
const CLIMAX_SOUND = 'six';
/** Pillar slice brightness climbs towards the feet, so the column dissolves upwards. */
const FADE_CURVE = 0.9;

/** The showpiece when a legendary unit awakens into mythic. Pillar and rings are drawn once and reused. */
export class AwakeningFx {
  private readonly stage = new Container();
  private readonly pillar = new Graphics();
  private readonly rings = [new Graphics(), new Graphics()];

  constructor(
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    private readonly cue: (id: string) => void,
  ) {
    const { width, height, slices, layers, layerAlpha } = TUNING.awaken.pillar;
    const slice = height / slices;
    this.pillar.blendMode = 'add';
    for (const [layer, share] of layers.entries()) {
      for (let i = 0; i < slices; i++) {
        const strength = ((i + 1) / slices) ** FADE_CURVE;
        this.pillar.rect((-width * share) / 2, -height + i * slice, width * share, slice).fill({ color: WHITE, alpha: (layerAlpha[layer] ?? 0) * strength });
      }
    }
    this.pillar.tint = RARITY_COLOR.mythic;
    const { rx, ry, line } = TUNING.awaken.shock;
    for (const ring of this.rings) {
      ring.blendMode = 'add';
      ring.ellipse(0, -ry / 2, rx, ry).stroke({ width: line, color: WHITE });
      ring.tint = RARITY_COLOR.mythic;
      ring.visible = false;
    }
    this.stage.addChild(this.pillar, ...this.rings);
    this.pillar.visible = false;
    this.stage.eventMode = 'none';
  }

  /** `settle` runs at the climax: it swaps the unit to its mythic look so the aura takes over from the light. */
  async play(actor: Actor, settle: () => void): Promise<void> {
    const { awaken } = TUNING;
    const calm = prefersReducedMotion();
    const color = RARITY_COLOR.mythic;
    const homeZ = actor.zIndex;
    const { dim } = this.battle;
    actor.zIndex = DIM_Z + 1;
    dim.visible = true;
    this.cue(OPEN_SOUND);
    const tasks: Array<Promise<void>> = [
      this.tweener.run(awaken.dim.in, (t01) => {
        dim.alpha = (calm ? awaken.calm.dim : awaken.dim.alpha) * t01;
      }, easeOut),
      this.tweener.wait(awaken.textDelay).then(() => this.battle.fx.float(t('rarity.mythic'), actor.x, actor.y - HEAD_OFFSET - TEXT.title, color, TEXT.big)),
      this.tweener.wait(awaken.soundGap).then(() => this.cue(CLIMAX_SOUND)),
      this.tweener.wait(awaken.swapDelay).then(settle),
    ];
    if (calm) tasks.push(this.tweener.wait(awaken.calm.total));
    else {
      actor.attachBehind(this.stage);
      tasks.push(this.rise(actor), this.light(), this.shock(0, 0), this.shock(1, awaken.shock.second));
      tasks.push(this.tweener.wait(awaken.shakeDelay).then(() => this.battle.shake(TUNING.shake.heavy)));
      void this.battle.fx.play('fx_level_up_beam', actor.x, actor.y - BEAM_LIFT, awaken.beamScale, color);
    }
    await Promise.all(tasks);
    const shownDim = dim.alpha;
    await this.tweener.run(awaken.dim.out, (t01) => {
      dim.alpha = shownDim * (1 - t01);
    }, easeIn);
    dim.visible = false;
    dim.alpha = 0;
    actor.zIndex = homeZ;
    actor.removeChild(this.stage);
    await this.tweener.wait(awaken.settle);
  }

  /** The unit lifts off the ground, hangs there, then settles back. */
  private async rise(actor: Actor): Promise<void> {
    const { height, up, down } = TUNING.awaken.rise;
    await this.tweener.run(up, (v) => {
      actor.body.y = -height * v;
    }, easeOut);
    await this.tweener.wait(TUNING.awaken.pillar.hold);
    await this.tweener.run(down, (v) => {
      actor.body.y = -height * (1 - v);
    }, easeIn);
  }

  private async light(): Promise<void> {
    const { grow, hold, fade, delay, startScaleY } = TUNING.awaken.pillar;
    await this.tweener.wait(delay);
    this.pillar.visible = true;
    await this.tweener.run(grow, (v) => {
      this.pillar.scale.set(v, startScaleY + (1 - startScaleY) * v);
      this.pillar.alpha = 1;
    }, easeOut);
    await this.tweener.wait(hold);
    await this.tweener.run(fade, (v) => {
      this.pillar.scale.x = 1 - v;
      this.pillar.alpha = 1 - v;
    }, easeIn);
    this.pillar.visible = false;
  }

  /** A flat ring that races outward along the ground. */
  private async shock(index: number, delay: number): Promise<void> {
    const ring = this.rings[index];
    if (!ring) return;
    const { scale, duration } = TUNING.awaken.shock;
    await this.tweener.wait(TUNING.awaken.pillar.delay + delay);
    ring.visible = true;
    await this.tweener.run(duration, (v) => {
      ring.scale.set(0.3 + (scale - 0.3) * v);
      ring.alpha = 1 - v;
    }, easeOut);
    ring.visible = false;
  }
}

