import { Sprite, Texture, type Container } from 'pixi.js';
import { TUNING } from '../anim/tuning';
import type { Tweener } from '../anim/tween';

export type ParticleShape = 'dot' | 'disc' | 'spark' | 'streak' | 'arrow';

export interface ParticleSpec {
  x: number;
  y: number;
  /** Pixels per second. */
  vx: number;
  vy: number;
  /** Pixels per second squared (positive pulls down). */
  gravity?: number;
  life: number;
  /** Width in px (length for streaks and arrows). */
  size: number;
  endSize?: number;
  color: number;
  alpha?: number;
  shape?: ParticleShape;
  spin?: number;
  add?: boolean;
}

const CANVAS = { dot: 64, spark: 64, streakW: 96, streakH: 16, arrowW: 96, arrowH: 20 } as const;
const textures = new Map<ParticleShape, Texture>();
const FADE_START = 0.65;
const THIN = 0.16;

function draw(width: number, height: number, paint: (g: CanvasRenderingContext2D) => void): Texture {
  if (typeof document === 'undefined') return Texture.WHITE;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (!g) return Texture.WHITE;
  paint(g);
  return Texture.from(canvas);
}

/** Small white pictures drawn once; every particle is one of them, tinted. */
function textureOf(shape: ParticleShape): Texture {
  const found = textures.get(shape);
  if (found) return found;
  let made: Texture;
  if (shape === 'dot') {
    made = draw(CANVAS.dot, CANVAS.dot, (g) => {
      const mid = CANVAS.dot / 2;
      const grad = g.createRadialGradient(mid, mid, 0, mid, mid, mid);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.8)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, CANVAS.dot, CANVAS.dot);
    });
  } else if (shape === 'disc') {
    made = draw(CANVAS.dot, CANVAS.dot, (g) => {
      const mid = CANVAS.dot / 2;
      g.fillStyle = 'rgba(20,7,28,0.85)';
      g.beginPath();
      g.arc(mid, mid, mid - 1, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(mid, mid, mid - 7, 0, Math.PI * 2);
      g.fill();
    });
  } else if (shape === 'spark') {
    made = draw(CANVAS.spark, CANVAS.spark, (g) => {
      const mid = CANVAS.spark / 2;
      const pinch = 0.16;
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(mid, 1);
      g.quadraticCurveTo(mid + mid * pinch, mid - mid * pinch, CANVAS.spark - 1, mid);
      g.quadraticCurveTo(mid + mid * pinch, mid + mid * pinch, mid, CANVAS.spark - 1);
      g.quadraticCurveTo(mid - mid * pinch, mid + mid * pinch, 1, mid);
      g.quadraticCurveTo(mid - mid * pinch, mid - mid * pinch, mid, 1);
      g.fill();
    });
  } else if (shape === 'streak') {
    made = draw(CANVAS.streakW, CANVAS.streakH, (g) => {
      const grad = g.createLinearGradient(0, 0, CANVAS.streakW, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(255,255,255,1)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, CANVAS.streakH / 2);
      g.lineTo(CANVAS.streakW, 0);
      g.lineTo(CANVAS.streakW, CANVAS.streakH);
      g.closePath();
      g.fill();
    });
  } else {
    made = draw(CANVAS.arrowW, CANVAS.arrowH, (g) => {
      const mid = CANVAS.arrowH / 2;
      g.fillStyle = 'rgba(20,7,28,0.9)';
      g.fillRect(4, mid - 3.5, CANVAS.arrowW - 22, 7);
      g.beginPath();
      g.moveTo(CANVAS.arrowW, mid);
      g.lineTo(CANVAS.arrowW - 26, 0);
      g.lineTo(CANVAS.arrowW - 26, CANVAS.arrowH);
      g.closePath();
      g.fill();
      g.fillStyle = '#fff';
      g.fillRect(6, mid - 2, CANVAS.arrowW - 26, 4);
      g.beginPath();
      g.moveTo(CANVAS.arrowW - 5, mid);
      g.lineTo(CANVAS.arrowW - 25, 3);
      g.lineTo(CANVAS.arrowW - 25, CANVAS.arrowH - 3);
      g.closePath();
      g.fill();
      g.fillRect(0, 2, 12, 5);
      g.fillRect(0, CANVAS.arrowH - 7, 12, 5);
    });
  }
  textures.set(shape, made);
  return made;
}

/** A capped pool of short-lived sprites: every skill effect draws its sparks, arrows and drops from here. */
export class ParticlePool {
  private readonly free: Sprite[] = [];
  private live = 0;

  constructor(
    private readonly layer: Container,
    private readonly tweener: Tweener,
  ) {}

  emit(spec: ParticleSpec): void {
    if (this.live >= TUNING.skill.particleCap) return;
    this.live++;
    const shape = spec.shape ?? 'dot';
    const sprite = this.free.pop() ?? new Sprite();
    const texture = textureOf(shape);
    sprite.texture = texture;
    sprite.anchor.set(0.5);
    sprite.tint = spec.color;
    sprite.blendMode = spec.add ? 'add' : 'normal';
    sprite.position.set(spec.x, spec.y);
    const aspect = texture.height / Math.max(1, texture.width);
    const linear = shape === 'streak' || shape === 'arrow';
    const place = (size: number): void => {
      sprite.width = size;
      sprite.height = linear ? Math.max(4, size * (shape === 'arrow' ? aspect : THIN)) : size;
    };
    place(spec.size);
    sprite.alpha = spec.alpha ?? 1;
    this.layer.addChild(sprite);
    const { x, y, vx, vy, life } = spec;
    const gravity = spec.gravity ?? 0;
    const endSize = spec.endSize ?? spec.size;
    void this.tweener
      .run(life, (t) => {
        const s = (t * life) / 1000;
        sprite.x = x + vx * s;
        sprite.y = y + vy * s + 0.5 * gravity * s * s;
        place(spec.size + (endSize - spec.size) * t);
        sprite.alpha = (spec.alpha ?? 1) * (t < FADE_START ? 1 : 1 - (t - FADE_START) / (1 - FADE_START));
        sprite.rotation = linear ? Math.atan2(vy + gravity * s, vx) : (spec.spin ?? 0) * s;
      })
      .then(() => {
        this.layer.removeChild(sprite);
        this.free.push(sprite);
        this.live--;
      });
  }
}
