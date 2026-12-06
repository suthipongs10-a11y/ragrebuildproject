import type { Content } from '../../data/content';
import type { GameEvent } from '../../sim/types';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { UI_COLOR } from '../theme';
import { Actor } from './Actor';
import type { FxLayer } from './FxLayer';

type Summoned = Extract<GameEvent, { type: 'HelpersSummoned' }>['helpers'][number];

interface Member {
  helperId: string;
  actor: Actor;
  flying: boolean;
  frontline: boolean;
  /** Hover height of a flyer before its bob. */
  baseY: number;
}

/** What the squad needs from the battle panel: a place in its actor table and a re-layout of the team line. */
export interface SquadHost {
  addActor(uid: number, actor: Actor): void;
  removeActor(uid: number): void;
  relayout(): void;
}

/** The helpers on the battlefield: ground ones stand in the team line, flyers hover over it with a gentle bob. */
export class HelperSquad {
  private readonly members = new Map<number, Member>();

  constructor(
    private readonly content: Content,
    private readonly assets: GameAssets,
    private readonly tweener: Tweener,
    private readonly fx: FxLayer,
    private readonly host: SquadHost,
  ) {}

  has(uid: number): boolean {
    return this.members.has(uid);
  }

  /** Living ground helpers that stand before (`front`) or behind the units, in summon order. */
  groundUids(front: boolean): number[] {
    return [...this.members].filter(([, m]) => !m.flying && m.frontline === front && !m.actor.dead).map(([uid]) => uid);
  }

  /** Puts the flyers in their spots over the team; `frontX` is the x of the front of the team line. */
  placeFlyers(frontX: number): void {
    const { fly } = TUNING.helpers;
    let i = 0;
    for (const m of this.members.values()) {
      if (!m.flying) continue;
      // At most maxActive (2) helpers exist, one spot each.
      m.actor.x = frontX + (fly.xs[i % fly.xs.length] ?? 0);
      m.baseY = fly.y;
      m.actor.y = fly.y;
      m.actor.zIndex = fly.y;
      i++;
    }
  }

  /** Every frame: flyers bob (not with reduced motion). */
  update(elapsed: number): void {
    const { bob, bobPeriod } = TUNING.helpers.fly;
    const still = prefersReducedMotion();
    let i = 0;
    for (const m of this.members.values()) {
      if (!m.flying || m.actor.dead) continue;
      m.actor.y = still ? m.baseY : m.baseY + bob * Math.sin(((elapsed / bobPeriod) + i * 0.37) * Math.PI * 2);
      i++;
    }
  }

  /** A fight opens: missing or fallen helpers come through a portal; the ones still standing are topped up. */
  async summon(list: Summoned[]): Promise<void> {
    const arriving: Member[] = [];
    for (const entry of list) {
      let m = this.members.get(entry.uid);
      if (m && m.helperId !== entry.helperId) {
        this.drop(entry.uid);
        m = undefined;
      }
      if (!m) {
        m = this.make(entry);
        this.members.set(entry.uid, m);
        this.host.addActor(entry.uid, m.actor);
        arriving.push(m);
      } else if (m.actor.dead) {
        m.actor.revive();
        arriving.push(m);
      }
      m.actor.setHp(entry.hp, entry.hp, 0, false);
    }
    this.host.relayout();
    const { portal } = TUNING.helpers;
    await Promise.all(arriving.map(async (m) => {
      m.actor.alpha = 0;
      void this.fx.play('fx_summon_portal', m.actor.x, m.actor.y - portal.lift, portal.scale);
      await this.tweener.run(portal.fadeIn, (v) => (m.actor.alpha = v), easeOut);
    }));
  }

  private make(entry: Summoned): Member {
    const def = this.content.helpers.byId[entry.helperId];
    const flying = def?.flying ?? false;
    const actor = new Actor(this.assets, this.tweener, `summon_${def?.tier ?? 'small'}_${entry.helperId}`, 1, TUNING.helpers.barWidth, UI_COLOR.hpTeam);
    actor.scale.set(flying ? TUNING.helpers.flyScale : TUNING.helpers.groundScale);
    return { helperId: entry.helperId, actor, flying, frontline: def?.frontline ?? false, baseY: 0 };
  }

  /** A helper fell: it swirls away instead of leaving a body. */
  async fall(uid: number): Promise<void> {
    const m = this.members.get(uid);
    if (!m || m.actor.dead) return;
    this.leaveFx(m);
    await m.actor.die(null);
  }

  /** A lost fight: whoever still stands leaves the field. */
  async leave(uids: number[]): Promise<void> {
    await Promise.all(uids.map((uid) => this.fall(uid)));
  }

  /** A dismissed helper is gone for good. */
  dismiss(helperId: string): void {
    for (const [uid, m] of this.members) if (m.helperId === helperId) this.drop(uid);
    this.host.relayout();
  }

  private leaveFx(m: Member): void {
    const { leave } = TUNING.helpers;
    void this.fx.play('fx_summon_leave', m.actor.x, m.actor.y - leave.lift, leave.scale);
  }

  private drop(uid: number): void {
    this.members.delete(uid);
    this.host.removeActor(uid);
  }

  clear(): void {
    for (const uid of [...this.members.keys()]) this.drop(uid);
  }
}
