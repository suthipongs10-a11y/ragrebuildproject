import { Container, Graphics, Sprite, Text } from 'pixi.js';
import type { Rarity } from '../../data/gameSchema';
import { PIXEL_LAB } from '../anim/pixelLabTuning';
import { RIG_TUNING } from '../anim/rigTuning';
import { TUNING } from '../anim/tuning';
import type { GameAssets } from '../assets';
import { RIG_ART_SCALE, RIG_REF_TO_FRAME } from '../rig/knightParts';
import { RigPuppet } from '../rig/RigPuppet';
import type { RigLook, RigShield } from '../rig/rigLook';
import type { RigMove } from '../rig/RigMotion';
import { COLOR, FONT_FAMILY, UI_COLOR } from '../theme';

const LABEL = { fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: '700', fill: COLOR.cream, stroke: { color: UI_COLOR.black, width: 4 } } as const;
const R = PIXEL_LAB.rig;
const PANEL_BG = 0x1c1024;
/** The rarity each blade stands for in the game, so the lab shows its light too. */
const LAB_RARITY: Record<string, Rarity> = { sword_fine: 'rare', sword_legend: 'legendary' };

/** `rest` = the reference pose without the battle stance (for the proportion check). */
export type RigAnim = 'rest' | 'idle' | 'run' | RigMove;

/** Length of a move as the duel battle plays it. */
function moveMs(move: RigMove): number {
  const b = TUNING.duel.strike;
  if (move === 'attack') return b.crouch + b.lunge + b.hold;
  if (move === 'hurt') return TUNING.duel.hit.duration;
  if (move === 'death') return TUNING.death.duration;
  return RIG_TUNING.victory.ms;
}

/**
 * Pixel Lab "Rig knight": the cut-out knight at game scale beside the painted knight and the reference image, the
 * same rig enlarged, and an overlay on the reference to check proportions. Buttons swap gear and play each move.
 */
export class RigPanel extends Container {
  readonly puppets: RigPuppet[] = [];
  private readonly overlay: RigPuppet;
  private readonly refUnder: Sprite;
  private now = 0;
  private anim: RigAnim = 'idle';
  private nextAt = 0;
  speed = 1;
  /** Frozen: the clock only moves through `freeze` (screenshots of one pose). */
  frozen = false;
  look: RigLook = { weapon: 'sword_plain', head: 'head_helmet', shield: 'shield', rarity: null };

  constructor(assets: GameAssets) {
    super();
    const { width } = PIXEL_LAB.arena;
    const bg = new Sprite(assets.image(PIXEL_LAB.backdrop));
    const scale = width / bg.texture.width;
    bg.scale.set(scale);
    bg.y = R.groundY + R.groundBand - bg.texture.height * scale;
    const mask = new Graphics().rect(0, 0, R.stripWidth, R.groundY + R.groundBand).fill(UI_COLOR.black);
    bg.mask = mask;
    this.addChild(new Graphics().rect(0, 0, width, R.height).fill(PANEL_BG), bg, mask);

    const painted = new Sprite(assets.frame(R.paintedFrame));
    painted.anchor.set(0.5, 1);
    painted.scale.set(R.game);
    painted.position.set(R.painted, R.groundY);
    this.addChild(painted, this.refSprite(assets, R.ref, R.groundY, R.game));
    this.refUnder = this.refSprite(assets, R.overlay, R.bigGroundY, R.big);
    this.addChild(this.refUnder);
    for (const [x, y, s] of [[R.live, R.groundY, R.game], [R.bigLive, R.bigGroundY, R.big], [R.overlay, R.bigGroundY, R.big]] as const) {
      const p = new RigPuppet(assets);
      p.position.set(x, y);
      p.scale.set(s);
      this.puppets.push(p);
      this.addChild(p);
    }
    this.overlay = this.puppets[2] as RigPuppet;
    this.overlay.alpha = R.overlayAlpha;
    this.caption('painted', R.painted, R.labelY);
    this.caption('rig (game scale)', R.live, R.labelY);
    this.caption('reference', R.ref, R.labelY);
    this.caption(`rig x${R.big}`, R.bigLive, R.labelY);
    this.caption('rig over reference', R.overlay, R.labelY);
    this.setLook(this.look);
  }

