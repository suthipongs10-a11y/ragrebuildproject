import { rollDrop } from './items';
import { hurtHero, livingHeroes, pick, zoneDef, type Ctx } from './team';
import type { FightKind, SpireEnemy } from './types';

const PERCENT = 100;

export const alive = (enemy: SpireEnemy): boolean => enemy.hp > 0;

function bargainPct(ctx: Ctx, key: 'bossHpPct' | 'bossAtkPct'): number {
  return ctx.state.bargains.reduce((sum, id) => sum + (ctx.content.bargains.find((b) => b.id === id)?.effect[key] ?? 0), 0);
}

export function spawn(ctx: Ctx, kind: FightKind): SpireEnemy[] {
  const { rules } = ctx.content;
  const zone = zoneDef(ctx);
  const ids = kind === 'boss' ? zone.boss : kind === 'elite' ? zone.elite : pick(ctx, zone.waves);
  // Enemies toughen up floor by floor inside a zone; the next zone's own stats take over from there.
  const growth = 1 + rules.enemyGrowthPerFloor * ((ctx.state.floor - 1) % rules.zoneLength);
  return ids.map((id) => {
    const def = ctx.content.enemies[id];
    if (!def) throw new Error(`unknown enemy ${id}`);
    const boss = kind === 'boss';
    const hp = Math.round(def.hp * growth * (boss ? 1 + bargainPct(ctx, 'bossHpPct') / PERCENT : 1));
    const atk = Math.round(def.atk * growth * (boss ? 1 + bargainPct(ctx, 'bossAtkPct') / PERCENT : 1));
    return { uid: ctx.state.nextUid++, id, hp, maxHp: hp, atk, shield: 0, poison: 0, weakPct: 0, step: 0, charge: 0 };
  });
}

/** Player damage to one enemy. `pips` is what the slot's dice showed: some enemies care. */
export function hitEnemy(ctx: Ctx, enemy: SpireEnemy, amount: number, pips: number): void {
  if (!alive(enemy)) return;
  const { rules } = ctx.content;
  const passive = ctx.content.enemies[enemy.id]?.passive;
  const raw = passive === 'armored_low' && pips <= rules.armoredLowMax ? 0 : Math.max(0, Math.round(amount));
  const blocked = Math.min(enemy.shield, raw);
  enemy.shield -= blocked;
  const dealt = Math.min(enemy.hp, raw - blocked);
  enemy.hp -= dealt;
  ctx.events.push({ type: 'damage', side: 'enemy', target: enemy.uid, amount: dealt, blocked });
  if (passive === 'reflect_odd' && pips % 2 === 1) {
    const front = livingHeroes(ctx.state)[0];
    if (front !== undefined) hurtHero(ctx, front, rules.reflectDamage);
  }
  if (!alive(enemy)) die(ctx, enemy);
}

function die(ctx: Ctx, enemy: SpireEnemy): void {
  if (ctx.state.combat) ctx.state.combat.bounty += ctx.content.enemies[enemy.id]?.gold ?? 0;
  ctx.events.push({ type: 'death', side: 'enemy', target: enemy.uid });
  rollDrop(ctx, enemy);
}

function strike(ctx: Ctx, enemy: SpireEnemy, scale: number, everyone: boolean): void {
  const damage = Math.max(1, Math.round(enemy.atk * scale * (1 - enemy.weakPct / PERCENT)));
  enemy.weakPct = 0;
  const living = livingHeroes(ctx.state);
  for (const index of everyone ? living : living.slice(0, 1)) hurtHero(ctx, index, damage);
}

function act(ctx: Ctx, enemies: SpireEnemy[], enemy: SpireEnemy): void {
  const pattern = ctx.content.enemies[enemy.id]?.pattern ?? [];
  const intent = pattern[enemy.step % pattern.length];
  enemy.step += 1;
  // Last turn's guard is gone once it acts again.
  enemy.shield = 0;
  if (!intent) return;
  const value = intent.value ?? 1;
  ctx.events.push({ type: 'enemyActs', enemy: enemy.uid, kind: intent.kind });
  switch (intent.kind) {
    case 'attack': strike(ctx, enemy, value, false); break;
    case 'attack_all': strike(ctx, enemy, value, true); break;
    case 'defend':
      enemy.shield = Math.round((value * enemy.maxHp) / (ctx.content.enemies[enemy.id]?.hp ?? enemy.maxHp));
      ctx.events.push({ type: 'shield', side: 'enemy', target: enemy.uid, amount: enemy.shield });
      break;
    case 'heal': {
      const hurt = enemies.filter(alive).reduce((worst, other) => (other.hp / other.maxHp < worst.hp / worst.maxHp ? other : worst), enemy);
      const healed = Math.min(hurt.maxHp - hurt.hp, value);
      hurt.hp += healed;
      if (healed > 0) ctx.events.push({ type: 'heal', side: 'enemy', target: hurt.uid, amount: healed });
      break;
    }
    case 'buff':
      enemy.atk += value;
      ctx.events.push({ type: 'status', target: enemy.uid, kind: 'buff' });
      break;
    case 'charge':
      enemy.charge += 1;
      ctx.events.push({ type: 'status', target: enemy.uid, kind: 'charge' });
      break;
    case 'explode':
      strike(ctx, enemy, value * Math.max(1, enemy.charge), true);
      enemy.hp = 0;
      die(ctx, enemy);
      break;
    default:
    // Dice tricks already hit the pool when it was rolled; a wind-up is only a warning.
  }
}

export function enemyTurn(ctx: Ctx, enemies: SpireEnemy[]): void {
  for (const enemy of enemies) {
    if (!alive(enemy)) continue;
    act(ctx, enemies, enemy);
    if (!alive(enemy) || enemy.poison <= 0) continue;
    const dealt = Math.min(enemy.hp, enemy.poison);
    enemy.hp -= dealt;
    enemy.poison -= 1;
    ctx.events.push({ type: 'damage', side: 'enemy', target: enemy.uid, amount: dealt, blocked: 0 });
    if (!alive(enemy)) die(ctx, enemy);
  }
}

/** Who a hero's attack reaches. Flyers stay out of reach of front attacks while something else stands. */
export function targets(ctx: Ctx, enemies: SpireEnemy[], target: 'front' | 'back' | 'all'): SpireEnemy[] {
  const living = enemies.filter(alive);
  if (target === 'all') return living;
  if (target === 'back') return living.slice(-1);
  const grounded = living.filter((enemy) => ctx.content.enemies[enemy.id]?.passive !== 'flying');
  return (grounded.length > 0 ? grounded : living).slice(0, 1);
}
