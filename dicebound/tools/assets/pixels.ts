import sharp from 'sharp';
import { CONFIG } from './config';

export interface Raster {
  width: number;
  height: number;
  /** RGBA, 4 bytes per pixel. */
  data: Buffer;
}

export interface Box {
  x0: number;
  y0: number;
  /** Exclusive. */
  x1: number;
  y1: number;
}

export interface Component extends Box {
  id: number;
  area: number;
}

export async function loadRaster(file: string): Promise<Raster> {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data };
}

/** 1 where the pixel belongs to artwork. Alpha sheets use alpha, black sheets use brightness. */
export function buildMask(raster: Raster, mode: 'alpha' | 'black'): Uint8Array {
  const { width, height, data } = raster;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) {
    const p = i * 4;
    if (mode === 'alpha') mask[i] = (data[p + 3] ?? 0) >= CONFIG.alphaOpaqueMin ? 1 : 0;
    else mask[i] = Math.max(data[p] ?? 0, data[p + 1] ?? 0, data[p + 2] ?? 0) >= CONFIG.blackLitMin ? 1 : 0;
  }
  return mask;
}

/** Share of pixels whose alpha is neither clearly clear nor clearly solid. */
export function alphaStats(raster: Raster): { transparent: number; opaque: number } {
  let transparent = 0;
  let opaque = 0;
  const total = raster.width * raster.height;
  for (let i = 0; i < total; i++) {
    const alpha = raster.data[i * 4 + 3] ?? 0;
    if (alpha < CONFIG.alphaOpaqueMin) transparent++;
    else opaque++;
  }
  return { transparent: transparent / total, opaque: opaque / total };
}

/** Square-kernel erosion: a pixel survives only if every neighbour within `radius` is set. */
export function erode(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  if (radius === 0) return mask;
  const horizontal = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) {
    let run = 0;
    const row = y * width;
    for (let x = 0; x < width; x++) {
      run = mask[row + x] ? run + 1 : 0;
      // A run of 2r+1 set pixels ending at x means the pixel at x-r is fully covered.
      if (run >= 2 * radius + 1) horizontal[row + x - radius] = 1;
    }
  }
  const out = new Uint8Array(mask.length);
  for (let x = 0; x < width; x++) {
    let run = 0;
    for (let y = 0; y < height; y++) {
      run = horizontal[y * width + x] ? run + 1 : 0;
      if (run >= 2 * radius + 1) out[(y - radius) * width + x] = 1;
    }
  }
  return out;
}

/** 8-connected component labelling. labels[i] = component id (1-based) or 0. */
export function labelComponents(
  mask: Uint8Array,
  width: number,
  height: number,
): { labels: Int32Array; components: Component[] } {
  const labels = new Int32Array(mask.length);
  const components: Component[] = [];
  const stack: number[] = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || labels[start]) continue;
    const id = components.length + 1;
    const component: Component = { id, area: 0, x0: width, y0: height, x1: 0, y1: 0 };
    labels[start] = id;
    stack.push(start);
    while (stack.length > 0) {
      const index = stack.pop() as number;
      const x = index % width;
      const y = (index - x) / width;
      component.area++;
      if (x < component.x0) component.x0 = x;
      if (y < component.y0) component.y0 = y;
      if (x + 1 > component.x1) component.x1 = x + 1;
      if (y + 1 > component.y1) component.y1 = y + 1;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          const next = ny * width + nx;
          if (mask[next] && !labels[next]) {
            labels[next] = id;
            stack.push(next);
          }
        }
      }
    }
    components.push(component);
  }
  return { labels, components };
}

export function unionBox(boxes: Box[]): Box {
  const out: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const box of boxes) {
    out.x0 = Math.min(out.x0, box.x0);
    out.y0 = Math.min(out.y0, box.y0);
    out.x1 = Math.max(out.x1, box.x1);
    out.y1 = Math.max(out.y1, box.y1);
  }
  return out;
}

/** Distance between two boxes (0 when they touch or overlap). */
export function boxGap(a: Box, b: Box): number {
  const dx = Math.max(0, a.x0 - b.x1, b.x0 - a.x1);
  const dy = Math.max(0, a.y0 - b.y1, b.y0 - a.y1);
  return Math.hypot(dx, dy);
}

/** Copies `box` out of the raster, keeping only pixels for which `keep` is true. */
export function cropRaster(raster: Raster, box: Box, keep: ((index: number) => boolean) | null, solidAlpha: boolean): Raster {
  const width = box.x1 - box.x0;
  const height = box.y1 - box.y0;
  const data = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const source = (box.y0 + y) * raster.width + box.x0 + x;
      if (keep && !keep(source)) continue;
      const from = source * 4;
      const to = (y * width + x) * 4;
      data[to] = raster.data[from] ?? 0;
      data[to + 1] = raster.data[from + 1] ?? 0;
      data[to + 2] = raster.data[from + 2] ?? 0;
      data[to + 3] = solidAlpha ? 255 : (raster.data[from + 3] ?? 0);
    }
  }
  return { width, height, data };
}

