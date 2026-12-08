import type { Content } from '../data/content';
import type { PathDef, TraitDef } from '../data/pathSchema';
import type { UnitSkillDef, UnitSkillEffect } from '../data/skillSchema';
import { learnedPaths, secondPathDue, unlearnedPaths } from './pathLearn';
import { PATH_TIERS, type PathCard, type PathResume, type PathTier, type PathTierCard } from './pathTypes';
import { skillLevel } from './skillLevels';
import type { GameEvent, Phase, RunState, UnitState } from './types';

/**
 * Skill paths (paths.json): the choice a class makes the first time its skill reaches the path level, what it unlocks
 * level by level, and the numbers its cards show. The fight side is in pathField.ts / pathEffects.ts.
 * With paths.json `enabled` false nothing here ever changes a run.
 */

const DECIMALS = 10;
/**
 * Phases a pending choice may interrupt at the end of an action (it hands the same phase back after the pick). A gate's
 * charm, camp and placements run to the end first: the choice then opens on the next roll.
 */
const INTERRUPTIBLE = new Set<Phase>(['roll', 'decide', 'shop', 'upgrade']);

export const pathsOn = (content: Content): boolean => content.paths.enabled;

/** The path id class `unitId` walks, if any (a run saved before paths, or a test state, has none). */
export const classPath = (state: RunState, unitId: string): string | undefined => state.pathByClass?.[unitId];

export function pathDef(content: Content, pathId: string): PathDef {
  const def = content.paths.byId[pathId];
  if (!def) throw new Error(`unknown path "${pathId}"`);
  return def;
}

/** The path a hero walks (through its class), while paths are on. */
export function heroPath(content: Content, state: RunState, unit: UnitState): PathDef | undefined {
  if (!pathsOn(content)) return undefined;
  const pathId = classPath(state, unit.unitId);
  return pathId === undefined ? undefined : content.paths.byId[pathId];
}

export const tierLevel = (content: Content, tier: PathTier): number => content.paths.tiers[tier];

/** Whether `unit`'s class has a path and its level reached `tier`. */
export function hasTier(content: Content, state: RunState, unit: UnitState, tier: PathTier): boolean {
  return heroPath(content, state, unit) !== undefined && skillLevel(state, unit.unitId) >= tierLevel(content, tier);
}

/** The traits of `unit`'s path its class level has unlocked. */
export function heroTraits(content: Content, state: RunState, unit: UnitState): TraitDef[] {
  const path = heroPath(content, state, unit);
  if (!path) return [];
  const level = skillLevel(state, unit.unitId);
  return path.traits.filter((t) => level >= tierLevel(content, t.tier)).map((t) => t.trait);
}

export function heroTrait<K extends TraitDef['kind']>(content: Content, state: RunState, unit: UnitState, kind: K): Extract<TraitDef, { kind: K }> | undefined {
  return heroTraits(content, state, unit).find((t): t is Extract<TraitDef, { kind: K }> => t.kind === kind);
}

/** The path skill a class level casts: none below the skill tier, the empowered one from its tier on. */
export function pathSkillAt(content: Content, path: PathDef, level: number): UnitSkillDef | undefined {
  if (level < tierLevel(content, 'skill')) return undefined;
  return level >= tierLevel(content, 'empowered') ? path.empowered : path.skill;
}

/** Puts every hero's path skill in line with its class's path and level (or takes it off). */
export function syncPathSkills(content: Content, state: RunState): void {
  if (!pathsOn(content)) return;
  for (const unit of state.team) {
    const pathId = classPath(state, unit.unitId);
    const skill = pathId === undefined ? undefined : pathSkillAt(content, pathDef(content, pathId), skillLevel(state, unit.unitId));
    if (skill) unit.pathSkill = skill.id;
    else delete unit.pathSkill;
  }
}

/** Classes on the team with no choice queued that are due one: a first path at the skill tier, a second at its own level. */
function dueClasses(content: Content, state: RunState): string[] {
  const queued = state.pendingPathChoices ?? [];
  const due = (unitId: string): boolean => (classPath(state, unitId) === undefined ? skillLevel(state, unitId) >= tierLevel(content, 'skill') : secondPathDue(content, state, unitId));
  return Object.keys(content.paths.byClass).filter((unitId) => !queued.includes(unitId) && due(unitId) && state.team.some((u) => u.unitId === unitId));
}

/** Queues the choice of every class that has come due (a level gained, a recruit at a high level, an old save). */
export function queueDuePaths(content: Content, state: RunState): void {
  if (!pathsOn(content)) return;
  const due = dueClasses(content, state);
  if (due.length > 0) state.pendingPathChoices = [...(state.pendingPathChoices ?? []), ...due];
}

/** Opens the phase 'path' for the first queued class. `resume` is where the turn goes once the queue is empty. */
export function openPathChoice(content: Content, state: RunState, resume: PathResume, events: GameEvent[]): boolean {
  if (!pathsOn(content) || state.phase === 'path' || state.phase === 'ended') return false;
  queueDuePaths(content, state);
  if ((state.pendingPathChoices ?? []).length === 0) return false;
  state.pathResume = resume;
  state.phase = 'path';
  offerHead(content, state, events);
  return true;
}

