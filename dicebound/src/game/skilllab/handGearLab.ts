// Skill Lab only: the hand-gear section. Dresses the lab team (tier, weapon grade, armour grade) on a clone of the lab
// state and plays one hero's poses and duel run-in through the real Actor and DuelMoves, as a battle would.
import type { Content } from '../../data/content';
import type { Rarity } from '../../data/gameSchema';
import { maxHp } from '../../sim/team';
import type { ItemInstance, ItemSlot, RunState } from '../../sim/types';
import { SKILL_LAB } from '../anim/skillLabTuning';
import { TUNING } from '../anim/tuning';
import { duelActive } from '../duelMode';
import type { LabStage } from './LabStage';

export type LabWeapon = 'plain' | 'fine' | 'legend' | 'dagger' | 'none';
export type LabArmour = 'plain' | 'fine' | 'legend' | 'none';
export type LabPose = 'idle' | 'attack' | 'hurt' | 'victory';

export interface LabGear {
  tier: number;
  weapon: LabWeapon;
  armour: LabArmour;
}

const H = SKILL_LAB.handGear;
/** Lab items only need ids that do not clash with each other. */
const ITEM_ID = 9000;

function item(id: number, baseId: string, slot: ItemSlot, rarity: Rarity): ItemInstance {
  return { id, baseId, slot, rarity, stats: {}, affix: null };
}

/** Every hero at `gear.tier` wearing that weapon and armour (full HP for the new tier). */
export function labDress(content: Content, from: RunState, gear: LabGear): RunState {
  const state = structuredClone(from);
  state.team.forEach((unit, i) => {
    const w = gear.weapon;
    const base = w === 'dagger' ? H.daggerBase : (H.weaponBase[unit.unitId] ?? H.daggerBase);
    const weaponRarity: Rarity = w === 'dagger' || w === 'none' ? 'common' : (H.rarity[w] as Rarity);
    unit.tier = gear.tier;
    unit.equipment = {
      ...unit.equipment,
      weapon: w === 'none' ? null : item(ITEM_ID + i * 2, base, 'weapon', weaponRarity),
      armor: gear.armour === 'none' ? null : item(ITEM_ID + i * 2 + 1, H.armourBase, 'armor', H.rarity[gear.armour] as Rarity),
    };
    unit.hp = maxHp(content, state, unit);
  });
  return state;
}

/** Plays (attack, hurt) or holds (idle, victory) one pose on the hero `uid`. */
export async function labPose(stage: LabStage, uid: number, pose: LabPose): Promise<void> {
  const actor = stage.battle.actor(uid);
  if (!actor || actor.dead) return;
  const duel = duelActive();
  if (pose === 'attack') await actor.attack('attack', duel ? TUNING.duel.strike : TUNING.attack);
  else if (pose === 'hurt') actor.hurt(duel);
  else actor.setPose(pose);
}

/** The duel run-in: to the first monster, a swing, a pause, and the run back to the slot. */
export async function labRunIn(stage: LabStage, state: RunState, uid: number): Promise<void> {
  const actor = stage.battle.actor(uid);
  const foe = state.enemies.find((e) => e.hp > 0);
  const target = foe ? stage.battle.actor(foe.uid) : undefined;
  if (!actor || !target || actor.dead) return;
  await stage.battle.duel.runIn(actor, target, false, false);
  await actor.attack('attack', TUNING.duel.strike);
  await stage.tweener.wait(H.runHold);
  stage.battle.duel.back(actor, false);
  await stage.battle.duel.settle();
}
