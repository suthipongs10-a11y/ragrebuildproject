import { Container, Sprite } from 'pixi.js';
import { t } from '../../app/i18n';
import type { Content } from '../../data/content';
import type { RunState } from '../../sim/types';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { easeIn, easeOut, type Tweener } from '../anim/tween';
import { LAYOUT, TEXT } from '../layout';
import { FxKit } from '../skillfx/kit';
import { UI_COLOR } from '../theme';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';
import { ComboBanner } from '../views/ComboBanner';
import type { HudView } from '../views/HudView';
import type { StatusMarks } from './StatusMarks';

const K = TUNING.reach;
const C = K.colors;
const BL = K.bell;
const HEAD = 300;

/**
 * The Reach bosses on screen: the Hollow Bell's toll pips, Great Toll, dive and resurfacing, its banner and its slow
 * sinking defeat; Admiral Brinegrave's flooded deck and the "sheltered" badge while a gunner stands; and anything that
 * rises out of the water instead of walking on (a boss with an intro frame, the gunners).
 */
export class BellCues {
  private readonly kit: FxKit;
  private readonly banner: ComboBanner;
  private readonly pips = new Map<number, { root: Container; sprites: Sprite[] }>();
  /** Exposed bosses and the rounds their badge still shows (the landing round counted). */
  private readonly exposed = new Map<number, number>();
  /** Bosses sheltered by a living monster of the named kind. */
  private readonly sheltered = new Map<number, { monster: string; pct: number }>();
  /** Every enemy of this fight and its kind (summons included), for the shelter check. */
  private readonly field = new Map<number, string>();
  /** Shelterers that have boarded the boss's deck this fight (each takes the next deck spot). */
  private boarded = 0;

  constructor(
    private readonly content: Content,
    private readonly tweener: Tweener,
    private readonly battle: BattleView,
    hud: HudView,
    private readonly marks: StatusMarks,
  ) {
    this.kit = new FxKit(battle, tweener);
    this.banner = new ComboBanner(tweener);
    this.banner.position.set(LAYOUT.battle.x + LAYOUT.battle.width / 2, LAYOUT.battle.y + LAYOUT.banner.y);
    hud.addChild(this.banner);
  }

  private hasPose(actor: Actor, pose: string): boolean {
    return this.battle.assets.has(`${actor.prefix}_${pose}`);
  }

  /** How an enemy comes on: a boss with an intro frame and a sheltering monster rise out of the water; others walk. */
  entrance(actor: Actor, monsterId: string): Promise<void> | null {
    const def = this.content.monsters[monsterId];
    if (!def) return null;
    const shelters = Object.values(this.content.monsters).some((d) => d.mechanics?.shelter?.monster === monsterId);
    const intro = def.traits.includes('boss') && this.hasPose(actor, 'intro');
    if (!intro && !shelters) return null;
    if (shelters) this.board(actor, monsterId);
    return this.rise(actor, intro ? 'intro' : 'idle', intro ? K.rise.splashScale : K.rise.gunnerSplash);
  }

  /** A sheltering monster boards the deck of the boss it shelters: in front of its hull, clear of its face and bar. */
  private board(actor: Actor, monsterId: string): void {
    const boss = [...this.sheltered].find(([, shelter]) => shelter.monster === monsterId);
    const host = boss ? this.battle.actor(boss[0]) : undefined;
    if (!host) return;
    const deck = K.rise.deck;
    const spot = deck[this.boarded++ % deck.length];
    if (!spot) return;
    actor.position.set(host.x + spot.dx, host.y + spot.dy);
    actor.zIndex = host.zIndex + this.boarded;
  }

  private async rise(actor: Actor, pose: string, splash: number): Promise<void> {
    const r = K.rise;
    actor.alpha = 1;
    actor.setPose(pose);
    void this.battle.fx.play('fx_bell_dive_splash', actor.x, actor.y - BL.dive.splashLift, splash);
    await this.tweener.run(prefersReducedMotion() ? 0 : r.time, (v) => {
      actor.body.y = r.depth * (1 - v);
      actor.body.alpha = v;
    }, easeOut);
    if (pose === 'idle') return;
    await this.tweener.wait(r.introHold);
    actor.setPose('idle');
  }

  /** A new fight: toll pips for a tolling boss, the shelter it may get later, nothing left of the last fight. */
  spawned(enemies: Array<{ uid: number; monsterId: string }>, tollMax: (monsterId: string) => number): void {
    this.pips.clear();
    this.exposed.clear();
    this.sheltered.clear();
    this.field.clear();
    this.boarded = 0;
    for (const enemy of enemies) {
      this.joined(enemy.uid, enemy.monsterId);
      const m = this.content.monsters[enemy.monsterId]?.mechanics;
      if (m?.toll) this.setToll(enemy.uid, 0, tollMax(enemy.monsterId));
      if (m?.shelter) this.sheltered.set(enemy.uid, { monster: m.shelter.monster, pct: m.shelter.pct });
    }
  }

