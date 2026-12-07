import { Sprite } from 'pixi.js';
import type { HeadAnchor } from '../../data/anchorSchema';
import { GEAR_TUNING } from '../anim/gearTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { artStore } from '../artStore';

const H = GEAR_TUNING.hat;
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const MODES = ['worn', 'float'] as const;
export type HatMode = (typeof MODES)[number];

export interface HatTest {
  /** Any atlas frame id standing in for hat art, e.g. `relic_kings_crown`. */
  icon: string;
  mode: HatMode;
}

let cached: HatTest | null | undefined;

/**
 * Dev-only prototype switch, read once from the page URL: `?hatTest=<frameId>&hatMode=worn|float`.
 * Off in production builds and whenever `hatTest` is absent; it only draws, it never touches the run.
 */
export function hatTest(): HatTest | null {
  if (cached !== undefined) return cached;
  cached = null;
  if (!import.meta.env.DEV || typeof location === 'undefined') return cached;
  const query = new URLSearchParams(location.search);
  const icon = query.get('hatTest');
  if (!icon) return cached;
  const mode = query.get('hatMode');
  cached = { icon, mode: MODES.find((m) => m === mode) ?? 'worn' };
  return cached;
}

/** A stand-in hat on the hero's head anchor: resting on the existing headwear ("worn") or hovering above it ("float"). */
export class HatTryOn extends Sprite {
  private head: HeadAnchor | null = null;
  private baseX = 0;
  private baseY = 0;

  constructor(private readonly test: HatTest) {
    super();
    this.eventMode = 'none';
    this.anchor.set(0.5, H.bottom[test.icon] ?? H.bottom.default);
    this.visible = false;
  }

  /** Puts the hat on this frame's head point (frame-local coordinates); null hides it. */
  place(head: HeadAnchor | null, x: number, y: number): void {
    const art = artStore();
    this.head = head;
    this.visible = head !== null && art !== null && art.has(this.test.icon);
    if (!this.visible || !head || !art) return;
    this.texture = art.frame(this.test.icon);
    const width = H.baseWidth * head.scale;
    this.scale.set(width / this.texture.width);
    const tilt = (head.angle ?? 0) * (this.test.mode === 'float' ? H.floatTilt : 1);
    this.rotation = tilt * DEG;
    this.baseX = x;
    this.baseY = this.test.mode === 'float' ? y - H.floatLift * head.scale : y;
    this.position.set(this.baseX, this.baseY);
  }

  update(timeMs: number): void {
    if (!this.visible || !this.head || this.test.mode !== 'float' || prefersReducedMotion()) return;
    this.y = this.baseY + H.floatBob * Math.sin((timeMs / H.bobPeriod) * TAU);
  }
}