/** End of an action: a choice that came due off the landing (a bought scroll, a charm, a migrated save) opens now. */
export function sweepPaths(content: Content, state: RunState, events: GameEvent[]): void {
  if (INTERRUPTIBLE.has(state.phase)) openPathChoice(content, state, state.phase, events);
}

function offerHead(content: Content, state: RunState, events: GameEvent[]): void {
  const [unitId, ...queued] = state.pendingPathChoices;
  if (unitId === undefined) return;
  const second = learnedPaths(state, unitId).length > 0;
  events.push({ type: 'PathOffered', unitId, level: skillLevel(state, unitId), options: pathCards(content, state, unitId), queued, second });
}

/** Path ids the class on offer may take (the ones it has not learned). */
export const offeredPaths = (content: Content, state: RunState): string[] => unlearnedPaths(content, state, state.pendingPathChoices[0] ?? '');

/**
 * Gives the class on offer the path: a first one becomes its active path, a second is only learned (setActivePath
 * brings it in). Returns where the turn goes when no choice is left, or null while one is.
 */
export function choosePath(content: Content, state: RunState, pathId: string, events: GameEvent[]): PathResume | null {
  const [unitId, ...rest] = state.pendingPathChoices;
  if (unitId === undefined || !offeredPaths(content, state).includes(pathId)) throw new Error('that path is not on offer');
  const learned = learnedPaths(state, unitId);
  const second = learned.length > 0;
  state.learnedPaths = { ...state.learnedPaths, [unitId]: [...learned, pathId] };
  if (!second) state.pathByClass = { ...state.pathByClass, [unitId]: pathId };
  state.pendingPathChoices = rest;
  const level = skillLevel(state, unitId);
  events.push({ type: 'PathChosen', unitId, pathId, level, uids: state.team.filter((u) => u.unitId === unitId).map((u) => u.uid), second });
  for (const tier of PATH_TIERS) if (level >= tierLevel(content, tier)) unlockEvent(content, unitId, pathId, tier, level, events);
  syncPathSkills(content, state);
  // A class that came in past both levels is offered its second path right after its first.
  queueDuePaths(content, state);
  if (state.pendingPathChoices.length > 0) {
    offerHead(content, state, events);
    return null;
  }
  const resume = state.pathResume ?? 'roll';
  state.pathResume = null;
  return resume;
}

/** A class level went up: the tiers that level opens are announced, or the class's choice is queued. */
export function pathsOnLevelUp(content: Content, state: RunState, unitId: string, level: number, events: GameEvent[]): void {
  if (!pathsOn(content)) return;
  const pathId = classPath(state, unitId);
  if (pathId === undefined) {
    queueDuePaths(content, state);
    return;
  }
  for (const tier of PATH_TIERS) if (level === tierLevel(content, tier)) unlockEvent(content, unitId, pathId, tier, level, events);
  syncPathSkills(content, state);
  queueDuePaths(content, state);
}

function unlockEvent(content: Content, unitId: string, pathId: string, tier: PathTier, level: number, events: GameEvent[]): void {
  const row = tierCard(content, pathDef(content, pathId), tier, level);
  events.push({ type: 'PathTierUnlocked', unitId, pathId, tier, level, id: row.id, numbers: row.numbers });
}

/** The cards the choice screen shows for class `unitId`: the paths it has not learned (numbers at its level, locked rows at their own level). */
export function pathCards(content: Content, state: RunState, unitId: string): PathCard[] {
  return unlearnedPaths(content, state, unitId).map((pathId) => pathCard(content, state, unitId, pathId));
}

/** One path's card for class `unitId` at its level, learned or not (the hero page shows the learned ones). */
export function pathCard(content: Content, state: RunState, unitId: string, pathId: string): PathCard {
  const level = skillLevel(state, unitId);
  const path = pathDef(content, pathId);
  return {
    pathId,
    color: path.color,
    strong: [...path.strong],
    weak: [...path.weak],
    synergyId: path.synergy.id,
    synergyNumbers: synergyNumbers(path),
    tiers: PATH_TIERS.map((tier) => tierCard(content, path, tier, Math.max(level, tierLevel(content, tier)), level)),
  };
}

/** The placeholder numbers of a path's dice synergy; die faces read as face, face2, ... */
export function synergyNumbers(path: PathDef): Record<string, number> {
  const { id, kind, ...numbers } = path.synergy;
  void id;
  void kind;
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(numbers)) {
    if (Array.isArray(value)) value.forEach((face, i) => (out[i === 0 ? 'face' : `face${i + 1}`] = face));
    else if (value !== undefined) out[key] = value;
  }
  return out;
}

