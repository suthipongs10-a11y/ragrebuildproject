# HEXWEAVER (Mage): Paths of the Hexweaver
### ผู้ถักคาถา: สามสายแห่งเวท

## 1. Class summary

The Hexweaver is the team's AoE caster. Its plain attack already splashes 60% to other foes. All three paths use that splash and lean it a different way:

- **Fire** puts damage on big bodies.
- **Frost** puts the brakes on enemy skills.
- **Storm** spreads crits across crowds.

**Lv1 starter: `chain_lightning` (3 foes, 90%, charge 5).**
- Its VFX becomes neutral arcane violet (#9B7BD8), so it does not belong to any path.
- It already covers AoE, which fits the class identity.
- `meteor` is retired. Its "fat single-target nuke" role moves into the Fire path, so no path feels pre-owned at Lv1.

**Ultimate gauge: the Six-Pip Dial (หน้าปัดหกแต้ม).** This is a d6-face dial shown under the mage portrait.
- +1 pip per mage action.
- +2 pips per path-skill cast.
- Plus a path-specific bonus (see each path).
- At 6 pips the ultimate fires on the mage's next action.
- Once per fight. The dial resets between fights.
- Typical timing is rounds 3–5.

**Scaling.** All numbers below are base values. The level multiplier (×1.1 to ×1.4) applies to damage, burn and Scorch. It does not apply to chill %, durations or crit chance.

---

## 2A. FIRE: Cinderseer (ผู้หยั่งรู้ถ่านเพลิง)

- **Colour:** #E8572A (ember orange), with #FFC15E core highlights.
- **Motif:** embers shaped like dice pips, smouldering hems.
- **Fantasy:** "I mark the biggest thing in the room, and it burns until it falls."

| Lv | Name EN / TH | Effect (building blocks) | Numbers / gauge |
|---|---|---|---|
| 2 | **Kindled Comet** / ดาวหางติดไฟ | damage `foe_most_hp`, then **Scorch** the same target | 200% ATK; Scorch 4% maxHP/round, 3 rounds. Charge 6 |
| 3 | **Hearthbrand** / ตราเตาไฟ | Passive. Plain attacks (main and splash) on a Scorched foe add `burn` (ignores armor and shield) | burn 2% maxHP per hit (boss/elite 1%). The hit shows a small flame brand |
| 4 | **Twin Kindled Comet** / ดาวหางเพลิงแฝด | Comet 1 hits `foe_most_hp`, comet 2 hits `foe_most_atk` (if that is the same foe, it hits `foe_back`). Both Scorch. **Wildfire:** when a Scorched foe dies, its remaining Scorch leaps to the `foe_most_hp` that is not yet Scorched | 220% + 160% ATK; Scorch 5%/round, 3 rounds. Charge 6 |
| 5 | **Starfall of Six Pips** / ฝนดาวตกหกแต้ม | Six meteors, one per die face. Meteors 1–5 hit foes in board order (any extra meteors go to `foe_most_hp`). Meteor 6 hits `foe_most_hp`. All targets are Scorched | Meteors 1–5: 120% each. Meteor 6: 300%. Scorch 6%/round, 3 rounds. Dial bonus: +1 pip when a Scorched foe dies |

**Weapon add-ons for Kindled Comet / Twin Kindled Comet**
- **Legendary:** Scorch lasts +1 round.
- **Mythic:** the impact also applies `burn` 3% maxHP to `foe_rest`.

**Strong vs:**
- Tanky foes.
- Armored foes (Scorch and burn ignore armor).
- Shield-casting healers (ignores shields).
- Bosses: half-rate Scorch is still steady, armor-free damage.

**Weak vs:**
- Swarms and summoners: tiny maxHP makes % damage worthless, and new adds arrive un-Scorched.
- Fast fights that end before Scorch ticks.

**Dice synergy: "Six Means Fire" (หกคือไฟ).**
- Rolling a **6** on the board stokes the hearth: in the next fight, the first comet cast fires twice.
- The second copy deals 50% damage but applies full Scorch.

**Ultimate visual.**
1. The battlefield sky dims to bruised violet.
2. Six burning comets tear through clouds in sequence, top-left to right, each trailing a pip-shaped ember (•, ••, •••…).
3. Each impact blooms an orange shockwave ring with a dice-face scorch mark left on the ground.
4. The sixth meteor is three times larger, white-hot at the core (#FFF3D6). It drops dead-centre on the biggest foe with a screen-shake and a full-width ember flash.
5. Ash flakes drift for two seconds afterwards.

Cut-in: the Hexweaver's face lit from below by embers, eyes reflecting six falling stars.

**On-path look.**
- Robe hems smoulder.
- The staff head becomes a glowing coal cube with ember pips.
- Heat shimmer rises around the hero.
- Aura: #E8572A.

---

## 2B. FROST: Rimeweaver (ผู้ถักทอน้ำค้างแข็ง)

- **Colour:** #7FD3F0 (glacier blue), with #E9F8FF frost white.
- **Motif:** glass-clear ice, snowflakes with six points like pips.
- **Fantasy:** "Your big move? Not today. Not this round either."

| Lv | Name EN / TH | Effect | Numbers / gauge |
|---|---|---|---|
| 2 | **Glasswind Hail** / ลูกเห็บลมแก้ว | damage `foe_all` + `chill` | 55% ATK; chill 40%, 2 rounds. Charge 5 |
| 3 | **Rimekiss** / จุมพิตน้ำค้างแข็ง | Passive. Plain attacks (main and splash) apply `chill`. Plain attacks deal more damage to chilled foes | chill 20%, 1 round (refreshes, does not stack); +15% damage vs chilled. Frost cracks appear on chilled foes |
| 4 | **Glasswind Tempest** / พายุลูกเห็บลมแก้ว | damage `foe_all` + `chill`. `foe_most_charge` is **Frozen** (boss/elite: `drain_charge` 3 instead) | 70% ATK; chill 50%, 2 rounds. Charge 5 |
| 5 | **Winter's Last Roll** / ทอยสุดท้ายแห่งเหมันต์ | damage `foe_all` + `drain_charge` all (boss/elite lose 50% of current charge) + Frozen on all non-boss foes. Bosses get chill 60%, 3 rounds | 140% ATK. Dial bonus: +1 pip each time a foe skips an action from Frozen |

**Weapon add-ons for Glasswind Hail / Tempest**
- **Legendary:** chill lasts +1 round.
- **Mythic:** also Freezes `foe_most_charge`. At Lv4 this becomes a second target, `foe_most_atk`. Boss rule still applies.

**Strong vs:**
- Healers and summoners: their gauges crawl.
- Poisoners' skill bursts.
- Bosses: chill stretches the telegraph window, and drain can push the big move back a whole turn.

**Weak vs:**
- Raw-HP tanks: low damage.
- Swarms that only plain-attack: chill does nothing to them.
- Gold thieves that act on their first move.

**Dice synergy: "Still Water" (น้ำนิ่ง).**
- Rolling a **1 or 2** on the board starts the next fight with **+2 pips** on the dial.
- Low rolls stop feeling wasted (pillar 1).

**Ultimate visual.**
1. Snow stops mid-air and everything goes silent: the music ducks and the colour drains to blue-white.
2. A colossal translucent ice die (d6) descends from the top of the screen, three times the height of the enemy line, its six-pip face glowing.
3. It slams down and shatters into a storm of glass shards and hail that sweep left to right.
4. Every foe is left encased in faceted ice, with a frost-flower crack on the ground beneath each one.

Cut-in: the Hexweaver exhaling a long white breath, hair lifted by cold wind, a single snowflake landing on the staff.

**On-path look.**
- Breath frosts.
- Floating ice shards orbit slowly.
- The staff tip holds a clear ice cube with blue pips.
- Footprints leave rime.
- Aura: #7FD3F0.

---

## 2C. STORM: Thunderwright (ช่างตีอัสนี)

- **Colour:** #F2C230 (storm gold), with #8A6CFF violet arcs.
- **Motif:** forked lightning that branches like a tree, crackling pip-sparks.
- **Fantasy:** "One spark, every enemy, and sometimes it hits twice as hard."

| Lv | Name EN / TH | Effect | Numbers / gauge |
|---|---|---|---|
| 2 | **Branching Bolt** / สายฟ้าแตกกิ่ง | damage that jumps across distinct foes, starting at `foe_front`. Each hit can **Crit** | 5 jumps × 70% ATK; crit 20%. Charge 5 |
| 3 | **Static Pips** / แต้มประกายไฟฟ้าสถิต | Passive. Plain attacks (main and splash) can Crit. The first crit each action gives the mage +1 charge | crit 15% |
| 4 | **Hundred-Branch Bolt** / สายฟ้าร้อยกิ่ง | As Lv2, plus each crit forks a bonus arc to `foe_least_hp` (forks cannot crit) | 7 jumps × 75%; crit 30%; fork 40% ATK. Charge 5 |
| 5 | **Drumroll of the Sky Giants** / กลองศึกยักษ์ฟ้า | 12 bolts on random foes. A bolt never hits the same foe twice in a row. If only one foe remains, the remaining bolts deal half damage | 12 × 55% ATK; crit 50%. Dial bonus: +1 pip per crit (max 1 per action) |

**Weapon add-ons for Branching / Hundred-Branch Bolt**
- **Legendary:** +1 jump.
- **Mythic:** each crit gives +1 charge to the ally with the fullest gauge (max 2 per cast).

**Strong vs:**
- Swarms.
- Summoners: clears adds the turn they appear.
- Gold thieves: dead before they act.
- Back-row flyers: jumps reach anywhere.

**Weak vs:**
- Armored foes: many small hits get shaved.
- Lone bosses: jumps are wasted.
- Explode-on-death packs: chain-kills trigger several blasts at once.

**Dice synergy: "Charged Sky" (ฟ้าประจุ).**
- Rolling the **same number as your previous roll** (a pair) gives the mage +20% crit chance for the next fight.
- This also counts during a triple, so the player gets both bonuses.

**Ultimate visual.**
1. The screen tilts slightly and the sky above the enemies turns into a churning violet cloud-ceiling.
2. Two enormous silhouette hands of a cloud-giant raise drumsticks of pure lightning.
3. Each of the 12 drumbeats is a gold bolt slamming a foe. The screen flashes white per beat, and a pip-counter (1…12) ticks in the corner.
4. Crits land as double-thick bolts with a "⚡" dice-pip burst.
5. The final beat is a full-screen white frame, then the thunder echo rolls away.

Cut-in: the Hexweaver mid-shout, hair standing on end, arcs leaping between staff and fingertips.

**On-path look.**
- Hair floats with static.
- Gold arcs jump between the staff and the hem.
- Spark-pips orbit in groups of 1–6.
- Aura: #F2C230.

---

## 3. New mechanics (exactly one per path)

| Path | Mechanic | Exact rules | On screen |
|---|---|---|---|
| Fire | **Scorch** (เพลิงไหม้) | Uses the `burn` block as a tick at the end of each round: X% target maxHP, ignores armor and shield. Does not stack: a new application keeps the higher % and refreshes duration. **Boss/elite take half %.** Cleanse-type monster effects remove it. | Orange flame icon with a rounds counter; foe outline glows ember |
| Frost | **Frozen** (แช่แข็ง) | The foe skips its next action and gains no charge from it. While Frozen it also takes +30% damage from all sources (the `mark` block; "Shatter"). Lasts 1 action, no stacking. Afterwards the foe is immune to Frozen for 2 rounds. **Bosses and elites are never Frozen** and get the listed substitute instead (drain or chill). | Foe encased in faceted ice; it cracks and shatters with a "clink" when it thaws |
| Storm | **Crit** (คริติคอล) | Damage × 1.75. Only this hero has crit. Chance is additive from all sources, **capped at 60%**. Applies to damage only, never to poison, burn or forks. | Gold "⚡" number, larger font, a short pip-spark burst |

`chill` and `drain_charge` are existing monster blocks opened to heroes. They are used as already defined: chill = foe gains that % less charge per gain, for N rounds.

**Readability and counterplay**
- **Boss telegraphs stay sacred.** Frost can delay a telegraphed move but cannot cancel it. When chill pushes it past a turn boundary, the telegraph icon shows "⏳ +1".
- **Bosses are not trivial for any path.** Scorch is halved on them, Frozen never applies, and Storm's repeated hits are halved on a lone target.
- **Clarity budget.** Every status has one icon with a number. Players never need to read more than one icon per foe per path.
- **Choice-screen hint.** The card shows which monster roles appear in the next two gate fights, so the pick is planning, not guessing (pillar 2).

**Balance check.** Base values, per point of charge (≈ damage per round):

| Path | vs 1 big foe | vs 5-foe swarm | Extra value |
|---|---|---|---|
| Starter | ~36% | ~54% | — |
| Fire Lv2 | ~33% + Scorch (high) | ~33% (low) | Armor-free damage |
| Frost Lv2 | ~11% | ~55% | Control |
| Storm Lv2 | ~16% | ~80% | No control |

At Lv5, the ultimates against a 5-foe wave come out around 900% (Fire), ~700% plus a full lockdown (Frost), and ~900% (Storm). Against a lone boss Storm drops to ~490%. The paths trade evenly across monster mixes, so none is mandatory.

---

## 4. Choice-card tips

| Path | EN | TH |
|---|---|---|
| Fire | Pick this if your gates bring tanks, armor or shield-healers, and you want bosses melting over time. | เลือกสายนี้ถ้าเจอศัตรูตัวอึด เกราะหนา หรือตัวฮีลที่ชอบกางโล่ อยากเผาบอสให้ละลายช้าๆ แต่ชัวร์ |
| Frost | Pick this if enemy skills (healers, summoners, boss telegraphs) are what kill you; buy your team time. | เลือกสายนี้ถ้าสกิลศัตรูคือตัวปัญหา ทั้งตัวฮีล ตัวเรียกลูกน้อง หรือท่าไม้ตายบอส แช่แข็งให้ทีมได้หายใจ |
| Storm | Pick this if waves are crowds and swarms; chase crits and clear the board in one crackle. | เลือกสายนี้ถ้าศัตรูมาเป็นฝูง ลุ้นคริติคอลแล้วกวาดทั้งกระดานในสายฟ้าเดียว |
