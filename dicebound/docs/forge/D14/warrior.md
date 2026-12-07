# WARRIOR — Blademaster / นักดาบ

## 1. Class summary

The Blademaster is the team's melee damage dealer. It sits behind the Bulwark and turns charge into kills. At Lv2 it splits into two answers to the game's two big threats:

- **Many small foes** → **Bloodroar**, which grows stronger while bleeding.
- **One big foe** → **Fateblade**, a precise cutter that builds toward a guaranteed perfect strike.

**Lv1 starter: `sweeping_slash`** (foe_all 60% ATK, charge 5).
- Laps 1–3 are full of swarms and mixed waves, and a hit-everything skill is the most readable "my team works" moment for new players.
- `execute` is not deleted. Its DNA (lowest-HP targeting) becomes the core of Fateblade, and `sweeping_slash` grows into Bloodroar, so each starter feeds one path.

**Numbers convention:** atkPct values below are base values. The existing level multiplier (×1.1 / 1.2 / 1.3 / 1.4 at Lv2–5) applies on top, exactly as today.

---

## 2A. Path: BLOODROAR / สายคำรามโลหิต

**Colour:** `#C8102E` crimson, with ember highlights `#FF7A1A`.

**Motif:** torn red banners, a mane of flame, cracked-earth shockwaves, wolf howls.

**Fantasy:** *The more they wound you, the louder you roar — and the wider your blade swings.*

| Lv | Name EN / TH | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Reckless Whirl** / วังวนบ้าบิ่น | `damage foe_all` → `heal self` per foe hit → `taunt` | 75% ATK to all; heal 4% maxHP per foe hit (max 5 hits = 20%); taunt 1 attack | Charge 5 |
| 3 | **Bloodied Fury** (trait) / โทสะเลือดเดือด | `rally` (opened from monsters): +ATK each time this hero is hurt. **Bloodied** (new state, see §3): while ≤50% HP, plain attacks also hit `foe_rear` (maxTargets 1) | +6% ATK per stack, cap 5 stacks (+30%), resets each fight. Bloodied cleave hits for 50% ATK | Passive |
| 4 | **Crimson Maelstrom** / พายุหมุนโลหิตชาด | `damage foe_all` → `heal self` per hit → `taunt 2`. If Bloodied at cast, a second spin follows | 95% ATK to all; heal 5% per foe hit (max 6 = 30%); second spin 50% ATK to all (no heal) | Charge 5 |
| 5 | **Moonsplitter Rampage** / อาละวาดผ่าจันทรา | 3 waves of `damage foe_all`, then `heal self` and `surge self` | 3 × 80% ATK to all; heal 25% maxHP; surge +30% ATK for 3 rounds | **Ultimate gauge:** fills after Crimson Maelstrom is cast **2×** in the fight, **or instantly** the first time the hero drops below 25% HP. Once per fight |

**Weapon add-ons (path skill)**
- **Legendary:** heal per foe hit +2% maxHP.
- **Mythic:** after casting, `surge self` +20% ATK for 2 rounds, and the Bloodied second spin rises to 75%.

**Strong vs**
- **Swarms and summoners:** clears adds each cast, and heals more the more foes there are.
- **Explode-on-death:** explosions hurt the warrior, which feeds rally and charge.
- **Healer packs:** AoE outpaces spread healing.

**Weak vs**
- **Armored foes:** many small hits are shaved down by armor.
- **Lone bosses and elites:** the self-heal caps at 1 hit.
- **Poisoners without a cleric:** steady drain can tip Bloodied into death.

**Board/dice synergy — "Bad Luck Makes It Angry":**
- A board roll of **1** gives the Bloodroar warrior **2 rally stacks** at the start of the next fight.
- A small red "+2" banner pins to its portrait on the board.
- This turns the worst roll into a planned upside (pillar 1).

