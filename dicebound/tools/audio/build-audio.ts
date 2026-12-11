// Builds the game's licensed audio from raw/audio/ (`npm run audio:build`, after `npm run audio:fetch`).
// Every sound is cut, levelled and encoded to MP3 (the one format Chromium, Electron, Firefox and Safari 13+
// all decode), then listed with its credits in assets/audio/audio.json. Music keeps its intro and one pass of
// its loop plus a short tail, so the player can loop it sample-exactly with loopStart/loopEnd.
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { decodeMono, durationOf, ffmpeg, similarity } from './pcm';
import { writeCreditDocs } from './credit-docs';
import { loadSources, packOf, rawPath, ROOT, type MusicSource, type SfxSource, type Sources } from './sources';
import type { AudioManifest } from '../../src/app/audioManifest';

const RATE = 44100;
/** Loudness targets (RMS of the audible part, dBFS): music sits well under the effects before the in-game BGM level. */
const LEVEL = { sfx: -16, jingle: -18, music: -20, peak: -1 };
/** Effects start where the sound does: anything quieter than this below the peak is lead-in silence. */
const SILENCE_DB = 40;
/** A 3 ms fade at a cut start keeps it from clicking. */
const FADE_IN_S = 0.003;
/** `align: "peak"` starts this long before the loudest moment, so the blow lands on the frame the sound starts. */
const PEAK_PREROLL_S = 0.012;
/** Window the loudest moment is measured over (a single sample spike is not the blow). */
const PEAK_WINDOW_S = 0.005;
/** Audio kept after the loop end, so a decoder that shifts the start a little still has music to loop over. */
const LOOP_TAIL_S = 1;
const ENCODE = { sfx: ['-ac', '1', '-c:a', 'libmp3lame', '-q:a', '4'], music: ['-ac', '2', '-c:a', 'libmp3lame', '-b:a', '96k'] };
/** The two sides of a loop join must look like the same recording (1 = identical). */
const JOIN_MIN = 0.9;
const JOIN_WINDOW_S = 0.4;

const OUT = `${ROOT}assets/audio/`;

const db = (x: number): number => 20 * Math.log10(Math.max(x, 1e-9));

/** RMS of the blocks that are actually sounding, and the peak, in dBFS. */
function measure(x: Float32Array): { rms: number; peak: number } {
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const block = Math.floor(RATE / 100);
  const floor = peak * 10 ** (-30 / 20);
  let sum = 0;
  let count = 0;
  for (let i = 0; i + block <= x.length; i += block) {
    let s = 0;
    for (let k = 0; k < block; k++) s += (x[i + k] ?? 0) ** 2;
    if (Math.sqrt(s / block) > floor) {
      sum += s;
      count += block;
    }
  }
  return { rms: db(Math.sqrt(sum / Math.max(1, count))), peak: db(peak) };
}

/** Gain that brings the sound to its target loudness without pushing the peak past the ceiling. */
function gainFor(x: Float32Array, target: number, extra = 0): number {
  const { rms, peak } = measure(x);
  return Math.min(target - rms, LEVEL.peak - peak) + extra;
}

function firstSound(file: string): number {
  const x = decodeMono(file, RATE);
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const floor = peak * 10 ** (-SILENCE_DB / 20);
  const at = x.findIndex((v) => Math.abs(v) > floor);
  return Math.max(0, at / RATE - FADE_IN_S);
}

/** Seconds from `from` to the loudest short window of the file. */
function loudestAt(file: string, from = 0): number {
  const x = decodeMono(file, RATE, from);
  const block = Math.max(1, Math.round(PEAK_WINDOW_S * RATE));
  let best = 0;
  let at = 0;
  for (let i = 0; i + block <= x.length; i += block) {
    let sum = 0;
    for (let j = i; j < i + block; j++) sum += (x[j] as number) ** 2;
    if (sum > best) {
      best = sum;
      at = i;
    }
  }
  return at / RATE;
}

