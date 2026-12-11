import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AudioManifest } from '../../src/app/audioManifest';
import { SFX_TUNING } from '../../src/app/audioTuning';
import { SfxGate, type GateTuning } from '../../src/app/sfxGate';
import { SFX } from '../../src/game/anim/sfxTuning';
import { TUNING } from '../../src/game/anim/tuning';
import { Tweener } from '../../src/game/anim/tween';
import { attackSound, castSound, deathSounds, impactSounds, monsterSoundKind, ultimateSound } from '../../src/game/sfx/combatSounds';
import { shownSound } from '../../src/game/sfx/eventSounds';
import type { GameEvent } from '../../src/sim/types';
import { content, start } from '../sim/helpers';

const manifest = JSON.parse(readFileSync(new URL('../../assets/audio/audio.json', import.meta.url), 'utf8')) as AudioManifest;

type Attacked = Extract<GameEvent, { type: 'UnitAttacked' }>;
const hit = (over: Partial<Attacked> = {}): Attacked => ({ type: 'UnitAttacked', side: 'enemy', source: 1, target: 2, damage: 5, absorbed: 0, area: false, ...over });

/** Every string in the sound table that names a sound (monster kinds are not sounds). */
function tableIds(): string[] {
  const ids: string[] = [];
  const walk = (value: unknown, key: string): void => {
    if (key === 'monsterKind') return;
    if (typeof value === 'string') ids.push(value);
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walk(v, k);
  };
  walk(SFX, '');
  return [...new Set(ids)];
}

describe('sound table', () => {
  it('names only sounds the build made (or their variants)', () => {
    for (const id of tableIds()) expect(manifest.sfx, id).toHaveProperty((SFX_TUNING.variants[id] ?? [id])[0] as string);
    for (const [group, files] of Object.entries(SFX_TUNING.variants)) for (const file of files) expect(manifest.sfx, `${group}: ${file}`).toHaveProperty(file);
  });

  it('gives every monster a sound family and every boss the boss one', () => {
    for (const def of Object.values(content.monsters)) {
      const kind = monsterSoundKind(content, def.id);
      expect(SFX.monster[kind], def.id).toBeDefined();
      if (def.traits.includes('boss')) expect(kind, def.id).toBe('boss');
    }
    for (const id of Object.keys(SFX.monsterKind)) expect(content.monsters, id).toHaveProperty(id);
    expect(monsterSoundKind(content, 'vulture')).toBe('flyer');
    expect(monsterSoundKind(content, 'slime')).toBe('slime');
    expect(monsterSoundKind(content, 'skeleton_knight')).toBe('undead');
  });

  it('gives each hero class its own swing and impact', () => {
    const state = start();
    const [unit] = state.team;
    expect(unit).toBeDefined();
    const sound = attackSound(content, state, hit({ side: 'team', source: unit?.uid ?? 0 }), undefined);
    expect(sound).toBe(SFX.hero[unit?.unitId ?? ''] ?? SFX.heroDefault);
    const impacts = new Set(Object.values(SFX.hero).map((s) => s.impact));
    expect(impacts.size).toBe(Object.keys(SFX.hero).length);
    // A source that is not on the team is a helper (the dragon).
    expect(attackSound(content, state, hit({ side: 'team', source: -99 }), undefined)).toBe(SFX.helper);
  });

  it('lands a block, an absorb and a crit ring on top of the blow', () => {
    expect(impactSounds(hit({ damage: 0, absorbed: 4 }), 'bite')).toEqual([SFX.block]);
    expect(impactSounds(hit({ absorbed: 2 }), 'bite')).toEqual(['bite', SFX.absorb]);
    expect(impactSounds(hit({ crit: true }), 'hit_slash')).toEqual(['hit_slash', SFX.crit]);
    expect(impactSounds(hit(), 'claw')).toEqual(['claw']);
  });

  it('sounds every path move in its own family, and every ultimate with its own peak', () => {
    const peaks = new Set<string>();
    for (const path of Object.values(content.paths.byId)) {
      const family = castSound(content, path.skill.id, 'team');
      expect(castSound(content, path.empowered.id, 'team')).toBe(family);
      expect(castSound(content, path.ultimate.id, 'team')).toBe(family);
      peaks.add(ultimateSound(path.id).peak);
    }
    expect(peaks.size).toBe(Object.keys(content.paths.byId).length);
    expect(castSound(content, 'meteor', 'team')).toBe(SFX.skill.meteor);
    expect(castSound(content, 'no_such_skill', 'enemy')).toBe(SFX.enemySkill);
  });

  it('tells monster, boss and hero deaths apart', () => {
    expect(deathSounds(content, 'sand_wolf', false)).toEqual([SFX.death.monster, SFX.death.poof]);
    expect(deathSounds(content, 'slime', false)[0]).toBe('slime_die');
    expect(deathSounds(content, 'skeleton_knight', false)[0]).toBe('bone_collapse');
    expect(deathSounds(content, 'stone_golem', false)).toContain(SFX.death.boss);
    expect(deathSounds(content, undefined, true)).toEqual([SFX.death.hero, SFX.death.heroCry]);
  });

  it('leaves fight and dice sounds to the views (no sound twice)', () => {
    const fight: GameEvent[] = [hit(), { type: 'UnitDied', side: 'enemy', uid: 2 }, { type: 'DiceRolled', value: 6, crit: true, source: 'roll', face: null }];
    for (const event of fight) expect(shownSound(event), event.type).toBeNull();
    expect(shownSound({ type: 'PawnMoved', from: 0, to: 2, steps: 2, passedGate: false })).toBe('step');
  });
});

