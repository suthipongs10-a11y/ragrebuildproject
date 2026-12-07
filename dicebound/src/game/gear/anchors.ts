import { spriteAnchorsSchema, type FrameAnchor } from '../../data/anchorSchema';
import anchorsJson from '../../data/game/spriteAnchors.json';

/** Parsed once at load: a malformed file fails loudly here and in the data test, never mid-battle. */
const ANCHORS = spriteAnchorsSchema.parse(anchorsJson);

/** Weapon and head points of a hero frame such as `char_knight_t2_attack`; null for frames nobody anchored (monsters, summons). */
export function frameAnchor(frameId: string): FrameAnchor | null {
  return ANCHORS.frames[frameId] ?? null;
}
