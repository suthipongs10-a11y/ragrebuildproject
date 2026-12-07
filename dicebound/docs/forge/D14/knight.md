# KNIGHT: Bulwark (บูลวาร์ก)

## 1. Class summary

The Bulwark stands in row 0, soaks damage, and decides who on the team gets hit. Today it does this job but has no answer to **flyers**, which skip it and reach the backline. The two paths split the tank fantasy:
- **Lanternkeep** protects others and is the flyer answer.
- **Thornoath** punishes attackers and turns damage taken into damage dealt.

**Lv1 starter: `ground_slam`** (taunt 3, self shield 25%).
- It is the neutral "hit me, not them" core that both paths grow from.
- `shield_wall`'s team-shield idea moves into Lanternkeep so it isn't lost.
- Keeping the selfish version as the starter makes the Lv2 choice feel like the knight's first real decision: whom do I protect, and what do I do with the pain?

**Number convention.** Values below are BASE values. The global level multiplier (x1.1 at Lv2 up to x1.4 at Lv5) applies to atkPct, maxHpPct and thorn damage only. It never applies to counts, rounds, pips or stacks.

---

## 2A. Path: LANTERNKEEP (ผู้พิทักษ์แห่งตะเกียง)

**Colour:** `#E8B64C` warm lantern-gold, with `#FFF3D1` highlights.
**Motif:** a brass storm-lantern hanging from the shield rim; golden tethers of light run to allies.
**Fantasy:** a walking castle wall whose lantern sees every arrow and every wing before it lands.

| Lv | Name (EN / TH) | Exact effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Lantern Wall** / กำแพงแสงตะเกียง | `shield {ally_all, 12}` + `shield {self, 10}` + **`intercept {2}`** (new) | Team 12%, self +10% (22% total), 2 pips | Charge 5 |
| 3 | **Watchlight** / แสงยามเฝ้า (trait) | At the start of every round the knight's Intercept is topped up to at least 1 pip (does not stack above the current count). Plain attacks target the frontmost **flyer** if one exists, else `foe_front`, and deal +25% vs flyers. | Floor 1 pip per round; +25% vs flyers | Passive. A lantern icon above the knight shows the pip count. |
| 4 | **Lantern Wall: Kindled** / กำแพงแสงตะเกียง: ลุกโชน | `shield {ally_all, 16}` + `shield {self, 20}` + `intercept {3}`. While the knight holds ≥1 pip, he takes **25% less** damage from intercepted hits. Charge drops to 4 at this level. | Team 16%, self +20%, 3 pips, −25% on intercepted hits | Charge 4 |
| 5 | **ULTIMATE: The Last Gate** / ประตูบานสุดท้าย | `shield {ally_all, 35}` + `cleanse` (all allies) + `intercept {∞, 2 rounds}`: every single-target enemy attack, flyers included, hits the knight for 2 rounds. The knight also takes 50% less damage for those 2 rounds. | 35% team shield; 2 rounds of total cover at −50% | **Ultimate gauge:** fills after **6 intercepts** in this fight OR on the **2nd Lantern Wall cast**, whichever comes first. Once per fight. |

**Weapon add-ons (Lantern Wall)**
- **Legendary:** the team shield also `cleanse`s poison from all allies.
- **Mythic:** each intercepted attack applies `chill {30%, 2 rounds}` to the attacker.

**Strong vs**
- **Flyers.** Intercept catches them, and Watchlight shoots them first.
- **Bosses' telegraphed single-target nukes.** Cast Lantern Wall before the nuke and the knight eats it.
- **Explode-on-death swarms.** The team shield absorbs the bursts.
- **Poisoners**, only with a legendary weapon.

**Weak vs**
- **Armored tanks and healer/summoner stalls.** The path adds almost no damage, so long fights drag on.
- **AoE-heavy enemies.** AoE cannot be intercepted, so only the shield helps.
- **Burn.** Monster burn ignores shields.

**Board/dice synergy: "Steady Footing" / ก้าวมั่นคง**
- When you roll a **1 or 2**, the knight starts the next fight with Intercept 2 and Lantern Wall gauge +2.
- This turns "bad" small rolls into a planned defensive setup (pillars 1 and 2).
- It also pairs with the boss telegraph: roll low on the lap before a gate fight and the wall goes up in round 1.

