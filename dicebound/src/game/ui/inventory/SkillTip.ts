import { Container } from 'pixi.js';
import { UI_COLOR } from '../../theme';
import { roundBox, txt } from './kit';
import { INV } from './tuning';

export interface TipText {
  /** Small coloured tag line (tier or level). */
  tag: string;
  title: string;
  body: string;
  accent: number;
}

/** The detail box of the skill panel: a tag, a name and the full text, standing on `bottom` and held inside the column. */
export class SkillTip extends Container {
  constructor() {
    super();
    this.visible = false;
    this.eventMode = 'none';
  }

  show(text: TipText, x: number, bottom: number): void {
    for (const child of this.removeChildren()) child.destroy({ children: true });
    const { w, pad, tag, title, body, radius, back, backAlpha, gap } = INV.skills.tip;
    const rows = [txt(text.tag, tag, text.accent, { bold: true, wrap: w - pad * 2 }), txt(text.title, title, UI_COLOR.text, { bold: true, wrap: w - pad * 2 }), txt(text.body, body, UI_COLOR.text, { wrap: w - pad * 2 })];
    let y = pad;
    for (const row of rows) {
      row.position.set(pad, y);
      y += row.height + gap;
    }
    const h = y - gap + pad;
    this.addChild(roundBox(w, h, radius, back, text.accent, INV.skills.tip.line, backAlpha), ...rows);
    this.position.set(Math.max(0, Math.min(x, INV.bag.w - w)), bottom - h);
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }
}
