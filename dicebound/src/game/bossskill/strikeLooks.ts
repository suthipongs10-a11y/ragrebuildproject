import { Graphics, type Sprite } from 'pixi.js';
import { BOSS_SKILL_ART as ART, BOSS_SKILL_FALLBACK as FB, BOSS_SKILL_TUNING as T } from '../anim/bossSkillTuning';
import { prefersReducedMotion } from '../anim/tuning';
import { easeIn, easeOut, linear } from '../anim/tween';
import { shape } from '../skillfx/kit';
import type { Actor } from '../views/Actor';
import { animate, artSequence, fxSprite, hasArt, type LookCtx } from './stage';
import { SFX } from '../anim/sfxTuning';
import { sfx } from '../sfx/sfx';

/** The boss's grunt as it heaves into its move (the lunge of its special pose). */
const heave = (): void => sfx(SFX.signature.heave, { gain: SFX.layerGain });

/** A rough sandstone boulder, for Rockfall until its art exists. */
function rockShape(variant: number): Graphics {
  const R = T.rockfall;
  return shape(`boss_rock_${variant}`, (g) => {
    const r = R.size / 2;
    const bumps = [1, 0.82, 0.95, 0.78, 1.05, 0.86, 0.97, 0.8];
    const points: number[] = [];
    bumps.forEach((k, i) => {
      const a = (i / bumps.length) * Math.PI * 2 + variant;
      points.push(Math.cos(a) * r * k, Math.sin(a) * r * k * (variant === 1 ? 0.7 : 1));
    });
    g.poly(points).fill(R.rock).stroke({ width: 6, color: R.rockDark });
    g.circle(-r * 0.3, -r * 0.3, r * 0.22).fill({ color: R.rockLight, alpha: 0.8 });
    g.moveTo(-r * 0.1, r * 0.1).lineTo(r * 0.35, r * 0.4).stroke({ width: 4, color: R.rockDark });
  });
}

/** One boulder falls from the sky onto `actor` and bursts into dust. */
async function dropRock(c: LookCtx, actor: Actor, i: number): Promise<void> {
  const R = T.rockfall;
  const assets = c.battle.assets;
  const id = ART.boulders[i % ART.boulders.length] ?? '';
  let rock: Sprite | Graphics;
  const art = assets.has(id);
  if (art) {
    rock = fxSprite(c, assets.frame(id), 'normal');
    rock.scale.set(R.artSize / Math.max(1, rock.texture.width));
  } else rock = c.kit.add(rockShape(i % 3));
  const groundY = actor.y - R.land;
  const spin = art ? 0 : R.spin;
  rock.position.set(actor.x, groundY - R.drop);
  await c.tweener.run(R.fall, (t) => {
    rock.y = groundY - R.drop * (1 - t);
    rock.rotation = spin * t;
  }, easeIn);
  c.kit.drop(rock);
  sfx(SFX.signature.rockLand);
  const dust = artSequence(assets, ART.rockDust);
  if (dust.length > 0) void c.battle.fx.playFrames(dust, actor.x, actor.y - R.dustArtLift, R.dustArtScale, undefined, undefined, 'normal');
  else void c.kit.fx(FB.rockDust, actor.x, actor.y - R.dustLift, R.dustScale);
  c.kit.shake(R.shake);
}

/** Rockfall: the golem heaves, then a boulder per marked hero, one after another. */
export async function rockfallLook(c: LookCtx): Promise<void> {
  await c.boss.attack('special', undefined, heave);
  await Promise.all(c.targets.map((actor, i) => c.tweener.wait(i * T.rockfall.stagger).then(() => dropRock(c, actor, i))));
  await c.tweener.wait(T.rockfall.hold);
}

/** Lightning Column: a pillar of lightning on each marked hero, back to front, with a pale flash. */
export async function columnLook(c: LookCtx): Promise<void> {
  const C = T.column;
  await c.boss.attack('special', undefined, heave);
  const art = artSequence(c.battle.assets, ART.column);
  const strike = async (actor: Actor): Promise<void> => {
    if (art.length > 0) {
      const sprite = fxSprite(c, art[0] as Sprite['texture'], 'add');
      sprite.anchor.set(0.5, 1);
      sprite.position.set(actor.x, actor.y);
      sprite.scale.set(C.scale);
      await animate(c, sprite, art, C.frameMs, C.frameMs * art.length);
      c.kit.drop(sprite);
    } else {
      // A tall stretched bolt with the tyrant's storm at its foot.
      void c.kit.fx(FB.columnBase, actor.x, actor.y - 40, C.baseScale);
      const bolt = c.battle.assets.sequence(FB.column);
      const sprite = fxSprite(c, bolt[0] as Sprite['texture'], 'add');
      sprite.anchor.set(0.5, 1);
      sprite.position.set(actor.x, actor.y);
      sprite.scale.set(C.scale, C.scale * C.height);
      await animate(c, sprite, bolt, C.frameMs, C.frameMs * Math.max(1, bolt.length));
      c.kit.drop(sprite);
    }
  };
  const order = [...c.targets].reverse();
  const strikes = order.map((actor, i) => c.tweener.wait(i * C.stagger).then(() => {
    if (!prefersReducedMotion()) c.kit.flashScreen(C.flash, C.flashAlpha, C.flashMs);
    c.kit.shake(C.shake);
    sfx(SFX.signature.column);
    return strike(actor);
  }));
  await Promise.all(strikes);
}

