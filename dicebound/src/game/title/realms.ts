import type { Content } from '../../data/content';
import type { LapDef } from '../../data/gameSchema';
import { lapsFor } from '../../sim/difficulty';
import { mapLaps, mapUnlocked, type MapProgress } from '../../sim/maps';
import { REALM_ORDER, TITLE, type RealmId } from '../anim/titleTuning';

export type StopKind = 'open' | 'locked' | 'abyss';

/** One stop of the title tour, resolved from the game data and the profile. */
export interface TitleStop {
  id: RealmId;
  kind: StopKind;
  /** Locale key of the realm name. */
  nameKey: string;
  /** Locale key of the boss name; null for the teaser. */
  bossNameKey: string | null;
  /** Portrait candidates, best first (images). */
  portraitIds: string[];
  /** Battle backdrop image id for the Ken Burns fallback. */
  backdropId: string;
  centre: { x: number; y: number };
}

type LapWithBackdrop = LapDef & { backdrop?: string };

const backdropOf = (lap: LapWithBackdrop): string => `bg_${lap.backdrop ?? lap.theme}`;

/** A realm's laps: its map's own list, else the Normal laps (the original road). */
function lapsOfRealm(content: Content, mapId: string): LapWithBackdrop[] {
  return mapLaps(content, mapId) ?? lapsFor(content, 'normal');
}

/** The boss of the last lap: its id and the pictures that can show it. */
function finalBoss(content: Content, laps: LapDef[]): { id: string; portraits: string[] } | null {
  const last = laps[laps.length - 1];
  const id = last?.gate.kind === 'boss' ? last.gate.monsters[0] : undefined;
  const monster = id ? content.monsters[id] : undefined;
  if (!id || !monster) return null;
  const base = monster.sprite.replace(/_p\d$/, '');
  return { id, portraits: [monster.art?.portrait, `${base}_portrait`, `${base}_intro`].filter((p): p is string => !!p) };
}

/**
 * The tour: every realm that exists in maps.json (its final boss and first backdrop read from its laps), then the
 * Ashen Abyss teaser. A realm whose map the profile has not opened yet is locked.
 */
export function buildStops(content: Content, progress: MapProgress): TitleStop[] {
  const stops: TitleStop[] = [];
  let cinderFinal = '';
  for (const id of REALM_ORDER) {
    if (id === 'ashen_abyss') continue;
    if (!content.maps.byId[id]) continue;
    const laps = lapsOfRealm(content, id);
    const boss = finalBoss(content, laps);
    const first = laps[0];
    const last = laps[laps.length - 1];
    if (id === 'cinderfrost' && last) cinderFinal = backdropOf(last);
    stops.push({
      id,
      kind: mapUnlocked(content, progress, id) ? 'open' : 'locked',
      nameKey: `map.${id}.name`,
      bossNameKey: boss ? `monster.${boss.id}.name` : null,
      portraitIds: boss?.portraits ?? [],
      backdropId: first ? backdropOf(first) : '',
      centre: TITLE.realms[id],
    });
  }
  // The teaser always closes the tour; its backdrop is a dark ember take on a cinder one.
  stops.push({ id: 'ashen_abyss', kind: 'abyss', nameKey: 'title.realm.ashen_abyss', bossNameKey: null, portraitIds: [], backdropId: cinderFinal, centre: TITLE.realms.ashen_abyss });
  return stops;
}
