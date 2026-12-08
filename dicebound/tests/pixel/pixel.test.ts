import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPixelSet } from '../../tools/pixel/build';
import { FRAME } from '../../tools/pixel/frame';
import { Grid } from '../../tools/pixel/grid';

const set = buildPixelSet();
const CHARS = ['knight', 'wolf'] as const;

function frameCount(char: (typeof CHARS)[number]): number {
  return Object.values(set.meta[char].anims).reduce((n, a) => n + a.count, 0);
}

function stackBottom(rows: Record<string, Grid[]>, index: number): number {
  const g = new Grid(FRAME.size, FRAME.size);
  for (const frames of Object.values(rows)) {
    const f = frames[index];
    if (f) g.blit(f, 0, 0);
  }
  return g.bottom();
}

describe('pixel prototype generator', () => {
  it('is deterministic', () => {
    const again = buildPixelSet();
    for (const [file, canvas] of set.sheets) expect(Buffer.from(again.sheets.get(file)?.data ?? []).equals(Buffer.from(canvas.data))).toBe(true);
    expect(again.meta).toEqual(set.meta);
  });

  it('matches the committed assets/pixel/pixel.json (re-run `npm run pixel` after editing tools/pixel)', () => {
    const committed: unknown = JSON.parse(readFileSync(new URL('../../assets/pixel/pixel.json', import.meta.url), 'utf8'));
    expect(committed).toEqual(JSON.parse(JSON.stringify(set.meta)));
  });

  it('sheets are whole frames: one column per frame, one row per layer', () => {
    for (const char of CHARS) {
      const meta = set.meta[char];
      for (const file of Object.values(meta.sheets)) {
        const sheet = set.sheets.get(file);
        expect(sheet?.w).toBe(frameCount(char) * FRAME.size);
        expect(sheet?.h).toBe(Object.keys(meta.rows).length * FRAME.size);
      }
    }
  });

  it('every layer has every frame, and the worn layers are never empty', () => {
    const always = ['body', 'armour', 'helmet', 'shield', 'sword', 'mace', 'axe'];
    for (const char of CHARS) {
      const meta = set.meta[char];
      for (const tier of Object.keys(meta.sheets) as Array<'t1' | 't2'>) {
        const rows = set.grids[char]?.[tier] ?? {};
        expect(Object.keys(rows).sort()).toEqual(Object.keys(meta.rows).sort());
        for (const [row, list] of Object.entries(rows)) {
          expect(list).toHaveLength(frameCount(char));
          if (always.includes(row)) for (const g of list) expect(g.isEmpty()).toBe(false);
        }
      }
    }
  });

  it('feet stand on the baseline in every grounded frame and never sink below it', () => {
    // The fill ends on the baseline; the outline adds one row under it.
    const ground = FRAME.baseline + 1;
    for (const char of CHARS) {
      const meta = set.meta[char];
      for (const tier of Object.keys(meta.sheets) as Array<'t1' | 't2'>) {
        const rows = set.grids[char]?.[tier] ?? {};
        for (const [name, anim] of Object.entries(meta.anims)) {
          for (let i = 0; i < anim.count; i++) {
            const bottom = stackBottom(rows, anim.start + i);
            expect(bottom, `${char} ${tier} ${name} ${i}`).toBeLessThanOrEqual(ground);
            if (!anim.airborne?.includes(i)) expect(bottom, `${char} ${tier} ${name} ${i}`).toBe(ground);
          }
        }
      }
    }
  });

  it('keeps every layer off the frame edges (nothing is clipped)', () => {
    const last = FRAME.size - 1;
    for (const char of CHARS) {
      for (const [tier, rows] of Object.entries(set.grids[char] ?? {})) {
        for (const [row, frames] of Object.entries(rows ?? {})) {
          frames.forEach((g, i) => {
            for (let k = 0; k <= last; k++) {
              const touches = g.get(0, k) || g.get(last, k) || g.get(k, 0);
              expect(touches, `${char} ${tier} ${row} frame ${i}`).toBeFalsy();
            }
          });
        }
      }
    }
  });
});
