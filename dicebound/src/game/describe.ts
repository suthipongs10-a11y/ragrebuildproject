import { t } from '../app/i18n';
import type { Content } from '../data/content';
import type { Instant, Mods } from '../data/gameSchema';
import { upgradeCost } from '../sim/board';
import { tileDropSlot } from '../sim/rarity';
import type { RunState, TileState } from '../sim/types';
import { classSkillOf, skillDescription, skillName } from './skillText';

export const stars = (count: number): string => '★'.repeat(count);

export function tileName(tile: TileState): string {
  return t(`tile.${tile.tileId}.name`);
}

/** What a tile does at a given star level, in words. */
export function tileEffectText(content: Content, tile: TileState, starLevel: number = tile.stars): string {
  const effect = content.tiles[tile.tileId]?.effect;
  if (!effect || effect.kind === 'none') return t('effect.none');
  const value = effect.values[starLevel - 1] ?? 0;
  if (effect.kind === 'recruit') return t('effect.recruit', { unit: t(`unit.${effect.unit}.name`), value });
  if (effect.kind === 'gamble') return t('effect.gamble', { value, lose: effect.loseGold });
  if (effect.kind === 'shop') return t('effect.shop', { value: content.rules.shopDiscountByStars[starLevel - 1] ?? 0 });
  if (effect.kind === 'wind_vane') {
    const nudges = effect.nudges[starLevel - 1] ?? 0;
    // Only the gifts this star level gives: a 1-star vane just turns the wind.
    return [t('effect.wind_vane'), ...(value > 0 ? [t('effect.wind_vane_reroll', { n: value })] : []), ...(nudges > 0 ? [t('effect.wind_vane_nudge', { n: nudges })] : [])].join(' · ');
  }
  if (effect.kind === 'fate') return t('effect.fate', { value: content.rules.fateGoodChanceByStars[starLevel - 1] ?? 0 });
  return t(`effect.${effect.kind}`, { value });
}

/** "Drops: ● Weapon": the item family a tile drops, or '' for a tile that drops none (gate, bazaar). */
export function tileDropLine(content: Content, tileId: string): string {
  const slot = tileDropSlot(content, tileId);
  return slot ? t('tile.drops', { slot: t(`slot.${slot}`) }) : '';
}

/** Tooltip for any tile on the board: what it does now and what an upgrade would buy. */
export function tileHoverText(content: Content, state: RunState, index: number): string {
  const tile = state.board[index];
  if (!tile) return '';
  const def = content.tiles[tile.tileId];
  const cost = upgradeCost(content, { ...state, position: index });
  const upgrade = def?.upgradable && cost !== null ? t('info.hover_upgrade', { cost, after: tileEffectText(content, tile, tile.stars + 1) }) : '';
  const drops = tileDropLine(content, tile.tileId);
  const text = t('info.hover', { tile: tileName(tile), stars: stars(tile.stars), effect: tileEffectText(content, tile) + (drops ? `\n${drops}` : ''), upgrade });
  const pot = def?.effect.kind === 'gamble' ? t('info.jackpot', { n: state.jackpot }) : '';
  return (tile.hazard ? `${t(`hazard.${tile.hazard}.desc`)}\n${text}` : text) + pot;
}

export function instantText(instant: Instant): string {
  const sign = instant.kind === 'gold' && instant.value > 0 ? '+' : '';
  return t(`instant.${instant.kind}`, { v: `${sign}${instant.value}` });
}

export function modsText(mods: Mods): string[] {
  return Object.entries(mods).map(([key, raw]) => {
    const value = raw ?? 0;
    return t(`mod.${key}`, { v: key === 'enemyHpPct' && value > 0 ? `+${value}` : value });
  });
}

export function relicText(content: Content, relicId: string): string {
  const relic = content.relics[relicId];
  if (!relic) return '';
  const lines = [...modsText(relic.mods), ...(relic.onPickup ?? []).map(instantText)];
  if (relic.wipeShields) lines.push(t('mod.wipeShield'));
  return lines.join('\n');
}

export function shopItemText(content: Content, itemId: string, relicId: string | null, unitId: string | null = null, state: RunState | null = null): { name: string; body: string } {
  const item = content.shopItems[itemId];
  if (item?.effect.kind === 'skill_scroll') {
    const skill = unitId && state ? classSkillOf(content, state, unitId) : undefined;
    if (!unitId || !skill || !state) return { name: t(`shop.${itemId}.name`), body: t('shop.skill_scroll.any') };
    const from = state.skillLevels[unitId] ?? 1;
    const body = t('shop.skill_scroll.body', { from, to: from + 1, desc: skillDescription(skill, from + 1) });
    return { name: t('shop.skill_scroll.title', { unit: t(`unit.${unitId}.name`), skill: skillName(skill.id) }), body };
  }
  if (item?.effect.kind === 'relic' && relicId) return { name: t(`relic.${relicId}.name`), body: relicText(content, relicId) };
  return { name: t(`shop.${itemId}.name`), body: item?.effect.kind === 'instant' ? instantText(item.effect.instant) : '' };
}
