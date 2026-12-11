import { Container, Graphics, Sprite, type Texture } from 'pixi.js';
import { t } from '../../app/i18n';
import { BOSS_SKILL_ART as ART, BOSS_SKILL_FALLBACK as FB, BOSS_SKILL_TUNING as T } from '../anim/bossSkillTuning';
import { arc, backOut, easeOut } from '../anim/tween';
import { TEXT } from '../layout';
import { shape } from '../skillfx/kit';
import { UI_COLOR } from '../theme';
import { hasArt, type LookCtx } from './stage';
import { SFX } from '../anim/sfxTuning';
import { sfx } from '../sfx/sfx';

/** Where a luck prop hangs: in front of the boss, toward the middle of the field. */
const propSpot = (c: LookCtx, lift: number): { x: number; y: number } => ({ x: c.boss.x + T.prop.dx, y: c.boss.y - lift });

/** Loaded Dice: the boss's dice tumble in the air and land on their faces (the title die art, else the board's die). */
export async function diceLook(c: LookCtx, faces: number[]): Promise<void> {
  const D = T.dice;
  const assets = c.battle.assets;
  const tumble = hasArt(assets, ART.die.tumble) ? ART.die.tumble.map((id) => assets.frame(id)) : [];
  const poseOf = (face: number): Texture => (assets.has(`${ART.die.pose}${face}`) ? assets.frame(`${ART.die.pose}${face}`) : assets.frame(`${ART.die.flat}${face}`));
  const spot = propSpot(c, D.lift);
  const width = (faces.length - 1) * (D.size + D.gap);
  const dice = faces.map((face, i) => {
    const die = new Sprite(tumble[0] ?? poseOf(face));
    die.anchor.set(0.5);
    die.scale.set(D.size / Math.max(1, die.texture.width));
    die.position.set(spot.x - width / 2 + i * (D.size + D.gap), spot.y);
    c.battle.fx.addChild(die);
    return die;
  });
  sfx(SFX.signature.diceTumble);
  await c.tweener.run(D.tumble, (k) => {
    dice.forEach((die, i) => {
      if (tumble.length > 0) die.texture = tumble[(Math.floor((k * D.tumble) / D.frameMs) + i) % tumble.length] as Texture;
      else die.rotation = k * Math.PI * 4;
      die.y = spot.y - arc(k) * D.size * D.bounce * 4;
    });
  });
  dice.forEach((die, i) => {
    die.rotation = 0;
    die.texture = poseOf(faces[i] ?? 1);
    die.scale.set(D.size / Math.max(1, die.texture.width));
    void c.kit.fx(FB.dieSlam, die.x, die.y, D.slamScale);
  });
  sfx(SFX.signature.diceLand);
  c.kit.shake(T.shake.light);
  const sum = faces.reduce((a, b) => a + b, 0);
  c.battle.fx.float(String(sum), spot.x, spot.y - D.floatLift, D.color, TEXT.big);
  await c.tweener.wait(D.hold);
  for (const die of dice) c.kit.drop(die);
}

/** A gold coin face, for the Coin Toss until its art exists (heads and tails differ by their mark). */
function coinShape(): Graphics {
  const C = T.coin;
  return shape('boss_coin', (g) => {
    const r = C.size / 2;
    g.circle(0, 0, r).fill(C.gold).stroke({ width: 8, color: C.goldDark });
    g.circle(0, 0, r * 0.74).stroke({ width: 5, color: C.rim });
  });
}

/** The landed face, for the drawn coin: heads shows the baron's snake eyes, tails a plain gold star. */
function coinMark(heads: boolean): Graphics {
  const C = T.coin;
  const r = C.size / 2;
  return shape(heads ? 'boss_coin_heads' : 'boss_coin_tails', (g) => {
    if (heads) {
      for (const side of [-1, 1]) g.ellipse(side * r * 0.26, 0, r * 0.15, r * 0.2).fill(C.heads).stroke({ width: 4, color: C.goldDark });
      return;
    }
    const points: number[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const k = i % 2 === 0 ? 0.5 : 0.22;
      points.push(Math.cos(a) * r * k, Math.sin(a) * r * k);
    }
    g.poly(points).fill(C.rim).stroke({ width: 4, color: C.goldDark });
  });
}

/** Coin Toss: the baron's coin flips high, spinning, and lands heads (red flash) or tails (gold bursts out). */
export async function coinLook(c: LookCtx, heads: boolean): Promise<void> {
  const C = T.coin;
  const assets = c.battle.assets;
  const art = hasArt(assets, [...ART.coin.spin, ART.coin.heads, ART.coin.tails]);
  const spin = art ? ART.coin.spin.map((id) => assets.frame(id)) : [];
  const spot = propSpot(c, C.lift);
  const coin: Sprite | Graphics = art ? new Sprite(spin[0]) : coinShape();
  if (coin instanceof Sprite) {
    coin.anchor.set(0.5);
    coin.scale.set(C.size / Math.max(1, coin.texture.width));
  }
  const base = coin.scale.x;
  c.battle.fx.addChild(coin);
  sfx(SFX.signature.coinFlip);
  await c.tweener.run(C.flip, (k) => {
    coin.position.set(spot.x, spot.y - arc(k) * C.rise);
    if (coin instanceof Sprite) coin.texture = spin[Math.floor((k * C.flip) / C.frameMs) % spin.length] as Texture;
    else coin.scale.x = base * Math.abs(Math.cos(k * C.spins * Math.PI));
  });
  if (coin instanceof Sprite) coin.texture = assets.frame(heads ? ART.coin.heads : ART.coin.tails);
  let mark: Graphics | null = null;
  if (!(coin instanceof Sprite)) {
    coin.scale.x = base;
    mark = c.kit.add(coinMark(heads));
    mark.position.copyFrom(coin.position);
  }
  if (!heads) void c.kit.fx(FB.coinBurst, spot.x, spot.y, C.burstScale);
  sfx(SFX.signature.coinLand);
  sfx(heads ? SFX.signature.heads : SFX.signature.tails);
  c.kit.shake(T.shake.light);
  c.battle.fx.float(t(heads ? 'float.heads' : 'float.tails'), spot.x, spot.y - C.size, heads ? UI_COLOR.warn : UI_COLOR.gold, TEXT.big);
  await c.tweener.wait(C.hold);
  c.kit.drop(coin);
  if (mark) c.kit.drop(mark);
}

