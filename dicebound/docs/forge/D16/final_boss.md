# Final Boss: The Lord of the Underreach

> **Assumption:** I don't have the map's name or signature mechanic yet, so this design uses a placeholder: map **The Underreach**, mechanic **Tithe Seals**. Each lap, 5 tiles carry a glowing seal. Landing on a sealed tile gives **double the tile's reward** but adds **1 Tithe pip** (max 6). The pips are shown on a ledger icon in the HUD. Each campfire burns away 1 pip. If your doc uses a different mechanic, swap it into ability 1C; the rest of the design stands alone.

---

## 1. Name & Title Options

| # | Name, Title | Feel |
|---|---|---|
| 1 | **Orrund, the Tallyking Below** | A patient, enormous accountant who has counted every step you took. |
| 2 | **Morrowgrave, the Last Roller** | A gambler-lord who wagers the dead and never loses a throw. |
| 3 | **Velloch, Warden of the Sixth Face** | Cold and ceremonial; obsessed with the perfect roll he denies everyone else. |
| 4 | **Gorlunder, the Gilded Maw** | A hungry, gold-swallowing tyrant who eats tribute and asks for more. |
| 5 | **Nhessaline, Lady of the Low Lanterns** | Soft-spoken, candle-crowned, and terrifying because she never raises her voice. |
| 6 | **Ashwick Sorrowhand, the Unpardoning** | A judge of cinders who has never once granted mercy. |

**Recommendation: Orrund, the Tallyking Below.** The name is short, heavy and readable on a pixel UI. "Tallyking" ties directly to dice, steps and the Tithe ledger, so his mechanics feel like his personality.

---

## 2. Look Description (for the artist)

### Form 1: Enthroned
- **Scale and pose:** A giant seated figure filling about 60% of the arena height. He is broad-shouldered and wrapped in layered robes of soot-black and deep oxblood, with stitched hems of dull gold.
- **Throne:** Built from a towering stack of cracked stone dice, their pips glowing faint ember-orange. A few dice at the base are half-sunk in cooling slag.
- **Head:** A long, pale, mask-like face with no visible mouth, only a thin seam. Two small coal-bright eyes sit deep in it. His crown is a ring of **six tall candles**, each flame a different height (1 to 6), which flicker when he telegraphs.
- **Props:**
  - A colossal open **ledger book** rests on one knee, its pages slowly turning by themselves.
  - In the other hand he holds an iron **gavel** with a die-shaped head.
- **Palette:** Black, oxblood, tarnished gold, ember orange. Use a single cool accent (ghost-teal ink in the ledger) so his telegraphs read clearly.
- **Idle animation:** Quill-like fingers tap the ledger, candles breathe, and occasional ash drifts upward.

### Form 2: Unbound
- **Transition:** The throne of dice **collapses and scatters** across the arena floor, and the ledger bursts into teal-and-orange flame. Orrund stands for the first time and is taller than the screen, so the art crops at the shoulders.
- **Body:** The robes have burned away to reveal a frame of **interlocking dark stone plates**, like a die cracked open, with molten pips glowing through the seams.
- **Arms:** He now has **four arms**:
  - Two hold the gavel, now cracked and leaking light.
  - One holds a single huge **obsidian die**.
  - One trails a **chain of burning ledger pages**.
- **Crown:** The candle crown has become a **halo-free ring of six floating flames** orbiting his head. Keep it a ring of fire, not a halo shape. The flames rearrange to show the face he is about to roll.
- **Face:** The mouth-seam is torn open into a glowing slot, like a coin slot or a die's empty pip.
- **Mood:** Less dignified, more furious. Faster idle, heavier footsteps, and embers falling instead of rising.

---

## 3. Mechanics

**Baseline:** Percentages are relative to the Classic final boss. The Underreach's +50% map bonus applies **on top** of these.

### Form 1: Enthroned (HP 110%, ATK 90%)
He is slow and methodical, and the fight is about readable punishment.

**Passive: Court of Cinders.** At 66% and 33% HP he **summons** 2 *Bailiff Imps* (each 8% of boss HP, 30% boss ATK, carrying the **rally** buff).
- *Counterplay:* Archers and Storm mages clear adds quickly. Cleave-focused warriors excel here.

