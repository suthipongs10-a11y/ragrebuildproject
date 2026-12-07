/**
 * Gear drawn on a hero's sprite in battle: the light on a rare-or-better weapon and the dev-only hat try-on.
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
    /** Common gear shows nothing; advanced only a faint sheen; rare a steady soft glow; legendary pulses with a sweep; mythic adds glints. */
    looks: {
      advanced: { width: 18, stretch: 1, alpha: 0.35, pulse: 0, sweep: false, sparkle: false },
      rare: { width: 34, stretch: 1.15, alpha: 0.9, pulse: 0, sweep: false, sparkle: false },
      legendary: { width: 42, stretch: 1.25, alpha: 1, pulse: 0.35, sweep: true, sparkle: false },
      mythic: { width: 46, stretch: 1.35, alpha: 1, pulse: 0.4, sweep: true, sparkle: true },
    } satisfies Record<string, WeaponLightLook>,
    /** Shortest glow, so a small staff head or orb still gets a round halo. */
    minLength: 40,
    /** The soft disc is drawn as this many stacked rings (more = smoother falloff) at this radius, then scaled to size. */
    discLayers: 7,
    discRadius: 50,
    /** White core inside the coloured halo, as a share of the halo's size, and its alpha. */
    coreShare: 0.45,
    coreAlpha: 0.5,
    /**
     * Additive light alone washes out over the bright desert ground, so a normal-blend copy of the halo lays the
     * rarity colour down first; this is its alpha as a share of the halo's.
     */
    washShare: 0.45,
    pulsePeriod: 1100,
    /** With reduced motion the glow holds still at this share of its full alpha. */
    calmShare: 0.85,
    /** `fx_weapon_glow` frames: time per frame, the direction its arc points in the art, its size as a share of the glow length, its alpha. */
    sweep: { frameMs: 85, artAngle: -20, size: 1.25, alpha: 0.9, mythicFrameMs: 65 },
    /** Mythic glints: one every `period`, living `life`, `size` px at peak, placed along the middle `spread` share of the weapon. */
    sparkle: { period: 1300, life: 460, size: 22, pinch: 0.22, spread: 0.8, color: 0xffffff },
  },
  hat: {
    /** Hat width at head scale 1; each frame's head anchor scales it. */
    baseWidth: 52,
    /**
     * Where the hat art's bottom edge is inside its icon, as a share of the icon's height (icons have padding below
     * the drawing). Per icon id, with a default for anything else.
     */
    bottom: { default: 0.82, relic_kings_crown: 0.84, relic_thorn_crown: 0.74, relic_phoenix_feather: 0.9 } as Record<string, number>,
    /** "float": the hat hovers this far above the head and bobs gently (still with reduced motion). */
    floatLift: 26,
    floatBob: 3,
    bobPeriod: 1700,
    /** A floating hat tilts only this share of the head's tilt: it is not resting on the head. */
    floatTilt: 0.4,
  },
} as const;
