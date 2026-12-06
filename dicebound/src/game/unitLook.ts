const MIN_TIER = 1;
const MAX_TIER = 3;

/** Sprite-set prefix (`char_knight_t2`) a unit of this tier is drawn with: tier 1, 2 or 3 art. */
export function unitPrefix(sprite: string, tier: number): string {
  return `${sprite}_t${Math.min(MAX_TIER, Math.max(MIN_TIER, tier))}`;
}

/** What the battle needs to draw a monster (monsters.json `sprite` and its display-only `art`). */
interface MonsterLookDef {
  sprite: string;
  art?: { sprite?: string | undefined; basePose?: string | undefined; phase2?: string | undefined } | undefined;
}

/** Frame prefix a monster is drawn with: its phase-2 art once it has changed, else its own art, else `sprite`. */
export function monsterPrefix(def: MonsterLookDef, phase2 = false): string {
  return (phase2 ? def.art?.phase2 : undefined) ?? def.art?.sprite ?? def.sprite;
}

/** Pose a monster rests on (a pillar stands `intact`, everyone else idles). */
export function monsterRestPose(def: MonsterLookDef): string {
  return def.art?.basePose ?? 'idle';
}

/** The still frame that stands for a monster in lists (next wave, codex). */
export function monsterRestFrame(def: MonsterLookDef): string {
  return `${monsterPrefix(def)}_${monsterRestPose(def)}`;
}
