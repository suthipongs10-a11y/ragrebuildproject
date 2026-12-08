import { Assets, Rectangle, Texture } from 'pixi.js';

/** Mirrors tools/pixel/build.ts PixelMeta (the generated assets/pixel/pixel.json). */
export interface PixelAnim {
  start: number;
  count: number;
  ms: number[];
  loop: boolean;
  impact?: number;
}

export interface PixelCharacter {
  sheets: Partial<Record<'t1' | 't2', string>>;
  rows: Record<string, number>;
  order: string[];
  slots: Record<string, string>;
  anims: Record<string, PixelAnim>;
  weaponFront?: boolean[];
}

export interface PixelMeta {
  frame: number;
  scale: number;
  baseline: number;
  knight: PixelCharacter;
  wolf: PixelCharacter;
}

export type Tier = 't1' | 't2';

/** The generated pixel sheets, cut into one texture per (character, tier, row, frame). Sampled nearest. */
export class PixelSheets {
  private readonly frames = new Map<string, Texture[][]>();

  private constructor(readonly meta: PixelMeta) {}

  static async load(base: string): Promise<PixelSheets> {
    const meta = (await (await fetch(`${base}pixel/pixel.json`)).json()) as PixelMeta;
    const sheets = new PixelSheets(meta);
    for (const char of ['knight', 'wolf'] as const) {
      const info = meta[char];
      const total = Object.values(info.anims).reduce((n, a) => n + a.count, 0);
      for (const [tier, file] of Object.entries(info.sheets)) {
        const tex = await Assets.load<Texture>(`${base}pixel/${file}`);
        tex.source.scaleMode = 'nearest';
        const rows: Texture[][] = [];
        for (let r = 0; r < Object.keys(info.rows).length; r++) {
          const row: Texture[] = [];
          for (let i = 0; i < total; i++) row.push(new Texture({ source: tex.source, frame: new Rectangle(i * meta.frame, r * meta.frame, meta.frame, meta.frame) }));
          rows.push(row);
        }
        sheets.frames.set(`${char}:${tier}`, rows);
      }
    }
    return sheets;
  }

  /** Texture of one layer row at a global frame index; a tier the character lacks falls back to tier 1. */
  texture(char: 'knight' | 'wolf', tier: Tier, row: string, index: number): Texture {
    const rows = this.frames.get(`${char}:${tier}`) ?? this.frames.get(`${char}:t1`);
    const r = this.meta[char].rows[row];
    return (r === undefined ? undefined : rows?.[r]?.[index]) ?? Texture.EMPTY;
  }
}
