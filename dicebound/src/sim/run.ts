import type { Content } from '../data/content';
import type { DifficultyId } from '../data/difficultySchema';
import { placeHazards } from './board';
import { offerCharm } from './charmOffer';
import { rollModifiers } from './difficulty';
import { defaultMapId, mapAllows, mapDef } from './maps';
import { flag, mod, nudgesPerLap, rerollsPerLap } from './mods';
import { chipRunState, fitStartFaces, loadoutUnit, type ForkChoices } from './chipTree';
import { createRng, createRngState } from './rng';
import { startingSkillLevels } from './skillLevels';
import { gainUnitXp } from './team';
import type { GameEvent, RunState, StepResult, TurnState } from './types';
import { drawNextWave, spawnNextWave } from './waves';
import { startLapWind } from './wind';
import { startLapFrost } from './frostcrust';
import { startTide } from './tideBoard';
import { roamersAfterTurn, roamersStartLap } from './roamers';
import { freshSpirits, spiritsOn } from './spirits';

export function freshTurn(): TurnState {
  return { roll: null, crit: false, face: null, tileBoost: 1, warp: false, teamAtkPct: 0, enemyAtkPct: 0, passedGate: false };
}

export interface RunOptions {
  leaderId?: string;
  ascension?: number;
  /** Board for a map without one of its own; omitted = rules.startingBoard. */
  boardId?: string;
  /** Map (maps.json); omitted = the original map, which plays exactly as before maps existed. */
  mapId?: string;
  /** Reward pools; omitted = everything in the data. */
  rewardTiles?: string[];
  rewardFaces?: string[];
  /** false skips the run-start charm offer (charms.json offer.offerAtStart); tests use it to start on 'roll'. */
  startCharmOffer?: boolean;
  /** Difficulty level (difficulties.json); omitted = 'normal', which plays exactly as before difficulties existed. */
  difficulty?: DifficultyId;
  /** Run modifiers to use instead of rolling them (tests, dev tools); omitted = rolled by the level's modifierCount. */
  modifiers?: string[];
  /** Bone Chip tree nodes owned (chip_tree.json); omitted = none: gated charms, relics and fates stay out of the pools. */
  perks?: string[];
  /** Side played on each owned fork node; an owned fork left out plays side 'a'. */
  forks?: ForkChoices;
  /** Loadout option picked for this run (offered by an owned loadout node); omitted = none. */
  loadout?: string;
}

/** Starts a run. Everything random about it follows from `seed`. */
export function createRun(content: Content, seed: number, options: RunOptions | string = {}): StepResult {
  const { rules } = content;
  const opts: RunOptions = typeof options === 'string' ? { leaderId: options } : options;
  const leaderId = opts.leaderId ?? rules.startingLeader;
  const mapId = opts.mapId ?? defaultMapId(content);
  const boardId = mapDef(content, mapId).board ?? opts.boardId ?? rules.startingBoard;
  const board = content.boards[boardId];
  const leader = content.leaders[leaderId];
  const difficulty = opts.difficulty ?? 'normal';
  if (!board) throw new Error(`unknown board "${boardId}"`);
  if (!mapAllows(content, mapId, difficulty)) throw new Error(`map "${mapId}" cannot be played on "${difficulty}"`);
  if (!leader) throw new Error(`unknown leader "${leaderId}"`);
  if (!(difficulty in content.difficulty.levels)) throw new Error(`unknown difficulty "${difficulty}"`);
  for (const id of opts.modifiers ?? []) if (!(id in content.difficulty.modifiers)) throw new Error(`unknown run modifier "${id}"`);
  const chip = chipRunState(content, opts.perks ?? [], opts.forks ?? {}, opts.loadout ?? null);
  const events: GameEvent[] = [{ type: 'RunStarted', seed }];
  const state: RunState = {
    seed,
    rng: createRngState(seed),
    leaderId,
    map: mapId,
    wind: null,
    ascension: opts.ascension ?? 0,
    difficulty,
    modifiers: [],
    perks: [...(opts.perks ?? [])],
    chip,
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
    dust: { iron: 0, hide: 0, gem: 0 },
    helpers: [],
    familiars: [],
    rollHistory: [],
    spirits: spiritsOn(content) ? freshSpirits(content, seed) : null,
    skillLevels: startingSkillLevels(content),
    nudges: 0,
    charms: [],
    charmOffer: [],
    charmCounters: {},
    bounty: null,
    wanderers: [],
    hareLap: 0,
    giftOffer: [],
    giftPicks: 0,
    giftSource: null,
    pathByClass: {},
    learnedPaths: {},
    pendingPathChoices: [],
    pathResume: null,
    ultGauge: {},
    pathPrimed: {},
  };
  const rng = createRng(state.rng);
  // Modifiers come first: they may change the purse, hearts and rerolls below. Normal and Hard draw nothing here.
  state.modifiers = opts.modifiers ? [...opts.modifiers] : rollModifiers(content, difficulty, rng);
  if (state.modifiers.length > 0) events.push({ type: 'RunModifiers', ids: [...state.modifiers] });
  // Ascension (and the difficulty) can shave the starting purse and hearts.
  state.gold = Math.max(0, state.gold + mod(content, state, 'startGold'));
  state.hearts = Math.max(1, state.hearts + mod(content, state, 'hearts'));
  state.rerollsLeft = rerollsPerLap(content, state);
  state.nudges = nudgesPerLap(content, state);
  fitStartFaces(content, state, events);
  // The Bone Chip oath that forbids special faces from dropping empties the camp's face pool for the whole run.
  if (flag(content, state, 'noFaceDrops')) state.rewardFaces = [];
  const starters = [...rules.startingUnits];
  const swap = loadoutUnit(content, state);
  if (swap !== null && starters.length > 0) starters[0] = swap;
  const headStart = mod(content, state, 'spiritHeadStart');
  if (state.spirits && headStart > 0) state.spirits.pity = { triple: headStart, straight: headStart };
  for (const unitId of [...starters, ...leader.startingUnits]) gainUnitXp(content, state, unitId, 1, events);
  drawNextWave(content, state, rng);
  spawnNextWave(content, state, rng, events);
  events.push({ type: 'LapStarted', lap: 1 });
  startLapWind(content, state, rng, events);
  placeHazards(content, state, rng, events);
  startLapFrost(content, state, rng, events);
  startTide(content, state, events);
  roamersStartLap(content, state, rng, false, events);
  roamersAfterTurn(content, state, rng, events);
  if (content.charmOffer.offerAtStart && opts.startCharmOffer !== false) offerCharm(content, state, rng, events, mod(content, state, 'startOfferExtra'));
  state.rng = rng.getState();
  return { state, events };
}
