import { Container, Graphics } from 'pixi.js';
import { t } from '../app/i18n';
import type { PathRole } from '../data/pathSchema';
import type { PathCard, PathTierCard } from '../sim/pathTypes';
import { hexColor, keyOfPath } from './anim/pathArt';
import { PATH_TUNING } from './anim/pathTuning';
import { pathName, tidyNumbers, tierText } from './pathText';
import { UI_COLOR } from './theme';
import { darken, lighten, mix, roundBox, txt } from './ui/inventory/kit';
import { emblemNode } from './views/pathShapes';

const C = PATH_TUNING.choice;
const INNER = C.cardW - C.pad * 2;
const LOCK_GAP = 6;

function lock(color: number, level: number): Container {
  const holder = new Container();
  const s = C.padlock;
  const g = new Graphics();
  g.roundRect(0, s * 0.42, s * 0.8, s * 0.58, 3).fill(color);
  g.moveTo(s * 0.14, s * 0.42).lineTo(s * 0.14, s * 0.24).arc(s * 0.4, s * 0.24, s * 0.26, Math.PI, 0).lineTo(s * 0.66, s * 0.42).stroke({ width: 3, color });
  const text = txt(t('skill.up_level', { n: level }), C.tierChip, color, { bold: true });
  text.position.set(s * 0.8 + LOCK_GAP, (s - text.height) / 2 + 2);
  holder.addChild(g, text);
  return holder;
}

function tierRow(parent: Container, row: PathTierCard, color: number, descSize: number, y: number): number {
  const node = new Container();
  const { name, desc } = tierText(row.tier, row.id, row.numbers);
  const tag = txt(t(`path.tier.${row.tier}`), C.tierChip, UI_COLOR.black, { bold: true });
  tag.style.stroke = { color: UI_COLOR.black, width: 0 };
  const tagW = tag.width + C.chipPadX * 2;
  const tagH = tag.height + 6;
  const plate = new Graphics().roundRect(0, 0, tagW, tagH, tagH / 2).fill(row.unlocked ? color : mix(color, UI_COLOR.panelLine, 0.6));
  tag.position.set(C.chipPadX, 3);
  node.addChild(plate, tag);
  const side = row.unlocked ? null : lock(UI_COLOR.dim, row.level);
  const room = INNER - tagW - 12 - (side ? side.width + 12 : 0);
  const title = txt(name, C.tierName, row.unlocked ? UI_COLOR.text : UI_COLOR.dim, { bold: true });
  title.scale.set(Math.min(1, room / title.width));
  title.position.set(tagW + 12, (tagH - title.height * title.scale.y) / 2);
  node.addChild(title);
  if (side) {
    side.position.set(INNER - side.width, (tagH - C.padlock) / 2);
    node.addChild(side);
  }
  const body = txt(desc, descSize, row.unlocked ? UI_COLOR.text : UI_COLOR.dim, { wrap: INNER });
  body.position.set(0, tagH + 6);
  node.addChild(body);
  node.alpha = row.unlocked ? 1 : C.lockedAlpha + 0.2;
  node.position.set(C.pad, y);
  parent.addChild(node);
  return y + tagH + 6 + body.height + C.rowGap;
}

function chips(parent: Container, heading: string, roles: PathRole[], color: number, y: number): number {
  const node = new Container();
  node.position.set(C.pad, y);
  const head = txt(heading, C.labelSize, color, { bold: true });
  head.position.set(0, (C.chipH - head.height) / 2);
  node.addChild(head);
  let x = head.width + C.chipGap + 4;
  let row = 0;
  for (const role of roles) {
    const label = txt(t(`pathrole.${role}`), C.chipSize, UI_COLOR.text, { bold: true });
    const w = label.width + C.chipPadX * 2;
    if (x + w > INNER && x > 0) {
      x = 0;
      row++;
    }
    const chip = new Container();
    chip.addChild(new Graphics().roundRect(0, 0, w, C.chipH, C.chipH / 2).fill({ color: darken(color, 0.7), alpha: 0.9 }).stroke({ width: 2, color }));
    label.position.set(C.chipPadX, (C.chipH - label.height) / 2);
    chip.addChild(label);
    chip.position.set(x, row * (C.chipH + 6));
    node.addChild(chip);
    x += w + C.chipGap;
  }
  parent.addChild(node);
  return y + (row + 1) * (C.chipH + 6) + 4;
}

function compose(card: PathCard, descSize: number): { node: Container; height: number } {
  const color = hexColor(card.color);
  const key = keyOfPath(card.pathId);
  const node = new Container();
  node.addChild(roundBox(C.cardW, C.cardH, C.radius, mix(UI_COLOR.panel, color, C.washAlpha), color, C.line));
  node.addChild(new Graphics().roundRect(0, 0, C.cardW, C.headerH, C.radius).fill({ color: darken(color, 0.55), alpha: 0.95 }).rect(0, C.headerH - C.radius, C.cardW, C.radius).fill({ color: darken(color, 0.55), alpha: 0.95 }));
  const emblem = emblemNode(key, C.emblem, color);
  emblem.position.set(C.pad + C.emblem / 2, C.headerH / 2);
  const name = txt(pathName(card.pathId), C.nameSize, lighten(color, 0.55), { bold: true, wrap: INNER - C.emblem - 16 });
  name.position.set(C.pad + C.emblem + 16, (C.headerH - name.height) / 2);
  node.addChild(emblem, name);
  const tagline = txt(t(`path.${card.pathId}.tagline`), C.tagSize, UI_COLOR.dim, { wrap: INNER });
  tagline.position.set(C.pad, C.headerH + 12);
  node.addChild(tagline);
  let y = C.headerH + 12 + tagline.height + C.rowGap + 4;
  for (const row of card.tiers) y = tierRow(node, row, color, descSize, y);
  // The dice synergy: the roll the path reads on the board.
  const syn = txt(`${t('path.synergyLabel')}: ${t(`pathsynergy.${card.synergyId}.name`)}`, C.tierName - 3, lighten(color, 0.4), { bold: true, wrap: INNER });
  syn.position.set(C.pad, y);
  const synBody = txt(t(`pathsynergy.${card.synergyId}.desc`, tidyNumbers(card.synergyNumbers)), descSize, UI_COLOR.text, { wrap: INNER });
  synBody.position.set(C.pad, y + syn.height + 2);
  node.addChild(syn, synBody);
  y += syn.height + 2 + synBody.height + C.rowGap + 4;
  y = chips(node, t('path.strong'), card.strong, PATH_TUNING.chip.strong, y);
  y = chips(node, t('path.weak'), card.weak, PATH_TUNING.chip.weak, y);
  return { node, height: y + C.pad - 6 };
}

/** One path as a card of C.cardW x C.cardH: header, tagline, the four tiers (locked ones dimmed with their level), the dice synergy and the role chips. Text shrinks until it fits. */
export function buildPathCard(card: PathCard): Container {
  for (let size = C.descSize; ; size -= C.descStep) {
    const { node, height } = compose(card, size);
    if (height <= C.cardH || size <= C.descMin) return node;
    node.destroy({ children: true });
  }
}