const T: GateTuning = {
  minGapMs: 45,
  cooldownMs: { heal: 100 },
  variants: { swing: ['swing_a', 'swing_b', 'swing_c'] },
  vary: { pitch: 0.1, gain: 0.2 },
  steady: ['die'],
  level: { quiet: 0.5 },
  voices: { max: 3, perSound: 2 },
};
const all = (): boolean => true;
const second = (): number => 1;

describe('SfxGate', () => {
  it('holds a sound back for its cooldown, and other sounds not at all', () => {
    const gate = new SfxGate(T, () => 0.5);
    expect(gate.choose('hit', 0, all, second)).not.toBeNull();
    expect(gate.choose('hit', 30, all, second)).toBeNull();
    expect(gate.choose('claw', 30, all, second)).not.toBeNull();
    expect(gate.choose('hit', 50, all, second)).not.toBeNull();
    expect(gate.choose('heal', 0, all, second)).not.toBeNull();
    expect(gate.choose('heal', 60, all, second)).toBeNull();
    expect(gate.choose('heal', 100, all, second)).not.toBeNull();
  });

  it('never picks the same variant twice in a row, and only loaded ones', () => {
    let r = 0;
    const gate = new SfxGate({ ...T, voices: { max: 99, perSound: 99 } }, () => (r = (r + 0.37) % 1));
    let last = '';
    for (let i = 0; i < 30; i++) {
      const play = gate.choose('swing', i * 100, all, () => 0.01);
      expect(play?.file).not.toBe(last);
      last = play?.file ?? '';
    }
    const only = new SfxGate(T, () => 0.9);
    expect(only.choose('swing', 0, (f) => f === 'swing_b', second)?.file).toBe('swing_b');
    expect(only.choose('missing', 0, () => false, second)).toBeNull();
  });

  it('spreads pitch and volume within bounds, but not for steady sounds', () => {
    for (const r of [0, 0.25, 0.5, 0.999]) {
      const play = new SfxGate(T, () => r).choose('hit', 0, all, second, 1.5, 0.8);
      expect(play?.rate).toBeGreaterThanOrEqual(1.5 * (1 - T.vary.pitch));
      expect(play?.rate).toBeLessThanOrEqual(1.5 * (1 + T.vary.pitch));
      expect(play?.volume).toBeGreaterThanOrEqual(0.8 * (1 - T.vary.gain));
      expect(play?.volume).toBeLessThanOrEqual(0.8);
    }
    expect(new SfxGate(T, () => 0).choose('die', 0, all, second, 1.2)).toMatchObject({ rate: 1.2, volume: 1 });
    expect(new SfxGate({ ...T, steady: ['quiet'] }, () => 0).choose('quiet', 0, all, second)?.volume).toBe(0.5);
  });

  it('caps voices per sound and in all, cutting the oldest', () => {
    const gate = new SfxGate(T, () => 0.5);
    const a = gate.choose('hit', 0, all, second);
    expect(gate.choose('hit', 100, all, second)).not.toBeNull();
    expect(gate.choose('hit', 200, all, second)).toBeNull();
    expect(gate.choose('claw', 300, all, second)?.evict).toBeNull();
    expect(gate.choose('bite', 400, all, second)?.evict).toBe(a?.token);
    expect(gate.playing(400)).toBe(T.voices.max);
    // A voice ends after its file's length, sooner when played faster.
    expect(gate.playing(1250)).toBe(2);
    expect(gate.playing(1350)).toBe(1);
    const fast = new SfxGate(T, () => 0.5);
    fast.choose('die', 0, all, second, 2);
    expect(fast.playing(499)).toBe(1);
    expect(fast.playing(501)).toBe(0);
  });
});

describe('timing follows the game clock', () => {
  /** The order CombatFx and Actor.attack run in: crouch, swing sound, lunge, impact sound. */
  async function strike(speed: number): Promise<Record<string, number>> {
    const tweener = new Tweener();
    tweener.speed = speed;
    let clock = 0;
    const heard: Record<string, number> = {};
    const done = (async (): Promise<void> => {
      await tweener.run(TUNING.attack.crouch, () => undefined);
      heard.swing = clock;
      await tweener.run(TUNING.attack.lunge, () => undefined);
      heard.impact = clock;
    })();
    while (heard.impact === undefined && clock < 10_000) {
      clock += 1;
      tweener.tick(1);
      await Promise.resolve();
      await Promise.resolve();
    }
    await done;
    return heard;
  }

  it('lands the swing and the impact on their frames at x1 and twice as soon at x2', async () => {
    const x1 = await strike(1);
    const x2 = await strike(2);
    expect(x1.swing).toBe(TUNING.attack.crouch);
    expect(x1.impact).toBe(TUNING.attack.crouch + TUNING.attack.lunge);
    expect(x2.swing).toBe(Math.ceil(TUNING.attack.crouch / 2));
    expect(x2.impact).toBe(Math.ceil((TUNING.attack.crouch + TUNING.attack.lunge) / 2));
  });
});
