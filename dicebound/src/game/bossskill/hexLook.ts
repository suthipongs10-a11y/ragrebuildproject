import { Graphics, type Sprite } from 'pixi.js';
import { BOSS_SKILL_ART as ART, BOSS_SKILL_FALLBACK as FB, BOSS_SKILL_TUNING as T } from '../anim/bossSkillTuning';
import { arc, backOut, easeInOut } from '../anim/tween';
import { shape } from '../skillfx/kit';
import type { Actor } from '../views/Actor';
import { animate, artSequence, fxSprite, hasArt, type LookCtx } from './stage';
import { SFX } from '../anim/sfxTuning';
import { sfx } from '../sfx/sfx';

const H = T.hex;

/** An iron pot of green brew on three legs, for the Hex Cauldron until its art exists. */
function potShape(): Graphics {
  return shape('boss_cauldron', (g) => {
    const r = H.size / 2;
    for (const dx of [-0.55, 0, 0.55]) g.rect(dx * r - 7, r * 0.55, 14, r * 0.35).fill(H.pot);
    g.ellipse(0, r * 0.1, r, r * 0.72).fill(H.pot).stroke({ width: 6, color: H.potRim });
    g.ellipse(0, -r * 0.42, r * 0.92, r * 0.24).fill(H.potRim);
    g.ellipse(0, -r * 0.42, r * 0.78, r * 0.17).fill(H.brewDark);
    g.ellipse(0, -r * 0.45, r * 0.62, r * 0.11).fill(H.brew);
  });
}

/** A glowing skull-wisp, for the flying hexes until their art exists (added to the scene like black-backed art). */
function wispShape(): Graphics {
  return shape('boss_hex_wisp', (g) => {
    g.circle(0, 0, 30).fill({ color: H.glow, alpha: 0.35 });
    g.circle(0, 0, 18).fill({ color: H.brew, alpha: 0.85 });
    g.circle(-6, -3, 4).fill(H.brewDark);
    g.circle(6, -3, 4).fill(H.brewDark);
  });
}

/** The cauldron rises between the witch and the team, bubbles, and a hex flies from it into every poisoned hero. */
export async function hexLook(c: LookCtx): Promise<void> {
  const assets = c.battle.assets;
  void c.boss.attack('special');
  // The team's front hero stands nearest the witch: the pot rises in the gap between them.
  const front = c.targets[0];
  const fromX = front ? front.x : c.boss.x;
  const groundY = front ? front.y : c.boss.y;
  const x = fromX + (c.boss.x - fromX) * H.at;
  const art = hasArt(assets, ART.cauldron) ? ART.cauldron.map((id) => assets.frame(id)) : [];
  let pot: Sprite | Graphics;
  if (art.length > 0) {
    pot = fxSprite(c, art[0] as Sprite['texture'], 'normal');
    pot.anchor.set(0.5, 1);
    pot.scale.set(H.size / Math.max(1, pot.texture.width));
  } else pot = c.kit.add(potShape());
  // The drawn pot is centred on its body; the art stands on its bottom edge.
  const baseY = art.length > 0 ? groundY : groundY - H.size * 0.45;
  pot.alpha = 0;
  sfx(SFX.signature.cauldron);
  await c.tweener.run(H.rise / 2, (t) => {
    pot.alpha = t;
    pot.position.set(x, baseY + (1 - t) * H.rise * 0.2);
  }, backOut);
  if (art.length === 0) void c.kit.fx(FB.bubbles, x, groundY - H.size * 0.6, 0.8);
  // The brew bubbles a few times while it boils.
  for (let i = 0; i < SFX.bubbles; i++) void c.tweener.wait((H.bubble * i) / SFX.bubbles).then(() => sfx(SFX.signature.bubble));
  if (art.length > 0) await animate(c, pot as Sprite, art, H.frameMs, H.bubble);
  else await c.tweener.wait(H.bubble);
  const skulls = artSequence(assets, ART.skulls);
  const flights = c.targets.map((actor, i) => c.tweener.wait(i * H.skullStagger).then(() => fly(c, actor, x, groundY - H.size * 0.6, skulls)));
  await Promise.all(flights);
  await c.kit.life(pot, H.fade, (t) => {
    pot.alpha = 1 - t;
  });
}

/** One hex flies an arc from the pot into `actor` and bursts into poison there. */
async function fly(c: LookCtx, actor: Actor, x: number, y: number, frames: Sprite['texture'][]): Promise<void> {
  const node = frames.length > 0 ? fxSprite(c, frames[0] as Sprite['texture'], 'add') : c.kit.add(wispShape());
  sfx(SFX.signature.hexFly);
  if (frames.length > 0) node.scale.set(H.skullScale);
  // The new skulls face right; they fly left toward the team.
  if (frames.length > 0) node.scale.x = -H.skullScale;
  const toX = actor.x;
  const toY = actor.y - H.skullLift;
  const flight = (t: number): void => {
    node.position.set(x + (toX - x) * t, y + (toY - y) * t - arc(t) * H.skullLift);
  };
  if (frames.length > 0) await animate(c, node as Sprite, frames, T.inferno.frameMs, H.skullFlight, flight);
  else await c.tweener.run(H.skullFlight, flight, easeInOut);
  c.kit.drop(node);
  sfx(SFX.signature.hexBurst);
  void c.kit.fx(FB.skulls, toX, toY, H.skullScale * 1.4);
}
