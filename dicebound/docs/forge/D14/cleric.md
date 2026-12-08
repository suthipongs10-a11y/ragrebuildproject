# CLERIC: Paths of the Lantern & the Sun

## 1. Class summary

The Cleric is the team's lifeline. It sits in the backline and today casts its skill only when an ally is hurt. At Lv2 the player chooses between two answers to the question "how does my team survive?":

- **Lanternkeeper** outlasts the danger.
- **Sunbrand** ends it before it lands.

**Lv1 starter: `holy_light`** (heal ally_all 15% + cleanse, charge 5, castWhen: hurt).

- It is the neutral middle of both paths. Its team-wide heal grows into Lanternkeeper, and its "cleanse what hurts us" idea flips into Sunbrand's "punish what heals them".
- Players also need cleanse early, against lap 1–3 poisoners, before any choice is made.
- `blessing`'s single-target heal + shield is folded into Lanternkeeper Lv4, so it isn't lost.

| Path | Cast rule |
|---|---|
| Lanternkeeper | **Keeps `castWhen: hurt`**. Adds one override, *Vigil* (see §3). |
| Sunbrand | **Drops it → `castWhen: ready`**. It is an attack and fires as soon as the gauge is full. It still gains +1 charge when hurt, like all heroes. |

*All table numbers are **base** values. The class level multiplier (×1.1 at Lv2, ×1.3 at Lv4, ×1.4 at Lv5) applies on top, except burn %, which is fixed.*

---

## 2a. Path: LANTERNKEEPER · ผู้เฝ้าตะเกียง (Support)

**Colour:** amber `#FFC857`, with soft cream `#FFF4D6` glow.

**Motif:** paper lanterns, candle wicks, warm hearth-light. Light pools on the ground under allies like lamplight on a storybook page.

**Fantasy:** *"Whatever the night throws at us, my light is already there."*

