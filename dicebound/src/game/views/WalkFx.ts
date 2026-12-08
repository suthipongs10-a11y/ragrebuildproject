import { Container, Graphics } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeInOut, easeOut, type Tweener } from '../anim/tween';
import type { Point } from './arcMath';

const W = TUNING.living.walk;
const C = TUNING.living.confetti;
const Z = TUNING.living.zoom;
const TAU = Math.PI * 2;

/** Small deterministic generator, so effects look random without Math.random. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

interface Paper {
  g: Graphics;
  vx: number;
  vy: number;
  spin: number;
  phase: number;
}

/**
 * The walk's own effects on the board: a colourful puff under each hop (`under`, below the pawn), paper confetti off the
 * Gate (`over`, above everything), and the lean-in zoom toward the destination. Puffs and confetti are pooled; a new
 * confetti burst reuses the pieces of one still in the air instead of adding more.
 */
export class WalkFx {
  readonly under = new Container();
  readonly over = new Container();
  private readonly puffPool: Graphics[] = [];
  private readonly papers: Paper[] = [];
  private confettiToken = 0;
  private zoomToken = 0;
  private zoomScale = 1;
  private focus: Point = { x: 0, y: 0 };
  private seed = 1;

  constructor(
    private readonly board: Container,
    private readonly tweener: Tweener,
  ) {
    this.under.eventMode = 'none';
    this.over.eventMode = 'none';
  }

  /** A ring of soft coloured dots that spreads and fades under the pawn's feet. */
  puff(at: Point): void {
    if (prefersReducedMotion()) return;
    const { count, radius, spread, life, drop, colors } = W.puff;
    const rand = rng(this.seed++ * 7919);
    const dots: Array<{ g: Graphics; dx: number; dy: number }> = [];
    for (let i = 0; i < count; i++) {
      const g = this.puffPool.pop() ?? new Graphics().circle(0, 0, radius).fill(0xffffff);
      g.tint = colors[i % colors.length] ?? 0xffffff;
      g.blendMode = 'add';
      this.under.addChild(g);
      const a = (i / count) * TAU + rand() * 0.6;
      dots.push({ g, dx: Math.cos(a) * spread * (0.7 + rand() * 0.5), dy: Math.sin(a) * spread * 0.42 });
    }
    const y = at.y + drop;
    void this.tweener
      .run(life, (t) => {
        const e = easeOut(t);
        for (const d of dots) {
          d.g.position.set(at.x + d.dx * e, y + d.dy * e - e * radius);
          d.g.scale.set(0.6 + 0.8 * e);
          d.g.alpha = 1 - t;
        }
      })
      .then(() => {
        for (const d of dots) {
          this.under.removeChild(d.g);
          this.puffPool.push(d.g);
        }
      });
  }

  /** Paper confetti thrown up from `at` and over toward `toward` (so a corner Gate throws it over the board, not off it). */
  confetti(at: Point, toward: Point): void {
    if (prefersReducedMotion()) return;
    const mine = ++this.confettiToken;
    const rand = rng(this.seed++ * 104729);
    const dx = toward.x - at.x;
    const dy = toward.y - at.y;
    const len = Math.hypot(dx, dy) || 1;
    const aim = Math.atan2(-(1 - C.aim) + (C.aim * dy) / len, (C.aim * dx) / len);
    for (let i = 0; i < C.count; i++) {
      let paper = this.papers[i];
      if (!paper) {
        paper = { g: new Graphics().rect(-C.width / 2, -C.height / 2, C.width, C.height).fill(0xffffff), vx: 0, vy: 0, spin: 0, phase: 0 };
        this.papers.push(paper);
      }
      const a = aim + (rand() * 2 - 1) * C.cone;
      const speed = C.speed * (0.45 + rand() * 0.7);
      paper.vx = Math.cos(a) * speed;
      paper.vy = Math.sin(a) * speed;
      paper.spin = (rand() - 0.5) * C.spin;
      paper.phase = rand() * TAU;
      paper.g.tint = C.colors[i % C.colors.length] ?? 0xffffff;
      paper.g.rotation = rand() * TAU;
      paper.g.position.set(at.x, at.y);
      this.over.addChild(paper.g);
    }
    void this.tweener
      .run(C.life, (t) => {
        if (mine !== this.confettiToken) return;
        const s = (t * C.life) / 1000;
        const reach = (1 - Math.exp(-C.drag * s)) / C.drag;
        const fade = t > 0.7 ? (1 - t) / 0.3 : 1;
        // Air drag: each piece drifts toward a slow terminal fall instead of dropping like a stone.
        const terminal = C.gravity / C.drag;
        for (const p of this.papers) {
          p.g.position.set(at.x + p.vx * reach + Math.sin(s * C.flutter * 0.5 + p.phase) * C.width, at.y + terminal * s + (p.vy - terminal) * reach);
          p.g.rotation = p.phase + p.spin * s;
          // Paper turning over: its height swings through zero.
          p.g.scale.set(1, Math.cos(s * C.flutter + p.phase));
          p.g.alpha = fade;
        }
      })
      .then(() => {
        if (mine !== this.confettiToken) return;
        this.over.removeChildren();
      });
  }

  /** The board leans in toward `at` over `time` (the final hop). */
  zoomIn(at: Point, time: number): void {
    if (prefersReducedMotion()) return;
    this.focus = at;
    this.zoomTo(Z.scale, time);
  }

  /** And eases back once the landing has hit. */
  zoomOut(): void {
    if (this.zoomScale !== 1) this.zoomTo(1, Z.out);
  }

  private zoomTo(target: number, time: number): void {
    const mine = ++this.zoomToken;
    const from = this.zoomScale;
    void this.tweener.run(time, (t) => {
      if (mine !== this.zoomToken) return;
      this.applyZoom(from + (target - from) * t);
    }, easeInOut);
  }

  /** Scales about the focus point without touching the board's position (the shake owns that). */
  private applyZoom(scale: number): void {
    this.zoomScale = scale;
    this.board.scale.set(scale);
    this.board.pivot.set(this.focus.x * (1 - 1 / scale), this.focus.y * (1 - 1 / scale));
  }

  /** Nothing left behind: zoom back to rest and drop any confetti in the air. */
  clear(): void {
    this.zoomToken++;
    this.confettiToken++;
    this.applyZoom(1);
    this.over.removeChildren();
  }
}
