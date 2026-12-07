# The Underhearth: Monster Roster

*(Map name used here: **The Underhearth**, a sunken realm of ember-rivers, chain-bridges and bell towers under the world's floor. Swap it if the map already has a name.)*

## Conventions

**Archetype multipliers** are relative to a normal monster before the +50% map bonus:

| Archetype | HP | ATK | Speed |
|---|---|---|---|
| Tanky | ×1.4 | ×0.8 | ×0.8 |
| Fast | ×0.8 | ×1.0 | ×1.4 |
| Glass | ×0.6 | ×1.4 | ×1.0 |
| Standard | ×1.0 | ×1.0 | ×1.0 |

**Telegraphs** reuse the existing boss windup frame: a glyph over the monster one action before the special. Every infernal effect uses a **red-orange ember outline** on the affected hero's portrait, so players learn one visual language.

**Damage** is expressed as a percentage of the monster's ATK.

---

## Regular Monsters

### 1. Cinderwick
- **Look:** A knee-high living candle stub with stubby arms and a wobbly flame for a head. Cream wax, orange flame, soot-black eyes. Its silhouette is a round, waddling teardrop.
- **Role:** Back
- **Archetype:** Glass
- **Mechanic: Dripping Flame** (reuses **burn**). Every 3rd attack is a wax lob that applies **Burn 3 stacks** (each stack deals 4% of the hero's max HP per turn for 3 turns) to the hero with the highest current HP.
- **Telegraph:** Its flame swells to double size and turns white one action before the lob. The burned hero gets the ember outline.
- **Counterplay:**
  - Cleric cleanse removes the stacks.
  - Rimeweaver Chill or Frozen **snuffs the wick**: while frozen, its counter resets to 0.
  - Archer reaches it in the back line.

### 2. Chainwarden
- **Look:** A hulking jailer in rust-iron plate, shaped like a walking padlock with a keyhole face that glows dull red. Chains coil around its arms.
- **Role:** Front
- **Archetype:** Tanky
- **Mechanic: Haul the Debtor** (reuses **reorder**, single target). Every 4th action, it yanks the **rearmost hero to slot 1** and hits that hero for 80%.
- **Telegraph:** A rattling chain icon with a "4→1" counter appears over it. On the windup, a faint chain line is drawn to the target hero.
- **Counterplay:**
  - Knight taunt redirects the hit.
  - Knight or cleric **shield** on the back line before the counter hits 1.
  - Kill it fast with warrior front-line damage. Its 0.8× ATK makes it slow to kill but not lethal on its own.

### 3. Ashmote *(theme: ash)*
- **Look:** A drifting grey puff of ash with two ember-dot eyes and a little smoke trail. It is soft-edged, like a dandelion seed made of soot.
- **Role:** Support
- **Archetype:** Glass
- **Mechanic: Re-Kindle** (reuses **summon**). On death it leaves an **Ash Pile** (1 hit, untargetable by enemies). If the pile is not struck within **2 turns**, it re-forms as an Ashmote at **50% HP**. It can re-form at most twice per fight.
- **Telegraph:** The pile shows a 2-pip countdown and glows brighter as it nears re-forming.
- **Counterplay:**
  - Any hit clears the pile. Archer (single ranged shot) and Thunderwright (multi-hit crits) clear piles naturally.
  - **Cinderseer Scorch burns piles instantly** on contact, a deliberate "fire beats ash" flavour win.

### 4. Knellkeeper *(theme: bells)*
- **Look:** A hunched figure under a bronze bell it wears like a cloak. Only its lantern-eye and two clawed feet show beneath the rim. Its silhouette is a bell shape.
- **Role:** Support (back)
- **Archetype:** Standard
- **Mechanic: Toll of Wrath** (reuses **empower** + **rally**). Every 5th action, it rings and gives all allies **+25% ATK for 2 rounds**. Allies below 50% HP also gain a **10% max HP shield**.
- **Telegraph:** The bell visibly swings back and a sound-wave ring expands around it on the windup frame. Empowered allies show a small bronze bell pip.
- **Counterplay:**
  - Archer focus-fire in the back line.
  - Rimeweaver Chill delays its counter (charge-slow applies to its action count).
  - Knight shields absorb the empowered spike.

### 5. Soulmonger *(theme: souls)*
- **Look:** A thin peddler-wraith in a patched violet coat. Glass jars hang from its belt, each holding a tiny pale-blue wisp. It has long fingers and a top-hat silhouette.
- **Role:** Back
- **Archetype:** Fast
- **Mechanic: Pocket a Spark** (reuses **drain_charge**). Every 3rd action, it steals **2 skill charge** from the hero with the most charge. It converts each stolen point into a **6% max HP ward** on itself (**ward**).
- **Telegraph:** A ghostly hand appears over the targeted hero one action ahead. The hero's charge pips flicker blue.
- **Counterplay:**
  - Spend charge before the steal.
  - **Lanternkeeper cleric** passive: heroes in its aura lose at most 1 charge to drains (**NEW**, small: a min-clamp on drain_charge for aura holders).
  - Thunderwright crits pop its ward quickly.

### 6. Tallyclerk *(theme: judgement)*
- **Look:** A small owl-faced scribe on stilts, carrying an oversized ledger and a quill that drips ember-ink. Grey feathers and red ink. Its silhouette is tall and spindly.
- **Role:** Support
- **Archetype:** Glass
- **Mechanic: Write Them Down** (reuses **mark**). At the start of each round, it marks the hero who dealt the **most damage last round**. Marked heroes take **+35% damage** from all enemies for 2 rounds.
- **Telegraph:** A floating ledger page with the hero's portrait appears above that hero, with an ember outline. The mark is visible for the whole duration.
- **Counterplay:**
  - Knight taunt pulls hits off the marked carry.
  - Cleric shield on the marked hero.
  - Advanced play: rotate damage so the mark lands on a tanky hero.
  - Glass-cannon targets like the mage should be protected. Archer or warrior can pick it off early.

### 7. Brimlurcher
- **Look:** A lean, low-slung beast of cracked black stone with molten-orange seams. It has a long tail and spiky shoulders, and runs on all fours like a coal-lizard.
- **Role:** Front
- **Archetype:** Fast
- **Mechanic: Seams Split** (reuses **enrage** + **surge**). At **50% HP**, its seams blaze: **+40% attack speed** and **+20% ATK** until death. It also immediately surges forward for one free attack.
- **Telegraph:** The seams glow brighter as HP drops, and a crack-sound plays at 60% HP as a warning. When enraged, its sprite is fully lit.
- **Counterplay:**
  - Burst it through the threshold: warrior or Sunbrand cleric big hits.
  - **Rimeweaver Frozen** at 55–60% HP wastes the enrage window.
  - Knight shield on the front absorbs the free surge hit.

### 8. Hollowdie *(dice motif)*
- **Look:** A cracked obsidian die the size of a dog, hopping on its corners. Its pips are glowing ember-holes, with one eye peeking from the "1" face.
- **Role:** Front
- **Archetype:** Standard
- **Mechanic: Rattle and Roll** (reuses **blast**, with a NEW roll-preview). Every 3rd action, it rolls itself. **The result is shown a full action early.**

| Roll | Effect |
|---|---|
| 1–2 | Fizzle: it takes 10% of its max HP as self-damage |
| 3–4 | Heavy hit on one hero for 150% |
| 5–6 | Blast on all heroes for 60% |

- **Implementation (NEW):** Roll the d6 on the windup action and store the result. Display that face as the windup glyph, then resolve on the next action. There is no hidden randomness.
- **Telegraph:** A big die-face icon over it during windup.
- **Counterplay:**
  - On a 5–6, pre-shield the party with knight or cleric (Lanternkeeper especially).
  - On a 3–4, taunt with the knight.
  - On a 1–2, ignore it and focus elsewhere.

---

## Elite-Only Variants

These appear only at elite gates and in ambush tiles on laps 6+. They can still roll one standard elite affix.

### E1. The Gaoler Unbroken *(Chainwarden variant; theme: chains)*
- **Look:** A Chainwarden twice the size, with a cage for a torso holding a faint captive glow. Chains trail from it to the ground, and an iron crown sits like a lock-shackle.
- **Role:** Front
- **Archetype:** Tanky
- **Mechanic: Shared Sentence** (**NEW: Tether**). Every 5th action, it chains **two adjacent heroes** together for 3 turns. While chained, **50% of damage** taken by one hero is also dealt to the other.
- **Implementation:** A tether status with a partner ID. On damage, apply a mirrored 50% non-lethal-chain hit to the partner (no recursion).
- **Telegraph:** A chain-link glyph on windup. Glowing links are drawn between the two heroes for the whole duration.
- **Counterplay:**
  - **Cleric cleanse breaks the tether.**
  - Knight taunt keeps damage on one tanky end.
  - Reordering heroes in the pre-fight lineup can choose which pair gets tethered, since it always picks slots 1+2.

### E2. The Great Knell *(Knellkeeper variant; theme: bells / judgement)*
- **Look:** A cathedral-sized bronze bell with a single ember eye in its clapper. It is carried by four tiny Ashmote-like soot sprites. It has a wide, squat silhouette.
- **Role:** Back
- **Archetype:** Tanky
- **Mechanic: Knell of Reckoning** (reuses **windup** + **drain_charge** + **chill**). It starts a **3-toll countdown** shown as 3 bell pips, losing one pip per action. At 0, **all heroes lose 3 charge and are Chilled for 2 turns.**
  - **Silence:** If the Great Knell takes **25% of its max HP** during a countdown, the toll is cancelled and it is **stunned for 1 action**. The silence progress bar is shown under the pips.
  - After resolving or being silenced, it waits 2 actions and restarts.
- **Counterplay:**
  - Burst damage during the countdown: Thunderwright crits, Sunbrand cleric, and archer (it sits in the back).
  - Ultimates are ideal here; the 3-pip ult gauge lines up with the 3-toll countdown thematically.

### E3. The Pyre Matron *(Cinderwick variant; theme: embers / souls)*
- **Look:** A tall candelabra-woman with three flames for a crown and a long dress of dripping wax. Small ember-souls orbit her like moths. Warm gold and deep red.
- **Role:** Support
- **Archetype:** Standard
- **Mechanic: Light the Little Ones** (reuses **summon** + **healAllies**). Every 4th action, she summons **2 Cinderwicks** (max 4 alive) and heals all allies for **15% of their max HP**.
- **Telegraph:** Her three crown-flames light up one by one as her counter ticks; the summon fires when all three are lit. Healed allies flash gold.
- **Counterplay:**
  - **Rimeweaver Frozen resets her crown to 0 flames.**
  - Archer kills Cinderwicks in the back.
  - Cinderseer Scorch reduces healing received by **50%** (**NEW**, small: a heal-received multiplier on Scorched units, flavoured as "embers can't feed a fire already burning").

---

## Theme Hooks Summary
- **Souls:** Soulmonger, Pyre Matron
- **Chains:** Chainwarden, Gaoler Unbroken
- **Embers:** Cinderwick, Brimlurcher, Pyre Matron
- **Ash:** Ashmote
- **Bells:** Knellkeeper, Great Knell
- **Judgement:** Tallyclerk, Great Knell
- **Dice:** Hollowdie

## NEW Engine Work (all small)
1. **Hollowdie roll-preview:** store the d6 on windup and display it as the glyph.
2. **Tether status:** mirrored 50% damage between paired heroes, with no recursion.
3. **Lanternkeeper drain clamp:** heroes in the aura lose at most 1 charge to drains.
4. **Scorch heal-received multiplier:** ×0.5 healing on Scorched units.
5. **Ash Pile re-form:** a summon with a 2-turn delay, removed by any hit.

---

## Reference Table

| Name | Role | Mechanic | Counter |
|---|---|---|---|
| Cinderwick | Back (glass) | Every 3rd attack: Burn 3 stacks on highest-HP hero | Cleric cleanse; Rimeweaver freeze resets; Archer |
| Chainwarden | Front (tanky) | Every 4th action: pulls rearmost hero to slot 1, 80% hit | Knight taunt/shield; Warrior burst |
| Ashmote | Support (glass) | On death leaves Ash Pile; re-forms at 50% HP after 2 turns (max 2×) | Hit the pile; Cinderseer Scorch; Archer/Thunderwright |
| Knellkeeper | Support (standard) | Every 5th action: allies +25% ATK for 2 rounds; shields allies under 50% HP | Archer focus; Rimeweaver Chill; Knight shield |
| Soulmonger | Back (fast) | Every 3rd action: steals 2 charge, gains 6% max HP ward per point | Spend charge early; Lanternkeeper clamp; Thunderwright |
| Tallyclerk | Support (glass) | Marks top damage dealer: +35% damage taken for 2 rounds | Knight taunt; Cleric shield; Archer/Warrior pick-off |
| Brimlurcher | Front (fast) | At 50% HP: +40% attack speed, +20% ATK, free surge hit | Warrior/Sunbrand burst; Rimeweaver Frozen; Knight shield |
| Hollowdie | Front (standard) | Every 3rd action: visible d6 roll (fizzle / 150% single / 60% blast) | Pre-shield on 5–6; Knight taunt on 3–4 |
| **Gaoler Unbroken** (elite) | Front (tanky) | Tethers slots 1+2: 50% shared damage for 3 turns | Cleric cleanse; Knight taunt; lineup choice |
| **Great Knell** (elite) | Back (tanky) | 3-toll countdown: all heroes −3 charge + Chill; 25% HP burst silences | Thunderwright/Sunbrand/Archer burst; ultimates |
| **Pyre Matron** (elite) | Support (standard) | Every 4th action: summons 2 Cinderwicks, heals allies 15% | Rimeweaver freeze resets; Archer; Scorch halves healing |