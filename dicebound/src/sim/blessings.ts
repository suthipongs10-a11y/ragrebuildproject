import type { Content } from '../data/content';
import { DUST_IDS } from '../data/dustIds';
import type { BlessingDef } from '../data/spiritSchema';
import { raiseTile, tileDef } from './board';
import { drawCharmOffer } from './charmOffer';
import { gainCharm } from './charms';
import { gainRelic, unownedRelics } from './extras';
import { gainDust } from './forge';
import { applyInstant, changeGold } from './instant';
import { gainItem } from './inventory';
import { rollItem } from './items';
import { flag, maxHearts } from './mods';
import type { Rng } from './rng';
import { canRaiseSkill, pickClass, raisableClasses, raiseSkill } from './skillLevels';
import { byBand, spiritDef } from './spirits';
import type { Blessing, SpiritId } from './spiritTypes';
import type { GameEvent, RunState } from './types';

/**
 * A spirit's blessings: drawing an offer (every pick and every choice a card shows comes from the spirit stream `rng`)
 * and granting the one picked through the same paths the rest of the game uses.
 */

/** Board indices still below the top star on tiles that can be upgraded (never the gate). */
function raisableTiles(content: Content, state: RunState, planned: number[]): number[] {
  return state.board.flatMap((tile, index) => {
    const stars = tile.stars + planned.filter((i) => i === index).length;
    return tileDef(content, tile).upgradable && stars < content.rules.maxStars ? [index] : [];
  });
}

/** The lowest side without a special face, never the crit side (it already crits): the same rule the bot uses at camp. */
function blankSide(content: Content, state: RunState): number | null {
  const { die } = content.rules;
  for (let face = die.min; face <= die.max; face++) {
    if (face !== die.critFace && state.dieFaces[face - die.min] === null) return face;
  }
  return null;
}

/** `count` distinct classes that can still level, drawn in turn; empty when none can. */
function drawClasses(content: Content, state: RunState, rng: Rng, count: number): string[] {
  const pool = raisableClasses(content, state);
  const out: string[] = [];
  while (out.length < count) {
    const pick = pickClass(rng, pool);
    if (!pick) break;
    out.push(pick);
    pool.splice(pool.indexOf(pick), 1);
  }
  return out;
}

/** The blessing `def` as it would be given now, or null when it has nothing to give (no tile, class, side, relic or charm left). */
function makeBlessing(content: Content, state: RunState, rng: Rng, def: BlessingDef): Blessing | null {
  const at = <T>(list: readonly T[]): T => byBand(content, state.lap, list);
  const blessingId = def.id;
  switch (def.kind) {
    case 'gold':
    case 'force_die':
    case 'rerolls':
    case 'nudges':
    case 'heal_pct':
      return { blessingId, kind: def.kind, value: at(def.values) };
    case 'xp_all': {
      const maxTier = content.rules.unitXpForTier.length;
      return state.team.some((u) => u.tier < maxTier) ? { blessingId, kind: def.kind, value: at(def.values) } : null;
    }
    case 'dust':
      return { blessingId, kind: 'dust', dust: DUST_IDS[rng.int(0, DUST_IDS.length - 1)] ?? DUST_IDS[0], value: at(def.values) };
    case 'tile_upgrade': {
      const tiles: number[] = [];
      for (let i = 0; i < at(def.values); i++) {
        const open = raisableTiles(content, state, tiles);
        if (open.length === 0) break;
        tiles.push(open[rng.int(0, open.length - 1)] ?? 0);
      }
      return tiles.length > 0 ? { blessingId, kind: 'tile_upgrade', tiles } : null;
    }
    case 'skill_level': {
      const classes = drawClasses(content, state, rng, at(def.classes));
      return classes.length > 0 ? { blessingId, kind: 'skill_level', value: at(def.values), classes } : null;
    }
    case 'item':
      return { blessingId, kind: 'item', rarity: at(def.rarities) };
    case 'die_face': {
      // The calm oath (Bone Chip tree) means no special face drops in this run, spirits' included.
      const face = flag(content, state, 'noFaceDrops') ? null : blankSide(content, state);
      return face === null ? null : { blessingId, kind: 'die_face', faceId: at(def.faces), face };
    }
    case 'heart': {
      const full = state.hearts >= maxHearts(content, state);
      return { blessingId, kind: 'heart', value: at(def.values), gold: at(def.fullGold), full };
    }
    case 'relic': {
      const pool = unownedRelics(content, state);
      const relicId = pool.length > 0 ? pool[rng.int(0, pool.length - 1)] : undefined;
      return relicId ? { blessingId, kind: 'relic', relicId } : null;
    }
    case 'charm': {
      if (state.charms.length >= content.charmOffer.max) return null;
      const charmId = drawCharmOffer(content, state, rng)[0];
      return charmId ? { blessingId, kind: 'charm', charmId } : null;
    }
  }
}

/** Up to the spirit's `offer` blessings, drawn without replacement from its pool, skipping any with nothing to give. */
export function drawBlessings(content: Content, state: RunState, rng: Rng, spiritId: SpiritId): Blessing[] {
  const def = spiritDef(content, spiritId);
  const pool = [...def.pool];
  const out: Blessing[] = [];
  while (out.length < def.offer && pool.length > 0) {
    const [pick] = pool.splice(rng.int(0, pool.length - 1), 1);
    const blessing = pick ? makeBlessing(content, state, rng, pick) : null;
    if (blessing) out.push(blessing);
  }
  return out;
}

/** Gives a blessing. `rng` (the spirit stream) only rolls a blessed item's stats. */
export function grantBlessing(content: Content, state: RunState, rng: Rng, blessing: Blessing, events: GameEvent[]): void {
  switch (blessing.kind) {
    case 'gold':
      // The card shows the exact amount: gold bonuses do not raise it.
      changeGold(content, state, blessing.value, 'effect', events, false);
      return;
    case 'force_die':
    case 'heal_pct':
    case 'xp_all':
      applyInstant(content, state, { kind: blessing.kind, value: blessing.value }, 'effect', events);
      return;
    case 'rerolls':
      applyInstant(content, state, { kind: 'reroll', value: blessing.value }, 'effect', events);
      return;
    case 'nudges':
      state.nudges += blessing.value;
      events.push({ type: 'NudgesChanged', delta: blessing.value, total: state.nudges });
      return;
    case 'dust':
      gainDust(state, blessing.dust, blessing.value, 'spirit', events);
      return;
    case 'tile_upgrade':
      for (const index of blessing.tiles) raiseTile(content, state, index, events);
      return;
    case 'skill_level':
      for (const unitId of blessing.classes) for (let i = 0; i < blessing.value && canRaiseSkill(content, state, unitId); i++) raiseSkill(content, state, unitId, 'spirit', events);
      return;
    case 'item':
      gainItem(content, state, rollItem(content, state, rng, blessing.rarity), 'gift', events);
      return;
    case 'die_face':
      state.dieFaces[blessing.face - content.rules.die.min] = blessing.faceId;
      events.push({ type: 'FacePlaced', face: blessing.face, faceId: blessing.faceId });
      return;
    case 'heart':
      if (blessing.full) changeGold(content, state, blessing.gold, 'effect', events, false);
      else {
        state.hearts += blessing.value;
        events.push({ type: 'HeartGained', hearts: state.hearts });
      }
      return;
    case 'relic':
      gainRelic(content, state, blessing.relicId, events);
      return;
    case 'charm':
      gainCharm(content, state, blessing.charmId, events);
      return;
  }
}
