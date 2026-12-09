// Skill Lab only: the "Hand gear" buttons (pack 27). Pick a hero, its tier, weapon grade and armour grade (the
// shield), then hold or play a pose, or a duel run-in. Labels are dev-tool English like the rest of the lab.
import { SKILL_LAB } from '../anim/skillLabTuning';
import { duelActive, setBattleStyle, type BattleStyle } from '../duelMode';
import type { LabArmour, LabGear, LabPose, LabWeapon } from './handGearLab';
import { button, choices, el, mark } from './labDom';
import type { SkillLab } from './SkillLab';

const WEAPONS: readonly LabWeapon[] = ['plain', 'fine', 'legend', 'dagger', 'none'];
const ARMOURS: readonly LabArmour[] = ['none', 'plain', 'fine', 'legend'];
const POSES: readonly LabPose[] = ['idle', 'attack', 'hurt', 'victory'];
const STYLES: readonly BattleStyle[] = ['duel', 'classic'];
const title = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export interface HandGearApi {
  /** The hero the pose buttons drive (a class id of the lab team). */
  hero: string;
  gear: LabGear;
  dress(gear: Partial<LabGear>): void;
  pick(unitId: string): void;
  pose(pose: LabPose): Promise<void>;
  runIn(): Promise<void>;
  style(style: BattleStyle): void;
}

/** Fills the section's rows; `onHero` lets the close-up view follow the chosen hero. */
export function wireHandGear(lab: SkillLab, onHero: (unitId: string) => void): HandGearApi {
  const api: HandGearApi = {
    hero: SKILL_LAB.team[1] ?? SKILL_LAB.team[0],
    gear: { tier: SKILL_LAB.heroTier, weapon: 'plain', armour: 'none' },
    dress(next) {
      api.gear = { ...api.gear, ...next };
      mark(el('hg-tier'), api.gear.tier);
      mark(el('hg-weapon'), api.gear.weapon);
      mark(el('hg-armour'), api.gear.armour);
      lab.dress(api.gear);
      onHero(api.hero);
    },
    pick(unitId) {
      api.hero = unitId;
      mark(el('hg-hero'), unitId);
      onHero(unitId);
    },
    pose: (pose) => lab.pose(api.hero, pose),
    runIn: () => lab.runIn(api.hero),
    style(style) {
      setBattleStyle(style);
      mark(el('hg-style'), style);
      lab.reset();
      lab.dress(api.gear);
      onHero(api.hero);
    },
  };
  choices(el('hg-hero'), SKILL_LAB.team, api.hero, title, (id) => api.pick(id));
  choices(el('hg-tier'), SKILL_LAB.handGear.tiers, api.gear.tier, (t) => `★${t}`, (tier) => api.dress({ tier }));
  choices(el('hg-weapon'), WEAPONS, api.gear.weapon, title, (weapon) => api.dress({ weapon }));
  choices(el('hg-armour'), ARMOURS, api.gear.armour, title, (armour) => api.dress({ armour }));
  choices(el('hg-style'), STYLES, duelActive() ? 'duel' : 'classic', title, (style) => api.style(style));
  el('hg-pose').replaceChildren(
    ...POSES.map((pose) => button(title(pose), () => void api.pose(pose), null, 'go')),
    button('Duel run-in', () => void api.runIn(), null, 'go'),
  );
  lab.dress(api.gear);
  return api;
}
