// Small ffmpeg helpers shared by the audio tools (ffmpeg must be on PATH).
import { spawnSync } from 'node:child_process';

/** Decodes any audio file to mono float samples at `rate` Hz. */
export function decodeMono(file: string, rate: number, from = 0, length?: number): Float32Array {
  const args = ['-v', 'error', ...(from > 0 ? ['-ss', String(from)] : []), '-i', file, ...(length === undefined ? [] : ['-t', String(length)]), '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-'];
  const out = spawnSync('ffmpeg', args, { maxBuffer: 1 << 30 });
  if (out.status !== 0) throw new Error(`ffmpeg could not decode ${file}: ${out.stderr.toString()}`);
  const bytes = out.stdout;
  return new Float32Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 4));
}

/** Seconds of audio in a file. */
export function durationOf(file: string): number {
  const out = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  if (out.status !== 0) throw new Error(`ffprobe failed on ${file}`);
  return Number(out.stdout.toString().trim());
}

/** Runs ffmpeg with the given arguments; throws with its error text on failure. */
export function ffmpeg(args: string[]): string {
  const out = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { maxBuffer: 1 << 26 });
  if (out.status !== 0) throw new Error(`ffmpeg ${args.join(' ')}\n${out.stderr.toString()}`);
  return out.stderr.toString();
}

/** Normalised correlation of a[i..i+n) with b[j..j+n): 1 = identical shape. */
export function similarity(a: Float32Array, i: number, b: Float32Array, j: number, n: number): number {
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let k = 0; k < n; k++) {
    const x = a[i + k] ?? 0;
    const y = b[j + k] ?? 0;
    ab += x * y;
    aa += x * x;
    bb += y * y;
  }
  return aa > 0 && bb > 0 ? ab / Math.sqrt(aa * bb) : 0;
}
