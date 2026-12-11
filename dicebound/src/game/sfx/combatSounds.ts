import type { Content } from '../../data/content';
import type { GameEvent, RunState } from '../../sim/types';
import { PATH_TUNING } from '../anim/pathTuning';
import { SFX, type AttackSound, type CastSound, type MonsterSoundKind } from '../anim/sfxTuning';
import { TUNING } from '../anim/tuning';

type Attacked = Extract<GameEvent, { type: 'UnitAttacked' }>;

/** The sound family of a monster: listed by id, else read from what it is (boss, flying, ranged, thief). */
export function monsterSoundKind(content: Content, monsterId: string | undefined): MonsterSoundKind {
  const def = monsterId === undefined ? undefined : content.monsters[monsterId];
  if (!def) return 'beast';
  if (def.traits.includes('boss')) return 'boss';
  const listed = SFX.monsterKind[def.id];
  if (listed) return listed;
  if (def.traits.includes('flying')) return 'flyer';
  if ((TUNING.duel.rangedMonsters as readonly string[]).includes(def.id)) return 'magic';
  if (def.traits.includes('thief')) return 'thief';
  return 'beast';
}

/** What an attacker sounds like: a hero by class, a helper dragon, or a monster by its kind. */
export function attackSound(content: Content, state: RunState, event: Attacked, monsterId: string | undefined): AttackSound {
  if (event.side === 'team') {
    const unit = state.team.find((u) => u.uid === event.source);
    if (!unit) return SFX.helper;
    return SFX.hero[unit.unitId] ?? SFX.heroDefault;
  }
  return SFX.monster[monsterSoundKind(content, monsterId)];
}

/** The path key (anim/pathTuning `keys`) whose skill, empowered skill or ultimate this id is; null for class skills. */
export function pathKeyOfSkill(content: Content, skillId: string): string | null {
  for (const path of Object.values(content.paths.byId)) {
    if (path.skill.id === skillId || path.empowered.id === skillId || path.ultimate.id === skillId) return PATH_TUNING.keys[path.id] ?? null;
  }
  return null;
}

/** A skill's cast and hit sounds: its path's family, its own entry, else the side's default. */
export function castSound(content: Content, skillId: string, side: 'team' | 'enemy'): CastSound {
  const key = pathKeyOfSkill(content, skillId);
  const path = key ? SFX.path[key] : undefined;
  if (path) return path;
  return SFX.skill[skillId] ?? (side === 'team' ? SFX.teamSkill : SFX.enemySkill);
}

/** The ultimate's cut-in and peak sounds by path id. */
export function ultimateSound(pathId: string): { cutIn: string; peak: string } {
  const key = PATH_TUNING.keys[pathId] ?? '';
  return SFX.path[key] ?? { cutIn: 'ult_cutin', peak: 'ultimate' };
}

/** A boss's shared special: its cast and the hits that follow. */
export function bossSpecialSound(monsterId: string | undefined): CastSound {
  return SFX.bossSpecial[monsterId ?? ''] ?? SFX.bossSpecialDefault;
}

/** The sounds a death makes, front first. */
export function deathSounds(content: Content, monsterId: string | undefined, hero: boolean): string[] {
  if (hero) return [SFX.death.hero, SFX.death.heroCry];
  const kind = monsterSoundKind(content, monsterId);
  if (kind === 'boss') return [SFX.death.bossBlast, SFX.death.boss];
  return [SFX.death.byKind[kind] ?? SFX.death.monster, SFX.death.poof];
}

/** What a hit lands with: a block when the shield took it all, else the attacker's impact (or the area's), plus a crit ring. */
export function impactSounds(event: Attacked, impact: string): string[] {
  if (event.damage <= 0 && event.absorbed > 0) return [SFX.block];
  const out = [impact];
  if (event.absorbed > 0) out.push(SFX.absorb);
  if (event.crit === true) out.push(SFX.crit);
  return out;
}