  /** An enemy joined the fight (a summoned gunner). */
  joined(uid: number, monsterId: string): void {
    this.field.set(uid, monsterId);
  }

  /** The toll pips over the boss's bar: lit stacks bright, the next one dim, the rest unlit. */
  setToll(uid: number, toll: number, max: number, cracked = false): void {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    let row = this.pips.get(uid);
    if (!row || row.root.parent !== actor) {
      const root = new Container();
      actor.addChild(root);
      row = { root, sprites: [] };
      this.pips.set(uid, row);
    }
    const p = BL.pip;
    while (row.sprites.length < max) {
      const sprite = new Sprite();
      sprite.anchor.set(0.5);
      row.root.addChild(sprite);
      row.sprites.push(sprite);
    }
    const width = max * p.size + (max - 1) * p.gap;
    row.sprites.forEach((sprite, i) => {
      sprite.visible = i < max;
      const state = i < toll ? 'bright' : i === toll ? (cracked ? 'cracked' : 'dim') : 'unlit';
      sprite.texture = this.battle.assets.frame(`ui_toll_pip_${state}`);
      sprite.width = sprite.height = p.size;
      sprite.position.set(-width / 2 + p.size / 2 + i * (p.size + p.gap), LAYOUT.hpBar.offsetY - p.lift);
    });
    row.root.visible = !actor.dead;
  }

  /** One more stack (or the count reset after a Great Toll): a small toll over the bell and the pip lights. */
  async toll(uid: number, toll: number, max: number): Promise<void> {
    this.setToll(uid, toll, max);
    const actor = this.battle.actor(uid);
    if (!actor || toll === 0) return;
    void this.battle.fx.play('fx_bell_toll', actor.x, actor.y - BL.toll.lift, BL.toll.fxScale);
    const sprite = this.pips.get(uid)?.sprites[toll - 1];
    if (sprite) {
      const base = sprite.scale.x;
      void this.tweener.run(BL.toll.lightTime, (v) => sprite.scale.set(base * (1 + 0.5 * (1 - v))), easeOut);
    }
    await this.tweener.wait(BL.toll.hold);
  }

  /** The Great Toll: the special frame, a huge ring of sound over the team and the field shakes. */
  async greatToll(uid: number, team: Actor[]): Promise<void> {
    const actor = this.battle.actor(uid);
    const g = BL.great;
    actor?.setPose('special');
    await this.tweener.wait(g.special);
    const line = team.filter((a) => !a.dead);
    if (line.length > 0) {
      const x = line.reduce((sum, a) => sum + a.x, 0) / line.length;
      const y = Math.max(...line.map((a) => a.y)) - HEAD / 2;
      void this.battle.fx.play('fx_bell_great_toll', x, y, g.fxScale);
    }
    this.battle.shake(g.shake);
    await this.tweener.wait(g.hold);
  }

  /** The hits of the Great Toll come here, one per unit: its number, or "ABSORBED" when a shield took all of it. */
  tollHit(target: Actor, damage: number, absorbed: number): void {
    target.hurt();
    target.changeHp(-damage, -absorbed);
    const head = { x: target.x, y: target.y - HEAD / 2 };
    if (absorbed > 0) this.battle.fx.float(t('float.absorbed'), head.x, head.y - TEXT.small, C.absorbed, TEXT.small);
    if (damage > 0) this.battle.fx.float(String(damage), head.x, head.y, UI_COLOR.warn);
  }

  /** The count after a Great Toll: the bell settles back. */
  settle(uid: number): void {
    const actor = this.battle.actor(uid);
    if (actor && !actor.dead) actor.setPose('idle');
  }

  /** Phase 2: the Bell's banner, or the admiral's deck flooding. */
  async phaseChanged(uid: number, monsterId: string): Promise<void> {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const ph = BL.phase;
    const calm = prefersReducedMotion();
    if (!calm) this.kit.flashScreen(C.sea, ph.flash, ph.flashTime);
    actor.setPose('special');
    if (this.content.monsters[monsterId]?.mechanics?.dive) {
      if (!calm) this.battle.shake(BL.great.shake);
      await this.banner.show(t('banner.bell_dives'), t('banner.bell_dives_sub'), C.sea, true, { hold: calm ? ph.bannerHoldCalm : ph.bannerHold });
    } else {
      void this.battle.fx.play('fx_bell_dive_splash', actor.x, actor.y - BL.dive.splashLift, K.rise.splashScale);
      await this.tweener.wait(BL.dive.hold);
    }
    if (!actor.dead) actor.setPose('idle');
  }