/** The wheel of fate drawn in eight wedges (sun / skull, from the top, clockwise), until its art exists. */
function wheelShape(segments: string[]): Container {
  const W = T.wheel;
  const r = W.size / 2;
  const wheel = new Container();
  const step = (Math.PI * 2) / segments.length;
  const g = new Graphics();
  segments.forEach((segment, i) => {
    const a0 = -Math.PI / 2 + (i - 0.5) * step;
    g.moveTo(0, 0).arc(0, 0, r, a0, a0 + step).lineTo(0, 0).fill(segment === 'sun' ? W.sun : W.skull).stroke({ width: 4, color: W.rim });
    const mid = a0 + step / 2;
    g.circle(Math.cos(mid) * r * 0.68, Math.sin(mid) * r * 0.68, r * 0.09).fill(segment === 'sun' ? W.pointer : W.rim);
  });
  g.circle(0, 0, r).stroke({ width: 10, color: W.rim });
  g.circle(0, 0, r * 0.14).fill(W.rim);
  wheel.addChild(g);
  return wheel;
}

function pointerShape(): Graphics {
  const W = T.wheel;
  const r = W.size / 2;
  return new Graphics().poly([-18, -r - 26, 18, -r - 26, 0, -r + 12]).fill(W.pointer).stroke({ width: 4, color: W.rim });
}

/** Wheel of Fate: the wheel rises over Fortuna, spins and stops with `segment` under the pointer. */
export async function wheelLook(c: LookCtx, segments: string[], segment: number, outcome: string): Promise<void> {
  const W = T.wheel;
  const assets = c.battle.assets;
  const art = hasArt(assets, [ART.wheel.wheel, ART.wheel.pointer]);
  const spot = propSpot(c, W.lift);
  const holder = new Container();
  holder.position.set(spot.x, spot.y);
  let wheel: Container;
  let pointer: Container;
  if (art) {
    const w = new Sprite(assets.frame(ART.wheel.wheel));
    w.anchor.set(0.5);
    w.scale.set(W.size / Math.max(1, w.texture.width));
    const p = new Sprite(assets.frame(ART.wheel.pointer));
    p.anchor.set(0.5, 0);
    p.scale.set(w.scale.x);
    p.y = -W.size / 2 - p.height / 2;
    wheel = w;
    pointer = p;
  } else {
    wheel = wheelShape(segments);
    pointer = pointerShape();
  }
  holder.addChild(wheel, pointer);
  c.battle.fx.addChild(holder);
  holder.alpha = 0;
  sfx(SFX.signature.wheelAppear);
  await c.tweener.run(W.appear, (k) => {
    holder.alpha = k;
    holder.scale.set(0.6 + 0.4 * k);
  }, backOut);
  // Wedge i sits i steps clockwise from the top: turning the wheel back by that much brings it under the pointer.
  const step = (Math.PI * 2) / Math.max(1, segments.length);
  const end = -(W.turns * Math.PI * 2 + segment * step);
  // A tick each time a wedge passes the pointer, lower as the wheel slows; a clunk when it stops.
  let passed = 0;
  const { from, to } = SFX.wheelTickRate;
  await c.tweener.run(W.spin, (k) => {
    wheel.rotation = end * k;
    const wedge = Math.floor(Math.abs(wheel.rotation) / step);
    if (wedge > passed) {
      passed = wedge;
      sfx(SFX.signature.wheelTick, { rate: from + (to - from) * k });
    }
  }, easeOut);
  sfx(SFX.signature.wheelStop);
  const sun = outcome === 'sun';
  sfx(sun ? SFX.signature.sun : SFX.signature.skull);
  if (sun) void c.kit.fx(FB.sun, c.boss.x, c.boss.y - T.marks.lift, W.auraScale);
  else for (const actor of c.targets) void c.kit.fx(FB.skull, actor.x, actor.y - T.marks.beaconLift * 2, 1);
  c.battle.fx.float(t(sun ? 'float.sun' : 'float.skull'), spot.x, spot.y - W.size / 2 - TEXT.big, sun ? UI_COLOR.gold : UI_COLOR.warn, TEXT.big);
  await c.tweener.wait(W.hold);
  await c.tweener.run(W.fade, (k) => {
    holder.alpha = 1 - k;
  });
  c.battle.fx.removeChild(holder);
  holder.destroy({ children: true });
}