/** A saw gear, for Gear Grinder until its art exists. */
function gearShape(): Graphics {
  const G = T.grinder;
  return shape('boss_gear', (g) => {
    const r = G.size / 2;
    for (let i = 0; i < G.teeth; i++) {
      const a = (i / G.teeth) * Math.PI * 2;
      const w = (Math.PI / G.teeth) * 0.55;
      g.poly([Math.cos(a - w) * r * 0.8, Math.sin(a - w) * r * 0.8, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + w) * r * 0.8, Math.sin(a + w) * r * 0.8]).fill(G.steel).stroke({ width: 4, color: G.steelDark });
    }
    g.circle(0, 0, r * 0.8).fill(G.steel).stroke({ width: 6, color: G.steelDark });
    g.circle(0, 0, r * 0.32).fill(G.steelDark);
    g.circle(0, 0, r * 0.14).fill(G.steel);
  });
}

/** Gear Grinder: a great gear rolls out of the machine and grinds through the front heroes. */
export async function grinderLook(c: LookCtx): Promise<void> {
  const G = T.grinder;
  const assets = c.battle.assets;
  await c.boss.attack('special', undefined, heave);
  const last = c.targets[c.targets.length - 1];
  if (!last) return;
  let gear: Sprite | Graphics;
  if (assets.has(ART.gear)) {
    gear = fxSprite(c, assets.frame(ART.gear), 'normal');
    gear.scale.set(G.size / Math.max(1, gear.texture.width));
  } else gear = c.kit.add(gearShape());
  const y = last.y - G.lift;
  const from = c.boss.x + G.startDx;
  const to = last.x;
  gear.position.set(from, y);
  const sparks = artSequence(assets, ART.sparks);
  const hit = new Set<Actor>();
  sfx(SFX.signature.gearRoll);
  await c.tweener.run(G.roll, (t) => {
    gear.x = from + (to - from) * t;
    gear.rotation = -G.turns * Math.PI * 2 * t;
    for (const actor of c.targets) {
      if (hit.has(actor) || gear.x > actor.x) continue;
      hit.add(actor);
      sfx(SFX.signature.grind);
      if (sparks.length > 0) void c.battle.fx.playFrames(sparks, actor.x, y, G.sparksScale);
      else void c.kit.fx(FB.sparks, actor.x, y, G.sparksScale);
      c.kit.shake(T.shake.light);
    }
  }, easeIn);
  await c.kit.life(gear, G.fade, (t) => {
    gear.alpha = 1 - t;
  });
}

/** Inferno Breath: one long stream from the dragon's mouth over the whole line, each hero catching fire front to back. */
export async function infernoLook(c: LookCtx): Promise<void> {
  const I = T.inferno;
  const assets = c.battle.assets;
  await c.boss.attack('special', undefined, heave);
  const back = c.targets[c.targets.length - 1];
  if (!back) return;
  const mouthX = c.boss.x + I.mouthDx;
  const mouthY = c.boss.y + I.mouthDy;
  const art = artSequence(assets, ART.inferno);
  const hasStream = art.length > 0;
  // The new strip flows right to left; the stand-in breath flows left to right, so it is mirrored.
  const frames = hasStream ? art : assets.sequence(FB.inferno);
  const sprite = fxSprite(c, frames[0] as Sprite['texture'], 'add');
  sprite.anchor.set(hasStream ? 1 : 0, 0.5);
  sprite.position.set(mouthX, mouthY);
  sprite.tint = hasStream ? 0xffffff : I.tint;
  // The art stream is aimed from the mouth at the line's average middle height (back rows stand higher than the
  // front), reaching as far left as the back hero, so it sweeps through the whole line.
  const lineY = c.targets.reduce((sum, a) => sum + a.y, 0) / c.targets.length - I.heroLift;
  const dx = mouthX - back.x;
  const dy = hasStream ? lineY - mouthY : 0;
  sprite.rotation = Math.atan2(-dy, dx);
  const length = Math.max(1, Math.hypot(dx, dy));
  const width = Math.max(1, sprite.texture.width);
  const sx = (length / width) * (hasStream ? 1 : -1);
  const sy = (hasStream ? I.artHeight : I.height) * Math.abs(sx);
  const lit = new Set<Actor>();
  sfx(SFX.signature.breath);
  await animate(c, sprite, frames, I.frameMs, I.grow, (t) => {
    sprite.scale.set(sx * easeOut(t), sy);
    const reach = mouthX - dx * easeOut(t);
    for (const actor of c.targets) {
      if (lit.has(actor) || actor.x < reach) continue;
      lit.add(actor);
      sfx(SFX.signature.catchFire);
      void c.kit.fx(FB.infernoHit, actor.x, actor.y - I.heroLift, I.stepScale);
    }
  });
  await animate(c, sprite, frames, I.frameMs, I.hold);
  await c.kit.life(sprite, I.fade, (t) => {
    sprite.alpha = 1 - t;
  }, linear);
}

/** Whether the Hex Cauldron has its art (both frames). */
export const hasCauldronArt = (c: LookCtx): boolean => hasArt(c.battle.assets, ART.cauldron);