  private refSprite(assets: GameAssets, x: number, y: number, scale: number): Sprite {
    const ref = new Sprite(assets.frame(R.refFrame));
    ref.anchor.set(R.refAnchor[0], R.refAnchor[1]);
    // The reference frame is shrunk by the pipeline factor; this brings it to the rig's frame size.
    ref.scale.set((scale * RIG_REF_TO_FRAME) / RIG_ART_SCALE);
    ref.position.set(x, y);
    return ref;
  }

  private caption(text: string, x: number, y: number): void {
    const t = new Text({ text, style: LABEL });
    t.anchor.set(0.5, 0);
    t.position.set(x, y);
    this.addChild(t);
  }

  setLook(look: Partial<RigLook>): void {
    this.look = { ...this.look, ...look };
    for (const p of this.puppets) p.setLook(this.look);
  }

  /** Diagnostics: which layers of the overlay show, and how strong the rig is over the reference. */
  overlayLayers(rig: boolean, ref: boolean, rigAlpha: number = R.overlayAlpha): void {
    this.overlay.visible = rig;
    this.overlay.alpha = rigAlpha;
    this.refUnder.visible = ref;
  }

  showOverlay(on: boolean): void {
    this.overlay.visible = on;
  }

  /** Loops `anim`: idle/run continuously, moves replayed after a pause. */
  play(anim: RigAnim): void {
    this.anim = anim;
    for (const p of this.puppets) {
      p.motion.setStance(anim !== 'rest');
      p.motion.reset();
      p.motion.setRunning(anim === 'run', 1);
    }
    this.nextAt = this.now;
  }

  /** Shows `anim` exactly `ms` after it starts (for contact sheets). */
  freeze(anim: RigAnim, ms: number): void {
    this.frozen = true;
    this.now = 0;
    for (const p of this.puppets) {
      p.motion.setStance(anim !== 'rest');
      p.motion.reset();
      p.motion.setRunning(false, 1);
      p.update(0);
      if (anim === 'run') p.motion.setRunning(true, 1);
      else if (anim !== 'idle' && anim !== 'rest') p.motion.play(anim, moveMs(anim), TUNING.duel.strike);
      p.update(ms);
    }
  }

  update(dt: number): void {
    if (this.frozen) return;
    this.now += dt * this.speed;
    const move = this.anim === 'idle' || this.anim === 'run' || this.anim === 'rest' ? null : this.anim;
    if (move && this.now >= this.nextAt) {
      for (const p of this.puppets) p.motion.play(move, moveMs(move), TUNING.duel.strike);
      const hold = move === 'death' || move === 'victory' ? R.hold : 0;
      this.nextAt = this.now + moveMs(move) + TUNING.duel.strike.recover + R.replay + hold;
    }
    if (move === 'death' || move === 'victory') {
      if (this.now >= this.nextAt - R.replay) for (const p of this.puppets) p.motion.reset();
    }
    for (const p of this.puppets) p.update(this.now);
  }
}

/** The "Rig knight" buttons of pixellab.html (`data-rig="key=value"`). */
export function wireRigButtons(panel: RigPanel): void {
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-rig]'));
  const state: Record<string, string> = { weapon: 'sword_plain', head: 'head_helmet', shield: 'shield', anim: 'idle', overlay: 'true', slow: '1' };
  const sync = (): void => {
    for (const b of buttons) {
      const [key = '', value] = (b.dataset.rig ?? '').split('=');
      b.setAttribute('aria-pressed', String(state[key] === value));
    }
  };
  for (const b of buttons) {
    b.addEventListener('click', () => {
      const [key = '', value = ''] = (b.dataset.rig ?? '').split('=');
      state[key] = value;
      if (key === 'weapon') panel.setLook({ weapon: value as RigLook['weapon'], rarity: LAB_RARITY[value] ?? null });
      else if (key === 'head') panel.setLook({ head: value as RigLook['head'] });
      else if (key === 'shield') panel.setLook({ shield: value === 'none' ? null : (value as RigShield) });
      else if (key === 'overlay') panel.showOverlay(value === 'true');
      else if (key === 'slow') panel.speed = Number(value);
      else if (key === 'anim') panel.play(value as RigAnim);
      sync();
    });
  }
  sync();
}
