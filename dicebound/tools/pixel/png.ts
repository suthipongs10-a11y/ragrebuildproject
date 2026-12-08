import sharp from 'sharp';
import type { Grid } from './grid';
import { paletteIndex, rgba, type TierId } from './palette';

/** RGBA bytes of a grid read through a tier's palette. */
export function toRgba(grid: Grid, tier: TierId): Uint8Array {
  const out = new Uint8Array(grid.w * grid.h * 4);
  for (let i = 0; i < grid.w * grid.h; i++) {
    const c = grid.data[i] ?? 0;
    if (!c) continue;
    const [r, g, b, a] = rgba(paletteIndex(c, tier));
    out.set([r, g, b, a], i * 4);
  }
  return out;
}

/** An RGBA canvas that frames are pasted into. */
export class Canvas {
  readonly data: Uint8Array;

  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8Array(w * h * 4);
  }

  /** Pastes RGBA `src` (sw x sh) at (dx, dy), alpha-over, scaled by an integer factor. */
  paste(src: Uint8Array, sw: number, sh: number, dx: number, dy: number, scale = 1): void {
    for (let y = 0; y < sh * scale; y++) for (let x = 0; x < sw * scale; x++) {
      const tx = dx + x;
      const ty = dy + y;
      if (tx < 0 || ty < 0 || tx >= this.w || ty >= this.h) continue;
      const s = (Math.floor(y / scale) * sw + Math.floor(x / scale)) * 4;
      const a = src[s + 3] ?? 0;
      if (a === 0) continue;
      this.data.set([src[s] ?? 0, src[s + 1] ?? 0, src[s + 2] ?? 0, a], (ty * this.w + tx) * 4);
    }
  }

  fill(x0: number, y0: number, w: number, h: number, rgbaColor: readonly [number, number, number, number]): void {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data.set(rgbaColor, (y * this.w + x) * 4);
    }
  }

  png(): Promise<Buffer> {
    return sharp(Buffer.from(this.data), { raw: { width: this.w, height: this.h, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
  }
}
