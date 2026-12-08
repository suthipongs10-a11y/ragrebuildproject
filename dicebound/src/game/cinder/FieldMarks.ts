import { Container, Graphics, Sprite, type Text } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { RunState, SpawnedEnemy } from '../../sim/types';
import { TUNING } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { LAYOUT, TEXT } from '../layout';
import { SKILL_COLOR } from '../theme';
import { label } from '../ui/widgets';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';

const K = TUNING.cinder;
const C = K.colors;
const WHITE = 0xffffff;
const HEX_SIDES = 6;
const FLAKE_ARMS = 3;
const PHASE_FULL = Math.PI * 2;

/** What the field keeps on a guarded monster (a slagback crawler's glowing shell). */
interface Shell {
  glow: Graphics;
  until: number;
  rounds: number;
  broken: boolean;
}

/**
 * Lasting marks of the Cinderfrost fights, kept in step with events and corrected by the state after each action:
 * chill (blue tint and a snowflake), plates (hex pips over a boss's bar), a guarded shell, the pillars' shelter over
 * their boss (ice ring and a "shielded" badge) and the burning pool under the team.
 */
export class FieldMarks {
  private readonly chilled = new Map<number, number>();
  private readonly flakes = new Map<number, Graphics>();
  private readonly pips = new WeakMap<Actor, Graphics>();
  private readonly shells = new Map<number, Shell>();
  private readonly pillars: number[] = [];
  private readonly cracked = new Set<number>();
  private sheltered: { uid: number; ring: Graphics; badge: Container } | null = null;
  private readonly pool: Sprite;
  private poolRounds = 0;
  private hiding = false;
  private elapsed = 0;

  constructor(
    private readonly content: Content,
    assets: GameAssets,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
  ) {
    this.pool = new Sprite(assets.frame('fx_molten_pool'));
    this.pool.anchor.set(0.5, 1);
    this.pool.visible = false;
    battle.addGround(this.pool);
  }

  /** A new wave or gate fight: marks of the last enemies go, the new ones get theirs. */
  spawned(enemies: SpawnedEnemy[]): void {
    this.shells.clear();
    this.pillars.length = 0;
    this.cracked.clear();
    this.sheltered = null;
    for (const enemy of enemies) this.enter(enemy);
    // The pillars stand in front of the big frozen boss; drawn behind it they would vanish into its ice.
    const boss = this.shelterBoss();
    for (const uid of this.pillars) {
      const pillar = this.battle.actor(uid);
      if (!boss || !pillar) continue;
      pillar.zIndex = boss.zIndex + 1;
      const from = pillar.x;
      void this.tweener.run(K.pillar.step, (v) => (pillar.x = from - K.pillar.forward * v), easeOut);
    }
  }

  private shelterBoss(): Actor | undefined {
    return this.sheltered ? this.battle.actor(this.sheltered.uid) : undefined;
  }

  /** One enemy joined the field. */
  enter(enemy: SpawnedEnemy): void {
    const def = this.content.monsters[enemy.monsterId];
    const actor = this.battle.actor(enemy.uid);
    if (!def || !actor) return;
    const m = def.mechanics;
    if (m?.plates) this.setPlates(enemy.uid, m.plates.count);
    if (m?.guard) this.shells.set(enemy.uid, { glow: this.shellGlow(actor), until: m.guard.untilRound, rounds: 0, broken: false });
    if (m?.idle && Object.values(this.content.monsters).some((d) => d.mechanics?.shelter?.monster === enemy.monsterId)) this.pillars.push(enemy.uid);
    if (m?.shelter) this.sheltered = { uid: enemy.uid, ...this.shelterMarks(actor, m.shelter.pct) };
  }

  private shellGlow(actor: Actor): Graphics {
    const s = K.shell;
    const glow = new Graphics().ellipse(0, -s.lift, s.rx, s.ry).fill({ color: s.color, alpha: s.alpha });
    glow.blendMode = 'add';
    actor.attachBehind(glow);
    return glow;
  }

