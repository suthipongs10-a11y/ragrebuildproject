# D14 → what shipped (knight, warrior, archer paths)

The D14 design files (`knight.md`, `warrior.md`, `archer.md`) as built in `src/data/game/paths.json` and the sim
(`src/sim/pathKnight.ts`, `pathWarrior.ts`, `pathArcher.ts`, `pathClasses.ts`). The mage and cleric notes live in
STATUS.md (2026-12-07, "ต่างจาก D14"). Where D14 and the shipped path framework disagree, the framework wins.

## Framework rules applied to all six paths (same as mage / cleric)

- Tiers: path skill Lv2, trait Lv3, **ultimate Lv3** (D14: Lv5), empowered skill Lv4, second path Lv5.
- **One ultimate gauge of 3 pips** that carries from fight to fight: +1 per path-skill cast, +1 as a gate fight opens,
  +1 per path trigger. D14's per-path gauges (6 intercepts, 100% max HP taken, 2 Maelstrom casts, 3 Fated Strikes,
  4 pips with +2 per cast) became the path's **trigger** (+1 each time):
  - Gatewarden `intercept`: each pip-spent intercept (The Last Gate's own redirects do not pay).
  - Thornoath `debt`: each time the damage taken this fight (HP + shield) passes another 50% of max HP
    (`rules.debtStepPct`; D14: the gauge fills at 100%).
  - Bloodroar `bloodied`: the first time a fight the warrior turns Bloodied (D14: the gauge fills **instantly** below 25%,
    or after 2 Maelstrom casts).
  - Fateblade `fated`: each Fated Strike (the ultimate's own Fated slashes do not pay).
  - Bramble `poisoned_death`: a foe dies while it still carries poison (pays every Bramble archer; poison has no owner).
    A foe killed by the poison tick that took its last stack does not count.
  - Gale `counter_shot`: each Crosswind shot.
- Level power: `powerByLevel` on damage, heal, shield, thorns, leech, spin and bloom; counts, rounds, pips, stacks and
  caps never scale. Thornoath keeps the cleric curve [1, 1.1, 1.2, 1.3, 1.4] everywhere; the other five were toned down
  in the balance pass (below).
- Lv1 starters are untouched (D14 retires `arrow_rain` and `shield_wall` and fixes a starter; the Lv1 `chooseSkill`
  stays as it is).

## Knight

**Gatewarden** (D14 "Lanternkeep", renamed because the cleric already has Lanternkeeper; Lantern Wall → Gate Wall).
- Intercept: pips live on the fight (max `rules.maxPips` = 4) and are gone when it ends. A pip catches a single-target
  monster **damage** attack meant for another hero: plain attacks (flyers included), a boss's front special, and monster
  skills / periodic moves whose damage reaches one hero (the rest of that cast's single-target effects follow it).
  Area attacks, poison ticks, burns and explosions are never caught. **Simplification:** an attack a taunt pulled is
  never intercepted, whoever taunted (D14 only says the knight's own taunt). Helpers are never guarded.
- Kindled (Lv4) "−25% on intercepted hits" is an empowered-tier trait (`kindled_guard`, guard_cut) instead of part of
  the Lv4 skill text; the effect is the same.
- The Last Gate: `gate {rounds 2, cutPct 50}` — every single-target monster attack lands on the knight (taunts
  included), and every monster hit on him is 50% softer for those rounds.
- Legendary cleanse / mythic chill-on-intercept as D14 (the chill rides on the pips the mythic cast laid).
- Steady Footing as D14 (1 or 2: Intercept 2 and +2 skill charge next fight).

**Thornoath**
- Thorns: `atkPct`% of the knight's current attack (with rally and the turn's crit) minus the attacker's armor, soaked by
  a monster shield, at most 3 times per attacker per round. Lv2 needs a hit that reached HP; Lv4 (`shielded`) also
  pays on hits the shield took whole. Explosions (the source is dead) never pay. Legendary/mythic are thorns effects
  with a higher % + poison 1 / `burn` (past armor and shields); a recast keeps the higher % and every add-on.
- Grudge Ledger: a direct hit adds a stack (+6% attack, cap 6) for the fight; at full stacks a plain attack also hits
  the next foe in line for 40%.
- Debt Repaid in Thorns: 150% to all, then a **second hit** per foe worth 30% of the damage taken this fight (capped at
  300% attack). **Simplification:** two hits, so armor counts twice (D14: one combined number). Poison ticks on the
  knight do not count as damage taken (they do not go through the monster-hit path).
- Blood Up: a 6 gives 3 Grudge stacks next fight; **simplified** "gate tile with a 6 fills 50%" to "+1 pip if the
  next fight is a gate fight". Stacks only count once the trait (Lv3) is open.

## Warrior

**Bloodroar**
- Bloodied = HP ≤ 50% of max (`rules.bloodiedPct`), read at the moment it matters.
- Reckless Whirl / Crimson Maelstrom: `leech` heals per foe the cast reached (counted as planned, so a foe the spin
  killed still counts). The Lv4 "second spin if Bloodied" is a `bloodied_spin` block checked as it lands (after the
  first spin's leech, so the heal can lift the warrior out of Bloodied first). Mythic "second spin rises to 75%" is an
  extra 25% spin on top of the 50% one.
- Bloodied Fury: every monster hit taken (explosions too) adds a stack (+6%, cap 5); while Bloodied a plain attack also
  hits the rearmost foe for 50% (not when the rearmost is the target).
- Moonsplitter Rampage as D14 (3 × 80% to all, heal 25%, surge 30% for 3 rounds).
- Bad Luck Makes It Angry: a 1 gives 2 Fury stacks next fight (Lv3+, when the trait is open).

**Fateblade**
- Fate Die: starts at 1 each fight. Each hero **action** that lands a hit steps it once (only its first hit counts, so
  "multi-target hits count once per cast"); the hit that brings it to 6 is Fated (×1.75, armor ignored) and the die
  returns to 1. With D14's numbers that is every 5th action. Thread-Cutter's own hits count like any other.
- Lv4 `fate_advance 2` (legendary +1) steps the die after the cast's hits but **stops at 5** (the next hit is Fated);
  D14 does not say what happens past 6.
- Mythic: the first hit of the path skill is Fated without moving the die (`fated_first`).
- Six-Faced Judgment: a barrage of 6 × 70% on the toughest foe (`pick: 'top'`, re-picked each slash), all Fated, die
  untouched.
- Rolled Six: a 6 sets the die to 5 for the next fight. **Not built:** "a triple that levels the warrior gives +1 pip".
  The die (and so the synergy) only exists from Lv3, when the trait opens.

## Archer

**Way of the Bramble**
- Thornseed Shot / Snare as D14; "chill −50% (boss −25%)" is the path chill block with a new `bossPct`.
- Briar-Tipped: plain shots go for the first marked foe (else the rearmost) and add poison 1.
- Bloom (ultimate): each poisoned foe takes 30% attack per stack (max 10 counted) **past armor, into its shield**; it
  keeps half its stacks (rounded down). Poison on monsters caps at `rules.poisonMax` (8), so Bloom rarely sees 10.
- Mythic "also hits the foe closest to its skill for 80% + chill" as two extra blocks.
- The Snake Bites First: a 1 poisons every foe of the next fight for 2.

**Way of the Gale**
- Featherfall / Spearwind as D14. Spearwind's piercing line is "front foe, then the next two" (the line effect comes
  first so `foe_rest` reads it).
- Crosswind: a monster's direct hit on a hero whose class row is ≥ 1 (everyone but the knight) queues a 40% shot from
  each Gale archer, once per round each. **Simplification:** the shot lands **after the monster's action ends**
  (D14: at once, before its follow-up hits), because the monster turn has no rng and a hero hit may crit.
- Six-Winds Barrage: 6 × 35% to all, 150% on the toughest, surge 25% for 2 rounds.
- Tailwind: a 6 gives +2 skill charge next fight, and the first path cast there gives +1 pip on top.

## Balance pass (numbers that differ from D14)

Measured with `tools/balance/paths.ts` rows `only:<path>` (that path alone in paths.json, every other class without
paths, smart bot, classic, 1,000 runs, Normal and Hard). One variable per path per step, ≤20% each:

| path | step 1 | step 2 | step 3 | step 4 |
|---|---|---|---|---|
| Gatewarden | ultimate `powerByLevel` ×0.8 | Gate Wall charge 5→6 (Kindled stays 4) | skill + empowered shields ×0.8 | shields ×0.8 again, The Last Gate shield 35→28 |
| Bloodroar, Fateblade, Bramble, Gale | ultimate `powerByLevel` ×0.8 | skill + empowered charge 5→6 | skill + empowered `powerByLevel` ×0.8 | — |

Result: Gate Wall 8% team / 6% self (D14 12 / 10), Kindled 10 / 13 (16 / 20), The Last Gate 28% (35%) on a 0.8–1.12
curve; the four damage paths cast at 6 charge on a 0.8–1.12 curve for skill, empowered and ultimate. Tried and
reverted (no measurable effect at 1,000 runs): Bloom 30→24%, Crosswind 40→32%, Six-Faced Judgment 6→5 slashes,
Bloodroar ultimate ×0.85 again. Ablations showed the ultimate is most of each path's edge (removing it: −5 to −8 points
on Hard) and that marks and the legendary / mythic add-ons barely register; the win rate moves only ~1 point per 20%
step, so the paths still sit above `off` (see STATUS.md 2026-12-08).

## Not built / left for later

- View: no cut-ins, icons or cues for the new events yet (`Intercepted`, `PathCounter`, `PoisonBloomed`, statuses
  `thorns` / `guard` draw with stand-in glyphs). The path choice screen and hero page read `pathCards` / `classPaths`
  and fall back to the "sun" look for these paths.
- Thornoath's gauge "shows the stored-damage number" (the sim keeps it in `pathField.kwa.taken`, no event yet).
