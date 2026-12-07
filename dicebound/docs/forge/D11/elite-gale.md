# DICEBOUND: Gale Road Mini-Boss Upgrades

All three keep their names and bodies. Windup uses the idle frame with shake and glow, special uses the attack frame with effects, and defeated uses the hurt frame with a fade-out.

### Pit Boss (`pit_boss`)
- Look: Hulking bouncer in a tight vest, chip-stack bracelets, one oversized die in his fist.
- Role / what it tests: Act 1 intro to reorder and kill priority. Tests keeping the right units in front and clearing adds.
- Moves:
  - **Loaded Roll** (every 2 rounds): Rolls a die over his head. On 1-3, hits the front unit for 90% ATK. On 4-6, marks a random unit (+25% damage taken for 2 rounds). The face is visible one beat before it resolves.
  - **Bouncer Toss** (every 4 rounds, free): Reorder. Pulls the last unit to the front. A pointing arrow shows who.
  - **All In** (every 5 rounds): Hits the front unit for 200% ATK and steals 15 gold if the unit has no shield.
- Summon: **Call the Floor** (every 4 rounds): 1 bone_gambler + 1 tomb_rat. He whistles and a trapdoor glows one round before. Cap 3 minions alive.
- Signature telegraph: **All In** is announced one round ahead. He slams every chip onto the table, the front unit gets a red target ring, and a "2x" icon shows.
- Phase 2 (below 40% HP): **Double or Nothing.** Loaded Roll fires every round, but a roll of 1 is a fumble (he hits himself for 5% max HP, no attack). Call the Floor now summons dice_mimic + candle_wraith.
- Counterplay:
  - Put the knight and warrior in front. A shield or tough unit absorbs All In, and shielding denies the gold steal.
  - Kill the adds quickly so Toss pulls aren't punished. Keep the cleric out of slot 6 early, because Toss yanks it forward.

### Cog Warden (`cog_warden`)
- Look: Brass-plated clockwork jailer with a key-ring belt and a pendulum arm.
- Role / what it tests: Act 2 test of burst damage and mana discipline. Tests breaking plates and spreading mana.
- Moves:
  - **Gear Plates** (passive): 3 plates, each blocks one hit. All plates regain every 4 rounds. They show as 3 gear icons over his head.
  - **Tick-Tock Lock** (every 3 rounds): Entangle. Targets the highest-mana mage or archer, which gains no mana for 2 rounds. A clock face spins over the target.
  - **Pendulum Sweep** (every 5 rounds): Hits the front 2 units for 170% ATK. After it, he is stunned for 1 round and loses all plates (a window to burst him).
- Summon: **Assembly Line** (every 4 rounds): 2 clock_spider, or 1 gear_sentinel on alternate casts. The floor hatch opens and gears spin one round before. Cap 3 minions alive.
- Signature telegraph: **Pendulum Sweep** is announced one round ahead. His arm rises and a ticking arc is drawn across the front 2 slots.
- Phase 2 (below 50% HP): **Overclock.** Plates regain every 3 rounds and Tick-Tock Lock becomes a free move (it no longer replaces his action). Assembly Line now adds 1 tinker_bomber.
- Counterplay:
  - Use multi-hit skills and cheap skills to strip plates, then save big hits for the post-Sweep stun.
  - Kill clock_spiders before they sustain the mana lock, and spread mana-dependent units so one Lock doesn't cripple the team.

### Seraph Dealer (`seraph_dealer`)
- Look: Winged dealer in a halo-brim visor, shuffling a glowing deck of cards.
- Role / what it tests: Act 3 reading a fixed cycle and handling positioning against wind. Tests target priority and burst timing.
- Moves:
  - **Dealt Hand** (every 2 rounds): Flips the next card in a fixed, visible cycle (Spade → Heart → Star). It resolves next round.
    - **Spade:** 100% ATK to the front unit.
    - **Heart:** He gains a shield of 8% max HP.
    - **Star:** Marks the highest-ATK unit (+30% damage taken for 2 rounds).
  - **Gust Shuffle** (every 4 rounds, free): Wind reorder. Swaps 2 adjacent team units. Wind streaks show which two.
  - **Judgement** (every 6 rounds): Blast. Hits the whole team for 90% ATK and marks the unit it hits first.
- Summon: **Heavenly Table** (every 5 rounds): 1 cloud_knight + 1 star_wisp. Cards fall and a gold circle appears one round before. Cap 3 minions alive.
- Signature telegraph: **Judgement** is announced one round ahead. The full deck fans out in a golden halo, and a pulsing ring shows over the whole team.
- Phase 2 (below 40% HP): **Wild Card.** Dealt Hand flips 2 cards at once (the next two in the cycle). Heavenly Table adds an oracle_eye. While any oracle_eye lives, he takes 25% less damage (shelter).
- Counterplay:
  - The card cycle is fixed, so pre-empt it. Hold shields for Spade rounds and rotate defenders in before Judgement.
  - In phase 2, kill oracle_eye first to drop the shelter, and use a cleric or shield to absorb Judgement.

### Art needed (effects only)
- **Pit Boss:** floating die with 6 face icons, chip-stack slam burst, red target ring, trapdoor glow, "2x" icon, fumble spark.
- **Cog Warden:** 3 gear-plate icons (with break effect), clock face over target, floor hatch with spinning gears, arc telegraph over slots 1-2, stun stars, overclock heat shimmer.
- **Seraph Dealer:** 3 card faces (Spade, Heart, Star), card flip animation, wind streaks for swaps, golden halo deck fan, shelter shimmer, falling-card summon marker.
- **Minions:** none new.