**Ultimate visual: The Last Gate**
- **Frame 1, cut-in:** a horizontal golden band slides across the screen. The knight lifts the lantern high, his face lit from below, eyes shut, and the lantern flame flares white.
- **Frame 2:** the screen dims to deep indigo. Behind the team, a colossal ghostly **castle gate** of amber light (about 80% of screen height) rises from the ground. It is carved with dice pips instead of rivets, and its portcullis teeth glow.
- **Frame 3:** the gate slams down with a dust shockwave. Golden tethers shoot from the lantern to every ally, and each ally is wrapped in a translucent honey-gold shell.
- **During the 2 rounds,** every enemy projectile visibly bends mid-air toward the knight, drawn like moths to the flame.

**Hero on path**
- Soft gold aura that pulses each time a pip is spent.
- The shield face gains a brass lantern.
- The sword glows warm amber, not white.
- When Intercept fires, a gold line snaps from the knight to the protected ally.

---

## 2B. Path: THORNOATH (คำสาบานหนาม)

**Colour:** `#B8323F` briar-crimson, with `#4E7A3A` vine-green accents.
**Motif:** rose-briars grow through the armour joints; a thorned crown-ring floats around the helm.
**Fantasy:** a knight who swore never to fall first; every blow he takes, he repays with interest.

| Lv | Name (EN / TH) | Exact effect | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Bramble Challenge** / คำท้าแห่งพงหนาม | `damage {foe_front, 80}` + `taunt {3}` + `shield {self, 15}` + **`thorns {40, 3 rounds}`** (new) | 80% hit, taunt 3, shield 15%, thorns 40% ATK × 3 rounds | Charge 5 |
| 3 | **Grudge Ledger** / บัญชีแค้น (trait) | Each time the knight is struck by a direct attack, he gains `rally {+6% ATK, cap +36%}` (6 stacks). Stacks reset each fight. At full stacks his plain attacks also hit `foe_rest` (the next foe) for 40%. | +6%/hit, cap 36%; spill 40% at cap | Passive. A thorn ring around the hero shows 0–6 lit thorns. |
| 4 | **Bramble Challenge: Full Bloom** / คำท้าแห่งพงหนาม: บานสะพรั่ง | `damage {foe_front, 120}` + `mark {foe_front, 15%, 2 rounds}` + `taunt {3}` + `shield {self, 20}` + `thorns {60, 3 rounds}`. Thorns now also trigger on hits fully absorbed by shield. | 120% hit, mark 15%, shield 20%, thorns 60% | Charge 5 |
| 5 | **ULTIMATE: Debt Repaid in Thorns** / ชดใช้ด้วยหนามพันเล่ม | `damage {foe_all, 150}` **plus 30% of all damage the knight has taken this fight** (HP + shield), capped at +300% ATK extra per foe. Then `taunt {2}`. | 150% + stored damage (cap 450% total) | **Ultimate gauge:** fills when the knight has taken damage (HP + shield) equal to **100% of his max HP** this fight. The gauge displays the stored-damage number. Once per fight. |

**Weapon add-ons (Bramble Challenge)**
- **Legendary:** thorn damage +20% ATK, and each thorn trigger adds `poison {attacker, 1}`.
- **Mythic:** thorn damage is dealt as **burn-type** (ignores armor and shield) for the duration.

**Strong vs**
- **Swarms.** Many weak hits mean many thorn procs, and they fill the Grudge Ledger fast.
- **Melee bruisers and bosses.** Big damage taken means a huge ultimate.
- **Armored foes**, only with a mythic weapon.
- **Gold thieves that must melee.**

**Weak vs**
- **Flyers.** They ignore him, so no thorns and no stacks.
- **Backline healers/summoners.** Out of thorn reach.
- **Poisoners.** Poison ticks are not "hits", so they don't trigger thorns or Grudge, but they do fill the ultimate gauge.
- **Explode-on-death swarms** dying en masse on top of him. He needs a cleric.

**Board/dice synergy: "Blood Up" / เลือดขึ้นหน้า**
- Rolling a **6** means you charged in: the knight starts the next fight with **3 Grudge stacks**.
- Landing on a **gate tile with a 6** also fills the ultimate gauge to 50%.
- Pillar 1 payoff: big rolls feel aggressive, which mirrors Lanternkeep's small-roll payoff.

