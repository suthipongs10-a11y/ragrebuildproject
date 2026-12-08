import { describe, expect, it } from 'vitest';
import { tileDef } from '../../src/sim/board';
import { offerReward } from '../../src/sim/extras';
import { createRng } from '../../src/sim/rng';
import { createRun, type RunOptions } from '../../src/sim/run';
import type { GameEvent, RunState } from '../../src/sim/types';
import { spawnGate } from '../../src/sim/waves';
import { content, eventsOf, forceMove, noRoamers, play } from './helpers';

/** The Bone Chip mods that needed new sim code, each checked where the sim reads it. */
const branch = (name: string): string[] => content.chipTree.order.filter((id) => content.chipTree.byId[id]?.branch === name);
const start = (options: RunOptions = {}, using = content): RunState => createRun(using, 21, { startCharmOffer: false, ...options }).state;

describe('haunted die (rerollEchoGold)', () => {
  it('a reroll that shows the same number pays; a different number does not', () => {
    const perks = branch('dice').slice(0, 4);
    let paid = 0;
    let checked = 0;
    for (let seed = 1; seed < 80 && (paid === 0 || checked < 5); seed++) {
      const rolled = play(createRun(content, seed, { startCharmOffer: false, perks, forks: { dice_court: 'b' } }).state, [{ type: 'roll' }]).state;
      const before = rolled.turnState.roll;
      const { state, events } = play(rolled, [{ type: 'reroll' }]);
      const echo = eventsOf(events, 'GoldChanged').filter((e) => e.reason === 'effect');
      if (state.turnState.roll === before) {
        expect(echo.map((e) => e.delta)).toEqual([10]);
        paid++;
      } else {
        expect(echo).toEqual([]);
        checked++;
      }
    }
    expect(paid).toBeGreaterThan(0);
  });
});

describe('profitable misfortune (hazardGold)', () => {
  it('landing on a risk tile pays 5 gold', () => {
    const using = noRoamers();
    const state = start({ perks: ['fort_luck'], forks: { fort_luck: 'b' } }, using);
    const risk = state.board.findIndex((tile, i) => i > 0 && i <= 6 && tileDef(using, tile).type === 'risk');
    expect(risk).toBeGreaterThan(0);
    const { events } = forceMove(state, risk, using);
    const at = events.findIndex((e) => e.type === 'TileLanded');
    expect(events[at + 1]).toMatchObject({ type: 'GoldChanged', delta: 5 });
  });
});

describe('the last fork', () => {
  it('boss oath: boss gates come 15% stronger', () => {
    const plain = start();
    const oath = start({ perks: branch('fortune') });
    const bossLap = content.laps.findIndex((lap) => lap.gate.kind === 'boss') + 1;
    for (const s of [plain, oath]) s.lap = bossLap;
    spawnGate(content, plain, []);
    spawnGate(content, oath, []);
    const [a, b] = [plain.enemies[0], oath.enemies[0]];
    expect(b?.maxHp).toBe(Math.round((a?.maxHp ?? 0) * 1.15));
    expect(b?.atk).toBe(Math.max(1, Math.round((a?.atk ?? 0) * 1.15)));
  });

  it('crowded fate: camps and charm offers show one more choice', () => {
    const state = start({ perks: branch('fortune'), forks: { fort_last: 'b' } });
    const events: GameEvent[] = [];
    offerReward(content, state, createRng(state.rng), events);
    expect(state.rewardOptions).toHaveLength(content.rules.rewardOptions + 1);
    expect(state.rewardOptions.filter((o) => o.kind === 'relic')).toHaveLength(2);
    expect(createRun(content, 21, { perks: branch('fortune'), forks: { fort_last: 'b' } }).state.charmOffer).toHaveLength(content.charmOffer.offerCount + 1);
  });
});

describe('straight shield (straightShieldPct)', () => {
  it('raises the straight shield by half', async () => {
    const { mod } = await import('../../src/sim/mods');
    const state = start({ perks: branch('fortune').slice(0, 5), forks: { fort_omen: 'b' } });
    expect(mod(content, state, 'straightShieldPct')).toBe(50);
  });
});
