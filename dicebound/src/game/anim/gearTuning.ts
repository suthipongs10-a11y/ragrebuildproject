/**
 * Gear drawn on a hero's sprite in battle: the light on a rare-or-better weapon.
 * Sizes are in sprite-frame pixels (hero frames are 256 px square and drawn 1:1), times in ms, angles in degrees.
 */

/** How one weapon rarity lights the weapon. `width`: glow thickness across the weapon; `stretch`: glow length as a share of the weapon's length. */
export interface WeaponLightLook {
  width: number;
  stretch: number;
  alpha: number;
  /** Alpha depth of the breathing pulse (0 = steady). */
  pulse: number;
  /** The `fx_weapon_glow` sweep loops over the weapon. */
  sweep: boolean;
  /** Four-point glints that pop now and then along the weapon. */
  sparkle: boolean;
}

export const GEAR_TUNING = {
  weapon: {
    /**
     * Common gear shows nothing; advanced only a faint sheen; rare a steady soft glow; legendary pulses with a sweep; mythic adds glints.
     * Legendary/mythic stay below full strength so the drawn legend weapon (pack 27 hand gear) still reads through the light.
     */
    looks: {
      advanced: { width: 18, stretch: 1, alpha: 0.35, pulse: 0, sweep: false, sparkle: false },
      rare: { width: 34, stretch: 1.15, alpha: 0.9, pulse: 0, sweep: false, sparkle: false },
      legendary: { width: 36, stretch: 1.2, alpha: 0.7, pulse: 0.3, sweep: true, sparkle: false },
      mythic: { width: 40, stretch: 1.3, alpha: 0.78, pulse: 0.35, sweep: true, sparkle: true },
    } satisfies Record<string, WeaponLightLook>,
    /** Shortest glow, so a small staff head or orb still gets a round halo. */
    minLength: 40,
    /** The soft disc is drawn as this many stacked rings (more = smoother falloff) at this radius, then scaled to size. */
    discLayers: 7,
    discRadius: 50,
    /** White core inside the coloured halo, as a share of the halo's size, and its alpha. */
    coreShare: 0.4,
    coreAlpha: 0.32,
    /**
     * Additive light alone washes out over the bright desert ground, so a normal-blend copy of the halo lays the
     * rarity colour down first; this is its alpha as a share of the halo's.
     */
    washShare: 0.45,
    pulsePeriod: 1100,
    /** With reduced motion the glow holds still at this share of its full alpha. */
    calmShare: 0.85,
    /** `fx_weapon_glow` frames: time per frame, the direction its arc points in the art, its size as a share of the glow length, its alpha. */
    sweep: { frameMs: 85, artAngle: -20, size: 1.25, alpha: 0.7, mythicFrameMs: 65 },
    /** Mythic glints: one every `period`, living `life`, `size` px at peak, placed along the middle `spread` share of the weapon. */
    sparkle: { period: 1300, life: 460, size: 22, pinch: 0.22, spread: 0.8, color: 0xffffff },
  },
} as const;