**Ultimate visual: Debt Repaid in Thorns**
- **Frame 1, cut-in:** a crimson diagonal slash splits the screen. The knight, battered with cracked armour and a bleeding lip, grins and drives his sword point-down into the ground. The floating "stored damage" number shatters into red petals.
- **Frame 2:** the ground across the whole enemy side splits. Giant **briar vines** as thick as tree trunks erupt in a wave from left to right, curling into arches over every foe, with blood-red roses blooming at the tips.
- **Frame 3:** every vine snaps shut at once in a burst of crimson and green petals. Each foe gets a single large damage number.
- The camera shakes once, then a rain of petals drifts down over the next round.

**Hero on path**
- Deep red aura that thickens as Grudge stacks fill.
- Visible briars creep up the armour, one tier per 2 stacks.
- The sword edge glows crimson with a green vine wrapped around the hilt.
- Thorn procs pop small crimson thorn-shaped damage numbers out of the attacker.

---

## 3. New mechanics (one per path)

### INTERCEPT {pips} (Lanternkeep only)

**Who it catches**
- The knight holds pips (shown as lantern icons, max 4; the ultimate overrides the cap).
- When an enemy **single-target** attack targets a *different* living ally, 1 pip is consumed and the knight takes the hit instead. This includes flyers and attacks on the backline.
- AoE / `foe_all` attacks, poison ticks and burns are **never** intercepted.
- Attacks already forced onto the knight by taunt do not consume pips and do not count as intercepts.
- Bosses' telegraphed single-target moves **can** be intercepted. This is the intended planning payoff.

**When it stops**
- The first eligible attacks consume the pips, in order.
- Pips do nothing if the knight is dead and are cleared at fight end.

**On screen**
- A gold tether snaps between the knight and the ally, with a "GUARDED" popup.
- The knight's pip count is always visible.

### THORNS {atkPct, rounds} (Thornoath only)

**How it triggers**
- While active, each **direct attack** that hits the knight makes the attacker take `atkPct`% of the knight's ATK.
- This damage respects armor/shield unless the mythic weapon is equipped.
- Poison, burn, explosions and summon-spawn damage are not direct attacks.
- Rounds are not stacked: recasting refreshes the duration and keeps the higher %.
- It triggers at most **3 times per attacker per round**, so multi-hit bosses can't be farmed infinitely.

**On screen**
- A briar ring sits around the knight with a round counter.
- Thorn hits show as crimson thorn icons.

### Ultimate gauge (both paths)

- It is a separate ring under the hero portrait, distinct from the skill gauge.
- It is filled by the path rule above and fires automatically on the knight's next action.
- It fires once per fight, and the cut-in pauses combat for about 1.2s.

### Readability and counterplay

- **Lanternkeep's ceiling:** it protects without killing, so the run must build damage elsewhere.
- **Lanternkeep's counters:** AoE monsters and burn are its natural counters.
- **Thornoath's ceiling:** it is only as good as how much it gets hit.
- **Thornoath's counters:** flyers, ranged healers and poison are its natural counters.

### Balance intent (rough value)

| Path | Main value | Ultimate | Comparable to |
|---|---|---|---|
| Lanternkeep | About 35–45% team effective HP per fight, plus flyer immunity | Swing-defensive | A strong cleric support path |
| Thornoath | About 1.5–3 hero-hits of extra damage per round vs swarms, about 1 vs bosses | Reliable boss burst of 300–450% AoE | A mid-tier warrior DPS path |

Neither path is mandatory:
- Flyer-heavy runs reward Lanternkeep.
- Swarm/boss-heavy runs reward Thornoath.
- A run with an archer that already kills flyers is free to take Thornoath.

---

## 4. Choice-card tips

| Path | EN | TH |
|---|---|---|
| **Lanternkeep** | *Pick this if flyers keep killing your backline, or you want to stand under the boss's big telegraphed hit and laugh.* | *เลือกสายนี้ถ้าศัตรูบินโฉบไปฆ่าแถวหลังบ่อย ๆ หรืออยากยืนรับท่าใหญ่ของบอสแทนเพื่อนทั้งทีม* |
| **Thornoath** | *Pick this if you face swarms and brutes, and want your tank to turn every bruise into a final, thorny payback.* | *เลือกสายนี้ถ้าเจอฝูงมอนและพวกตัวตีแรง แล้วอยากให้แท็งก์เปลี่ยนทุกแผลเป็นหนามแค้นที่เอาคืนทีเดียวทั้งสนาม* |
