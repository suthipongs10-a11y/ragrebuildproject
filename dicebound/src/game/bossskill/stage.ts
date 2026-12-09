import { Sprite, type Texture } from 'pixi.js';
import type { Content } from '../../data/content';
import type { Tweener } from '../anim/tween';
import type { GameAssets } from '../assets';
import type { FxKit } from '../skillfx/kit';
import type { Actor } from '../views/Actor';
import type { BattleView } from '../views/BattleView';
import type { HudView } from '../views/HudView';

/** What a boss-move look gets: the battle, its effect kit, the boss and the heroes the move reaches (front first). */
export interface LookCtx {
  content: Content;
  battle: BattleView;
  tweener: Tweener;
  kit: FxKit;
  hud: HudView;
  boss: Actor;
  bossUid: number;
  targets: Actor[];
}

/** True when every id is real art in the atlas (a pack 25 picture), so the look can use it instead of its stand-in. */
export function hasArt(assets: GameAssets, ids: readonly string[]): boolean {
  return ids.every((id) => assets.has(id));
}

/** A numbered sequence (`prefix_0..n`) when its first frame is real art, else empty. */
export function artSequence(assets: GameAssets, prefix: string): Texture[] {
  return assets.has(`${prefix}_0`) ? assets.sequence(prefix) : [];
}

/** A sprite on the battle's effect layer; black-backed art is added to the scene, keyed art drawn as it is. */
export function fxSprite(c: LookCtx, texture: Texture, blend: 'normal' | 'add'): Sprite {
  const sprite = new Sprite(texture);
  sprite.anchor.set(0.5);
  sprite.blendMode = blend;
  c.battle.fx.addChild(sprite);
  return sprite;
}

/** Cycles `frames` on `sprite` for `time` (looping every `frameMs` x frames), with `update(t)` riding along. */
export function animate(c: LookCtx, sprite: Sprite, frames: readonly Texture[], frameMs: number, time: number, update?: (t: number) => void): Promise<void> {
  return c.tweener.run(time, (t) => {
    if (frames.length > 0) sprite.texture = frames[Math.floor((t * time) / frameMs) % frames.length] as Texture;
    update?.(t);
  });
}

/** Where a hit lands on a fighter (its middle). */
export const midOf = (actor: Actor, lift: number): { x: number; y: number } => ({ x: actor.x, y: actor.y - lift });

/** The middle of the team line (between its front-most and back-most heroes); null when nobody stands. */
export function teamMiddle(c: LookCtx, uids: number[]): { x: number; y: number } | null {
  const actors = uids.map((uid) => c.battle.actor(uid)).filter((a): a is Actor => a !== undefined && !a.dead);
  if (actors.length === 0) return null;
  const xs = actors.map((a) => a.x);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: actors.reduce((sum, a) => sum + a.y, 0) / actors.length };
}
