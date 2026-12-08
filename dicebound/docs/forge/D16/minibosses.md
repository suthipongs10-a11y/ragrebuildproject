# Underworld Mid-Run Gate Bosses

All four foes have the map's **+50% base stats** already included in the numbers below. "Final boss" means the lord's **Form 1**, scaled to lap 10. Mid-run foes are listed at the scaling of the lap where they appear.

| Lap gate | Foe | Type | Test |
|---|---|---|---|
| 3 | Old Tollclapper | Elite | Charge timing |
| 4 | The Kiln-Jailer | Mini-boss | Sustained damage |
| 6 | Sir Turnabout | Elite | Hero line order |
| 7 | Mother Gutterwick | Mini-boss | Healing and cleansing |

Laps 1, 2, 5, 8 and 9 use the normal elite pool. Elites still roll **1 affix**. Mini-bosses never roll affixes.

---

## Mini-Boss: The Kiln-Jailer
*Tests sustained damage.*

### Look
- A squat, barrel-chested jailer whose body is a **brick kiln** with a round iron door for a belly.
- Orange light leaks through the door grate.
- It wears a ring of keys shaped like **dice**, and the pips glow when it charges.
- Its short soot-black arms are tipped with bellows-hands.
- Palette: rust red, coal black, glowing amber.
- Idle animation: the belly door rattles and puffs small smoke rings.

### Stats
- **HP:** ~40% of the final boss.
- **ATK:** ~55% of the final boss.
- Tanky and slow. It hits once per round on the front hero.

### Passive: Brick Hide
At the start of each round it gains a **ward equal to 6% of its max HP**. Unspent ward does not stack and resets each round.

- **Visible as:** a grey brick-pattern overlay on its HP bar.
- Uses the existing **ward** block.

### Windup: "Stokes the Kiln"
- **Timing:** rounds 3, 7, 11, 15… (every 4 rounds).
- **Duration:** 2 rounds.
- **Telegraph:** the belly door glows brighter each round. A **Heat Gauge** bar appears above it showing a damage threshold of **18% of its max HP**.
- **Bar behaviour:** the bar fills with all damage the party deals during the 2 windup rounds. Ward-absorbed damage does **not** count. Burn and Scorch ticks **do** count.

**If the party fills the gauge: "Cracked Door"**
- The kiln is stunned for **1 round**.
- It takes **+25% damage** for that round.
- It loses its next Brick Hide ward.

**If the party fails: "Kilnburst"**
- Deals **70% ATK** as blast to all heroes.
- Applies **Burn 2 stacks** to every hero (3 rounds).
- Gains **enrage +20% ATK**, which stacks, up to 3 times.

### Counterplay
- Save skills and ultimates for the two windup rounds instead of firing them early.
- **Cinderseer** Scorch and other damage-over-time effects tick through the ward window and fill the gauge steadily.
- **Thunderwright** crits spike the bar.
- Warriors and archers outvalue mages here because they keep up steady pressure.
- A party that can't hit the threshold can still win by out-healing the bursts, but the enrage stacks are a clear 3-strike clock.

> **NEW: Damage-threshold gauge.** Track damage dealt during windup rounds. If it reaches the threshold, swap the special for a stun state. This reuses the boss windup hook with a conditional branch.

### Battle Lines
- *"Feed the fire, little dice."*
- *"My door is open. Step inside."*

---

## Mini-Boss: Mother Gutterwick
*Tests healing and cleansing.*

### Look
- A tall, thin candle-woman. Her body is a **stack of melted candles** fused into a gown.
- Wax drips down in layers like skirts.
- Her head is a single wide wick-flame with two calm black eyes inside it.
- She carries a **lantern cage** holding three smaller floating flames, her "wicklings."
- Palette: bone white wax, plum shadows, pale green-gold flame.
- Idle animation: wax drips, falls, and re-forms.

### Stats
- **HP:** ~35% of the final boss.
- **ATK:** ~45% of the final boss.
- Lower damage than the Kiln-Jailer, but she wins by attrition.

### Passive: Fed by Flame
- She heals for **40% of all burn damage dealt to heroes**.
- **Visible as:** green wisps that float from burning heroes back to her.
- Every burn stack a cleric removes is healing she never receives.
- Uses existing **burn** plus a **healAllies**-style self-heal hook.

### Windup: "Lights the Wicks"
- **Timing:** rounds 2, 6, 10, 14… (every 4 rounds).
- **Duration:** 1 round.
- **Telegraph:** small wick icons (using the existing **mark** block) appear over **3 heroes**. She targets the heroes with the highest current HP, so the targets are readable and stable.

**Special: "Guttering"**
- Each marked hero gains **Burn 3 stacks**: 5% of their max HP per round, for 4 rounds.
- Each marked hero also gains **Sooted**: healing received is reduced by 40% for 3 rounds.

### Second Pressure: Wicklings
- On rounds **4 and 8** she **summons** 2 Wicklings.
- **Wickling HP:** 8% of hers.
- **Wickling attack:** on hit, they apply Burn 1 stack to a random hero.
- Wicklings die in 1–2 hits from any damage dealer.

