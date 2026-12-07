import { Container, Graphics, Rectangle, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../../../app/viewport';
import type { Content } from '../../../data/content';
import { familiarOn } from '../../../sim/familiars';
import type { RunState } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { UI_COLOR } from '../../theme';
import { unitPrefix } from '../../unitLook';
import { Btn, roundBox, txt } from './kit';
import { INV } from './tuning';

/** 'craft': a first craft, only heroes without a familiar can take it. 'move': any other hero; one holding a familiar swaps. */
export type PickMode = 'craft' | 'move';

/**
 * The altar's "Choose a hero" step: the team as large cards (portrait, name, what it holds), over a dimmed altar.
 * A tap on an open card picks it; Cancel closes the step. It only reads the state and hands the pick back.
 */
export class HostPicker extends Container {
  private readonly body = new Container();

  constructor(private readonly content: Content, private readonly assets: GameAssets) {
    super();
    this.visible = false;
  }

  get isOpen(): boolean {
    return this.visible;
  }

  open(state: RunState, familiarId: string, mode: PickMode, onPick: (uid: number) => void): void {
    const P = INV.altar.picker;
    for (const child of this.removeChildren()) child.destroy({ children: true });
    this.body.removeChildren();
    const dim = new Graphics().rect(0, 0, DESIGN_WIDTH, DESIGN_HEIGHT).fill({ color: UI_COLOR.black, alpha: P.dim });
    dim.eventMode = 'static';
    const x = (DESIGN_WIDTH - P.w) / 2;
    const y = (DESIGN_HEIGHT - P.h) / 2;
    const frame = roundBox(P.w, P.h, P.radius, INV.panel.back, UI_COLOR.gold, P.line);
    frame.position.set(x, y);
    frame.eventMode = 'static';
    const title = txt(t('altar.pick_title', { name: t(`helper.${familiarId}.name`) }), P.title, UI_COLOR.gold, { bold: true });
    title.position.set(x + P.pad, y + P.pad);
    const hint = txt(t('altar.pick_hint'), P.hint, UI_COLOR.dim, { wrap: P.w - P.pad * 2 });
    hint.position.set(x + P.pad, title.y + title.height + 8);
    const count = state.team.length;
    const cardW = Math.min(P.card.w, (P.w - P.pad * 2 - P.card.gap * (count - 1)) / Math.max(1, count));
    const left = x + (P.w - (count * cardW + (count - 1) * P.card.gap)) / 2;
    state.team.forEach((unit, i) => {
      const card = this.heroCard(state, unit.uid, familiarId, mode, cardW, onPick);
      card.position.set(left + i * (cardW + P.card.gap), y + P.card.y);
      this.body.addChild(card);
    });
    const cancel = new Btn(P.cancel.w, P.cancel.h, t('altar.pick_cancel'), () => this.close());
    cancel.position.set(x + (P.w - P.cancel.w) / 2, y + P.h - P.pad - P.cancel.h);
    this.addChild(dim, frame, title, hint, this.body, cancel);
    this.visible = true;
  }

  close(): boolean {
    if (!this.visible) return false;
    this.visible = false;
    return true;
  }

  private heroCard(state: RunState, uid: number, familiarId: string, mode: PickMode, w: number, onPick: (uid: number) => void): Container {
    const P = INV.altar.picker.card;
    const unit = state.team.find((u) => u.uid === uid);
    const view = new Container();
    if (!unit) return view;
    const holding = familiarOn(state, uid);
    const here = holding?.familiarId === familiarId;
    const open = mode === 'craft' ? holding === undefined : !here;
    view.addChild(roundBox(w, P.h, P.radius, P.back, open ? UI_COLOR.gold : UI_COLOR.panelLine, open ? P.line : P.line / 2));
    const face = new Sprite(this.assets.frame(`${unitPrefix(this.content.units[unit.unitId]?.sprite ?? '', unit.tier)}_idle`));
    face.anchor.set(0.5, 1);
    face.scale.set(Math.min(P.portrait / face.texture.width, P.portrait / face.texture.height));
    face.position.set(w / 2, P.portrait + P.portraitY);
    if (unit.hp <= 0) face.alpha = INV.tabs.fallenAlpha;
    const name = txt(t(`unit.${unit.unitId}.name`), P.name, UI_COLOR.text, { bold: true, align: 'center', wrap: w - P.pad * 2 });
    name.anchor.set(0.5, 0);
    name.position.set(w / 2, P.nameY);
    const noteText = here ? t('altar.pick_here') : holding ? t('altar.pick_holds', { name: t(`helper.${holding.familiarId}.name`) }) : unit.hp <= 0 ? t('altar.pick_fallen') : '';
    const note = txt(noteText, P.note, here || unit.hp <= 0 ? UI_COLOR.dim : UI_COLOR.warn, { align: 'center', wrap: w - P.pad * 2 });
    note.anchor.set(0.5, 0);
    note.position.set(w / 2, name.y + name.height + 6);
    view.addChild(face, name, note);
    if (holding && !here) {
      const badge = new Sprite(this.assets.frame(`icon_helper_${holding.familiarId}`));
      badge.anchor.set(1, 0);
      badge.width = badge.height = P.badge;
      badge.position.set(w - P.pad / 2, P.pad / 2);
      view.addChild(badge);
    }
    view.alpha = open ? 1 : P.closedAlpha;
    if (open) {
      view.eventMode = 'static';
      view.cursor = 'pointer';
      view.hitArea = new Rectangle(0, 0, w, P.h);
      view.on('pointertap', () => {
        this.close();
        onPick(uid);
      });
    }
    return view;
  }
}
