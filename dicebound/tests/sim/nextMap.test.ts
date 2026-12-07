import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/data/content';
import { nextMapId, type MapProgress } from '../../src/sim/maps';

const content = loadContent();
const won = (...ids: string[]): MapProgress => ({ mapWins: Object.fromEntries(ids.map((id) => [id, { normal: 1 }])) });

describe('nextMapId', () => {
  it('offers the first unlocked map that was never won at Normal', () => {
    // cinderfrost and ebbing_reach are both open and unwon; cinderfrost comes first in maps.json.
    expect(nextMapId(content, won('classic', 'gale_road'), 'classic')).toBe('cinderfrost');
    // A map this run just opened is offered.
    expect(nextMapId(content, won('classic'), 'classic')).toBe('gale_road');
    // Never-won beats order: cinderfrost is won, so ebbing_reach is offered.
    expect(nextMapId(content, won('classic', 'gale_road', 'cinderfrost'), 'gale_road')).toBe('ebbing_reach');
  });

  it('wraps around once every unlocked map is won, never offering the one just played', () => {
    const all = won('classic', 'gale_road', 'cinderfrost', 'ebbing_reach');
    expect(nextMapId(content, all, 'classic')).toBe('gale_road');
    expect(nextMapId(content, all, 'cinderfrost')).toBe('ebbing_reach');
    expect(nextMapId(content, all, 'ebbing_reach')).toBe('classic');
  });

  it('is null when only the played map is unlocked', () => {
    expect(nextMapId(content, won(), 'classic')).toBeNull();
  });
});
