import { z } from 'zod';

/**
 * Points on a hero sprite frame, in that frame's own pixels (0,0 = top-left of the full, untrimmed frame).
 * Display-only data: the sim never reads it.
 */

/** Where the weapon is drawn: its centre (blade middle, staff head, bow grip), the direction of its long axis and its length. */
export const weaponAnchorSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    /** Degrees, screen space (y down): 0 points right, -90 points up. */
    angle: z.number(),
    /** Along the axis, in frame pixels: how far the glow stretches. */
    length: z.number().positive(),
  })
  .strict();

/** Where a hat's bottom edge sits: the top of the head or of the headwear the art already has. */
export const headAnchorSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    /** Head width relative to the tuning's base hat width. */
    scale: z.number().positive(),
    /** Head tilt in degrees (a hurt pose throws the head back). */
    angle: z.number().optional(),
  })
  .strict();

export const frameAnchorSchema = z
  .object({
    /** null: this pose does not show the weapon (the archer drops the bow when hurt). */
    weapon: weaponAnchorSchema.nullable(),
    head: headAnchorSchema,
  })
  .strict();

export const spriteAnchorsSchema = z
  .object({
    /** Every anchored frame is this many pixels square. */
    frameSize: z.number().positive(),
    frames: z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), frameAnchorSchema),
  })
  .strict();

export type WeaponAnchor = z.infer<typeof weaponAnchorSchema>;
export type HeadAnchor = z.infer<typeof headAnchorSchema>;
export type FrameAnchor = z.infer<typeof frameAnchorSchema>;
export type SpriteAnchors = z.infer<typeof spriteAnchorsSchema>;
