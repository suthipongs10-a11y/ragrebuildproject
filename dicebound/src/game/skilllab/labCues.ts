// Skill Lab only: scripted events for one cue, built with the sim's real event shapes (typed as GameEvent) on the lab
// field's real uids. A real fight produces the same events from the sim; these let each cue be played on demand.
import type { Content } from '../../data/content';
import type { PathStatus } from '../../sim/pathTypes';
import type { GameEvent, RunState } from '../../sim/types';
import { SKILL_LAB, type LabCue } from '../anim/skillLabTuning';
import { labHero } from './labSim';

const STATUS_PCT = 20;
const STATUS_ROUNDS = 2;
const COUNTER_VALUE = 2;
const ENEMY_STATUS: readonly PathStatus[] = ['scorch', 'chill', 'frozen', 'brand', 'mark'];

/** The events that play cue `cue` of path `pathId` on the lab field `state` (the hero of that path, the first living foe). */
export function labCueEvents(content: Content, state: RunState, pathId: string, cue: LabCue): GameEvent[] {
  const hero = labHero(content, state, pathId);
  const foes = state.enemies.filter((e) => e.hp > 0);
  const foe = foes[0]?.uid ?? -1;
  const ally = state.team.find((u) => u.uid !== hero.uid && u.hp > 0)?.uid ?? hero.uid;
  const damage = SKILL_LAB.cueDamage;
  const trait = (traitId: string): GameEvent => ({ type: 'PathTraitTriggered', uid: hero.uid, pathId, traitId, targets: [foe], amount: damage });
  const counter = (kind: 'pips' | 'rally' | 'fate'): GameEvent => ({ type: 'PathCounter', uid: hero.uid, pathId, counter: kind, value: COUNTER_VALUE });
  const status = (name: PathStatus): GameEvent => {
    const onFoe = ENEMY_STATUS.includes(name);
    return { type: 'PathStatusApplied', side: onFoe ? 'enemy' : 'team', uid: onFoe ? foe : hero.uid, status: name, pct: STATUS_PCT, rounds: STATUS_ROUNDS, source: hero.uid };
  };
  switch (cue) {
    case 'intercept':
      return [{ type: 'Intercepted', uid: hero.uid, ally, source: foe, pips: 1 }];
    case 'thorns_reflect':
      // The reflect cue only shows on a hero wearing Thorns, as in a fight.
      return [status('thorns'), { type: 'ThornsDamage', source: hero.uid, target: foe, damage }];
    case 'bloom':
      return [{ type: 'PoisonBloomed', uid: foe, source: hero.uid, stacks: COUNTER_VALUE, damage, absorbed: 0 }];
    case 'fated':
      return [trait('the_sixth_pip')];
    case 'crosswind':
      return [trait('crosswind')];
    case 'vigil':
      return [{ type: 'VigilCast', uid: hero.uid, telegraph: foe }];
    case 'guard':
      return [counter('pips')];
    case 'grudge':
    case 'bloodied':
      return [counter('rally')];
    case 'fate':
      return [counter('fate')];
    default:
      return [status(cue)];
  }
}
