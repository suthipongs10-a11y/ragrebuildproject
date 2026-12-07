### Alpha Wolf (`alpha_wolf`)
- Look: Scarred grey-sand wolf with a torn red cloak, notably bigger than a sand_wolf.
- Role / what it tests: First "kill the adds or the leader?" decision. It teaches target priority and protecting the backline.
- Moves:
  - **Rending Bite**: 100% ATK on the front unit. The wolf lunges and the unit flashes.
  - **Pack Howl** (every 3 rounds, free): all living monsters get +20% ATK for 2 rounds (rally). Raised head and an orange ring pulse over the enemy line.
  - **Hunter's Pounce** (every 4 rounds): 180% ATK on the archer or mage, bypassing the front line (dive). The wolf vanishes off-screen and a paw-print lands on the target.
- Summon: **Call of the Pack**. In round 2 and every 4th round after, it summons 2 `sand_wolf`, with a cap of 3 sand_wolves alive. Telegraph: howl effect with 2 dust circles on the ground the round before.
- Signature telegraph: **Hunter's Pounce** is telegraphed one round ahead by a red paw icon over the target and a crouched, shaking wolf.
- Phase 2 (below 50% HP): **Bloodied Frenzy**. Rending Bite hits twice for 60% each, and Pack Howl comes every 2 rounds, but only while at least 1 sand_wolf lives.
- Counterplay:
  - Kill the sand_wolves to shut off the howl bonus in phase 2.
  - Put the knight first and keep the paw-marked unit shielded. Pounce is fully blocked by shield or plates.
- Art needed: Howl ring effect, summon dust circles, red paw-mark icon, a fade-out streak for the dive, and a bite-slash effect (windup reuses idle with a shake and tint; defeated reuses hurt with a fade).

### Giant Spider (`giant_spider`)
- Look: Swamp-green spider with a bulging abdomen and glowing yellow eyes.
- Role / what it tests: Mana management and cleanse timing. It punishes holding a fully charged unit.
- Moves:
  - **Venom Bite**: 90% ATK on the front unit, plus poison for 5% max HP per round for 3 rounds (does not stack).
  - **Web Shot** (every 3 rounds, free): entangles a random unit, which gains no mana for 2 rounds. A white web ball flies and sticks to the unit.
  - **Silk Rush** (every 5 rounds): pulls the enemy's back unit to the front (reorder). A silk thread yanks it forward.
- Summon: **Egg Sac**. Every 4 rounds it drops a pulsing sac that hatches the next round into 2 `bat`, with a cap of 3 bats alive. Telegraph: a green sac drops and wobbles for 1 round.
- Signature telegraph: **Cocoon Wrap**. Wind-up (rears up and spins silk), then it wraps the unit with the most mana for a 2-round stun (every 5 rounds, replaces Silk Rush on that round). Telegraph: a glowing web ring over the targeted unit.
- Phase 2 (below 50% HP): **Venom Frenzy**. Venom Bite poisons the front 2 units, and Egg Sac comes every 3 rounds.
- Counterplay:
  - Spend mana before the wrap lands: cast skills in the telegraph round. A cleric cleanse or a shield also breaks the cocoon.
  - Use mage or blast damage on the bats and sacs to keep the cap from filling.
- Art needed: Poison drip, web-ball projectile, thread effect, green egg sac sprite (a prop, not a body frame), cocoon overlay for stunned units, rear-up shake (idle with tint).

### Dark Captain (`dark_captain`)
- Look: Horned, black-armoured commander with a dented crimson plume and a greatsword.
- Role / what it tests: Burst management. It tests breaking guard, handling a marked unit, and killing adds under a rally.
- Moves:
  - **Cleaving Blade**: 80% ATK on the front 2 units. A wide arc effect.
  - **Iron Banner** (every 4 rounds, free): all allies +25% ATK for 3 rounds (surge). Black banner effect with red sparks.
  - **Bulwark Stance** (round 1 and when guard is broken, then every 5 rounds): guard, 50% damage reduction until a skill hit breaks it. A steel shield aura appears and shatters on a skill hit.
- Summon: **Garrison Call**. In round 2 and every 5th round after, it summons 2 `skeleton_knight`, with a cap of 4 castle minions alive. Telegraph: war-horn icon and 2 rune circles on the floor for a round.
- Signature telegraph: **Dread Verdict**. Wind-up (sword raised), then 220% ATK on the marked lowest-HP% unit (every 5 rounds). Telegraph: a red crosshair on the target one round earlier.
- Phase 2 (below 40% HP): **Last Command**. Summons 2 `imp` instead of skeleton_knights, Iron Banner stays up while any minion lives, and Dread Verdict comes every 4 rounds.
- Counterplay:
  - Break the guard with a skill hit before committing burst. Shield or heal the crosshair target during the telegraph round.
  - Kill minions to end the banner bonus in phase 2.
- Art needed: Guard aura and shatter effect, banner effect, red crosshair icon, floor runes, sword-slash arc, tint for the raised-sword windup (idle plus effect; defeated reuses hurt with dissolve).