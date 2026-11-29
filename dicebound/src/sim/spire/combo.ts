export interface ComboRule { id: string; mult: number }

const STRAIGHT_LENGTH: Record<string, number> = { straight3: 3, straight4: 4, straight5: 5 };
const OF_A_KIND: Record<string, number> = { pair: 2, three_kind: 3, four_kind: 4, five_kind: 5 };

function longestRun(values: number[]): number {
  const present = new Set(values);
  let best = 0;
  for (const value of present) {
    if (present.has(value - 1)) continue;
    let length = 1;
    while (present.has(value + length)) length += 1;
    best = Math.max(best, length);
  }
  return best;
}

function matches(id: string, counts: number[], run: number): boolean {
  if (id in OF_A_KIND) return (counts[0] ?? 0) >= (OF_A_KIND[id] ?? 0);
  if (id in STRAIGHT_LENGTH) return run >= (STRAIGHT_LENGTH[id] ?? 0);
  if (id === 'full_house') return (counts[0] ?? 0) >= 3 && (counts[1] ?? 0) >= 2;
  if (id === 'two_pair') return (counts[0] ?? 0) >= 2 && (counts[1] ?? 0) >= 2;
  return false;
}

/** The first rule (rules are listed best first) that the placed dice satisfy. */
export function detectCombo(values: number[], rules: ComboRule[]): ComboRule | null {
  const tally = new Map<number, number>();
  for (const value of values) tally.set(value, (tally.get(value) ?? 0) + 1);
  const counts = [...tally.values()].sort((a, b) => b - a);
  const run = longestRun(values);
  return rules.find((rule) => matches(rule.id, counts, run)) ?? null;
}
