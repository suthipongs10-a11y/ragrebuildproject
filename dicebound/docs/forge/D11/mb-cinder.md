# Cinderfrost Deeps: Two Mini-Bosses

### Hrimgar Frostmane (`hrimgar_frostmane`)
- Look: A huge gorilla with a mane of jagged blue frost and fists crusted in ice, whose breath steams. A cracked dwarven shackle hangs from one wrist.
- Role / what it tests: Act 1, laps 1-2. Teaches "kill the adds, then the boss" and the value of a sturdy front line.
- Moves:
  - **Ice-Fist Smash:** Basic action, 90% ATK to the front unit. The player sees a fist slam and a frost burst.
  - **Glacier Pound:** Every 3 rounds, free move. Hits the front 2 units for 60% ATK and chills them for 1 round (less mana). The player sees a ground-crack line and blue chill icons.
  - **Troop Shelter:** Takes 20% less damage while 2 or more Ice Apelings live. A visible frost-aura icon on Hrimgar disappears when the count drops.
- Summon: **Chest Beat.** Every 4 rounds he calls 2 Ice Apelings, and the cap is 3 alive. Round 2 is the first windup. Apelings drop in from the top of the screen the next round.
- Signature telegraph: One round ahead he rears up, a "call" icon appears over his head, and ice dust shakes off the mane. He then beats his chest and the apes land.
- Phase 2 (below 40% HP): The mane flares white. Chest Beat comes every 3 rounds but calls only 1 Apelling (same cap). Apelings gain surge, +20% ATK, while he lives.
- Counterplay:
  - Kill Apelings before the beat to drop his shelter. A mage or archer can pick them off, and a cleric covers chill turns.
  - Keep a tank in front for the Pound. Save big skills for when the shelter is down.
- Art needed: idle (breathing, mane swaying), windup (rearing, fists raised), attack (smash), special (chest beat, both fists), hurt, defeated (collapse, mane shatters). Extra: Glacier Pound ground-crack effect and a phase 2 white-mane idle.

### Ice Apeling (`ice_apeling`)
- Look: A small, round, white-furred ape with an ice-chip crown and a stubby icicle club, about a third of Hrimgar's size.
- Role / what it tests: Cheap adds that pressure the back line and force target priority.
- Moves:
  - **Club Swipe:** Basic action, 70% ATK to the front unit.
  - **Frost Pelt:** Every 3 rounds, 40% ATK to a random unit plus chill for 1 round. The player sees a snowball thrown in an arc.
  - **Cold Pop:** On death, shatters into ice and chills the front unit for 1 round (no damage).
- Summon: None.
- Signature telegraph: It holds a glowing snowball overhead for one round before Frost Pelt.
- Phase 2 (below X% HP): None. It is a minion, but it takes surge from Hrimgar's phase 2.
- Counterplay:
  - It has very low HP, so area skills and archers clear it quickly.
  - Kill it when its snowball is raised, so Frost Pelt never lands.
- Art needed: idle, windup (snowball raised), attack (swipe), special (throw), hurt, defeated (pop into ice shards).

---

### The Pourmaster (`pourmaster_slagcrane`)
- Look: A tall iron foundry crane built like a hunched golem, with a giant ladle for an arm, a barred furnace in its chest, and glowing slag dripping from its joints.
- Role / what it tests: Act 3, laps 7-8. Tests team order, burst timing, and handling a back line that gets pulled forward.
- Moves:
  - **Ladle Swing:** Basic action, 110% ATK to the front unit plus burn for 2 rounds. The player sees an arc of orange metal.
  - **Magnet Hook:** Every 4 rounds, free move. It pulls the mage or archer (the rearmost damage dealer) to the front. A hook descends over the target the round before.
  - **Brand:** Every 3 rounds, free move. Marks the highest-ATK unit for +30% damage taken for 2 rounds. A glowing brand symbol appears on the unit.
- Summon: **Pour the Mold.** Every 4 rounds it pours slag into floor molds and 2 Slag Ingotlings rise, with a cap of 3 alive. The ladle tilts and the molds glow orange one round ahead.
- Signature telegraph: The ladle tilts, the furnace door flares white, and a "pour" icon appears. Molds on the floor fill with glowing metal.
- Phase 2 (below 50% HP): **Overpour.** The furnace door stays open. It pours every 3 rounds instead of 4. It heals 5% max HP whenever a Slag Ingotling boils over.
- Counterplay:
  - Kill Ingotlings before they boil over (they glow brighter each round), or tank the blast with a shielded front line.
  - Put a sturdy unit where Hook can reach and place squishy units knowing they will be pulled. Cleanse or heal the Brand target.
- Art needed: idle (dripping slag), windup (ladle tilted, door glowing), attack (swing), special (pour and hook), hurt, defeated (collapses into a slag puddle). Extra: phase 2 open-furnace idle, hook effect, and mold-filling animation.

### Slag Ingotling (`slag_ingotling`)
- Look: A squat, glowing metal ingot with stubby legs and two ember eyes. It darkens from orange to gray as it cools.
- Role / what it tests: A timed threat. The player must kill it quickly or take a blast.
- Moves:
  - **Hot Slam:** Basic action, 80% ATK to the front unit plus a small burn.
  - **Cool Shell:** After 2 rounds alive it hardens, gaining guard (20% damage reduction until broken by a skill hit). The color shifts from orange to gray.
  - **Boil Over:** Self-destructs after 4 rounds alive, a blast hitting all units for 30% ATK. It glows white for one round first.
- Summon: None.
- Signature telegraph: It pulses white and shakes for one round before it boils over.
- Phase 2 (below X% HP): None.
- Counterplay:
  - Burst it down while it is still orange, before Cool Shell hardens it.
  - Shield or block the blast, or accept it and keep HP high.
- Art needed: idle (orange glow), windup (white pulse), attack (slam), special (blast), hurt, defeated (cracks and sprays sparks). Extra: a cooled gray idle variant.