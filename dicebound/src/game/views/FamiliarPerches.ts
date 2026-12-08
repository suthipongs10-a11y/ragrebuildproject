import { Container, Graphics, Sprite, type Point } from 'pixi.js';
import type { Content } from '../../data/content';
import type { FamiliarKind } from '../../data/familiarSchema';
import { familiarsOf } from '../../sim/familiars';
import type { RunState } from '../../sim/types';
import { TUNING, prefersReducedMotion } from '../anim/tuning';
import { easeOut, type Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import { frameAnchor } from '../gear/anchors';
import { LAYOUT } from '../layout';
import type { Actor } from './Actor';

/** One familiar on its hero: the creature over the shoulder, the aura ring under the feet and the badge by the HP bar. */
class Perch {
  readonly node = new Container();
  readonly creature: Sprite;
  readonly ring = new Graphics();
  readonly badge: Sprite;
  private baseY = 0;
  private flashing = 0;

  constructor(readonly familiarId: string, readonly kind: FamiliarKind, readonly host: number, readonly actor: Actor, private readonly assets: GameAssets) {
    const F = TUNING.helpers.familiar;
    this.creature = new Sprite(assets.frame(this.frameId('idle')));
    this.creature.anchor.set(0.5, 0.75);
    this.creature.scale.set(F.perch.scale * F.perch.flip, F.perch.scale);
    this.node.addChild(this.creature);
    this.node.eventMode = 'none';
    const color = F.colors[kind];
    this.ring.ellipse(0, 0, F.ring.rx + F.ring.line * 2, F.ring.ry + F.ring.line).fill({ color, alpha: F.ring.glow });
    this.ring.ellipse(0, 0, F.ring.rx, F.ring.ry).stroke({ color, width: F.ring.line, alpha: 1 });
    this.ring.y = F.ring.y;
    this.ring.alpha = F.ring.alpha;
    this.ring.eventMode = 'none';
    const icon = `icon_helper_${familiarId}`;
    this.badge = new Sprite(assets.has(icon) ? assets.frame(icon) : assets.frame(this.frameId('idle')));
    this.badge.anchor.set(1, 0.5);
    this.badge.width = this.badge.height = F.icon.size;
    this.badge.position.set(-LAYOUT.hpBar.width / 2 - F.icon.gap, LAYOUT.hpBar.offsetY + LAYOUT.hpBar.height / 2);
    this.badge.eventMode = 'none';
    actor.attachBehind(this.ring);
    actor.addChild(this.node, this.badge);
    this.place();
  }

  private frameId(pose: 'idle' | 'attack'): string {
    return `summon_small_${this.familiarId}_${pose}`;
  }

  /** Shoulder spot from the hero's idle head anchor (stable across poses); the lunge offset is added every frame. */
  place(): void {
    const F = TUNING.helpers.familiar.perch;
    const body = this.actor.body;
    const head = frameAnchor(`${this.actor.prefix}_idle`)?.head;
    const tex = body.texture;
    this.node.x = head ? head.x - tex.width * body.anchor.x + F.dx : F.fallback.x;
    this.baseY = head ? head.y - tex.height * body.anchor.y + F.dy : F.fallback.y;
    this.node.y = this.baseY;
  }

  update(elapsed: number, index: number): void {
    const F = TUNING.helpers.familiar;
    // Follows the hero's lunge (the body slides inside the actor) without the actor's tweens knowing about it.
    this.creature.x = this.actor.body.x;
    if (prefersReducedMotion()) {
      this.node.y = this.baseY;
      this.ring.alpha = F.ring.alpha;
      return;
    }
    const phase = (elapsed / F.perch.bobPeriod + index * 0.29) * Math.PI * 2;
    this.node.y = this.baseY + F.perch.bob * Math.sin(phase);
    this.ring.alpha = F.ring.alpha * (1 - F.ring.pulse * (0.5 + 0.5 * Math.sin((elapsed / F.ring.period) * Math.PI * 2)));
  }

  /** The proc moment: the attack frame and a little hop, then back to idle. */
  async flash(tweener: Tweener): Promise<void> {
    const F = TUNING.helpers.familiar;
    const token = ++this.flashing;
    this.creature.texture = this.assets.frame(this.frameId(this.assets.has(this.frameId('attack')) ? 'attack' : 'idle'));
    await tweener.run(F.flash, (t) => {
      const s = F.perch.scale * (1 + 0.18 * Math.sin(t * Math.PI));
      this.creature.scale.set(s * F.perch.flip, s);
    }, easeOut);
    if (token === this.flashing) this.creature.texture = this.assets.frame(this.frameId('idle'));
  }

  destroy(): void {
    this.node.destroy({ children: true });
    this.ring.destroy();
    this.badge.destroy();
  }
}

/** Every familiar on the field, perched on its hero's actor. Rebuilt from the state; a familiar with no hero is not shown. */
export class FamiliarPerches {
  private readonly perches = new Map<string, Perch>();

  constructor(private readonly content: Content, private readonly assets: GameAssets, private readonly tweener: Tweener) {}

  sync(state: RunState, actorOf: (uid: number) => Actor | undefined): void {
    const wanted = new Set<string>();
    for (const owned of familiarsOf(state)) {
      const def = this.content.helpers.familiars.byId[owned.familiarId];
      const actor = owned.host === null ? undefined : actorOf(owned.host);
      if (!def || !actor || owned.host === null) continue;
      wanted.add(owned.familiarId);
      const have = this.perches.get(owned.familiarId);
      if (have && have.actor === actor) {
        have.place();
        continue;
      }
      have?.destroy();
      this.perches.set(owned.familiarId, new Perch(owned.familiarId, def.kind, owned.host, actor, this.assets));
    }
    for (const [id, perch] of this.perches) {
      if (wanted.has(id)) continue;
      perch.destroy();
      this.perches.delete(id);
    }
  }

  update(elapsed: number): void {
    let i = 0;
    for (const perch of this.perches.values()) perch.update(elapsed, i++);
  }

  /** Plays the proc pose; resolves when it is over. */
  flash(familiarId: string): Promise<void> {
    return this.perches.get(familiarId)?.flash(this.tweener) ?? Promise.resolve();
  }

  /** Where the familiar is, in the coordinates of `space` (the battle's fx layer). */
  pointOf(familiarId: string, space: Container): Point | null {
    const perch = this.perches.get(familiarId);
    if (!perch || !perch.actor.visible) return null;
    return space.toLocal(perch.creature.getGlobalPosition());
  }

  clear(): void {
    for (const perch of this.perches.values()) perch.destroy();
    this.perches.clear();
  }
}
