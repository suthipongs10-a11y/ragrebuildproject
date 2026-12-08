import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { UnitSkillDef } from '../../../data/gameSchema';
import type { PathTier } from '../../../sim/pathTypes';
import { classSkillIconId, skillGlyph, type SkillGlyph } from '../../anim/skillIconArt';
import { realFrame } from '../../artStore';
import type { PathKey } from '../../anim/pathTuning';
import { UI_COLOR } from '../../theme';
import { emblemNode } from '../../views/pathShapes';
import { darken, lighten, mix, txt } from './kit';
import { INV } from './tuning';

const DARK = 0x14071c;
const PALE = 0xfff4d6;
const GOLD = UI_COLOR.gold;
const SHEEN = 0.16;
const OCT_CUT = 0.28;

function fitted(id: string, size: number): Sprite | null {
  const tex = realFrame(id);
  if (!tex) return null;
  const sprite = new Sprite(tex);
  sprite.anchor.set(0.5);
  sprite.scale.set(size / Math.max(tex.width, tex.height));
  return sprite;
}

function outlined(g: Graphics, r: number): Graphics {
  return g.fill(PALE).stroke({ width: Math.max(2, r * 0.12), color: DARK });
}

const GLYPH: Record<SkillGlyph, (g: Graphics, r: number) => void> = {
  burst: (g, r) => {
    const pts: number[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const d = i % 2 === 0 ? r : r * 0.46;
      pts.push(Math.cos(a) * d, Math.sin(a) * d);
    }
    outlined(g.poly(pts), r);
  },
  shield: (g, r) => {
    g.moveTo(-r * 0.75, -r * 0.85).lineTo(r * 0.75, -r * 0.85).lineTo(r * 0.75, r * 0.1).quadraticCurveTo(r * 0.7, r * 0.7, 0, r).quadraticCurveTo(-r * 0.7, r * 0.7, -r * 0.75, r * 0.1).closePath();
    outlined(g, r);
    g.moveTo(0, -r * 0.6).lineTo(0, r * 0.6).stroke({ width: r * 0.14, color: 0xbfa98a });
  },
  heal: (g, r) => {
    const a = r * 0.3;
    outlined(g.poly([-a, -r, a, -r, a, -a, r, -a, r, a, a, a, a, r, -a, r, -a, a, -r, a, -r, -a, -a, -a]), r);
  },
  fork: (g, r) => {
    const tips: Array<[number, number]> = [[-0.8, -0.8], [0, -0.95], [0.8, -0.8]];
    const line = (): void => {
      g.moveTo(0, r * 0.95).lineTo(0, 0);
      for (const [x, y] of tips) g.moveTo(0, 0).lineTo(x * r, y * r);
    };
    line();
    g.stroke({ width: r * 0.5, color: DARK, cap: 'round' });
    line();
    g.stroke({ width: r * 0.28, color: PALE, cap: 'round' });
  },
  poison: (g, r) => {
    g.moveTo(0, -r).bezierCurveTo(r * 0.2, -r * 0.4, r * 0.85, r * 0.1, r * 0.8, r * 0.45).bezierCurveTo(r * 0.7, r * 0.95, -r * 0.7, r * 0.95, -r * 0.8, r * 0.45).bezierCurveTo(-r * 0.85, r * 0.1, -r * 0.2, -r * 0.4, 0, -r);
    outlined(g, r);
    g.circle(-r * 0.25, r * 0.4, r * 0.16).fill({ color: 0x9a6cff, alpha: 0.8 });
  },
};

/** A rounded square with a bevel: dark rim, body in `color`, a light sheen over the top half. Origin top-left. */
function bevel(size: number, color: number): Graphics {
  const { radius, rim, inset } = INV.skills.icon;
  const r = size * radius;
  return new Graphics()
    .roundRect(0, 0, size, size, r).fill(darken(color, 0.6)).stroke({ width: rim, color: lighten(color, 0.3) })
    .roundRect(inset, inset, size - inset * 2, size - inset * 2, r * 0.7).fill(color)
    .roundRect(inset, inset, size - inset * 2, (size - inset * 2) / 2, r * 0.7).fill({ color: 0xffffff, alpha: SHEEN });
}