  private shelterMarks(actor: Actor, pct: number): { ring: Graphics; badge: Container } {
    const s = K.shielded;
    const ring = new Graphics().ellipse(0, -s.lift, s.rx, s.ry).stroke({ width: s.line, color: C.ice }).ellipse(0, -s.lift, s.rx * 0.9, s.ry * 0.9).fill({ color: C.ice, alpha: s.alpha / 3 });
    ring.alpha = s.alpha;
    actor.attachBehind(ring);
    const badge = new Container();
    const icon = drawShieldIcon(new Graphics(), TEXT.small / 2);
    const text: Text = label(t('float.shielded', { n: pct }), TEXT.small, C.ice, true);
    text.anchor.set(0, 0.5);
    text.x = TEXT.small;
    badge.addChild(icon, text);
    badge.pivot.x = (TEXT.small + text.width) / 2 - TEXT.small / 2;
    // Above the bar and right of the pillars: below the bar it would fall off the bottom of the battle panel.
    badge.position.set(s.badgeX, LAYOUT.hpBar.offsetY - s.badgeLift);
    actor.addChild(badge);
    return { ring, badge };
  }

  /** Up to the plate count of hex pips over the boss's HP bar. */
  setPlates(uid: number, plates: number): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    let g = this.pips.get(actor);
    if (!g) {
      g = new Graphics();
      g.position.set(0, LAYOUT.hpBar.offsetY - K.plates.lift);
      actor.addChild(g);
      this.pips.set(actor, g);
    }
    const p = K.plates;
    g.clear();
    const width = plates * (p.size * 2 + p.gap) - p.gap;
    for (let i = 0; i < plates; i++) {
      const x = -width / 2 + p.size + i * (p.size * 2 + p.gap);
      const pts: number[] = [];
      for (let k = 0; k < HEX_SIDES; k++) pts.push(x + Math.cos((k / HEX_SIDES) * PHASE_FULL) * p.size, Math.sin((k / HEX_SIDES) * PHASE_FULL) * p.size);
      g.poly(pts).fill(C.ice).stroke({ width: p.line, color: SKILL_COLOR.dark });
    }
  }

  /** A guard broke (a class skill cracked the shell): the glow goes out. */
  crackShell(uid: number): void {
    const shell = this.shells.get(uid);
    if (!shell || shell.broken) return;
    shell.broken = true;
    shell.glow.visible = false;
  }

  isShelled(uid: number): boolean {
    const shell = this.shells.get(uid);
    return !!shell && !shell.broken;
  }

  chill(uid: number, rounds: number): void {
    // The round it lands in counts on top of the rounds it lasts.
    this.chilled.set(uid, rounds + 1);
    const actor = this.battle.actor(uid);
    if (!actor) return;
    let flake = this.flakes.get(uid);
    if (!flake || flake.destroyed) {
      flake = drawFlake(new Graphics(), K.chill.flake, K.chill.line);
      flake.position.set(-LAYOUT.hpBar.width / 2 - K.chill.x, LAYOUT.hpBar.offsetY + K.chill.y);
      actor.addChild(flake);
      this.flakes.set(uid, flake);
    }
    flake.visible = true;
  }

  private unchill(uid: number): void {
    this.chilled.delete(uid);
    const flake = this.flakes.get(uid);
    if (flake) flake.visible = false;
    const actor = this.battle.actor(uid);
    if (actor && actor.body.tint === C.chill) actor.body.tint = WHITE;
  }

  /** A burning pool spreads under the team line. */
  showPool(rounds: number): void {
    const p = K.pool;
    const front = LAYOUT.battle.centerX - LAYOUT.battle.frontOffset;
    this.pool.position.set(front - p.width / 2 + LAYOUT.battle.teamGap / 2, LAYOUT.battle.ground + p.y);
    this.pool.width = p.width;
    this.pool.scale.y = this.pool.scale.x;
    this.poolRounds = rounds;
    if (this.pool.visible) return;
    this.pool.visible = true;
    void this.tweener.run(p.fadeIn, (v) => (this.pool.alpha = p.alpha * v), easeOut);
  }

  private hidePool(): void {
    if (!this.pool.visible || this.hiding) return;
    this.hiding = true;
    this.poolRounds = 0;
    void this.tweener.run(K.pool.fadeOut, (v) => (this.pool.alpha = K.pool.alpha * (1 - v))).then(() => {
      this.hiding = false;
      if (this.poolRounds === 0) this.pool.visible = false;
    });
  }

  /** A round begins: chills and pools count down, shells age. */
  roundStarted(round: number): void {
    for (const [uid, left] of this.chilled) if (round > 1 && left - 1 <= 0) this.unchill(uid);
    else if (round > 1) this.chilled.set(uid, left - 1);
    // The pool burns as each round begins: it goes the round after its last burn.
    if (this.pool.visible && this.poolRounds <= 0) this.hidePool();
    else if (this.pool.visible) this.poolRounds--;
    for (const shell of this.shells.values()) {
      shell.rounds++;
      if (shell.rounds > shell.until) shell.glow.visible = false;
    }
  }

  /** After every action: the state's truth for chill, plates, shells and the pool. */
  sync(state: RunState): void {
    for (const unit of state.team) {
      if (unit.chill && unit.hp > 0) this.chilled.set(unit.uid, unit.chill.rounds);
      else if (this.chilled.has(unit.uid)) this.unchill(unit.uid);
    }
    for (const enemy of state.enemies) {
      if (enemy.plates !== undefined && enemy.hp > 0) this.setPlates(enemy.uid, enemy.phase2 ? 0 : enemy.plates);
      const shell = this.shells.get(enemy.uid);
      const guard = this.content.monsters[enemy.monsterId]?.mechanics?.guard;
      if (shell && guard) shell.glow.visible = enemy.hp > 0 && !enemy.guardBroken && enemy.age < guard.untilRound;
    }
    if (state.pool) this.showPool(state.pool.rounds);
    else this.hidePool();
  }

  /** Every frame: chill tint survives hurt flashes, pillars crack, the shelter shows while a pillar stands. */
  update(deltaMs: number): void {
    this.elapsed += deltaMs;
    for (const uid of this.chilled.keys()) {
      const actor = this.battle.actor(uid);
      if (actor && !actor.dead && actor.body.tint === WHITE) actor.body.tint = C.chill;
    }
    let standing = false;
    for (const uid of this.pillars) {
      const actor = this.battle.actor(uid);
      if (!actor || actor.dead) continue;
      standing = true;
      if (actor.hpShare < K.pillar.crackedBelow && !this.cracked.has(uid)) {
        this.cracked.add(uid);
        if (this.battle.assets.has(`${actor.prefix}_cracked`)) actor.setBasePose('cracked');
      }
    }
    const shelter = this.sheltered;
    if (!shelter) return;
    const boss = this.battle.actor(shelter.uid);
    const shown = standing && !!boss && !boss.dead;
    shelter.ring.visible = shelter.badge.visible = shown;
    if (shown) shelter.ring.alpha = K.shielded.alpha * (0.75 + 0.25 * Math.sin((this.elapsed / K.shielded.pulse) * PHASE_FULL));
  }

  /** Whether `uid` is one of the pillars sheltering a boss. */
  isPillar(uid: number): boolean {
    return this.pillars.includes(uid);
  }
}

/** A six-armed snowflake of `size` radius. */
function drawFlake(g: Graphics, size: number, line: number): Graphics {
  for (let i = 0; i < FLAKE_ARMS; i++) {
    const a = (i / FLAKE_ARMS) * Math.PI;
    const dx = Math.cos(a) * size;
    const dy = Math.sin(a) * size;
    g.moveTo(-dx, -dy).lineTo(dx, dy);
  }
  g.stroke({ width: line + 2, color: SKILL_COLOR.dark, cap: 'round' });
  for (let i = 0; i < FLAKE_ARMS; i++) {
    const a = (i / FLAKE_ARMS) * Math.PI;
    g.moveTo(-Math.cos(a) * size, -Math.sin(a) * size).lineTo(Math.cos(a) * size, Math.sin(a) * size);
  }
  return g.stroke({ width: line, color: C.ice, cap: 'round' });
}

/** A small heater shield of `size` half-height. */
function drawShieldIcon(g: Graphics, size: number): Graphics {
  return g
    .poly([-size * 0.8, -size, size * 0.8, -size, size * 0.8, 0, 0, size, -size * 0.8, 0])
    .fill(C.iceDeep)
    .stroke({ width: 2, color: C.ice });
}
