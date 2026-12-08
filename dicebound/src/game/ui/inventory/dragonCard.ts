import { Container, Graphics, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { CraftBlock } from '../../../sim/helpers';
import type { OwnedHelper } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { UI_COLOR } from '../../theme';
import { Btn, roundBox, txt } from './kit';
import { INV } from './tuning';

/** What a dragon card needs from the altar: the shared star row and cost row, and the two buttons' actions. */
export interface DragonCardParts {
  stars(owned: number, x: number, y: number): Container;
  costRow(view: Container, id: string, x: number, y: number): void;
  craft(): void;
  dismiss(): void;
  craftText: string;
  dismissText: string;
  dismissArmed: boolean;
  editable: boolean;
}

/**
 * A large dragon card: the portrait in a window (dimmed with a clear line over it while the dragon sleeps or the other
 * one is owned), stars, name, stats, the two-line ability, the cost, Craft / Star up and Dismiss.
 */
export function buildDragonCard(content: Content, assets: GameAssets, id: string, owned: OwnedHelper | undefined, block: CraftBlock | null, parts: DragonCardParts): Container {
  const D = INV.altar.dragon;
  const h = INV.altar.card.h;
  const inner = D.w - D.pad * 2;
  const def = content.helpers.byId[id];
  const shut = !owned && (block === 'locked' || block === 'tier_full');
  const view = new Container();
  view.addChild(roundBox(D.w, h, D.radius, D.back, owned ? UI_COLOR.gold : UI_COLOR.panelLine, owned ? D.ownedLine : D.line));
  view.addChild(portraitWindow(assets, id, inner, shut ? t(block === 'locked' ? 'altar.dragon_locked' : 'altar.dragon_taken') : null));

  let y = D.pad + D.portrait.h + D.starsGap;
  const stars = parts.stars(owned?.stars ?? 0, D.pad, y);
  const kind = txt(t(def?.flying ? 'altar.flying' : 'altar.ground'), INV.altar.card.kind, UI_COLOR.dim, { bold: true });
  kind.anchor.set(1, 0.5);
  kind.position.set(D.w - D.pad, y);
  y += D.starsGap;
  const name = txt(t(`helper.${id}.name`), D.name, UI_COLOR.gold, { bold: true, wrap: inner });
  name.position.set(D.pad, y);
  y += name.height + D.lineGap;
  const tag = txt(t('altar.stats', { hp: def?.hpPct ?? 0, atk: def?.atkPct ?? 0 }), D.tag, UI_COLOR.dim, { wrap: inner });
  tag.position.set(D.pad, y);
  y += tag.height + D.lineGap;
  const desc = txt(t(`helper.${id}.desc`), D.body, UI_COLOR.text, { wrap: inner });
  desc.position.set(D.pad, y);
  const body = new Container();
  body.addChild(stars, kind, name, tag, desc);
  if (shut) body.alpha = D.lockedAlpha;
  view.addChild(body);

  const buttonY = h - D.pad - D.buttonH;
  parts.costRow(view, id, D.pad, buttonY - D.costGap - INV.altar.cost.icon);
  const half = owned ? (inner - D.buttonGap) / 2 : inner;
  const craft = new Btn(half, D.buttonH, parts.craftText, parts.craft);
  craft.setTone(block ? 'neutral' : 'forge');
  craft.setEnabled(block === null && parts.editable);
  craft.position.set(D.pad, buttonY);
  view.addChild(craft);
  if (owned) {
    const dismiss = new Btn(half, D.buttonH, parts.dismissText, parts.dismiss);
    dismiss.setTone(parts.dismissArmed ? 'danger' : 'neutral');
    dismiss.setEnabled(parts.editable);
    dismiss.position.set(D.pad + half + D.buttonGap, buttonY);
    view.addChild(dismiss);
  }
  return view;
}

/** The portrait cropped into the card's window (cover, kept near the top so the head shows); `lockText` dims it under a line. */
function portraitWindow(assets: GameAssets, id: string, w: number, lockText: string | null): Container {
  const D = INV.altar.dragon;
  const P = D.portrait;
  const out = new Container();
  out.position.set(D.pad, D.pad);
  out.addChild(roundBox(w, P.h, P.radius, P.back, UI_COLOR.panelLine, 2));
  const imageId = `summon_dragon_${id}_portrait`;
  if (assets.hasImage(imageId)) {
    const art = new Sprite(assets.image(imageId));
    const scale = Math.max(w / art.texture.width, P.h / art.texture.height);
    art.scale.set(scale);
    art.position.set((w - art.texture.width * scale) / 2, -(art.texture.height * scale - P.h) * P.focus);
    const clip = new Graphics().roundRect(0, 0, w, P.h, P.radius).fill(0xffffff);
    art.mask = clip;
    out.addChild(art, clip);
    if (lockText) art.tint = 0x8a8a8a;
  }
  if (lockText) {
    out.addChild(new Graphics().roundRect(0, 0, w, P.h, P.radius).fill({ color: UI_COLOR.black, alpha: P.lockDim }));
    const L = D.lockLine;
    const line = txt(lockText, L.size, UI_COLOR.gold, { bold: true, wrap: w - L.padY * 2, align: 'center' });
    line.anchor.set(0.5);
    line.position.set(w / 2, P.h / 2);
    const plate = new Graphics().rect(0, P.h / 2 - line.height / 2 - L.padY, w, line.height + L.padY * 2).fill({ color: L.back, alpha: L.backAlpha });
    out.addChild(plate, line);
  }
  return out;
}
