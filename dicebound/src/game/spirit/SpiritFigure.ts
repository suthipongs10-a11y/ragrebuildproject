import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { SpiritId } from '../../sim/spiritTypes';
import { spiritFrames, type SpiritFrames } from '../anim/spiritArt';
import { SPIRIT_TUNING } from '../anim/spiritTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { txt } from '../ui/inventory/kit';
import { drawOrb, drawPips } from './spiritOrb';

const F = SPIRIT_TUNING.figure;
const TAU = Math.PI * 2;
const WHITE = 0xffffff;

export type SpiritPose = 'idle' | 'cast' | 'bless';

/**
 * A fortune spirit hovering on screen: its sheet's idle / cast / bless frames when pack 15 is drawn, otherwise a
 * glowing orb in its colours with its pips circling. A soft aura breathes behind it and its name sits under it.
 * Drawn once per spirit; each frame only moves, fades and swaps textures.
 */
export class SpiritFigure extends Container {
  private readonly aura = new Graphics();
  private readonly body = new Sprite();
  private readonly orb = new Graphics();
  private readonly pips = new Graphics();
  /** Bobs and scales; the name stays steady under it. */
  private readonly float = new Container();
  private readonly nameTag = txt('', F.nameSize, WHITE, { bold: true });
  private frames: SpiritFrames | null = null;
  private pose: SpiritPose = 'idle';
  private clock = 0;
  spiritId: SpiritId | null = null;

  constructor() {
    super();
    this.eventMode = 'none';
    this.visible = false;
    this.aura.blendMode = 'add';
    this.body.anchor.set(0.5);
    this.nameTag.anchor.set(0.5, 0);
    this.float.addChild(this.aura, this.orb, this.pips, this.body);
    this.addChild(this.float, this.nameTag);
  }

  /** Dresses the figure as `spiritId` (art if drawn, else the orb); `height` is its size on screen. */
  setSpirit(spiritId: SpiritId, height: number = F.height): void {
    const look = SPIRIT_TUNING.looks[spiritId];
    const size = height * look.scale;
    this.spiritId = spiritId;
    this.frames = spiritFrames(spiritId);
    this.aura.clear();
    for (let i = F.auraBands; i >= 1; i--) this.aura.circle(0, 0, (size / 2) * (F.auraR / F.height) * 2 * (i / F.auraBands)).fill({ color: WHITE, alpha: F.auraAlpha / F.auraBands });
    this.aura.tint = look.color;
    const drawn = this.frames !== null;
    this.body.visible = drawn;
    this.orb.visible = !drawn;
    this.pips.visible = !drawn;
    const orbScale = size / F.height;
    if (!drawn) {
      drawOrb(this.orb, look, F.orb.radius * orbScale, F.orb.rings);
      drawPips(this.pips, look, F.orb.orbit * orbScale, F.orb.pip * orbScale, 0);
    }
    this.nameTag.text = t(`spirit.${spiritId}.name`);
    this.nameTag.style.fill = look.glow;
    this.nameTag.y = size / 2 + F.nameGap;
    this.setPose('idle');
    if (this.frames) this.body.scale.set(size / (this.frames.idle[0]?.height ?? size));
  }

  /** The name under it reads at full size; hosting small by the gift screen's title (which names it) it hides. */
  showName(on: boolean): void {
    this.nameTag.visible = on;
  }

  setPose(pose: SpiritPose): void {
    this.pose = pose;
    if (!this.frames) return;
    this.body.texture = pose === 'cast' ? this.frames.cast : pose === 'bless' ? this.frames.bless : (this.frames.idle[0] ?? this.frames.cast);
  }

  update(deltaMs: number): void {
    if (!this.visible) return;
    this.clock += deltaMs;
    const calm = prefersReducedMotion();
    this.float.y = calm ? 0 : Math.sin((this.clock / F.bobPeriod) * TAU) * F.bob;
    this.aura.alpha = calm ? 1 : 1 - F.pulseDepth * (0.5 - 0.5 * Math.sin((this.clock / F.pulsePeriod) * TAU));
    if (!calm) this.pips.rotation = this.clock * F.orb.spin;
    const idle = this.frames?.idle;
    if (this.pose === 'idle' && idle && idle.length > 1 && !calm) this.body.texture = idle[Math.floor(this.clock / F.idleSwap) % idle.length] ?? this.body.texture;
  }
}
