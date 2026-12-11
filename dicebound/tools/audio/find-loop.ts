// Finds the seamless loop inside a music track (`npx tsx tools/audio/find-loop.ts <file>...`).
// The RPG Orchestral Essentials tracks play their loop twice before a reverb tail, so the loop is the
// lag at which the track matches itself for the longest stretch. Prints start + length in seconds to
// copy into tools/audio/sources.json; the build script then cuts and loops the track from those.
import { decodeMono, similarity } from './pcm';

const COARSE_RATE = 11025;
const FINE_RATE = 44100;
/** Envelope frame for the first, rough search (samples at COARSE_RATE). */
const FRAME = 256;
/** A loop shorter than this is a repeated phrase, not the track's loop. */
const MIN_LOOP_S = 15;
/** Block size and threshold for "these two stretches are the same recording". */
const BLOCK_S = 0.25;
const SAME = 0.9;
const CANDIDATES = 6;
/** Join search: window either side of the join, step, and how much better a later join must be to win. */
const JOIN_WINDOW_S = 0.4;
const JOIN_STEP_S = 0.25;
const JOIN_BETTER = 0.003;
/** Frames quieter than this below the loudest are ignored; frames closer than SAME_DB count as a match. */
const AUDIBLE_DB = 50;
const SAME_DB = 1;

/** Loudness of each frame in dB. */
function envelope(x: Float32Array): Float32Array {
  const frames = Math.floor(x.length / FRAME);
  const env = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let k = 0; k < FRAME; k++) sum += (x[f * FRAME + k] ?? 0) ** 2;
    env[f] = 10 * Math.log10(1e-9 + sum / FRAME);
  }
  return env;
}

/**
 * Envelope lags (in frames) at which the most audible frames have the same loudness, best first.
 * A copy of the same recording matches frame for frame; a phrase that is merely played again does not,
 * which keeps short musical repeats from beating the real loop.
 */
function candidateLags(env: Float32Array): number[] {
  const minLag = Math.floor((MIN_LOOP_S * COARSE_RATE) / FRAME);
  const peak = env.reduce((a, b) => Math.max(a, b), -Infinity);
  const scores: Array<[number, number]> = [];
  for (let lag = minLag; lag < env.length - minLag / 3; lag++) {
    let count = 0;
    for (let i = 0; i + lag < env.length; i++) {
      const a = env[i] ?? 0;
      if (a > peak - AUDIBLE_DB && Math.abs(a - (env[i + lag] ?? 0)) < SAME_DB) count++;
    }
    scores.push([lag, count]);
  }
  return scores.sort((a, b) => b[1] - a[1]).slice(0, CANDIDATES).map(([lag]) => lag);
}

/** Longest run of matching blocks at this lag: [start sample, length in samples]. */
function longestMatch(x: Float32Array, lag: number, rate: number): [number, number] {
  const block = Math.floor(BLOCK_S * rate);
  let best: [number, number] = [0, 0];
  let runStart = -1;
  for (let i = 0; i + lag + block <= x.length; i += block) {
    const same = similarity(x, i, x, i + lag, block) > SAME;
    if (same && runStart < 0) runStart = i;
    if ((!same || i + lag + 2 * block > x.length) && runStart >= 0) {
      const end = same ? i + block : i;
      if (end - runStart > best[1]) best = [runStart, end - runStart];
      runStart = -1;
    }
  }
  return best;
}

/** Moves a rough lag to the sample where the two copies line up best. */
function refine(x: Float32Array, at: number, lag: number, radius: number, window: number): number {
  let best = lag;
  let bestScore = -1;
  for (let l = lag - radius; l <= lag + radius; l++) {
    const s = similarity(x, at, x, at + l, window);
    if (s > bestScore) [best, bestScore] = [l, s];
  }
  return best;
}

export interface FoundLoop {
  start: number;
  length: number;
  match: number;
  join: number;
}

export function findLoop(file: string): FoundLoop {
  const coarse = decodeMono(file, COARSE_RATE);
  let best = { lag: 0, start: 0, run: 0 };
  for (const frames of candidateLags(envelope(coarse))) {
    const rough = frames * FRAME;
    const mid = Math.max(0, Math.floor((coarse.length - rough) / 2 - COARSE_RATE * 2));
    const lag = refine(coarse, mid, rough, FRAME, COARSE_RATE * 4);
    const [start, run] = longestMatch(coarse, lag, COARSE_RATE);
    if (run > best.run) best = { lag, start, run };
  }
  if (best.run === 0) throw new Error(`no loop found in ${file}`);
  // Sample-exact lag at the full rate, measured a little inside the matching stretch.
  const fine = decodeMono(file, FINE_RATE);
  const scale = FINE_RATE / COARSE_RATE;
  const probe = Math.floor((best.start + best.run / 3) * scale);
  const lag = refine(fine, probe, Math.round(best.lag * scale), Math.ceil(scale) * 2, FINE_RATE * 3);
  // The copies differ a little (reverb carried in, codec noise): put the join where they agree best.
  const runStart = Math.floor(best.start * scale);
  const runEnd = runStart + Math.floor(best.run * scale);
  const w = Math.floor(JOIN_WINDOW_S * FINE_RATE);
  let start = runStart + FINE_RATE;
  let score = -1;
  for (let t = runStart + FINE_RATE; t < runEnd - FINE_RATE; t += Math.floor(JOIN_STEP_S * FINE_RATE)) {
    const s = similarity(fine, t - w, fine, t - w + lag, 2 * w);
    if (s > score + JOIN_BETTER) [start, score] = [t, s];
  }
  return { start: start / FINE_RATE, length: lag / FINE_RATE, match: (best.run * scale) / FINE_RATE, join: score };
}

if (process.argv[1]?.endsWith('find-loop.ts')) {
  for (const file of process.argv.slice(2)) {
    const loop = findLoop(file);
    console.log(`${file}\n  start ${loop.start.toFixed(3)} s, length ${loop.length.toFixed(4)} s (matches itself for ${loop.match.toFixed(1)} s, join ${loop.join.toFixed(3)})`);
  }
}
