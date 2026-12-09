import { Container, Graphics } from 'pixi.js';
import { BOSS_SKILL_FALLBACK, BOSS_SKILL_TUNING } from '../anim/bossSkillTuning';
import { prefersReducedMotion } from '../anim/tuning';
import type { Tweener } from '../anim/tween';
import type { BattleView } from '../views/BattleView';

const M = BOSS_SKILL_TUNING.marks;
const TICKS = 4;

/** A red reticle with four ticks: drawn once per mark (only a few ever stand at the same time). */
function reticle(): Graphics {
  const g = new Graphics();
  g.circle(0, 0, M.radius).stroke({ width: M.line + 4, color: M.dark, alpha: 0.7 });
  g.circle(0, 0, M.radius).stroke({ width: M.line, color: M.color });
  for (let i = 0; i < TICKS; i++) {
    const a = (i / TICKS) * Math.PI * 2;
    const inner = M.radius - M.tick;
    const outer = M.radius + M.tick;
    g.moveTo(Math.cos(a) * inner, Math.sin(a) * inner).lineTo(Math.cos(a) * outer, Math.sin(a) * outer).stroke({ width: M.line, color: M.color, cap: 'round' });
  }
  g.circle(0, 0, M.line / 2).fill(M.color);
  return g;
}

/**
 * The wind-up warning on the heroes a signature move will strike (Rockfall, Lightning Column): a pulsing reticle over
 * each one's head that follows it until the move lands, the boss falls or the fight ends.
 */
export class TargetMarks {
  /** Marks by the boss that laid them. */
  private readonly byBoss = new Map<number, Array<{ uid: number; node: Container }>>();
  private running = false;

  /** `panels`: plates that sit over the battle (the wind indicator); a reticle never rises under one. */
  constructor(
    private readonly battle: BattleView,
    private readonly tweener: Tweener,
    private readonly panels: () => readonly Container[] = () => [],
  ) {}

  show(boss: number, uids: number[]): void {
    this.clear(boss);
    const marks = uids.map((uid) => {
      const node = reticle();
      this.battle.fx.addChild(node);
      const actor = this.battle.actor(uid);
      if (actor) void this.battle.fx.play(BOSS_SKILL_FALLBACK.beacon, actor.x, actor.y - M.beaconLift, M.beaconScale);
      return { uid, node };
    });
    this.byBoss.set(boss, marks);
    this.place();
    if (!this.running) void this.loop();
  }

  /** The uids a boss's marks stand on (empty when it marked nobody). */
  targets(boss: number): number[] {
    return (this.byBoss.get(boss) ?? []).map((m) => m.uid);
  }

  clear(boss: number): void {
    for (const { node } of this.byBoss.get(boss) ?? []) {
      this.battle.fx.removeChild(node);
      node.destroy();
    }
    this.byBoss.delete(boss);
  }

  clearAll(): void {
    for (const boss of [...this.byBoss.keys()]) this.clear(boss);
  }

  /** Keeps each reticle over its hero (heroes step about in duels) and pulses it: one tween per pulse, on the game clock. */
  private async loop(): Promise<void> {
    this.running = true;
    while (this.byBoss.size > 0) await this.tweener.run(M.pulse, (t) => this.place(t));
    this.running = false;
  }

  /** `t`: where the pulse is (0..1). */
  private place(t = 0): void {
    const pulse = prefersReducedMotion() ? 1 : 1 + M.pulseScale * Math.sin(t * Math.PI * 2);
    const blocked = this.blockedAreas();
    for (const marks of this.byBoss.values()) {
      for (const { uid, node } of marks) {
        const actor = this.battle.actor(uid);
        node.visible = actor !== undefined && !actor.dead;
        if (!actor) continue;
        node.position.set(actor.x, below(blocked, actor.x, actor.y - M.lift));
        node.scale.set(pulse);
      }
    }
  }

  /** The visible panels' boxes, in the effect layer's space. */
  private blockedAreas(): Box[] {
    return this.panels()
      .filter((panel) => panel.visible)
      .map((panel) => {
        const bounds = panel.getBounds();
        const a = this.battle.fx.toLocal({ x: bounds.minX, y: bounds.minY });
        const b = this.battle.fx.toLocal({ x: bounds.maxX, y: bounds.maxY });
        return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
      });
  }
}

interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The reticle's height over a hero at `x`, pushed down under any panel it would otherwise slip beneath. */
function below(blocked: readonly Box[], x: number, y: number): number {
  const reach = (M.radius + M.tick) * (1 + M.pulseScale);
  let out = y;
  for (const box of blocked) {
    if (x + reach < box.x0 || x - reach > box.x1 || out - reach > box.y1 || out + reach < box.y0) continue;
    out = box.y1 + reach + M.panelGap;
  }
  return out;
}