**Ultimate visual (artist brief):**
- **Frame 1:** the screen darkens to deep maroon. A cut-in slides from the left: a close-up of the Blademaster's eyes glowing ember-orange, its mane of flame bursting upward.
- **Frame 2:** a huge pale moon rises behind the battlefield. The hero leaps, silhouetted against it, and slashes it in half; the halves glow crimson.
- **Frames 3–5:** three full-width spinning shockwaves. Each is a red-orange crescent ring sweeping left to right across every foe, kicking up cracked-earth debris and wolf-shaped ember wisps.
- **Final frame:** the hero lands in a crater, and a red heal-burst (rising droplets turning to sparks) refills its bar. The aura stays roaring for 3 rounds.
- **Scale:** the moon fills roughly 60% of screen height. The shockwaves span the full enemy row.

**Hero on path:**
- The sword edge glows crimson and the tabard becomes a torn red banner.
- A small flame mane flickers from the shoulders and grows one size per rally stack (5 sizes).
- While Bloodied, a cracked red outline pulses like a heartbeat.

---

## 2B. Path: FATEBLADE / สายดาบลิขิต

**Colour:** `#E8C547` gold, with ivory `#FFF6DC` and midnight-blue accents `#1E2A5A`.

**Motif:** golden die pips engraved on the blade, a glowing thread of fate being cut, clock-tick sparks.

**Fantasy:** *Count the beats, wait for the sixth, and end the story in one cut.*

| Lv | Name EN / TH | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Thread-Cutter** / ตัดด้ายชะตา | `damage foe_least_hp` → `mark foe_most_hp` (opened from monsters) | 230% ATK; mark +15% damage taken for 2 rounds | Charge 5 |
| 3 | **The Sixth Pip** (trait) / แต้มที่หก | **Fate Die** (new, see §3): every plain attack or skill hit advances the die by 1. On 6, that hit is a **Fated Strike** | Fated Strike: ×1.75 damage and ignores armor; the die then resets to 1 | Passive |
| 4 | **Sever the Last Thread** / ปลิดเส้นด้ายสุดท้าย | `damage foe_least_hp` → `damage foe_most_hp` → `mark foe_most_hp`. Casting advances the Fate Die by **+2** (on top of its own hits) | 280% to least-HP foe; 140% to most-HP foe; mark +25% for 2 rounds | Charge 5 |
| 5 | **Six-Faced Judgment** / พิพากษาหกหน้า | 6 slashes of `damage foe_most_hp`. **Every slash is Fated.** If the target dies, remaining slashes retarget the next most-HP foe | 6 × 70% ATK × 1.75 = **735% ATK** total, armor ignored. Does not advance the Fate Die | **Ultimate gauge:** fills after **3 Fated Strikes** in the fight. Once per fight |

**Weapon add-ons (path skill)**
- **Legendary:** mark +10% stronger, and the cast advances the Fate Die +1 more.
- **Mythic:** the first hit of the path skill is **always** a Fated Strike, and it does not reset the die.

**Strong vs**
- **Bosses and tanky foes:** mark plus armor-ignoring 735% burst.
- **Armored foes:** Fated Strikes ignore armor.
- **Gold thieves and healers:** least-HP sniping kills fragile priority targets before they act.
- **Synergy:** the mark boosts the whole team, especially the Windrunner and Hexweaver.

**Weak vs**
- **Swarms and summoners:** one kill per cast while ten more arrive.
- **Explode-on-death packs:** it pops them one at a time and takes every blast.
- **Flyers:** it does not protect the backline.

**Board/dice synergy — "Rolled Six":**
- A board roll of **6** sets the Fate Die to **5** at the start of the next fight, so the very first hit is Fated.
- Rolling a **triple** that levels the warrior also grants 1 bonus ultimate-gauge pip.
- The player can plan around it: "I'm at the boss gate next turn; a 6 here sets up my opener" (pillar 2).

**Ultimate visual (artist brief):**
- **Frame 1:** time freezes. All colour drains to ivory-and-ink except gold.
- **Frame 2:** a cut-in from the right shows the Blademaster's hand turning its sword. Six golden pips ignite one by one along the blade with a ticking sound.
- **Frame 3:** a giant golden die, about 70% of screen height, tumbles in behind the target and lands showing **6**.
- **Frames 4–9:** six instant ivory slash-lines cross the target in a hexagram pattern, each flashing a gold pip on impact. A glowing golden thread stretches from the target's chest to the sky.
- **Final frame:** the hero, now standing behind the target, sheathes its sword. The thread snaps with a bell chime and colour floods back in. Big damage numbers stack in gold.

