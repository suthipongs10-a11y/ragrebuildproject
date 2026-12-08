import { Sprite, type Texture } from 'pixi.js';
import { prefersReducedMotion, TUNING } from '../anim/tuning';
import { arc, easeOut, type Tweener } from '../anim/tween';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';

const R = TUNING.reach.reorder;
const U = TUNING.reach.undertow;
/** Lifted over everyone while it flies over the line. */
const FLYING_Z = 9000;

/**
 * The team line thrown out of order (a riptide's swap, the Bell's undertow): every unit whose place changed arcs over
 * to its new spot instead of snapping there. `order`: the line's uids, front first, as the sim now has it.
 */
export async function reorderLine(battle: BattleView, tweener: Tweener, order: number[]): Promise<void> {
  const standing = order.filter((uid) => {
    const actor = battle.actor(uid);
    return actor !== undefined && !actor.dead;
  });
  const moves = battle.lineSpots(standing).flatMap((spot) => {
    const actor = battle.actor(spot.uid);
    if (!actor || (Math.round(actor.x) === Math.round(spot.x) && Math.round(actor.y) === Math.round(spot.y))) return [];
    return [{ actor, from: { x: actor.x, y: actor.y }, to: spot }];
  });
  if (moves.length === 0) return;
  const calm = prefersReducedMotion();
  for (const m of moves) m.actor.zIndex = FLYING_Z;
  await tweener.run(calm ? 0 : R.time, (v) => {
    for (const m of moves) m.actor.position.set(m.from.x + (m.to.x - m.from.x) * v, m.from.y + (m.to.y - m.from.y) * v - R.height * arc(v));
  }, easeOut);
  for (const m of moves) battle.place(m.actor, m.to);
}

/** A swirl of water travels from `from` to `to` while its frames play (the Bell dragging a unit to it). */
export async function travelFx(battle: BattleView, tweener: Tweener, prefix: string, from: Actor, to: Actor): Promise<void> {
  const frames = battle.assets.sequence(prefix);
  const first = frames[0];
  if (!first) return;
  const sprite = new Sprite(first);
  sprite.anchor.set(0.5);
  sprite.blendMode = 'add';
  sprite.scale.set(U.fxScale);
  battle.fx.addChild(sprite);
  const a = { x: from.x, y: from.y - U.lift };
  const b = { x: to.x, y: to.y - U.lift / 2 };
  // The swirl's frames run twice over the trip so it keeps churning the whole way.
  await tweener.run(U.travel, (v) => {
    sprite.position.set(a.x + (b.x - a.x) * v, a.y + (b.y - a.y) * v);
    sprite.texture = frames[Math.floor(v * frames.length * 2) % frames.length] as Texture;
  });
  battle.fx.removeChild(sprite);
  sprite.destroy();
}

/** The line changes places; the Bell's undertow first drags its swirl from the bell to the unit it takes. */
export async function undertow(battle: BattleView, tweener: Tweener, source: number, order: number[]): Promise<void> {
  const caster = battle.actor(source);
  const taken = battle.actor(order[0] ?? -1);
  const puller = caster && battle.assets.has(`${caster.prefix}_pull`) ? caster : null;
  if (puller && taken) {
    puller.setPose('pull');
    await travelFx(battle, tweener, 'fx_bell_undertow', puller, taken);
  }
  await reorderLine(battle, tweener, order);
  if (puller && !puller.dead) puller.setPose('idle');
}
