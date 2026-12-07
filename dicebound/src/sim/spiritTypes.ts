import type { Rarity } from '../data/gameSchema';
import type { DustId } from '../data/itemSchema';
import type { CompletedBy } from '../data/spiritSchema';
import type { RngState } from './rng';
import type { HareGift } from './roamerTypes';

export type { CompletedBy };

/** The three fortune spirits (fortune_spirits.json ids). */
export type SpiritId = 'spirit_triple' | 'spirit_straight' | 'spirit_jackpot';

/** Who is handing out the gifts of the gift phase. */
export type GiftSource = 'hare' | SpiritId;

/** What a combo turned out to be once the 6-6-6 jackpot is told apart from a plain triple. */
export type ComboKind = 'pair' | 'straight' | 'triple' | 'jackpot';

/**
 * A spirit's blessing as offered, fully worked out (the view never computes it). `blessingId` is the pool entry
 * (fortune_spirits.json), `kind` picks the locale keys `blessing.<kind>.name` / `.desc`.
 * skill_level: every class in `classes` gains `value` levels; tile_upgrade: each board index in `tiles` gains a star
 * (an index may repeat); die_face: `faceId` goes on side `face` (pips); heart: `value` hearts, or `gold` when `full`.
 */
export type Blessing = { blessingId: string } & (
  | { kind: 'gold' | 'force_die' | 'rerolls' | 'nudges' | 'heal_pct' | 'xp_all'; value: number }
  | { kind: 'skill_level'; value: number; classes: string[] }
  | { kind: 'item'; rarity: Rarity }
  | { kind: 'tile_upgrade'; tiles: number[] }
  | { kind: 'die_face'; faceId: string; face: number }
  | { kind: 'dust'; dust: DustId; value: number }
  | { kind: 'heart'; value: number; gold: number; full: boolean }
  | { kind: 'relic'; relicId: string }
  | { kind: 'charm'; charmId: string }
);

/** Anything the gift phase can offer: a Glimmerhare gift or a spirit's blessing (which carries a blessingId). */
export type Gift = HareGift | Blessing;

export const isBlessing = (gift: Gift): gift is Blessing => 'blessingId' in gift;

/**
 * The spirits' part of a run. `rng`: their own stream (seeded from the run seed, never the run's rng), so turning them
 * on or off leaves every other draw of the run alone. `pity`: chance points (percent) banked by combos that drew no
 * spirit. `pending`: a spirit that arrived this move and offers its blessings once the landing (and a hare) is done.
 */
export interface SpiritState {
  rng: RngState;
  pity: { triple: number; straight: number };
  pending: SpiritId | null;
}