/** A class skill's icon `size` px square: `icon_skill_<id>` art, else a class-coloured bevel with a glyph read from its effects. */
export function skillIconNode(skill: UnitSkillDef, classId: string, size: number): Container {
  const holder = new Container();
  const art = fitted(classSkillIconId(skill.id), size);
  if (art) {
    art.position.set(size / 2, size / 2);
    holder.addChild(art);
    return holder;
  }
  const color = INV.skills.classColor[classId] ?? UI_COLOR.panelLine;
  holder.addChild(bevel(size, color));
  const glyph = new Graphics();
  GLYPH[skillGlyph(skill)](glyph, size * INV.skills.icon.glyph);
  glyph.position.set(size / 2, size / 2);
  holder.addChild(glyph);
  return holder;
}

type Shape = 'square' | 'circle' | 'octagon';
const SHAPE: Record<PathTier, Shape> = { skill: 'square', trait: 'circle', empowered: 'square', ultimate: 'octagon' };

function outline(g: Graphics, shape: Shape, size: number, inset: number): Graphics {
  const s = size - inset * 2;
  if (shape === 'circle') return g.circle(size / 2, size / 2, s / 2);
  if (shape === 'octagon') {
    const c = s * OCT_CUT;
    const [a, b] = [inset, size - inset];
    return g.poly([a + c, a, b - c, a, b, a + c, b, b - c, b - c, b, a + c, b, a, b - c, a, a + c]);
  }
  return g.roundRect(inset, inset, s, s, size * INV.skills.icon.radius);
}

export function padlock(size: number, color: number): Graphics {
  const g = new Graphics();
  g.roundRect(0, size * 0.42, size * 0.8, size * 0.58, 3).fill(color);
  g.moveTo(size * 0.14, size * 0.42).lineTo(size * 0.14, size * 0.24).arc(size * 0.4, size * 0.24, size * 0.26, Math.PI, 0).lineTo(size * 0.66, size * 0.42).stroke({ width: 3, color });
  return g;
}

export interface TierIconOpts {
  tier: PathTier;
  artId: string;
  key: PathKey;
  color: number;
  size: number;
  /** Level that opens it; set only while locked. */
  lockedAt: number | null;
}

/**
 * One path tier as a framed icon: skill a square, trait a circle, empowered a gold double square with a "+", ultimate an octagon.
 * Art `artId` fills the frame, else the path's emblem; a locked tier is greyed with a padlock and its level.
 */
export function tierIconNode(o: TierIconOpts): Container {
  const { size, tier } = o;
  const locked = o.lockedAt !== null;
  const shape = SHAPE[tier];
  const gold = tier === 'empowered' || tier === 'ultimate';
  const color = locked ? mix(o.color, UI_COLOR.dim, 0.7) : o.color;
  const holder = new Container();
  const w = INV.skills.icon.rim + 1;
  holder.addChild(outline(new Graphics(), shape, size, 0).fill(darken(color, 0.78)).stroke({ width: w, color: gold && !locked ? GOLD : color }));
  if (tier === 'empowered') holder.addChild(outline(new Graphics(), shape, size, w * 2 + 2).stroke({ width: 2, color: locked ? color : GOLD }));
  const inner = size * INV.skills.icon.inside;
  const art = fitted(o.artId, inner);
  const face = art ?? emblemNode(o.key, inner, color);
  face.position.set(size / 2, size / 2);
  holder.addChild(face);
  if (tier === 'empowered' && !locked) {
    const plus = txt('+', INV.skills.icon.plus, GOLD, { bold: true });
    plus.anchor.set(1, 0);
    plus.position.set(size - 2, -4);
    holder.addChild(plus);
  }
  if (locked) {
    holder.addChild(outline(new Graphics(), shape, size, 0).fill({ color: DARK, alpha: INV.skills.icon.lockDim }));
    const lock = padlock(size * INV.skills.icon.lock, UI_COLOR.text);
    lock.position.set((size - lock.width) / 2, size * 0.1);
    const label = txt(t('skill.up_level', { n: o.lockedAt ?? 0 }), INV.skills.icon.lvSize, UI_COLOR.text, { bold: true });
    label.anchor.set(0.5, 1);
    label.position.set(size / 2, size - 2);
    holder.addChild(lock, label);
  }
  return holder;
}
