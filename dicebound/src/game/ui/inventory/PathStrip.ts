import { Container, Graphics } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { PathCard, PathTierCard } from '../../../sim/pathTypes';
import { tierIconId } from '../../anim/skillIconArt';
import { hexColor, keyOfPath } from '../../anim/pathArt';
import { pathName } from '../../pathText';
import { UI_COLOR } from '../../theme';
import { emblemNode } from '../../views/pathShapes';
import { darken, lighten, mix, roundBox, txt } from './kit';
import { padlock, tierIconNode } from './skillIcon';
import { INV } from './tuning';

export interface StripOpts {
  card: PathCard;
  /** The class skill level, "Lv 3/5". */
  level: string;
  /** Show the glowing ACTIVE frame (two paths learned and this one in force). */
  active: boolean;
  /** Set on the idle path of two: tapping the strip's button makes it the active one. */
  onSwitch: (() => void) | null;
  /** A tier icon was hovered or tapped (null: left). */
  onTier: (row: PathTierCard | null, icon: Container, how: 'over' | 'tap' | 'out') => void;
}

/** One path as a slim strip: emblem, name in the path colour, the four tier icons, then ACTIVE or a Switch button. */
export function buildPathStrip(o: StripOpts): Container {
  const S = INV.skills.strip;
  const color = hexColor(o.card.color);
  const key = keyOfPath(o.card.pathId);
  const node = new Container();
  if (o.active) {
    for (const g of INV.skills.glow) node.addChild(new Graphics().roundRect(0, 0, INV.bag.w, S.h, S.radius).stroke({ width: g.w, color: UI_COLOR.gold, alpha: g.alpha }));
  }
  node.addChild(roundBox(INV.bag.w, S.h, S.radius, mix(UI_COLOR.panel, color, S.wash), o.active ? UI_COLOR.gold : color, o.active ? INV.skills.activeBorder : S.line));
  const emblem = emblemNode(key, S.emblem, color);
  emblem.position.set(S.pad + S.emblem / 2, S.h / 2);
  const name = txt(pathName(o.card.pathId), S.name, lighten(color, 0.55), { bold: true });
  name.scale.set(Math.min(1, S.nameW / name.width));
  const lv = txt(o.level, S.levelSize, UI_COLOR.dim, { bold: true });
  const stack = name.height * name.scale.y + lv.height - S.levelPull;
  name.position.set(S.pad * 2 + S.emblem, (S.h - stack) / 2);
  lv.position.set(name.x, name.y + name.height * name.scale.y - S.levelPull);
  node.addChild(emblem, name, lv);

  const skillRow = o.card.tiers.find((r) => r.tier === 'skill');
  o.card.tiers.forEach((row, i) => {
    const icon = tierIconNode({ tier: row.tier, artId: tierIconId(row, skillRow?.id ?? row.id), key, color, size: S.icon, lockedAt: row.unlocked ? null : row.level });
    icon.position.set(S.tierX + i * S.tierStep, (S.h - S.icon) / 2);
    icon.eventMode = 'static';
    icon.cursor = 'pointer';
    icon.hitArea = { contains: (x: number, y: number) => x >= -S.hitPad && x <= S.icon + S.hitPad && y >= -S.hitPad * 2 && y <= S.icon + S.hitPad * 2 };
    icon.on('pointerover', () => o.onTier(row, icon, 'over'));
    icon.on('pointertap', () => o.onTier(row, icon, 'tap'));
    icon.on('pointerout', () => o.onTier(null, icon, 'out'));
    node.addChild(icon);
  });

  const right = S.tierX + 3 * S.tierStep + S.icon + S.pad;
  const room = INV.bag.w - right - S.pad;
  if (o.active) {
    const label = txt(t('inv.skill_active'), INV.skills.pill, UI_COLOR.gold, { bold: true });
    label.anchor.set(0.5);
    label.position.set(right + room / 2, S.h / 2);
    node.addChild(label);
  } else if (o.onSwitch) {
    const button = new Container();
    const text = txt(t('inv.path_switch'), INV.text.small, UI_COLOR.text, { bold: true });
    const w = Math.min(room, text.width + S.pad * 2);
    button.addChild(roundBox(w, S.h - S.pad, S.radius - 4, INV.color.neutral, INV.color.neutralEdge, INV.button.line));
    text.position.set((w - text.width) / 2, (S.h - S.pad - text.height) / 2);
    button.addChild(text);
    button.position.set(right + (room - w) / 2, S.pad / 2);
    button.eventMode = 'static';
    button.cursor = 'pointer';
    button.on('pointertap', o.onSwitch);
    node.addChild(button);
  }
  return node;
}

/** A slim stand-in strip: a padlock and one line ("Path unlocks at Lv2", "2nd path: Lv5"). */
export function buildPathSlot(text: string, ready: boolean): Container {
  const S = INV.skills.strip;
  const node = new Container();
  node.addChild(roundBox(INV.bag.w, S.slimH, S.radius, darken(UI_COLOR.panel, 0.25), UI_COLOR.panelLine, S.line - 1, 0.85));
  const label = txt(text, INV.text.label, ready ? UI_COLOR.gold : UI_COLOR.dim, { bold: true });
  const lock = padlock(S.slotLock, ready ? UI_COLOR.gold : UI_COLOR.dim);
  lock.position.set(S.pad * 1.5, (S.slimH - S.slotLock) / 2);
  node.addChild(lock);
  label.position.set(S.pad * 2 + S.slotLock, (S.slimH - label.height) / 2);
  node.addChild(label);
  return node;
}
