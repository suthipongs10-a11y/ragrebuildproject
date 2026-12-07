import type { Content } from '../data/content';
import { ITEM_SLOTS } from '../data/itemSchema';
import { canSmelt, canUpgrade, smeltItem, upgradeItem } from './forge';
import { canCraft, canDismiss, craftHelper, dismissHelper, helpersOf } from './helpers';
import { attachFamiliar, canAttach, canCraftFamiliar, craftFamiliar, familiarActions } from './familiars';
import { canEquip, canUnequip, equipItem, findItem, findUnit, sellItem, unequipItem } from './inventory';
import { canUse } from './items';
import { canSwitchPath, pathSwitchActions, setActivePath } from './pathSwitch';
import type { Rng } from './rng';
import type { Action, GameEvent, RunState } from './types';

/** Out-of-battle management: equipment, skill choices, the active path and the Summoning Altar. Fights resolve inside one action, so these never land mid-battle. */
export type ManageAction = Extract<Action, { type: 'equipItem' | 'unequipItem' | 'sellItem' | 'smeltItem' | 'upgradeItem' | 'chooseSkill' | 'craftHelper' | 'dismissHelper' | 'craftFamiliar' | 'attachFamiliar' | 'setActivePath' }>;

const MANAGE_TYPES = new Set<Action['type']>(['equipItem', 'unequipItem', 'sellItem', 'smeltItem', 'upgradeItem', 'chooseSkill', 'craftHelper', 'dismissHelper', 'craftFamiliar', 'attachFamiliar', 'setActivePath']);

export function isManageAction(action: Action): action is ManageAction {
  return MANAGE_TYPES.has(action.type);
}

/** Skill ids a unit may switch to (every class skill but the one it has). */
function otherSkills(content: Content, state: RunState, uid: number): string[] {
  const unit = findUnit(state, uid);
  const skills = unit ? (content.units[unit.unitId]?.skills ?? []) : [];
  const current = unit?.skillId ?? skills[0]?.id;
  return skills.map((skill) => skill.id).filter((id) => id !== current);
}

/** Every management action open right now: listed after the phase's own actions. */
export function manageActions(content: Content, state: RunState): ManageAction[] {
  if (state.phase === 'ended') return [];
  const out: ManageAction[] = [];
  for (const item of state.inventory) {
    for (const unit of state.team) if (canUse(content, unit, item)) out.push({ type: 'equipItem', itemId: item.id, uid: unit.uid });
  }
  for (const unit of state.team) {
    for (const slot of ITEM_SLOTS) if (canUnequip(content, state, unit.uid, slot)) out.push({ type: 'unequipItem', uid: unit.uid, slot });
  }
  for (const item of state.inventory) out.push({ type: 'sellItem', itemId: item.id }, { type: 'smeltItem', itemId: item.id });
  // Worn items can be upgraded too; the ones in the bag were listed above only for sell / smelt.
  const owned = [...state.inventory, ...state.team.flatMap((unit) => ITEM_SLOTS.flatMap((slot) => unit.equipment[slot] ?? []))];
  for (const item of owned) if (canUpgrade(content, state, item.id)) out.push({ type: 'upgradeItem', itemId: item.id });
  for (const unit of state.team) for (const skillId of otherSkills(content, state, unit.uid)) out.push({ type: 'chooseSkill', uid: unit.uid, skillId });
  for (const helperId of content.helpers.order) if (canCraft(content, state, helperId)) out.push({ type: 'craftHelper', helperId });
  for (const owned of helpersOf(state)) out.push({ type: 'dismissHelper', helperId: owned.helperId });
  out.push(...familiarActions(content, state));
  out.push(...pathSwitchActions(content, state));
  return out;
}

export function canManage(content: Content, state: RunState, action: ManageAction): boolean {
  if (state.phase === 'ended') return false;
  switch (action.type) {
    case 'equipItem':
      return canEquip(content, state, action.itemId, action.uid);
    case 'unequipItem':
      return canUnequip(content, state, action.uid, action.slot);
    case 'sellItem':
      return findItem(state, action.itemId) !== undefined;
    case 'smeltItem':
      return canSmelt(state, action.itemId);
    case 'upgradeItem':
      return canUpgrade(content, state, action.itemId);
    case 'chooseSkill':
      return otherSkills(content, state, action.uid).includes(action.skillId);
    case 'craftHelper':
      return canCraft(content, state, action.helperId);
    case 'dismissHelper':
      return canDismiss(state, action.helperId);
    case 'craftFamiliar':
      return canCraftFamiliar(content, state, action.familiarId, action.uid);
    case 'attachFamiliar':
      return canAttach(content, state, action.familiarId, action.uid);
    case 'setActivePath':
      return canSwitchPath(content, state, action);
  }
}

export function applyManage(content: Content, state: RunState, rng: Rng, action: ManageAction, events: GameEvent[]): void {
  switch (action.type) {
    case 'equipItem':
      equipItem(content, state, action.itemId, action.uid, events);
      return;
    case 'unequipItem':
      unequipItem(content, state, action.uid, action.slot, events);
      return;
    case 'sellItem':
      sellItem(content, state, action.itemId, events);
      return;
    case 'smeltItem':
      smeltItem(content, state, action.itemId, events);
      return;
    case 'upgradeItem':
      upgradeItem(content, state, rng, action.itemId, events);
      return;
    case 'craftHelper':
      craftHelper(content, state, action.helperId, events);
      return;
    case 'dismissHelper':
      dismissHelper(state, action.helperId, events);
      return;
    case 'craftFamiliar':
      craftFamiliar(content, state, action.familiarId, action.uid, events);
      return;
    case 'attachFamiliar':
      attachFamiliar(content, state, action.familiarId, action.uid, events);
      return;
    case 'setActivePath':
      setActivePath(content, state, action.classId, action.pathId, events);
      return;
    case 'chooseSkill': {
      const unit = findUnit(state, action.uid);
      if (!unit) return;
      unit.skillId = action.skillId;
      // Gauges differ between skills; a new pick starts from empty (every fight empties it anyway).
      unit.charge = 0;
      events.push({ type: 'SkillChosen', uid: unit.uid, skillId: action.skillId });
    }
  }
}