export interface KeyStats {
  /** Pixels removed as background (close to #FF00FF). */
  keyed: number;
  /** Edge pixels that were tinted pink by the background and got their neighbours' colour back. */
  despilled: number;
  /** Edge pixels that were pink with no clean neighbour to borrow from, so they were removed. */
  dropped: number;
  /** Opaque pixels that still look magenta after keying (should be 0). */
  residue: number;
}

/** How pink a pixel is: pure magenta scores 255, browns/greys/blues score near or below 0. */
function pinkness(data: Buffer, i: number): number {
  const p = i * 4;
  const r = data[p] ?? 0;
  const g = data[p + 1] ?? 0;
  const b = data[p + 2] ?? 0;
  return Math.min(r, b) - g;
}

/**
 * Chroma key for sheets drawn on flat #FF00FF. Background pixels (and enclosed holes) become
 * transparent; the few edge pixels that blended with the background are recoloured from the
 * clean artwork next to them, so no pink outline survives. Alpha is binary, like the rest of
 * the pipeline. The artwork itself is never repainted.
 */
export function keyMagenta(source: Raster, halo = false): { raster: Raster; stats: KeyStats } {
  const { width, height } = source;
  const total = width * height;
  const data = Buffer.from(source.data);
  const clear = new Uint8Array(total);
  const stats: KeyStats = { keyed: 0, despilled: 0, dropped: 0, residue: 0 };
  const limit = CONFIG.magentaKeyDist ** 2;
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const dr = 255 - (data[p] ?? 0);
    const dg = data[p + 1] ?? 0;
    const db = 255 - (data[p + 2] ?? 0);
    if (dr * dr + dg * dg + db * db <= limit) {
      clear[i] = 1;
      stats.keyed++;
    }
  }

  if (halo) {
    // A painted pink glow: eat every pink pixel reachable from the background.
    const stack: number[] = [];
    for (let i = 0; i < total; i++) if (clear[i]) stack.push(i);
    while (stack.length > 0) {
      const index = stack.pop() as number;
      const x = index % width;
      for (const n of [index - width, index + width, x > 0 ? index - 1 : -1, x < width - 1 ? index + 1 : -1]) {
        if (n < 0 || n >= total || clear[n]) continue;
        if (pinkness(data, n) < CONFIG.magentaHaloPinkMin) continue;
        clear[n] = 1;
        stats.keyed++;
        stack.push(n);
      }
    }
  }

  // Walk outwards from the background; pink pixels within a few px of it are fringe.
  const flagged = new Uint8Array(total);
  const seen = Uint8Array.from(clear);
  let frontier: number[] = [];
  for (let i = 0; i < total; i++) if (clear[i]) frontier.push(i);
  const neighbours = (index: number, visit: (n: number) => void): void => {
    const x = index % width;
    const y = (index - x) / width;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < width && ny < height) visit(ny * width + nx);
      }
    }
  };
  for (let depth = 0; depth < CONFIG.magentaFringePx && frontier.length > 0; depth++) {
    const next: number[] = [];
    for (const index of frontier) {
      neighbours(index, (n) => {
        if (seen[n]) return;
        seen[n] = 1;
        next.push(n);
        if (pinkness(data, n) >= CONFIG.magentaPinkMin) flagged[n] = 1;
      });
    }
    frontier = next;
  }

  // Recolour fringe pixels from clean neighbours, spreading inwards one ring at a time.
  let pending = [] as number[];
  for (let i = 0; i < total; i++) if (flagged[i]) pending.push(i);
  for (let round = 0; round <= CONFIG.magentaFringePx && pending.length > 0; round++) {
    const fixes: Array<[number, number, number, number]> = [];
    for (const index of pending) {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      neighbours(index, (n) => {
        if (clear[n] || flagged[n]) return;
        r += data[n * 4] ?? 0;
        g += data[n * 4 + 1] ?? 0;
        b += data[n * 4 + 2] ?? 0;
        count++;
      });
      if (count > 0) fixes.push([index, Math.round(r / count), Math.round(g / count), Math.round(b / count)]);
    }
    if (fixes.length === 0) break;
    for (const [index, r, g, b] of fixes) {
      data[index * 4] = r;
      data[index * 4 + 1] = g;
      data[index * 4 + 2] = b;
      flagged[index] = 0;
      stats.despilled++;
    }
    pending = pending.filter((index) => flagged[index]);
  }
  for (const index of pending) {
    clear[index] = 1;
    stats.dropped++;
  }

  const residueLimit = CONFIG.magentaResidueDist ** 2;
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (clear[i]) {
      data[p] = 0;
      data[p + 1] = 0;
      data[p + 2] = 0;
      data[p + 3] = 0;
      continue;
    }
    data[p + 3] = 255;
    const dr = 255 - (data[p] ?? 0);
    const dg = data[p + 1] ?? 0;
    const db = 255 - (data[p + 2] ?? 0);
    if (pinkness(data, i) >= CONFIG.magentaPinkMin && dr * dr + dg * dg + db * db <= residueLimit) stats.residue++;
  }
  return { raster: { width, height, data }, stats };
}
