import { t } from '../../app/i18n';
import type { SpireContent } from '../../data/spireContent';
import type { HeroDef, Intent, SlotEffect, SlotRule, SpireMods } from '../../data/spireSchema';
import type { RewardOption, SpireEnemy, SpireState } from '../../sim/spire/types';

const trim = (value: number): string => String(Math.round(value * 10) / 10);

export function ruleText(rule: SlotRule): string {
  return t(`spire.rule.${rule.kind}`, 'n' in rule ? { n: rule.n } : {});
}

/** `pips` null shows the formula; a number shows what the placed dice give before the combo. */
function amountText(effect: { base: number; perPip: number }, scale: number, pips: number | null): string {
  if (pips !== null) return trim(Math.max(0, effect.base + effect.perPip * pips) * scale);
  const die = t('spire.fx.die');
  const base = trim(effect.base * scale);
  const per = trim(Math.abs(effect.perPip) * scale);
  if (effect.perPip === 0) return base;
  if (effect.base === 0) return `${per}x${die}`;
  return `${base}${effect.perPip < 0 ? '-' : '+'}${per}x${die}`;
}

export function effectText(effect: SlotEffect, scale: number, pips: number | null): string {
  switch (effect.kind) {
    case 'damage': return t(`spire.fx.damage_${effect.target}`, { n: amountText(effect, scale, pips) });
    case 'heal': return t(`spire.fx.heal_${effect.scope}`, { n: amountText(effect, scale, pips) });
    case 'shield': case 'poison': case 'gold': return t(`spire.fx.${effect.kind}`, { n: amountText(effect, scale, pips) });
    case 'weaken': return t('spire.fx.weaken', { n: effect.pct });
    case 'combo': return t('spire.fx.combo', { n: effect.add });
    case 'reroll': return t('spire.fx.reroll', { n: effect.count });
  }
}

export function intentText(content: SpireContent, enemy: SpireEnemy): { text: string; hostile: boolean } {
  const pattern = content.enemies[enemy.id]?.pattern ?? [];
  const intent: Intent | undefined = pattern[enemy.step % pattern.length];
  if (!intent) return { text: '', hostile: false };
  const value = intent.value ?? 1;
  let n = value;
  if (intent.kind === 'attack' || intent.kind === 'attack_all') n = Math.max(1, Math.round(enemy.atk * value * (1 - enemy.weakPct / 100)));
  else if (intent.kind === 'explode') n = Math.round(enemy.atk * value * Math.max(1, enemy.charge));
  else if (intent.kind === 'defend') n = Math.round((value * enemy.maxHp) / (content.enemies[enemy.id]?.hp ?? enemy.maxHp));
  return { text: t(`spire.intent.${intent.kind}`, { n }), hostile: intent.kind !== 'defend' && intent.kind !== 'heal' && intent.kind !== 'charge' };
}

export function enemyNotes(content: SpireContent, enemy: SpireEnemy): string {
  const def = content.enemies[enemy.id];
  return [def?.passive ? t(`spire.trait.${def.passive}`) : '', def?.rule ? t(`spire.house.${def.rule}`) : ''].filter(Boolean).join('\n');
}

export function modsText(mods: SpireMods): string {
  return Object.entries(mods).map(([key, n]) => t(`spire.mod.${key}`, { n: n ?? 0 })).join('\n');
}

export function heroSummary(hero: HeroDef): string {
  const slots = hero.slots.map((slot) => `${t(`spire.slot.${slot.id}`)} [${ruleText(slot.rule)}]: ${slot.effects.map((effect) => effectText(effect, 1, null)).join(', ')}`);
  return [...slots, hero.passive ? t(`spire.passive.${hero.passive}`) : ''].filter(Boolean).join('\n');
}

export function slotName(content: SpireContent, state: SpireState, hero: number, slot: number): { hero: string; skill: string } {
  const id = state.team[hero]?.id ?? '';
  return { hero: t(`spire.hero.${id}`), skill: t(`spire.slot.${content.heroes[id]?.slots[slot]?.id ?? ''}`) };
}

export function rewardText(content: SpireContent, state: SpireState, option: RewardOption): { title: string; body: string; icon: string } {
  switch (option.kind) {
    case 'gold': return { title: t('spire.reward.gold', { n: option.amount }), body: '', icon: 'icon_gold' };
    case 'heal': return { title: t('spire.reward.heal'), body: '', icon: 'icon_potion' };
    case 'die': return { title: t(`spire.die.${option.die}.name`), body: t(`spire.die.${option.die}.desc`), icon: content.dice[option.die]?.blank ?? '' };
    case 'relic': return { title: t(`spire.relic.${option.relic}`), body: modsText(content.relics[option.relic]?.mods ?? {}), icon: content.relics[option.relic]?.icon ?? '' };
    case 'upgrade': return { title: t('spire.reward.upgrade', slotName(content, state, option.hero, option.slot)), body: '', icon: 'icon_star' };
    case 'hero': {
      const def = content.heroes[option.hero];
      return { title: t(`spire.hero.${option.hero}`), body: def ? heroSummary(def) : '', icon: def?.portrait ?? '' };
    }
  }
}