### Counterplay
- **Cleanse** removes both Burn and Sooted. Cleanse the marked heroes the round after Guttering lands.
- **Lanternkeeper** clerics shine here.
- Shields absorb burn ticks before HP, so pre-shielding the 3 marked heroes during the windup round blunts the special. The knight's shield and the cleric's shield both work.
- Kill Wicklings fast to stop the extra burn sources that feed her healing.
- Parties with no cleanse can still win by burst-killing her between Guttering casts, but it is much harder.

> **NEW: Sooted debuff.** A status that multiplies incoming heals by 0.6 and is removed by cleanse. Implement it as a standard timed debuff with a heal-modifier field.

### Battle Lines
- *"Hush now. Every light goes out."*
- *"Your warmth tastes like honey."*

---

## Elite: Old Tollclapper
*Tests charge timing.*

### Look
- A hunched stone gargoyle who carries a **cracked brass bell** on his back like a turtle shell.
- He holds the bell's clapper, a chunky iron die on a chain, in one clawed hand.
- His moss-green stone skin has a gold crack running through the bell.
- He has a long drooping beard of soot.
- He sways side to side, humming.

### Stats
- **HP:** ~25% of the final boss.
- **ATK:** ~40% of the final boss.
- He attacks every round for modest damage. All the danger is in the bell.

### Passive: Cracked Bell
- The round immediately after each toll, he takes **+50% damage**.
- **Visible as:** the crack glows gold and rings.

### Windup: "Raises the Clapper"
- **Timing:** rounds 3, 6, 9, 12… (every 3 rounds).
- **Duration:** 2 rounds.
- **Telegraph:** he lifts the die-clapper higher each round. A **ripple ring** shows around the arena, and a bell icon counts down **2 → 1**.

**Special: "The Long Toll"**
Uses the existing **drain_charge** and **chill** blocks.
- Any hero holding **3 or more skill charge** when it tolls loses **all charge** and is **Chilled for 2 rounds**.
- Heroes holding **0–2 charge** are unaffected.
- Every hero also takes **50% ATK** damage.

### Counterplay
- Fire skills **before** the toll so you are not sitting on charge.
- During the windup, heroes close to full charge should be the ones you want to cast. The 2-round warning gives most heroes time to cast.
- Ultimate pips are **not** drained. Hold ultimates for the vulnerable round right after the toll, then spend skills early and ultimates late.
- **Rimeweaver** mages are naturally slower and must plan carefully.
- Charge-boost effects (empower-style buffs from your own heroes) help reach a cast in time.

### Battle Lines
- *"Hear it? That's your turn ending."*
- *"Bong. Bong. Bong. Ha!"*

---

## Elite: Sir Turnabout
*Tests hero line order.*

### Look
- A lanky armored knight with no visible head.
- Where his torso should be is a **revolving iron turnstile** with four arms, each tipped with a small shield painted with dice pips (1, 3, 4, 6).
- He walks with a creaky clockwork click.
- Palette: tarnished bronze, ember orange trim, dark violet cape.
- Idle animation: the turnstile spins slowly, one notch at a time.

### Stats
- **HP:** ~28% of the final boss.
- **ATK:** ~50% of the final boss.
- He has a strong front-line hit, aimed at the 2 frontmost heroes.

### Passive: Back Door
- His attacks against the **backmost hero** deal **+30% damage**.
- He attacks the back slot every 3rd basic attack.
- **Visible as:** a small door icon over the back hero on that round.

### Windup: "Turns the Key"
- **Timing:** rounds 3, 7, 11… (every 4 rounds).
- **Duration:** 1 round.
- **Telegraph:** curved arrows appear above the heroes, **showing exactly how the line will be rearranged.** The preview is always **front-to-back reversal**, so it is predictable.

**Special: "Turnstile Sweep"**
- First, he **reverses** the hero line (existing **reorder** block, forced to "reverse" mode).
- Then he immediately strikes the **new front 2 heroes** for **120% ATK** each.
- Line order stays reversed until the heroes' own repositioning (if any) or until the next Turnabout reverses it back.

### Counterplay
- Build a **symmetric line**: put a sturdy hero at both ends, such as a knight in front and a warrior or shielded cleric in back. Then the reversal hurts much less.
- A knight's **taunt still holds after the reorder**, so a taunting knight pulls the Sweep onto himself even if he lands in back.
- Shields applied during the windup round stay on heroes after they move. Shield the 2 back heroes, who are about to become the front.
- Archers and mages behind the line are the danger case. Give them shields or kill him before round 7.

> **NEW: "Reverse" mode for reorder.** Add a deterministic reverse option to the existing shuffle block so the telegraph preview is always accurate.

### Battle Lines
- *"Front is back. Back is front."*
- *"Mind the gate. It swings both ways."*

---

## Tuning Notes
- **HP ladder:** Tollclapper 25%, Sir Turnabout 28%, Mother Gutterwick 35%, Kiln-Jailer 40%. Mini-bosses feel like real walls, and elites feel like sharp quizzes.
- **Rewards:** to match the risk, each mini-boss drops a **guaranteed relic choice of 3**, and each elite drops **gold +60%** over standard elites.
- **First-time hint:** the first time you meet each foe, show a one-line hint on the windup. For example, the Kiln-Jailer shows: *"Break the Heat Gauge to crack the door!"* This keeps every trick readable for new players.