/** One tier's card row at `level`; `owned` is the class's real level (decides `unlocked`). */
export function tierCard(content: Content, path: PathDef, tier: PathTier, level: number, owned = level): PathTierCard {
  const unlocked = owned >= tierLevel(content, tier);
  if (tier === 'trait') {
    const trait = path.traits.find((t) => t.tier === 'trait')?.trait ?? path.traits[0]?.trait;
    return { tier, level, unlocked, id: trait?.id ?? '', numbers: trait ? traitNumbers(trait) : {} };
  }
  const def = tier === 'skill' ? path.skill : tier === 'empowered' ? path.empowered : path.ultimate;
  return { tier, level, unlocked, id: def.id, numbers: effectNumbers(def.effects, levelPowerOf(def.powerByLevel, level)) };
}

export function traitNumbers(trait: TraitDef): Record<string, number> {
  const { id, kind, ...numbers } = trait;
  void id;
  void kind;
  return numbers;
}

/** The level multiplier of a power table; past its end each level adds the last step again (as class skills do). */
export function levelPowerOf(table: number[], level: number): number {
  const top = table[table.length - 1] ?? 1;
  if (level <= table.length) return table[level - 1] ?? 1;
  return top + (top - (table[table.length - 2] ?? top)) * (level - table.length);
}

const round1 = (value: number): number => Math.round(value * DECIMALS) / DECIMALS;

/**
 * The placeholder numbers of a list of effects at `power`: damage, heal, shield, scorch and surge scale with it; chill,
 * mark, burn, crit and durations do not. A key that repeats gets a number (`dmg`, `dmg2`, ...).
 */
export function effectNumbers(effects: UnitSkillEffect[], power: number): Record<string, number> {
  const out: Record<string, number> = {};
  const put = (key: string, value: number): void => {
    let name = key;
    for (let n = 2; name in out; n++) name = `${key}${n}`;
    out[name] = round1(value);
  };
  for (const e of effects) {
    switch (e.kind) {
      case 'damage':
        put('dmg', e.atkPct * power);
        break;
      case 'heal':
        put('heal', e.maxHpPct * power);
        break;
      case 'shield':
        put('shield', e.maxHpPct * power);
        break;
      case 'scorch':
        put('scorch', e.pct * power);
        put('scorchRounds', e.rounds);
        break;
      case 'surge':
        put('surge', e.atkPct * power);
        put('surgeRounds', e.rounds);
        break;
      case 'chill':
      case 'mark':
        put(e.kind, e.pct);
        put(`${e.kind}Rounds`, e.rounds);
        if (e.kind === 'chill' && e.bossPct !== undefined) put('bossChill', e.bossPct);
        break;
      case 'taunt':
        put('taunt', e.attacks);
        break;
      case 'poison':
        put('poison', e.stacks);
        break;
      default:
        classNumbers(e, power, put);
        break;
      case 'burn':
        put('burn', e.maxHpPct);
        if (e.bossMaxHpPct !== undefined) put('bossBurn', e.bossMaxHpPct);
        break;
      case 'brand':
        put('brandRounds', e.rounds);
        break;
      case 'drain_charge':
        if (e.bossCharge !== undefined) put('bossDrain', e.bossCharge);
        if (e.bossPct !== undefined) put('bossDrainPct', e.bossPct);
        break;
      case 'freeze':
        if (e.bossDrain !== undefined) put('bossDrain', e.bossDrain);
        if (e.bossChill) {
          put('bossChill', e.bossChill.pct);
          put('bossChillRounds', e.bossChill.rounds);
        }
        break;
      case 'bolt':
        put('jumps', e.jumps);
        put('dmg', e.atkPct * power);
        put('crit', e.critPct);
        if (e.forkAtkPct !== undefined) put('fork', e.forkAtkPct * power);
        break;
      case 'barrage':
        put('hits', e.hits);
        put('dmg', e.atkPct * power);
        if (e.critPct !== undefined) put('crit', e.critPct);
        if (e.loneFoePct !== undefined) put('lone', e.loneFoePct);
        break;
    }
  }
  return out;
}

/** The numbers of the knight, warrior and archer blocks (thorns, leech, spin and bloom scale with power). */
function classNumbers(e: UnitSkillEffect, power: number, put: (key: string, value: number) => void): void {
  switch (e.kind) {
    case 'intercept':
      put('pips', e.pips);
      break;
    case 'gate':
      put('gateRounds', e.rounds);
      put('cut', e.cutPct);
      break;
    case 'thorns':
      put('thorns', e.atkPct * power);
      put('thornsRounds', e.rounds);
      break;
    case 'debt':
      put('debt', e.pct);
      put('debtCap', e.capAtkPct);
      break;
    case 'leech':
      put('leech', e.maxHpPct * power);
      put('leechHits', e.maxHits);
      break;
    case 'bloodied_spin':
      put('spin', e.atkPct * power);
      break;
    case 'fate_advance':
      put('fateSteps', e.steps);
      break;
    case 'bloom':
      put('bloom', e.atkPct * power);
      put('bloomStacks', e.maxStacks);
      put('bloomKeep', e.keepPct);
      break;
    default:
      break;
  }
}
