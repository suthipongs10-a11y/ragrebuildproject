import { Container, Sprite, Texture } from 'pixi.js';
import type { SpireContent } from '../../data/spireContent';
import type { SpireState } from '../../sim/spire/types';
import { TUNING } from '../anim/tuning';
import { arc, easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { enemyCardX, SPIRE_LAYOUT } from './SpireCombatView';

/** Where the fighters stand. Heroes line up on the left, the first one closest to the enemy. */
export const ACTOR_LAYOUT = { heroX: 520, heroStep: 135, heroY: 404, heroStagger: 22, heroSize: 176, bossSize: 330, bossShift: 210, bossY: 440 } as const;

const WHITE = 0xffffff;
const FULL_TURN = Math.PI * 2;

interface Actor {
  key: string;
  base: string;
  view: Sprite;
  x: number;
  y: number;
  size: number;
  /** 1 looks right (heroes), -1 looks left (enemies). */
  face: number;
  unit: number;
  seed: number;
  moving: boolean;
  /** True while the fighter is crossing the field: its walk frames alternate. */
  walking: boolean;
  /** Which walk frame is showing (0 or 1); -1 forces the next update to draw one. */
  step: number;
  gone: boolean;
}

interface Spot { base: string; x: number; y: number; size: number; face: number; alpha: number }

const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

/** The fighters themselves: they walk in, lunge at their targets, flinch and fall. Holds no game state. */
export class SpireActors extends Container {
  private readonly actors = new Map<string, Actor>();
  private clock = 0;

  constructor(
    private readonly content: SpireContent,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
  ) {
    super();
    this.eventMode = 'none';
  }

  private pose(actor: Actor, ...names: string[]): void {
    const frame = [...names, 'idle'].map((name) => `${actor.base}_${name}`).find((id) => this.assets.has(id));
    actor.view.texture = frame ? this.assets.frame(frame) : Texture.EMPTY;
    actor.unit = actor.size / Math.max(1, actor.view.texture.width, actor.view.texture.height);
  }

  private spots(state: SpireState): Map<string, Spot> {
    const A = ACTOR_LAYOUT;
    const E = SPIRE_LAYOUT.enemies;
    const out = new Map<string, Spot>();
    state.team.forEach((hero, h) => {
      const base = this.content.heroes[hero.id]?.sprite ?? '';
      out.set(`h${h}`, { base, x: A.heroX - h * A.heroStep, y: A.heroY + (h % 2) * A.heroStagger, size: A.heroSize, face: 1, alpha: hero.alive ? 1 : TUNING.spire.fallenAlpha });
    });
    const foes = (state.combat?.enemies ?? []).filter((enemy) => enemy.hp > 0);
    foes.forEach((enemy, i) => {
      const def = this.content.enemies[enemy.id];
      const card = enemyCardX(foes.length, i);
      // A boss is too big for its card, so it stands in the open beside it.
      const spot = def?.rank === 'boss'
        ? { x: card - A.bossShift, y: A.bossY, size: A.bossSize }
        : { x: card + E.width / 2, y: E.y + E.artY + E.art, size: E.art };
      out.set(String(enemy.uid), { base: def?.sprite ?? '', face: -1, alpha: 1, ...spot });
    });
    return out;
  }

  /** Matches the fighters to the state: newcomers walk in, the rest return to their marks. */
  sync(state: SpireState): void {
    const spots = this.spots(state);
    for (const [key, actor] of this.actors) {
      if (spots.get(key)?.base === actor.base) continue;
      actor.view.destroy();
      this.actors.delete(key);
    }
    for (const [key, spot] of spots) {
      let actor = this.actors.get(key);
      const fresh = !actor;
      if (!actor) {
        const view = new Sprite();
        view.anchor.set(0.5, 1);
        actor = { key, base: spot.base, view, x: spot.x, y: spot.y, size: spot.size, face: spot.face, unit: 1, seed: this.actors.size * 370, moving: false, walking: false, step: -1, gone: false };
        this.actors.set(key, actor);
        this.addChild(view);
      }
      Object.assign(actor, { x: spot.x, y: spot.y, size: spot.size, gone: false, moving: false });
      this.pose(actor, 'idle');
      actor.view.tint = WHITE;
      actor.view.position.set(spot.x, spot.y);
      actor.view.alpha = spot.alpha;
      if (fresh) this.enter(actor, spot.alpha);
    }
    this.children.sort((a, b) => a.y - b.y);
  }

  private enter(actor: Actor, alpha: number): void {
    const from = actor.x - actor.face * TUNING.spire.enterFrom;
    this.startWalk(actor);
    void this.tweener.run(TUNING.spire.enter, (t) => {
      if (actor.moving || actor.view.destroyed) return;
      actor.view.x = lerp(from, actor.x, t);
      actor.view.alpha = alpha * t;
    }, easeOut).then(() => this.stopWalk(actor, 'idle'));
  }

  private startWalk(actor: Actor): void {
    actor.walking = true;
    actor.step = -1;
  }

  /** Leaves the walk cycle for `pose` unless a stronger pose (fallen, hurt mid-move) already took over. */
  private stopWalk(actor: Actor, pose: string): void {
    if (!actor.walking || actor.view.destroyed) return;
    actor.walking = false;
    if (!actor.gone) this.pose(actor, pose);
  }

  /** The middle of a fighter, for numbers and effects. */
  point(key: string): { x: number; y: number } | undefined {
    const actor = this.actors.get(key);
    return actor ? { x: actor.x, y: actor.y - actor.size / 2 } : undefined;
  }

  /** Runs up to the first target, strikes (`impact` fires on the hit), and walks back. */
  async lunge(key: string, targets: string[], impact: () => void, pose = 'attack'): Promise<void> {
    const S = TUNING.spire;
    const actor = this.actors.get(key);
    const target = targets.map((id) => this.actors.get(id)).find((other) => other);
    if (!actor || actor.gone || !target) {
      impact();
      return this.tweener.wait(S.strike);
    }
    const { view } = actor;
    const to = { x: target.x - actor.face * S.reach, y: target.y };
    actor.moving = true;
    this.startWalk(actor);
    await this.tweener.run(S.walk, (t) => view.position.set(lerp(actor.x, to.x, t), lerp(actor.y, to.y, t) - arc(t) * S.hop), easeOut);
    this.stopWalk(actor, pose);
    this.pose(actor, pose, 'attack');
    impact();
    await this.tweener.wait(S.strike);
    if (view.destroyed) return;
    this.pose(actor, 'idle');
    this.startWalk(actor);
    await this.tweener.run(S.back, (t) => view.position.set(lerp(to.x, actor.x, t), lerp(to.y, actor.y, t)), easeOut);
    this.stopWalk(actor, 'idle');
    actor.moving = false;
  }

  /** A hop on the spot for things that are not a strike: shields, heals, wind-ups. */
  async cast(key: string, impact: () => void, pose = 'attack'): Promise<void> {
    const S = TUNING.spire;
    const actor = this.actors.get(key);
    impact();
    if (!actor || actor.gone) return this.tweener.wait(S.strike);
    this.pose(actor, pose, 'attack');
    await this.tweener.run(S.cast, (t) => { if (!actor.moving) actor.view.y = actor.y - arc(t) * S.castHop; });
    if (!actor.gone && !actor.view.destroyed) this.pose(actor, 'idle');
  }

  hurt(key: string): void {
    const actor = this.actors.get(key);
    if (!actor || actor.gone) return;
    const H = TUNING.hurt;
    if (!actor.moving) this.pose(actor, 'hurt');
    actor.view.tint = H.flashTint;
    void this.tweener.run(H.duration, (t) => {
      if (actor.gone || actor.view.destroyed) return;
      if (!actor.moving) actor.view.x = actor.x - actor.face * H.knockback * arc(t);
      if (t < 1) return;
      actor.view.tint = WHITE;
      if (!actor.moving) this.pose(actor, 'idle');
    });
  }

  /** Enemies fade away; a fallen hero stays on the field, dimmed, until revived. */
  fall(key: string): void {
    const actor = this.actors.get(key);
    if (!actor || actor.gone) return;
    actor.gone = true;
    actor.view.tint = WHITE;
    this.pose(actor, 'defeated', 'hurt');
    const end = actor.face > 0 ? TUNING.spire.fallenAlpha : 0;
    void this.tweener.run(TUNING.spire.deathFade, (t) => { if (!actor.view.destroyed) actor.view.alpha = lerp(1, end, t); });
  }

  cheer(): void {
    for (const actor of this.actors.values()) if (actor.face > 0 && !actor.gone) this.pose(actor, 'victory');
  }

  update(deltaMs: number): void {
    this.clock += deltaMs;
    const { breathScale, breathPeriod } = TUNING.idle;
    const step = Math.floor(this.clock / TUNING.spire.walkStep) % 2;
    for (const actor of this.actors.values()) {
      if (actor.walking && actor.step !== step && !actor.gone) {
        actor.step = step;
        this.pose(actor, step === 0 ? 'walk_walk_a' : 'walk_walk_b');
      }
      const breath = 1 + Math.sin(((this.clock + actor.seed) / breathPeriod) * FULL_TURN) * breathScale;
      actor.view.scale.set(actor.unit * actor.face, actor.unit * breath);
    }
  }
}
