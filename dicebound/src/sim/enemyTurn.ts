import type { Content } from '../data/content';
import { chargeEnemy } from './charge';
import { affixSummon } from './eliteAffixes';
import { bossRegen, extraPoison } from './elites';
import { changeGold } from './instant';
import { tryEnemyCast } from './skills';
import { mechanicsTurn } from './mechanics';
import { reachTurn } from './reachMechanics';
import { enemyPick, hitHelper, isFieldHelper, livingHelpers } from './helperField';
import { enemyAttack, hitUnit, livingEnemies, monsterDef, summon } from './strike';
import { formation, poisonUnit } from './team';
import { mendEnemy } from './pathEffects';
import { frozenSkip } from './pathField';
import { interceptTarget } from './pathKnight';
import type { Rng } from './rng';
import { bigMoveDue, signatureTurn } from './signature';
import type { EnemyState, GameEvent, RunState } from './types';

export { hitUnit, livingEnemies, woundEnemy } from './strike';

/** A summoner calls its helper on its beat, while fewer than its limit are alive. */
function trySummon(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): boolean {
  const def = monsterDef(content, enemy);
  if (!def.summon || enemy.age % def.summon.every !== 0) return false;
  const helper = def.summon.monster;
  if (livingEnemies(state).filter((e) => e.monsterId === helper).length >= def.summon.max) return false;
  summon(content, state, enemy, helper, events);
  return true;
}

/**
 * A summoner elite: the round before its call it announces it (while there is room for a minion), then on its beat
 * calls copies of its minion up to the affix's cap. Returns true when the call used its turn.
 */
function eliteSummon(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[]): boolean {
  const call = affixSummon(content, enemy);
  if (!call) return false;
  const { affix, rule, minion } = call;
  const alive = (): number => livingEnemies(state).filter((e) => e.monsterId === minion).length;
  const room = (): boolean => alive() < rule.max && livingEnemies(state).length < content.rules.maxEnemies;
  if (enemy.age % rule.every === rule.every - 1) {
    if (room()) events.push({ type: 'EliteAffixTriggered', uid: enemy.uid, affix: affix.id, warn: true });
    return false;
  }
  if (enemy.age % rule.every !== 0 || !room()) return false;
  events.push({ type: 'EliteAffixTriggered', uid: enemy.uid, affix: affix.id });
  for (let i = 0; i < rule.count && room(); i++) summon(content, state, enemy, minion, events);
  return true;
}

/** Heal an ally or attack — whichever its kind does this round. */
function normalAction(content: Content, state: RunState, enemy: EnemyState, atk: number, events: GameEvent[]): void {
  const def = monsterDef(content, enemy);
  const line = formation(content, state);
  if (def.healAllies !== undefined) {
    const hurt = livingEnemies(state)
      .filter((ally) => ally.uid !== enemy.uid && ally.hp < ally.maxHp)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.uid - b.uid)[0];
    if (hurt) {
      const amount = Math.min(hurt.maxHp - hurt.hp, Math.round(def.healAllies));
      mendEnemy(content, state, enemy, hurt, amount, events);
      return;
    }
  }
  const taunted = line.some((unit) => unit.taunt > 0);
  const picked = enemyPick(content, state, line, def.traits.includes('flying'), true);
  if (!picked) return;
  // A guarding knight (Intercept) may take the blow meant for an ally.
  const target = isFieldHelper(picked) ? picked : interceptTarget(content, state, enemy, picked, taunted, events);
  // Helpers take the blow but no poison.
  if (isFieldHelper(target)) hitHelper(content, enemy, target, atk, false, events);
  else {
    hitUnit(content, state, enemy, target, atk, false, events);
    poisonUnit(content, target, (def.poison ?? 0) + extraPoison(content, state), events);
  }
  if (def.stealGold !== undefined) changeGold(content, state, -def.stealGold, 'stolen', events);
}

/**
 * One enemy's turn: the boss's signature or special cycle, then a due summon, then its skill if the gauge is full, else
 * its normal action. The rng is only drawn by signature moves that roll (signature.ts).
 */
export function enemyActs(content: Content, state: RunState, enemy: EnemyState, events: GameEvent[], rng: Rng): void {
  const def = monsterDef(content, enemy);
  const line = formation(content, state);
  if (line.length === 0) return;
  // A Frozen monster (paths) loses the whole turn, its clock included.
  if (frozenSkip(content, state, enemy, events)) return;
  bossRegen(content, state, enemy, events);
  const atk = enemyAttack(content, state, enemy);
  enemy.age++;
  // Stuns, the toll and the dive come first (reachMechanics.ts); a stunned or surfacing monster does nothing else.
  const reach = reachTurn(content, state, enemy, events);
  if (reach === 'lost') return;
  // Periodic moves (monster mechanics) keep their own beat; a boss busy with its big move only makes the free ones.
  const specialDue = bigMoveDue(enemy, (def.signature ?? def.special)?.period);
  const turnUsed = mechanicsTurn(content, state, enemy, events, specialDue || reach === 'dived');
  if (reach === 'dived') return;

  if (def.signature) {
    if (signatureTurn(content, state, enemy, def.signature, atk, events, rng)) return;
  } else if (def.special) {
    if (enemy.windingUp) {
      enemy.windingUp = false;
      events.push({ type: 'BossSpecial', uid: enemy.uid });
      // A front special lands where a plain attack would (a taunt still pulls it).
      const taunted = line.some((unit) => unit.taunt > 0);
      const picked = def.special.target === 'front' ? enemyPick(content, state, line, false, true) : undefined;
      const front = picked && !isFieldHelper(picked) ? interceptTarget(content, state, enemy, picked, taunted, events) : picked;
      const raw = atk * def.special.damageMultiplier;
      for (const target of front ? [front] : [...line, ...livingHelpers(state)]) {
        if (isFieldHelper(target)) {
          hitHelper(content, enemy, target, raw, true, events);
          continue;
        }
        hitUnit(content, state, enemy, target, raw, true, events);
        poisonUnit(content, target, def.special.poison ?? 0, events);
      }
      return;
    }
    // The round before the special is spent telegraphing it instead of attacking.
    if (enemy.age % def.special.period === def.special.period - 1) {
      enemy.windingUp = true;
      events.push({ type: 'BossWindup', uid: enemy.uid });
      return;
    }
  }
  if (turnUsed || enemy.hp <= 0) return;
  // A summon keeps its beat; the skill waits for the next turn.
  if (!trySummon(content, state, enemy, events) && !eliteSummon(content, state, enemy, events)) {
    if (tryEnemyCast(content, state, enemy, events)) return;
    normalAction(content, state, enemy, atk, events);
  }
  chargeEnemy(content, enemy, content.rules.skills.chargeOnAct, events);
}
