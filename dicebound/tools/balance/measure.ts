// Plays bot runs and tallies what the balance report needs. Used by tools/balance/run.ts.
import type { Content } from '../../src/data/content';
import type { DifficultyId } from '../../src/data/difficultySchema';
import { playRun, type Bot } from '../../src/sim/bots/randomBot';
import { lapsFor } from '../../src/sim/difficulty';
import { mapLaps } from '../../src/sim/maps';
import { maxHp } from '../../src/sim/team';

const MAX_ACTIONS = 12000;

export interface GateStat { fights: number; wins: number; rounds: number[]; hpLeft: number[] }
export interface Economy { earned: number; spent: Record<string, number>; left: number; stars: number; runs: number }

export interface Measured {
  wins: number;
  runs: number;
  turns: number;
  /** Lost runs by the lap they ended on (index 0 = lap 1). */
  lostOnLap: number[];
  gates: GateStat[];
  upgraded: Map<string, number>;
  economy: Economy;
  /** Longest gate fight seen, in rounds (fights stop at rules.gateMaxRounds). */
  longestGate: number;
  elites: number;
  shards: number;
}

/** One balance scenario: a difficulty level on a map (omitted = the original map). */
export interface Scenario {
  id: string;
  difficulty: DifficultyId;
  mapId?: string;
}

/** The lap list a scenario plays. */
export function scenarioLaps(content: Content, scenario: Scenario): ReturnType<typeof lapsFor> {
  return (scenario.mapId ? mapLaps(content, scenario.mapId) : null) ?? lapsFor(content, scenario.difficulty);
}

export function measure(content: Content, bot: Bot, scenario: Scenario, runs: number): Measured {
  const { difficulty, mapId } = scenario;
  const leaders = Object.keys(content.leaders);
  const laps = scenarioLaps(content, scenario);
  // Money is tallied over winning runs only: they are the ones that played the whole game.
  const economy: Economy = { earned: 0, spent: {}, left: 0, stars: 0, runs: 0 };
  const gates: GateStat[] = laps.map(() => ({ fights: 0, wins: 0, rounds: [], hpLeft: [] }));
  const lostOnLap = laps.map(() => 0);
  const upgraded = new Map<string, number>();
  const out = { wins: 0, turns: 0, longestGate: 0, elites: 0, shards: 0 };
  for (let seed = 1; seed <= runs; seed++) {
    const upgradedThisRun = new Set<string>();
    let earned = 0;
    const spent: Record<string, number> = {};
    let gateLap = 1;
    let rounds = 0;
    let gateOn = false;
    const run = playRun(content, seed, bot, MAX_ACTIONS, (events, state) => {
      for (const event of events) {
        if (event.type === 'LapStarted') gateLap = event.lap;
        if (event.type === 'EliteAppeared') out.elites++;
        if (event.type === 'RunReward') out.shards += event.shards;
        if (event.type === 'GoldChanged') {
          if (event.delta > 0) earned += event.delta;
          else spent[event.reason] = (spent[event.reason] ?? 0) - event.delta;
        }
        if (event.type === 'GateFightStarted') {
          rounds = 0;
          gateOn = true;
        }
        if (event.type === 'RoundStarted' && gateOn) rounds = event.round;
        if (event.type === 'TileUpgraded') upgradedThisRun.add(state.board[event.index]?.tileId ?? '');
        if (event.type === 'GateFightEnded') {
          gateOn = false;
          out.longestGate = Math.max(out.longestGate, rounds);
          // LapStarted for the next lap comes after this event, so gateLap is still the lap just fought.
          const stat = gates[gateLap - 1];
          if (!stat) continue;
          stat.fights++;
          if (!event.won) continue;
          stat.wins++;
          stat.rounds.push(rounds);
          const alive = state.team.filter((u) => u.hp > 0);
          stat.hpLeft.push((100 * alive.reduce((sum, u) => sum + u.hp / maxHp(content, state, u), 0)) / Math.max(1, state.team.length));
        }
      }
    }, { leaderId: leaders[seed % leaders.length] ?? content.rules.startingLeader, difficulty, ...(mapId ? { mapId } : {}) });
    out.turns += run.turns;
    if (run.result === 'won') {
      out.wins++;
      for (const tileId of upgradedThisRun) upgraded.set(tileId, (upgraded.get(tileId) ?? 0) + 1);
      economy.runs++;
      economy.earned += earned;
      economy.left += run.state.gold;
      economy.stars += run.state.board.reduce((sum, tile) => sum + tile.stars, 0) / run.state.board.length;
      for (const [reason, amount] of Object.entries(spent)) economy.spent[reason] = (economy.spent[reason] ?? 0) + amount;
    } else lostOnLap[run.lap - 1] = (lostOnLap[run.lap - 1] ?? 0) + 1;
  }
  return { ...out, runs, lostOnLap, gates, upgraded, economy };
}

/** Losses split into the first, middle and last third of the laps (percent of all losses). */
export function lossThirds(lostOnLap: number[]): [number, number, number] {
  const total = lostOnLap.reduce((a, b) => a + b, 0);
  const third = lostOnLap.length / 3;
  const sums: [number, number, number] = [0, 0, 0];
  lostOnLap.forEach((count, i) => {
    const part = Math.min(2, Math.floor(i / third));
    sums[part as 0 | 1 | 2] += count;
  });
  return total === 0 ? [0, 0, 0] : (sums.map((s) => (100 * s) / total) as [number, number, number]);
}