function buildSfx(sources: Sources, id: string, item: SfxSource): AudioManifest['sfx'][string] {
  const src = rawPath(packOf(sources, item.pack), item.file);
  const start = item.start ?? (item.align === 'peak' ? Math.max(0, loudestAt(src) - PEAK_PREROLL_S) : firstSound(src));
  const length = item.length ?? durationOf(src) - start;
  const fades = [`afade=t=in:d=${FADE_IN_S}`, ...(item.fadeOut ? [`afade=t=out:st=${(length - item.fadeOut).toFixed(3)}:d=${item.fadeOut}`] : [])];
  const cut = `${OUT}sfx/${id}.cut.wav`;
  ffmpeg(['-ss', start.toFixed(3), '-t', length.toFixed(3), '-i', src, '-af', fades.join(','), '-ac', '1', '-ar', String(RATE), cut]);
  const gain = gainFor(decodeMono(cut, RATE), item.jingle ? LEVEL.jingle : LEVEL.sfx, item.gainDb);
  ffmpeg(['-i', cut, '-af', `volume=${gain.toFixed(2)}dB`, ...ENCODE.sfx, `${OUT}sfx/${id}.mp3`]);
  const peak = loudestAt(cut);
  rmSync(cut);
  return { file: `sfx/${id}.mp3`, duration: Number(length.toFixed(3)), peak: Number(peak.toFixed(3)), ...(item.jingle ? { jingle: true } : {}), pack: item.pack };
}

function buildMusic(sources: Sources, id: string, item: MusicSource): AudioManifest['music'][string] {
  const src = rawPath(packOf(sources, item.pack), item.file);
  const end = item.loop ? item.loop.start + item.loop.length + LOOP_TAIL_S : durationOf(src);
  const loudPart = item.loop ? decodeMono(src, RATE, item.loop.start, item.loop.length) : decodeMono(src, RATE);
  const gain = gainFor(loudPart, LEVEL.music, item.gainDb);
  const out = `${OUT}music/${id}.mp3`;
  ffmpeg(['-t', end.toFixed(4), '-i', src, '-af', `volume=${gain.toFixed(2)}dB`, '-ar', String(RATE), ...ENCODE.music, out]);
  if (item.loop) {
    // Check the join on the encoded file: the music just before loopEnd must be the music just before loopStart.
    const x = decodeMono(out, RATE);
    const w = Math.floor(JOIN_WINDOW_S * RATE);
    const a = Math.round(item.loop.start * RATE);
    const b = Math.round((item.loop.start + item.loop.length) * RATE);
    const join = Math.min(similarity(x, a - w, x, b - w, w), similarity(x, a, x, b, w));
    if (join < JOIN_MIN) throw new Error(`${id}: loop join only ${join.toFixed(3)} alike; re-run tools/audio/find-loop.ts on ${item.file}`);
    console.log(`  ${id}: loop ${item.loop.start}s + ${item.loop.length}s, join ${join.toFixed(4)}, ${(statSync(out).size / 1024).toFixed(0)} KB`);
  }
  return {
    file: `music/${id}.mp3`,
    ...(item.loop ? { loopStart: item.loop.start, loopEnd: Number((item.loop.start + item.loop.length).toFixed(4)) } : {}),
    duration: Number(end.toFixed(3)),
    pack: item.pack,
  };
}

const sources = loadSources();
for (const pack of sources.packs) {
  for (const item of [...Object.values(sources.music), ...Object.values(sources.sfx)].filter((i) => i.pack === pack.id)) {
    if (!existsSync(rawPath(pack, item.file))) throw new Error(`missing ${rawPath(pack, item.file)}: run npm run audio:fetch`);
  }
}
for (const dir of ['sfx', 'music']) {
  rmSync(`${OUT}${dir}`, { recursive: true, force: true });
  mkdirSync(`${OUT}${dir}`, { recursive: true });
}
const manifest: AudioManifest = { sfx: {}, music: {}, credits: [] };
for (const [id, item] of Object.entries(sources.sfx)) manifest.sfx[id] = buildSfx(sources, id, item);
console.log(`audio:build ${Object.keys(manifest.sfx).length} sound effects`);
for (const [id, item] of Object.entries(sources.music)) manifest.music[id] = buildMusic(sources, id, item);
const used = new Set([...Object.values(sources.music), ...Object.values(sources.sfx)].map((i) => i.pack));
manifest.credits = sources.packs
  .filter((p) => used.has(p.id))
  .map((p) => ({ kind: p.kind, title: p.title, author: p.author, ...(p.site ? { site: p.site } : {}), licence: p.licence, page: p.page, ...(p.credit ? { credit: p.credit } : {}) }));
writeFileSync(`${OUT}audio.json`, `${JSON.stringify(manifest, null, 1)}\n`);
writeCreditDocs(sources, manifest);
const bytes = (dir: string): number => Object.values(manifest[dir === 'sfx' ? 'sfx' : 'music']).reduce((sum, e) => sum + statSync(`${OUT}${e.file}`).size, 0);
console.log(`audio:build ${Object.keys(manifest.music).length} music tracks; sfx ${(bytes('sfx') / 1e6).toFixed(2)} MB, music ${(bytes('music') / 1e6).toFixed(2)} MB`);