**Hero on path:**
- Ivory cloak with a gold trim, and the blade engraved with six pip-dots.
- A small golden die floats above its head showing the current Fate count.
- At 5 the die glows and spins slowly (a "next hit is Fated" warning).
- On a Fated Strike, a gold flash and a short "clink" sound.

---

## 3. New mechanics (exact rules)

| Mechanic | Rules | Boss interaction | On screen |
|---|---|---|---|
| **Bloodied** (Bloodroar only; the path's one new mechanic) | A state, not a status. It is active whenever the hero's current HP ≤ 50% of max. It is checked at the moment of each attack or cast. It ends the instant the hero is healed above 50%. It cannot be cleansed and does not stack. | No interaction (it is self-only). | Cracked red outline with a heartbeat pulse; a portrait border turns red. |
| **Fate Die** (Fateblade only; the path's one new mechanic) | A counter from 1–6 that starts at 1 each fight (5 after a board 6). It goes +1 per damaging hit (plain or skill), and Lv4 casts add +2. When a hit lands on 6, it becomes a Fated Strike (×1.75, ignores armor) and the counter resets to 1. Multi-target hits count once per cast. It is fully deterministic, with no hidden random rolls. | Full effect on bosses. It is a damage multiplier, not a control effect. | A floating gold die shows the current face. At 5 it glows and spins; on 6 there is a gold flash with a "FATED!" pop-text. |
| **Rally / mark / surge** (opened from monsters) | Same rules as the monster versions. Rally stacks per fight with a cap; mark multiplies damage taken; surge raises ATK for N rounds. | Mark on bosses: full value (+15/25%). | Existing monster icons, recoloured to the hero path colour. |

**Counterplay and readability**
- **Bloodroar's risk is visible.** The red pulse says "one big hit from death". Boss telegraphs warn the player a turn ahead, which rewards pairing with a Cleric or Bulwark shield.
- **Fateblade is fully predictable.** The die is always on screen, so players can see a Fated Strike coming and anticipate it. No hidden crit RNG supports "planning beats luck".
- **No stun or freeze in either path.** Nothing new needs boss-resist rules.
- **Balance check:**
  - Bloodroar's Lv5 deals 240% ATK to every foe (≈1,200% total against 5 foes) and heals 25%.
  - Fateblade's Lv5 deals 735% armor-ignoring damage to one target plus team-wide mark value.
  - Each path wins its matchup and loses the other's, so neither is mandatory.
  - Gate fights (elite/boss) favour Fateblade; wave turns favour Bloodroar. Laps contain both.

**JSON sketch (Lv2)**
```json
"reckless_whirl": {"charge":5,"effects":[{"type":"damage","target":"foe_all","atkPct":75},{"type":"heal","target":"self","maxHpPct":4,"perHit":true,"maxHits":5},{"type":"taunt","attacks":1}]},
"thread_cutter": {"charge":5,"effects":[{"type":"damage","target":"foe_least_hp","atkPct":230},{"type":"mark","target":"foe_most_hp","pct":15,"rounds":2}]}
```

---

## 4. Choice-card tips

| Path | EN | TH |
|---|---|---|
| **Bloodroar** | Pick this if hordes and summoners keep flooding your board — and you have healing to keep a roaring warrior alive. | เลือกสายนี้ถ้าศัตรูกรูมาเป็นฝูงไม่หยุด และทีมคุณมีคนฮีลคอยประคองนักดาบที่ยิ่งเจ็บยิ่งคลั่ง |
| **Fateblade** | Pick this if bosses and armored brutes are your wall — count to six and cut them down. | เลือกสายนี้ถ้าบอสกับศัตรูเกราะหนาคือกำแพงของคุณ นับให้ถึงแต้มที่หก แล้วฟันให้ขาดในดาบเดียว |
