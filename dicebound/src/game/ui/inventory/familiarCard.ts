import { Container, Sprite } from 'pixi.js';
import { t } from '../../../app/i18n';
import type { Content } from '../../../data/content';
import type { FamiliarDef } from '../../../data/familiarSchema';
import type { FamiliarCraftBlock } from '../../../sim/familiars';
import type { OwnedFamiliar, RunState } from '../../../sim/types';
import type { GameAssets } from '../../assets';
import { UI_COLOR } from '../../theme';
import { buildHelperCard } from './helperCard';
import { Btn, roundBox, txt } from './kit';
import { INV } from './tuning';

/** What a familiar card needs from the altar: the shared star and cost rows and the two buttons' actions. */
export interface FamiliarCardParts {
  stars(owned: number, x: number, y: number): Container;
  costRow(view: Container, id: string, y: number): void;
  /** Craft (opens the hero pick for a first craft) or star up. */
  craft(): void;
  /** Opens the hero pick to move (or place) an owned familiar. */
  move(): void;
  editable: boolean;
}

const BLOCK_TEXT: Record<FamiliarCraftBlock, string> = { dust: 'altar.need_dust', max_stars: 'altar.max_stars', no_host: 'altar.no_host', ended: 'altar.need_dust' };

/** The card text with this star's numbers (the next star's when not owned yet: star 1). */
export function familiarDesc(def: FamiliarDef, stars: number): string {
  const at = Math.max(1, Math.min(stars, def.stars.length)) - 1;
  if (def.kind === 'ember') {
    const row = def.stars[at];
    return t(`helper.${def.id}.desc`, { fire: row?.firePct ?? 0, poison: row?.poisonStacks ?? 0 });
  }
  if (def.kind === 'dew') return t(`helper.${def.id}.desc`, { heal: def.stars[at]?.healPct ?? 0 });
  return t(`helper.${def.id}.desc`, { crit: def.stars[at]?.critDmgPct ?? 0 });
}

/**
 * A familiar card, the same frame as a helper card: art, stars, name, which hero holds it (or that it waits for one),
 * what it does at its star, the cost, Craft / Star up and Move.
 */
export function buildFamiliarCard(content: Content, assets: GameAssets, state: RunState, id: string, owned: OwnedFamiliar | undefined, block: FamiliarCraftBlock | null, parts: FamiliarCardParts): Container {
  const { card } = INV.altar;
  const def = content.helpers.familiars.byId[id];
  const view = new Container();
  if (!def) return view;
  const inner = card.w - card.pad * 2;
  const look = owned ? 'owned' : block === 'no_host' ? 'locked' : 'available';
  view.addChild(buildHelperCard(look, card.w, card.h) ?? roundBox(card.w, card.h, card.radius, card.back, owned ? UI_COLOR.gold : UI_COLOR.panelLine, owned ? card.ownedLine : card.line));
  const art = new Sprite(assets.frame(`summon_small_${id}_idle`));
  art.anchor.set(0.5);
  art.scale.set(Math.min(card.art / art.texture.width, card.art / art.texture.height));
  art.position.set(card.w / 2, card.artY);
  if (look === 'locked') art.alpha = 0.35;
  const kind = txt(t('altar.familiar_kind'), card.kind, UI_COLOR.dim, { bold: true });
  kind.anchor.set(1, 0.5);
  kind.position.set(card.w - card.kindRight, card.starsY);
  view.addChild(art, parts.stars(owned?.stars ?? 0, card.starsLeft, card.starsY), kind);

  let y = card.textY;
  const name = txt(t(`helper.${id}.name`), card.name, UI_COLOR.text, { bold: true, wrap: inner });
  name.position.set(card.pad, y);
  y += name.height + 4;
  view.addChild(name);
  if (owned) {
    // Where it sits must read at a glance: green on a hero, amber while it waits for one.
    const host = owned.host === null ? undefined : state.team.find((u) => u.uid === owned.host);
    const where = txt(host ? t('altar.on_hero', { hero: t(`unit.${host.unitId}.name`) }) : t('altar.no_hero'), card.tag + 2, host ? UI_COLOR.heal : UI_COLOR.warn, { bold: true, wrap: inner });
    where.position.set(card.pad, y);
    y += where.height + 6;
    view.addChild(where);
  }
  const desc = txt(familiarDesc(def, owned?.stars ?? 1), card.body, UI_COLOR.text, { wrap: inner });
  desc.position.set(card.pad, y);
  view.addChild(desc);

  const moveY = card.h - card.bottom - card.dismissH;
  const craftY = moveY - card.buttonGap - card.craftH;
  parts.costRow(view, id, craftY - card.gem * 2 - 4);
  const craftText = block ? t(BLOCK_TEXT[block]) : t(owned ? 'altar.star_up' : 'altar.craft');
  const craft = new Btn(inner, card.craftH, craftText, () => parts.craft());
  craft.setTone(block ? 'neutral' : 'forge');
  craft.setEnabled(block === null && parts.editable);
  craft.position.set(card.pad, craftY);
  view.addChild(craft);
  if (owned) {
    const move = new Btn(inner, card.dismissH, t(owned.host === null ? 'altar.place' : 'altar.move'), () => parts.move());
    move.setTone(owned.host === null ? 'forge' : 'neutral');
    move.setEnabled(parts.editable && state.team.length > (owned.host === null ? 0 : 1));
    move.position.set(card.pad, moveY);
    view.addChild(move);
  }
  return view;
}
