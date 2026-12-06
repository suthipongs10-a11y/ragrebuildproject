import { Container, Graphics, GraphicsContext } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { backOut, easeIn, easeOut, type Tweener } from '../anim/tween';

const RAD = Math.PI / 180;
const WHITE = 0xffffff;
/** Feathers are a teardrop along +x: control points as shares of length / half-width. */
const BELLY = 0.32;
const TIP = 0.82;
const DRIFT_FADE = 1;
const SWAY_SPEED = 6;
const TUMBLE_SPEED = 5;
const TUMBLE = 1.1;

interface Feather {
  node: Graphics;
  spread: number;
  /** 0 at the shoulder end of the arm, 1 at the wrist end. */
  along: number;
}

/** A pair of angel wings built from Graphics, reused for every unit: attach, play, detach. */
export class Wings extends Container {
  /** Wings fade together; the loose feathers sit outside so they outlive the fade. */
  private readonly spreadLayer = new Container();
  private readonly glows: Graphics[] = [];
  private readonly originX: number[] = [];
  private readonly originY: number[] = [];
  private readonly sides: Container[] = [];
  private readonly fans: Feather[][] = [];
  private readonly drifters: Graphics[] = [];
  private owner: Container | null = null;
  private run = 0;

  constructor(private readonly tweener: Tweener) {
    super();
    this.eventMode = 'none';
    const { shoulderX, shoulderY, rows, drift, shortEnd } = TUNING.wings;
    const longest = rows[0]?.length ?? 0;
    this.addChild(this.spreadLayer);
    for (const side of [1, -1]) {
      const wing = new Container();
      wing.position.set(side * shoulderX, -shoulderY);
      const glow = new Graphics();
      glow.blendMode = 'add';
      glow.ellipse(longest * 0.4, -longest * 0.25, longest * 0.5, longest * 0.42).fill(WHITE);
      wing.addChild(glow);
      this.glows.push(glow);
      const feathers: Feather[] = [];
      for (const row of rows) {
        const shape = this.featherShape(row.length, row.width, row.fill);
        for (let i = 0; i < row.count; i++) {
          const node = new Graphics(shape);
          // along 1 = wrist end. The longest feathers sit near the wrist, like a real wing's primaries.
          const along = 1 - i / (row.count - 1);
          node.scale.x = shortEnd + (1 - shortEnd) * along;
          feathers.push({ node, spread: (row.from + (row.to - row.from) * (1 - along)) * RAD, along });
          wing.addChild(node);
        }
      }
      this.sides.push(wing);
      this.fans.push(feathers);
      this.spreadLayer.addChild(wing);
    }
    const loose = this.featherShape(drift.size, TUNING.wings.rows[1]?.width ?? 0.2, WHITE);
    for (let i = 0; i < drift.count; i++) {
      const node = new Graphics(loose);
      node.visible = false;
      this.drifters.push(node);
      this.addChild(node);
    }
    this.visible = false;
  }

  private featherShape(length: number, width: number, fill: number): GraphicsContext {
    const half = length * width;
    const { edge, edgeWidth, outline, outlineWidth } = TUNING.wings;
    const context = new GraphicsContext();
    const outlinePath = (): void => {
      context.moveTo(0, 0).bezierCurveTo(length * BELLY, -half * 1.2, length * TIP, -half, length, 0).bezierCurveTo(length * TIP, half, length * BELLY, half * 1.2, 0, 0);
    };
    outlinePath();
    context.stroke({ width: outlineWidth, color: outline, alpha: 0.35, join: 'round' });
    outlinePath();
    context.fill(fill).stroke({ width: edgeWidth, color: edge, join: 'round' });
    return context.moveTo(length * 0.08, 0).lineTo(length * 0.86, 0).stroke({ width: 1, color: edge, alpha: 0.6 });
  }

  /** Poses every feather: 0 = folded against the back, 1 = fully spread (values past 1 overshoot). */
  private pose(open: number): void {
    const { foldAngle, foldScale, arm } = TUNING.wings;
    const armAngle = arm.angle * RAD;
    for (const feathers of this.fans) {
      for (const { node, spread, along } of feathers) {
        node.rotation = foldAngle * RAD + (spread - foldAngle * RAD) * open;
        node.position.set(Math.cos(armAngle) * arm.length * along * open, Math.sin(armAngle) * arm.length * along * open);
      }
    }
    const size = foldScale + (1 - foldScale) * Math.min(open, 1.12);
    // The second wing is the mirror image: same size, flipped on x.
    for (const [i, wing] of this.sides.entries()) wing.scale.set((i === 0 ? 1 : -1) * size, size);
  }

  private setGlow(alpha: number): void {
    for (const glow of this.glows) glow.alpha = alpha;
  }

  /** Unfold behind `host` (an actor, or any container for an item card), hold, then fade while a few feathers drift down. Resolves when gone. */
  async play(host: Container & { attachBehind?: (node: Container) => void }, tint: number = WHITE, scale = 1): Promise<void> {
    const token = ++this.run;
    this.owner?.removeChild(this);
    this.owner = host;
    this.scale.set(scale);
    if (host.attachBehind) host.attachBehind(this);
    else host.addChild(this);
    const calm = prefersReducedMotion();
    const { unfold, hold, fade, calmUnfold, calmHold, calmFade, glowColor, glowAlpha, drift } = TUNING.wings;
    for (const wing of this.sides) wing.tint = tint;
    for (const glow of this.glows) glow.tint = tint === WHITE ? glowColor : tint;
    this.visible = true;
    this.spreadLayer.alpha = 1;
    this.pose(0);
    this.setGlow(0);
    await this.tweener.run(calm ? calmUnfold : unfold, (t) => {
      this.pose(t);
      this.setGlow(calm ? 0 : glowAlpha * Math.min(t, 1));
    }, calm ? easeOut : backOut);
    await this.tweener.wait(calm ? calmHold : hold);
    if (token !== this.run) return;
    for (const [i, node] of this.drifters.entries()) {
      node.visible = !calm;
      const side = i % 2 === 0 ? 1 : -1;
      // Fixed pseudo-random scatter so every play looks alike and nothing calls Math.random.
      this.originX[i] = side * (TUNING.wings.shoulderX + ((i * 37) % drift.startSpread));
      this.originY[i] = -TUNING.wings.shoulderY + ((i * 53) % drift.startSpread) * 0.5;
      node.alpha = 1;
    }
    await this.tweener.run(calm ? calmFade : fade, (t) => {
      this.spreadLayer.alpha = 1 - t;
      for (const [i, node] of this.drifters.entries()) {
        node.alpha = 1 - t * DRIFT_FADE;
        node.y = (this.originY[i] ?? 0) + drift.fall * t;
        node.x = (this.originX[i] ?? 0) + Math.sin(t * SWAY_SPEED + i) * drift.sway;
        node.rotation = Math.sin(t * TUMBLE_SPEED + i * 2) * TUMBLE + Math.PI / 2;
      }
    }, easeIn);
    if (token !== this.run) return;
    this.visible = false;
    for (const node of this.drifters) node.visible = false;
    this.owner?.removeChild(this);
    this.owner = null;
  }
}