  /** Dives: the dive frame and a splash, then it lies low under the water, out of reach (its heal shows). */
  async dived(uid: number, healed: number): Promise<void> {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const d = BL.dive;
    actor.setPose('dive');
    void this.battle.fx.play('fx_bell_dive_splash', actor.x, actor.y - d.splashLift, d.splashScale);
    await this.tweener.wait(d.hold);
    actor.setBasePose('submerged');
    this.marks.badge(uid, 'untargetable', t('float.untargetable'), C.submerged, BL.pip.size);
    if (healed > 0) {
      actor.changeHp(healed);
      this.battle.fx.float(`+${healed}`, actor.x, actor.y - HEAD / 2, UI_COLOR.heal);
    }
  }

  /** Surfaces: the resurface frame and a splash, then it hangs there stunned and exposed. */
  async surfaced(uid: number, pct: number, rounds: number): Promise<void> {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    actor.setBasePose('idle');
    actor.setPose('resurface');
    this.marks.badge(uid, 'untargetable', null);
    void this.battle.fx.play('fx_bell_dive_splash', actor.x, actor.y - BL.dive.splashLift, BL.surface.splashScale);
    await this.tweener.wait(BL.surface.hold);
    actor.setBasePose('stunned');
    this.exposed.set(uid, rounds + 1);
    this.marks.badge(uid, 'exposed', t('float.exposed', { n: pct }), C.exposed, BL.pip.size);
  }

  stunned(uid: number): void {
    const actor = this.battle.actor(uid);
    if (actor) this.battle.fx.float(t('float.stunned'), actor.x, actor.y - HEAD, C.exposed, TEXT.small);
  }

  /** A round begins: a dazed boss wakes, and the exposed badge counts down. */
  roundStarted(round: number): void {
    for (const [uid, left] of this.exposed) {
      const actor = this.battle.actor(uid);
      if (actor && !actor.dead && this.hasPose(actor, 'stunned') && round > 1) actor.setBasePose('idle');
      if (round <= 1) continue;
      if (left - 1 > 0) this.exposed.set(uid, left - 1);
      else {
        this.exposed.delete(uid);
        this.marks.badge(uid, 'exposed', null);
      }
    }
  }

  /** The Bell falls: its defeated frame sinks slowly under the water. */
  async sink(uid: number): Promise<void> {
    const actor = this.battle.actor(uid);
    if (!actor) return;
    const d = BL.defeat;
    void this.battle.fx.play('fx_bell_dive_splash', actor.x, actor.y - BL.dive.splashLift, BL.dive.splashScale);
    await actor.die('defeated', { keep: true });
    const row = this.pips.get(uid);
    if (row) row.root.visible = false;
    this.marks.badge(uid, 'exposed', null);
    this.marks.badge(uid, 'untargetable', null);
    await this.tweener.run(d.time, (v) => {
      actor.body.y = d.sink * v;
      actor.body.alpha = 1 - v;
    }, easeIn);
    actor.visible = false;
  }

  /** After every action: pips, the dive and the exposure as the state has them. */
  sync(state: RunState, tollMax: (monsterId: string) => number): void {
    for (const enemy of state.enemies) {
      const actor = this.battle.actor(enemy.uid);
      if (!actor || enemy.hp <= 0) continue;
      if (enemy.toll !== undefined) this.setToll(enemy.uid, enemy.toll, tollMax(enemy.monsterId));
      if (!this.content.monsters[enemy.monsterId]?.mechanics?.dive) continue;
      actor.setBasePose(enemy.submerged ? 'submerged' : 'idle');
      this.marks.badge(enemy.uid, 'untargetable', enemy.submerged ? t('float.untargetable') : null, C.submerged, BL.pip.size);
      this.marks.badge(enemy.uid, 'exposed', enemy.exposed ? t('float.exposed', { n: enemy.exposed.pct }) : null, C.exposed, BL.pip.size);
    }
  }

  /** Every frame: the shelter badge shows on its boss while any monster sheltering it stands. */
  update(): void {
    for (const [uid, shelter] of this.sheltered) {
      const boss = this.battle.actor(uid);
      let shown = false;
      for (const [other, kind] of this.field) {
        const actor = this.battle.actor(other);
        if (kind === shelter.monster && actor && !actor.dead) shown = true;
      }
      shown &&= !!boss && !boss.dead;
      this.marks.badge(uid, 'sheltered', shown ? t('float.sheltered', { n: shelter.pct }) : null, C.sheltered);
    }
  }
}
