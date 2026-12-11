/** How effects are spread, spaced and capped (src/app/audioTuning.ts SFX_TUNING). */
export interface GateTuning {
  /** Default gap between two plays of one sound (or one variant group), ms. */
  minGapMs: number;
  cooldownMs: Record<string, number>;
  /** A sound id that is really a group: one of these files is picked each time (never the same twice in a row). */
  variants: Record<string, readonly string[]>;
  /** Random spread of every play: rate ×(1 ± pitch), volume ×(1 − gain .. 1). */
  vary: { pitch: number; gain: number };
  /** Sounds that always play exactly as asked (jingles, the die, ticks whose pitch carries meaning). */
  steady: readonly string[];
  /** Per-sound mix level (1 = as levelled by the build). */
  level: Record<string, number>;
  /** At most `max` effects at once (the oldest is cut), and `perSound` of one sound or group. */
  voices: { max: number; perSound: number };
}

/** One decided play. `evict` is the token of the voice to cut first (the cap was reached), else null. */
export interface GatePlay {
  file: string;
  rate: number;
  volume: number;
  token: number;
  evict: number | null;
}

interface Voice {
  token: number;
  group: string;
  until: number;
}

/**
 * Decides whether and how a sound plays: the variant, a little random pitch and volume so a run of hits never sounds
 * like a machine gun, a cooldown per sound so a burst (five hits of one area attack) does not stack into noise, and a
 * cap on voices. Pure apart from the random source it is given, so the rules are unit-tested.
 */
export class SfxGate {
  private readonly last = new Map<string, number>();
  private readonly lastVariant = new Map<string, string>();
  private voices: Voice[] = [];
  private token = 0;

  constructor(
    private readonly T: GateTuning,
    private readonly random: () => number = Math.random,
  ) {}

  /**
   * `has` tells which files are loaded; `duration` how long a file lasts (s). `rate` and `gain` are what the caller
   * asked for. Returns null when the sound must stay silent now.
   */
  choose(id: string, now: number, has: (file: string) => boolean, duration: (file: string) => number, rate = 1, gain = 1): GatePlay | null {
    const pool = (this.T.variants[id] ?? [id]).filter(has);
    if (pool.length === 0) return null;
    const gap = this.T.cooldownMs[id] ?? this.T.minGapMs;
    if (now - (this.last.get(id) ?? -Infinity) < gap) return null;
    this.voices = this.voices.filter((v) => v.until > now);
    if (this.voices.filter((v) => v.group === id).length >= this.T.voices.perSound) return null;
    const file = this.pick(id, pool);
    const steady = this.T.steady.includes(id) || this.T.steady.includes(file);
    const spread = steady ? 1 : 1 + (this.random() * 2 - 1) * this.T.vary.pitch;
    const quiet = steady ? 1 : 1 - this.random() * this.T.vary.gain;
    const playRate = rate * spread;
    let evict: number | null = null;
    if (this.voices.length >= this.T.voices.max) {
      const oldest = this.voices.shift();
      evict = oldest ? oldest.token : null;
    }
    const token = ++this.token;
    this.voices.push({ token, group: id, until: now + (duration(file) * 1000) / Math.max(playRate, Number.EPSILON) });
    this.last.set(id, now);
    return { file, rate: playRate, volume: gain * quiet * (this.T.level[file] ?? this.T.level[id] ?? 1), token, evict };
  }

  /** Voices sounding at `now` (for tests and the lab's log). */
  playing(now: number): number {
    return this.voices.filter((v) => v.until > now).length;
  }

  private pick(id: string, pool: string[]): string {
    if (pool.length === 1) return pool[0] as string;
    const fresh = pool.filter((f) => f !== this.lastVariant.get(id));
    const file = fresh[Math.min(fresh.length - 1, Math.floor(this.random() * fresh.length))] as string;
    this.lastVariant.set(id, file);
    return file;
  }
}