#### 1A. Tally the Roll (dice ability)
- **Read:** In the battle intro, **the die face that brought your pawn onto the gate tile** appears as a giant floating die above the throne, and his candle crown lights to match. That face is fixed for the whole fight. Call it **N**.
- **Windup:** 3.0s. Orrund drags a finger down the ledger while N candles flare.
- **Special:** He strikes **N times** at random heroes.
  - **N = 1:** one strike for **200% ATK** on the front hero.
  - **N = 2–5:** one 200% strike on the front hero, plus **(N−1) strikes of 45% ATK** on random heroes.
  - **N = 6 (Overreach):** six strikes as above, then the ledger slams shut on his own hand. **He is stunned for 4s and takes +25% damage for 6s.**
- **Cooldown:** 14s.
- **Counterplay:**
  - Low faces are one big hit: pre-shield the front hero and position the knight first.
  - Middle faces are many small hits: **ward and shields** absorb each hit separately, so Lanternkeeper clerics shine.
  - A 6 is a gift: save ultimates for the Overreach window, which the HUD flashes as "OVERREACH!"

#### 1B. Gavel of Embers
- **Windup:** 2.5s. The gavel rises and glows, and the front two hero slots get a floor ember outline.
- **Special:** **Blast** on slots 1–2 for **120% ATK**, plus **Burn** dealing 4% of each hero's max HP per second for 4s.
- **Cooldown:** 10s.
- **Counterplay:** Cleric cleanse removes the burn, and knight shield absorbs the blast. Avoid putting two fragile heroes in the front.

#### 1C. Collect the Tithe (map mechanic)
- **Read:** The ledger opens toward the player and shows your **Tithe pip count T** (0–6) in large glowing numerals.
- **Windup:** 4.0s, with a ledger page health bar visible.
- **Special:**
  - **drain_charge:** every hero loses **1 skill charge per 2 pips** (rounded up, max 3).
  - **Empower:** Orrund gains **+6% ATK per pip** for 10s.
  - If T = 0, he instead loses 5% max HP: "Nothing owed? Impossible."
- **Cooldown:** 18s. The first cast comes at 8s into the fight.
- **Counterplay:**
  - Land on fewer seals during the run, or stop at campfires to burn pips. This makes greed on the board a real trade-off.
  - **Tear the Page:** dealing **4% of his max HP during the windup** removes 2 pips from *this cast only*.
  - **NEW:** *Windup damage-threshold.* Implementation: track damage taken during the windup timer, and if it meets the threshold, apply an effect modifier before the special resolves.

### Form 2: Unbound (HP 90%, ATK 125%)
He is fast and aggressive, and the fight becomes a DPS race with clear dodge windows. The transition gives a 3s invulnerable animation, and all burns and debuffs on heroes are cleared as a courtesy.

#### 2A. Loaded Die
- **Windup:** 2.0s. He hurls his obsidian die, it bounces and lands showing a face, and the flame ring echoes the number.
- **Special:** He **marks** the hero in **that line slot** (1 = front).
  - The mark lasts 6s: that hero takes +40% damage, and Orrund's basic attacks target them.
  - If the face is higher than your party size, the die **rolls off the board**, he fumbles, and he loses 1 ultimate pip (if he has one) or 2s of his attack timer.
- **Cooldown:** 9s.
- **Second effect:** At 50% Form 2 HP, he casts **"Reshuffle the Court" once (reorder)**. The hero line shuffles, with a 1.5s dice-cup shake animation beforehand.
- **Counterplay:**
  - Shield or heal the marked slot. The cleric's shield on the marked hero is the key response.
  - Knight taunt **overrides** his basic-attack targeting, though the +40% vulnerability stays on the marked hero.
  - Smaller parties get more fumbles, which makes for an interesting trade-off.

