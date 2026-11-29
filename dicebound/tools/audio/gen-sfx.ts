// Generates the game's placeholder sound effects from code (`npm run audio`), so every
// sound in the build is our own work with no licence to track. Chiptune-style on purpose.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const PEAK = 0.8;
type Wave = 'sine' | 'square' | 'saw' | 'noise';

interface Note {
  wave: Wave;
  /** Start and end pitch in Hz (a slide when they differ). */
  from: number;
  to?: number;
  /** Seconds. */
  at: number;
  length: number;
  gain?: number;
}

/** Tiny deterministic noise source so the files are identical on every run. */
function makeNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x80000000 - 1;
  };
}

function render(notes: Note[]): Float32Array {
  const total = Math.max(...notes.map((n) => n.at + n.length)) + 0.02;
  const out = new Float32Array(Math.ceil(total * RATE));
  notes.forEach((note, index) => {
    const noise = makeNoise(index + 1);
    const samples = Math.floor(note.length * RATE);
    const start = Math.floor(note.at * RATE);
    let phase = 0;
    for (let i = 0; i < samples; i++) {
      const t = i / samples;
      const hz = note.from + ((note.to ?? note.from) - note.from) * t;
      phase += hz / RATE;
      const cycle = phase % 1;
      const raw = note.wave === 'sine' ? Math.sin(cycle * Math.PI * 2) : note.wave === 'square' ? (cycle < 0.5 ? 1 : -1) * 0.6 : note.wave === 'saw' ? (cycle * 2 - 1) * 0.7 : noise();
      // Fast attack, smooth decay: no clicks at either end.
      const envelope = Math.min(1, i / (0.004 * RATE)) * (1 - t) ** 1.6;
      out[start + i] = (out[start + i] ?? 0) + raw * envelope * (note.gain ?? 1);
    }
  });
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  if (peak > 0) for (let i = 0; i < out.length; i++) out[i] = ((out[i] ?? 0) / peak) * PEAK;
  return out;
}

function wav(samples: Float32Array): Buffer {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

/** A run of notes, one after another. */
const arp = (wave: Wave, pitches: number[], step: number, length = step * 1.6, gain = 1): Note[] => pitches.map((from, i) => ({ wave, from, at: i * step, length, gain }));
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568, A4 = 440, F4 = 349.23, D4 = 293.66, C4 = 261.63;

const SOUNDS: Record<string, Note[]> = {
  click: [{ wave: 'square', from: 900, to: 700, at: 0, length: 0.05 }],
  dice_roll: [0, 0.07, 0.13, 0.2, 0.26, 0.34, 0.43].map((at, i) => ({ wave: 'noise' as Wave, from: 0, at, length: 0.045, gain: 0.7 + (i % 2) * 0.3 })),
  dice_land: [{ wave: 'noise', from: 0, at: 0, length: 0.09 }, { wave: 'sine', from: 180, to: 70, at: 0, length: 0.16 }],
  step: [{ wave: 'square', from: 420, to: 560, at: 0, length: 0.06, gain: 0.6 }],
  hit: [{ wave: 'noise', from: 0, at: 0, length: 0.1 }, { wave: 'square', from: 220, to: 90, at: 0, length: 0.09, gain: 0.7 }],
  hit_heavy: [{ wave: 'noise', from: 0, at: 0, length: 0.28 }, { wave: 'sine', from: 140, to: 40, at: 0, length: 0.32 }],
  hurt: [{ wave: 'saw', from: 300, to: 140, at: 0, length: 0.12, gain: 0.7 }],
  death: [{ wave: 'saw', from: 400, to: 60, at: 0, length: 0.32 }, { wave: 'noise', from: 0, at: 0.05, length: 0.2, gain: 0.4 }],
  heal: arp('sine', [C5, E5, G5, C6], 0.07, 0.2),
  coin: [{ wave: 'square', from: 988, at: 0, length: 0.07 }, { wave: 'square', from: 1319, at: 0.07, length: 0.2 }],
  upgrade: arp('square', [C5, E5, G5, C6, E6], 0.06, 0.16, 0.8),
  level_up: [...arp('square', [C5, G5, C6, E6, G6], 0.09, 0.3, 0.8), ...arp('sine', [C4, C4, C5], 0.18, 0.4, 0.6)],
  six: arp('square', [G5, C6, E6, G6, C6 * 2], 0.05, 0.22),
  warn: [0, 0.22, 0.44].map((at) => ({ wave: 'saw' as Wave, from: 110, to: 98, at, length: 0.18 })),
  poison: [{ wave: 'sine', from: 240, to: 420, at: 0, length: 0.08 }, { wave: 'sine', from: 200, to: 380, at: 0.09, length: 0.1, gain: 0.7 }],
  summon: [{ wave: 'saw', from: 110, to: 330, at: 0, length: 0.35, gain: 0.7 }, { wave: 'sine', from: 660, to: 990, at: 0.15, length: 0.25, gain: 0.5 }],
  buy: [{ wave: 'square', from: 700, at: 0, length: 0.05 }, { wave: 'square', from: 988, at: 0.06, length: 0.07 }, { wave: 'square', from: 1319, at: 0.13, length: 0.18 }],
  jackpot: arp('square', [C5, E5, G5, C6, E6, G6, C6 * 2, E6 * 2], 0.055, 0.2),
  bad: [{ wave: 'saw', from: 220, to: 160, at: 0, length: 0.14 }, { wave: 'saw', from: 165, to: 110, at: 0.14, length: 0.24 }],
  heart_lost: [{ wave: 'sine', from: 330, to: 110, at: 0, length: 0.5 }, { wave: 'noise', from: 0, at: 0, length: 0.08, gain: 0.4 }],
  wave_clear: arp('sine', [G5, C6, E6], 0.08, 0.25),
  victory: [...arp('square', [C5, C5, C5, E5, G5, C6], 0.14, 0.3, 0.8), { wave: 'square', from: C6, at: 0.84, length: 0.9 }, { wave: 'sine', from: C4, at: 0.84, length: 0.9, gain: 0.6 }],
  defeat: arp('saw', [A4, F4, D4, C4 / 2], 0.24, 0.5, 0.8),
};

const dir = new URL('../../assets/audio/', import.meta.url);
mkdirSync(dir, { recursive: true });
for (const [id, notes] of Object.entries(SOUNDS)) writeFileSync(fileURLToPath(new URL(`${id}.wav`, dir)), wav(render(notes)));
writeFileSync(fileURLToPath(new URL('index.json', dir)), `${JSON.stringify(Object.keys(SOUNDS))}\n`);
console.log(`audio: ${Object.keys(SOUNDS).length} sound effects -> assets/audio/`);