| Lv | Name (EN / TH) | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 · Skill | **Hearthglow** / แสงอุ่นเตาผิง | heal ally_all · shield ally_all · cleanse | heal 18%, shield 10% | charge 5, castWhen hurt (+ Vigil) |
| 3 · Trait | **Watchful Wick** / ไส้เทียนเฝ้ายาม | Grants **Vigil** (new, §3). Also, every plain attack: shield ally_weakest. | shield 5% per plain hit | passive. A small candle floats over the ally being covered. |
| 4 · Empowered | **Hearth Unbroken** / เตาผิงไม่มอดดับ | heal ally_all · shield ally_all · cleanse · **+ shield ally_weakest** (blessing's legacy) | heal 22%, shield 16%, weakest +20% | charge 5, castWhen hurt (+ Vigil) |
| 5 · Ultimate | **Night of a Thousand Lanterns** / ราตรีพันโคมไฟ | heal ally_all · shield ally_all · cleanse · surge ally_all | heal 30%, shield 30%, surge +20% ATK for 2 rounds | Own gauge 0/2: +1 per path-skill cast this fight; a **Vigil cast counts 2**. Fires at the cleric's next action once full. Once per fight. |

**Approximate in-game values:**
- Lv2: ~20% heal + 11% shield.
- Lv4: ~29% heal + 21% team shield + 26% extra shield on the weakest ally.
- Ultimate: 42% heal + 42% shield + 28% ATK.

**Shield cap:** shields on one hero cap at 60% maxHP, to prevent infinite stacking.

**Weapon add-ons (Hearthglow / Hearth Unbroken):**
- **Legendary:** + cleanse also removes 1 round from foes' *mark* on allies; + shield ally_weakest 12%.
- **Mythic:** + surge ally_all +15% ATK for 2 rounds (lanterns spark into embers).

**Strong vs:**
- **Bosses**: Vigil pre-shields every telegraphed nuke.
- **Poisoners**: cleanse on every cast.
- **Explode-on-death and swarms**: chip damage is soaked by a constant drizzle of shields.

**Weak vs:**
- **Healers / summoners**: the team out-sustains them but can't out-damage them, so fights drag.
- **Armored tanks**: adds no damage.
- **Gold thieves**: they flee before you kill them.

**Board/dice synergy, "Lucky Lantern":** every **1** you roll lights a lantern (max 3, shown on the HUD). At the next fight's start, each lit lantern gives all allies a 6% shield, then the lanterns are spent. This turns the worst roll into a small comfort (pillar 1). Rolling **doubles** starts the next fight with Hearthglow at +2 charge.

**Ultimate, art brief:**
- **Frame 1:** the screen dims to deep indigo `#1E1B3A`. A cut-in shows the cleric's face lit from below by one candle, eyes closed.
- **Frame 2:** the cleric raises the candle. Hundreds of paper lanterns rise from below the screen edge in amber and cream, drifting upward like a slow tide. They fill the whole battlefield, each one a soft glowing square with a tiny die-pip painted on it.
- **Frame 3:** every lantern sends a thread of light down to an ally. Each ally is wrapped in a translucent amber "lantern-paper" shell (the shield), with green heal numbers rising.
- **Final beat:** the lanterns burst into falling ember-sparks (the surge), and allies' weapons catch an orange rim-light for 2 rounds.

The move should feel like a festival at night, not a war.

**Hero on path:** a hooded robe in cream and amber, and a staff topped with a small hanging lantern that sways when the cleric idles. A faint warm pool of light sits under the feet. The gauge bar turns amber.

---

## 2b. Path: SUNBRAND · ผู้ประทับตราตะวัน (Offense)

**Colour:** noon-gold `#FFB31A`, with verdict-crimson `#D94A38`.

**Motif:** a sun-sigil seal stamped onto foes (like a wax seal on a royal decree), a short war-maul, and bells.

**Fantasy:** *"I don't heal what's broken. I break what heals them."*

| Lv | Name (EN / TH) | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 · Skill | **Brand of Dawn** / ตราอรุณ | damage foe_most_charge · **brand** (new, §3) target · heal ally_all | 160% ATK, brand 2 rounds, heal 8% | charge 5, castWhen ready |
| 3 · Trait | **Tithe of Light** / ส่วนบุญแห่งแสง | Every plain attack: heal ally_weakest. Vs a **branded** foe, the plain attack deals +30% damage and the heal rises. | heal 5% (8% vs branded) | passive. A gold thread links the struck foe to the healed ally. |
| 4 · Empowered | **Noonday Sentence** / คำตัดสินยามเที่ยงวัน | damage foe_most_charge · brand · mark (opened) · drain_charge target · heal ally_all | 200% ATK, brand 3 rounds, mark +20% for 2 rounds, drain (bosses: −2 charge only), heal 10% | charge 5, castWhen ready |
| 5 · Ultimate | **The Seventh Face** / หน้าที่เจ็ดของลูกเต๋า | damage foe_all · brand foe_all · burn foe_all (opened) · heal ally_all | 130% ATK all, brand 2 rounds, burn 8% maxHP (bosses: 3%), heal 25% | Own gauge 0/2: +1 per path-skill cast this fight; **+1 bonus when a branded foe dies**. Fires at the cleric's next action once full. Once per fight. |

**Approximate in-game values:**
- Lv2: ~176% single hit + 9% team heal.
- Lv4: ~260% hit, interrupt, mark, and 13% team heal.
- Ultimate: ~182% to all, burn, and 35% team heal.

**Sustain check:** with plain hits healing every action plus the heal on each skill cast, one Sunbrand cleric gives roughly 55–65% of Lanternkeeper's healing. It gives **no cleanse and no shields**, and that is the trade.

**Weapon add-ons (Brand of Dawn / Noonday Sentence):**
- **Legendary:** + damage foe_rest 50% ATK, maxTargets 2 (the seal's light ricochets).
- **Mythic:** + brand foe_all for 1 round (the decree is read to the whole field).

**Strong vs:**
- **Healers**: their heals become damage.
- **Summoners**: summons arrive branded.
- **Bosses**: foe_most_charge hits the boss charging its nuke, and Lv4 delays it.
- **Armored tanks** (at Lv5): burn ignores armor and shields.

**Weak vs:**
- **Poisoners**: no cleanse at all.
- **Big telegraphed nukes**: no pre-shield, so the team eats the full hit.
- **Swarms**: mostly single target until Lv5.
- **Flyers diving the backline**: they hurt, and there are no shields.

**Board/dice synergy, "Sun at Noon":** rolling a **6** stamps a sun on the HUD. The cleric's first path skill in the next fight deals +50% damage and brands for +1 round. Rolling **triples** also pre-brands the lap's gate foe for its first 2 rounds. This rewards planning the big roll before the gate (pillar 2).

**Ultimate, art brief:**
- **Frame 1:** a cut-in shows the cleric slamming the maul into the ground, a bell ringing behind them in crimson silhouette.
- **Frame 2:** the sky splits. A colossal golden die, larger than the battlefield, descends and turns slowly. The camera sees its six familiar faces roll past, then it reveals a **seventh face** that shouldn't exist: a blazing sun-sigil.
- **Frame 3:** the die stamps down. Every foe receives the sun-seal on its head with a heavy wax-seal "THUNK", and crimson-gold cracks run across the ground.
- **Final beat:** the foes' outlines smoulder with ember-red burn, while gold motes stream back from them to the heroes (the heal).

The palette is white-hot gold over a darkened crimson field. The move should feel like a decree from fate itself.

**Hero on path:** armoured vestments in white and gold with a crimson sash. A short-hafted maul has a bell for a head, which rings faintly on every hit. A slowly rotating sun-halo sits behind the head. The gauge bar turns gold-crimson.

---

## 3. New mechanics (one per path)

### Vigil (Lanternkeeper only, unlocked at Lv3)

- **Trigger:** when a boss or elite **telegraphs** a big move, a lantern icon appears over the cleric, linked by a dotted amber line to the boss's telegraph icon.
- **Effect:** at the **start of the round the telegraphed move resolves**, before any foe acts, the cleric's path skill fires immediately. Its gauge is set to full, and the `hurt` condition is ignored.
- **Limit:** once per telegraph. The cleric's own gauge then resets as normal.
- **Ultimate interaction:** a Vigil cast counts as 2 toward the ultimate gauge. The first boss nuke therefore readies Night of a Thousand Lanterns as a recovery wave.
- **Readability:** the player always sees *why* the cleric cast: the lantern-to-telegraph line flashes on the cast.

### Brand (Sunbrand only)

| Rule | Detail |
|---|---|
| Duration | 2–3 rounds per source. |
| Stacking | Does not stack. Reapplying refreshes to the longer duration, max 3. |
| Effect 1 | Any **healing the branded foe receives is inverted into damage** of the same amount. This ignores armor and shield. |
| Effect 2 | Summons created by a branded foe arrive branded for 1 round. |
| Bosses | Inversion works at 50% (the rest of the heal is simply cancelled). Summon branding still applies. |
| On screen | A gold sun-seal floats over the foe's head with a round counter. When an inversion happens, gold "−" numbers pop with a cracked-seal sound in place of green "+" numbers. |

**Opened monster blocks used (not counted as new):**
- **mark**: foe takes +20% damage.
- **drain_charge**: empties a foe's gauge. On bosses it only removes 2 charge, so it delays but never cancels a telegraph by more than about one action.
- **burn**: % maxHP, ignores armor + shield. Capped at 3% on bosses.
- **surge**: +% ATK for N rounds.

### Counterplay and balance notes

- **Sunbrand needs care:** a Sunbrand team must handle poisoners with other tools (cleansing tiles, fast kills) and must position against telegraphs. Neither path is a strict upgrade.
- **Lanternkeeper still progresses:** it wins lap after lap by never losing, but gate fights against healer/summoner bosses get long. A Windrunner or Hexweaver must carry the damage.
- **Duplicate clerics:** two clerics on the team share the path, since the choice is per class. Vigil fires for each cleric. Brand refreshes rather than stacking, so double-Sunbrand doesn't snowball.
- **Value parity:**
  - Lanternkeeper's ultimate is about 84% "effective HP" for the team, once per fight.
  - Sunbrand's ultimate is about 182% ATK to all, plus burn, plus a 35% heal.
  - Both land at roughly 2 casts in, around round 10–12.

---

## 4. Choice-card tips

| Path | Pick this if… |
|---|---|
| **Lanternkeeper** | **EN:** Pick this if boss nukes or poison keep wiping you; your light arrives *before* the blow. **TH:** เลือกสายนี้ถ้าทีมคุณมักล้มเพราะท่าใหญ่ของบอสหรือพิษ แสงตะเกียงของคุณจะไปถึงก่อนการโจมตีเสมอ |
| **Sunbrand** | **EN:** Pick this if healers and summoners drag fights out; brand them, and their own healing burns them. **TH:** เลือกสายนี้ถ้าศัตรูสายฮีลหรือสายอัญเชิญทำให้การต่อสู้ยืดเยื้อ ประทับตราใส่พวกมัน แล้วการรักษาของพวกมันจะกลายเป็นดาบแทงตัวเอง |