#### 2B. The Sentence
- **Windup:** 5.0s, his biggest telegraph. The cracked gavel rises overhead, the screen dims, and a **crimson die outline** appears under the **hero with the lowest HP%**. The target can change during the windup, and the outline moves visibly.
- **Special:** A single hit for **300% ATK**. If the target ends under 20% HP, they are executed.
- **Cooldown:** 16s.
- **Counterplay:**
  - Top everyone up during the windup so the target shifts to someone healthy.
  - Taunt redirects the hit onto the knight, and knight shield halves it.
  - The cleric's cleanse-plus-heal timing is the intended skill check.

#### 2C. Last Call (enrage)
- **Trigger:** At 25% Form 2 HP, Orrund **enrages**, with a visible ring of six flames spinning fast.
- **Effects:**
  - **+30% attack speed**, plus a **Surge** every 6s: a 1.5s windup (flames flash), then **55% ATK to all heroes**.
  - Ability cooldowns drop by 20%.
- **Counterplay:** This is a burn-down phase. Save ultimates for the 25% mark, or bank Cleric (Lanternkeeper) group shields for each Surge. A Frost Rimeweaver's **Chill** pushes his Surge timer back by 1s per Frozen proc, up to a maximum of 2s per cycle.

---

## 4. Retries (Heart-Bought Rematches)

Each retry is an immediate rematch, and Orrund "amends the ledger." Every retry adds **+15% HP and +15% ATK (stacking)** plus one twist. As a small mercy, the party starts each retry with **+1 ultimate pip** so a loss is never a dead end.

| Retry | Flavour | Twist |
|---|---|---|
| **1: "Amended with Interest"** | Fresh ink scrawls across the ledger; the throne rebuilds with extra dice. | **Tithe interest:** your Tithe count T is treated as **T+1** (max 6) for 1C. Tear the Page now removes **3** pips instead of 2. |
| **2: "Rewritten in Red"** | The candle crown burns teal; the court imps wear iron masks. | **Loaded Tally:** 1A now uses **two dice**: your gate roll *and* a die Orrund rolls in the intro (both shown). He uses the **higher** face for strike count, but Overreach only triggers if **either** die shows 6. Bailiff Imps gain **ward** (absorbs 10% of their HP). |
| **3+: "Final Audit"** (only if extra hearts exist from relics) | The throne never rebuilds. He begins standing, half-unbound. | **Form 1 starts at 60% HP**, but Form 2 opens by immediately casting **The Sentence** (5s windup, full telegraph). Counterplay: pre-shield and keep the party healthy at the transition. |

---

## 5. Battle Lines (12 words max)

| Moment | Line |
|---|---|
| **Intro** | "Sit, little pawns. Every roll you made is written here." |
| **Form change** | "The throne was mercy. Now I settle accounts myself." |
| **Retry 1** | "Back again? I've added interest to what you owe." |
| **Retry 2** | "Your luck grows thin as paper. And I keep paper." |
| **Defeat (party loses)** | "Ledger closed. Your names belong to me now." |
| **Victory (boss falls)** | "Unwritten... by a handful of dice. Remarkable." |

---

## 6. First-Kill Rewards

### Title
**"Ledgerbreaker"** is shown on the profile and the run summary screen. A rare variant, **"Debt-Free Ledgerbreaker"**, is awarded for winning with **0 Tithe pips** at the final gate.

### Cosmetics
- **Unwritten Crown pawn skin:** The pawn wears a tiny ring of six candles, and its trail drops faint ember pips on each step.
- **Obsidian Tally dice skin:** Black stone dice with glowing orange pips. A roll of 6 briefly flares the candle crown icon in the HUD.
- **Board border (Underreach only):** Scorched ledger pages frame the board after the first kill.

### Relic (added to the relic pool on all maps)
**Tallyking's Quill**, Legendary.
- **At each gate fight,** the party gains **+2% ATK per pip** on the die face that brought you to the gate. A 1 gives +2%; a 6 gives +12%.
- **Once per run,** before rolling, you may **choose the face of your next roll**. The quill visibly writes the number, so it stays readable.
- **Drawback:** Using the choice adds **+1 Tithe pip** on the Underreach, or costs **15 gold** on other maps.

This makes a satisfying echo of the boss's own mechanic. The power spike is modest, and the once-per-run choice creates big, memorable moments, such as landing exactly on the vault or engineering a 6 into the final gate.