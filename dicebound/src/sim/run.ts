import type { Content } from '../data/content';
import { placeHazards } from './board';
import { offerCharm } from './charmOffer';
import { mod, nudgesPerLap, rerollsPerLap } from './mods';
import { createRng, createRngState } from './rng';
import { startingSkillLevels } from './skillLevels';
import { gainUnitXp } from './team';
import type { GameEvent, RunState, StepResult, TurnState } from './types';
import { drawWave, spawnNextWave } from './waves';

export function freshTurn(): TurnState {
  return { roll: null, crit: false, face: null, tileBoost: 1, warp: false, teamAtkPct: 0, enemyAtkPct: 0, passedGate: false };
}

export interface RunOptions {
  leaderId?: string;
  ascension?: number;
  boardId?: string;
  /** Reward pools; omitted = everything in the data. */
  rewardTiles?: string[];
  rewardFaces?: string[];
  /** false skips the run-start charm offer (charms.json offer.offerAtStart); tests use it to start on 'roll'. */
  startCharmOffer?: boolean;
}

/** Starts a run. Everything random about it follows from `seed`. */
export function createRun(content: Content, seed: number, options: RunOptions | string = {}): StepResult {
  const { rules } = content;
  const opts: RunOptions = typeof options === 'string' ? { leaderId: options } : options;
  const leaderId = opts.leaderId ?? rules.startingLeader;
  const board = content.boards[opts.boardId ?? rules.startingBoard];
  const leader = content.leaders[leaderId];
  if (!board) throw new Error(`unknown board "${rules.startingBoard}"`);
  if (!leader) throw new Error(`unknown leader "${leaderId}"`);
  const events: GameEvent[] = [{ type: 'RunStarted', seed }];
  const state: RunState = {
    seed,
    rng: createRngState(seed),
    leaderId,
    ascension: opts.ascension ?? 0,
    rewardTiles: opts.rewardTiles ?? Object.values(content.tiles).filter((t) => t.reward).map((t) => t.id),
    rewardFaces: opts.rewardFaces ?? Object.keys(content.faces),
    relics: [],
    dieFaces: Array.from({ length: rules.die.max - rules.die.min + 1 }, () => null),
    wipeShields: 0,
    rewardOptions: [],
    rewardsTaken: 0,
    rewardRerolls: 0,
    paidRerolls: 0,
    heartBought: false,
    jackpot: rules.jackpot.start,
    shop: [],
    pendingTile: null,
    pendingFace: null,
    phase: 'roll',
    result: null,
    lap: 1,
    turn: 1,
    hearts: rules.hearts,
    gold: rules.startGold,
    rerollsLeft: 0,
    forceDice: rules.startForceDice,
    position: 0,
    board: board.tiles.map((tileId) => ({ tileId, stars: 1, hazard: null })),
    team: [],
    enemies: [],
    nextWave: [],
    synergies: {},
    turnState: freshTurn(),
    nextUid: 1,
    // No omen is drawn before the first roll (and nothing can drop before it).
    omen: 0,
    dropOmen: 1,
    inventory: [],
    nextItemId: 1,
    rollHistory: [],
    skillLevels: startingSkillLevels(content),
    nudges: 0,
    charms: [],
    charmOffer: [],
    charmCounters: {},
  };
  // Ascension can shave the starting purse and hearts.
  state.gold = Math.max(0, state.gold + mod(content, state, 'startGold'));
  state.hearts = Math.max(1, state.hearts + mod(content, state, 'hearts'));
  state.rerollsLeft = rerollsPerLap(content, state);
  state.nudges = nudgesPerLap(content, state);
  const rng = createRng(state.rng);
  for (const unitId of [...rules.startingUnits, ...leader.startingUnits]) gainUnitXp(content, state, unitId, 1, events);
  state.nextWave = drawWave(content, state, rng);
  spawnNextWave(content, state, rng, events);
  events.push({ type: 'LapStarted', lap: 1 });
  placeHazards(content, state, rng, events);
  if (content.charmOffer.offerAtStart && opts.startCharmOffer !== false) offerCharm(content, state, rng, events);
  state.rng = rng.getState();
  return { state, events };
}
