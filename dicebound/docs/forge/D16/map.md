# The Sunken Wager: Endgame Map Design

## 1. Place-Name Options

| # | Name | One-line fantasy |
|---|------|------------------|
| 1 | **The Sunken Wager** | A gamblers' city bet against the dawn, lost, and sank into the fire below, where its lord still keeps every losing throw. |
| 2 | **Gloamhearth** | The great hearth that warms the world from underneath, tended by those who never found their way home. |
| 3 | **The Ember Ledger** | A vault-realm where every unpaid debt glows as a living coal on an endless page. |
| 4 | **Lowmarrow Forge** | Chains for the restless are hammered here on anvils of black glass. |
| 5 | **Ashfall Court** | A throne-city where ash drifts down like snow and every subject bows to the lord below. |

**Pick: The Sunken Wager.** It is dice-themed, original, and clearly not a difficulty name. It also sets up the signature mechanic: you borrow luck from the realm, and the realm collects. In UI, the subtitle reads *"The Realm Below."* The final boss is referred to as **the Lord Below** until the boss document names him.

---

## 2. Signature Mechanic: **Ember Debt**

The realm offers to bend your dice, and every favour is written down as a glowing coal.

### Rules
- **Debt Meter:** 0–10 coals, shown on the HUD and on the gate icon. The coals glow brighter as Debt rises.
- **Before rolling**, you may take a **Loaded Throw**: roll 2 dice and choose one. Cost: **+1 Debt**.
- **After rolling**, you may **Nudge** the result ±1 (minimum 1, maximum 6). Cost: **+1 Debt**.
- You may do both on the same turn (+2 Debt). You cannot bargain at all while at 10 Debt.

### The reward: Greed
- Every tile reward on this lap gains **+8% per Debt**, up to **+80% at 10 Debt**.
- Greed applies to gold, XP, heal amounts and vault gold.
- It does **not** apply to shop discounts, Pyre Shrine payments or relic counts.

### The risk: the Collection at each gate
- Gate monsters gain **+5% HP and +5% ATK per Debt**. At 10 Debt that is +50%.
- **At 5+ Debt**, the gate gains the affix **Collector's Due**. Every 4th enemy attack applies 1 Burn to the hero with the highest charge. This uses the existing **burn** block.
- **At 10 Debt**, all gate enemies start with **Empower** (existing block, +20% ATK for 3 turns).
- **After you win a gate**, Debt halves, rounded down. **If you lose a gate**, Debt does not drop.
- **Overdue:** if a lap starts at 8+ Debt, 2 random tiles turn **Ashen** for that lap (see Tiles).
- **Final gate (lap 10):** Debt never halves before it, and it also applies to every heart-rematch guardian.

### Counterplay and readability
- Debt is fully visible at all times.
- The gate icon previews the exact bonus, for example *"Gate: +35% HP/ATK, Collector's Due."*
- You can pay Debt down at Pyre Shrines.
- Cleric **cleanse** removes Collector's Due burns.
- Knight **taunt** pulls the extra attacks away from high-charge heroes.

### Intended exploit and how it hurts
- **The exploit:** max out Debt, use Greed to farm +80% gold from shops, vaults and gold tiles, then buy the Debt back at a Shrine before the gate.
- **The fix:**
  - The Shrine price scales at **15 gold + 5 × lap number per Debt**. On lap 8 that is 55 gold per coal.
  - The Shrine clears at most **3 Debt per visit**.
  - Greed does not apply to Shrine gold.
  - Halving means high Debt bleeds into the next lap, so ten coals become five coals plus Collector's Due on the next gate too.
- **Net effect:** farming is profitable early (laps 1–4) and a trap late. That is exactly the decision we want.

### Engine reuse
The gate scaling is a stat multiplier, and Collector's Due is an elite affix built from existing burn. Only the meter, the two bargain actions and the Greed multiplier are NEW.

---

## 3. New Tile Types

### Pyre Shrine (×2 per board)
Choose one option:
- **Pay:** clear up to 3 Debt at the lap-scaled price.
- **Offer Blood:** clear 2 Debt for free. Your highest-HP hero starts the next fight at **70% HP**. A shrine icon marks that hero on the party bar.
- **Stoke:** gain +2 Debt and receive one random **upgrade** immediately.

Counterplay note: Offer Blood is safe if your cleric heals on the first turn.

### Brimstone Vent (×2) — readable hazard
- Each vent shows a **2 → 1 → ERUPT** countdown that advances every turn, then resets.
- **Landing on a vent while it shows ERUPT:** gain 40 gold (Greed applies). Your front 2 heroes start the next battle with **2 Burn** (existing block).
- **Landing at any other time:** gain 15 gold, no burn.
- Counterplay: you can see the countdown, so Nudge or Load to hit or dodge the eruption deliberately.

### Captive Ember (×1)
A trapped soul in a lantern. Choose one option:
- **Free it:** a **Shade Ally** joins for the next **2 fights**. It is a temporary 7th slot with 40% of your strongest hero's HP/ATK and no ultimate. It fades with a thank-you line.
- **Sell it:** gain 60 gold and +1 Debt. The lantern dims on the board for the rest of the run, a small visible guilt cue.

### Ashen Tile (converted, not placed)
- Created only by **Overdue**. The tile greys out, with drifting ash, when the lap starts.
- Landing on it does nothing and gives **–1 step on your next roll**.
- Counterplay: Ashen tiles are visible from the start of the lap, so route around them with Nudge, which costs Debt. That cost is the point.
- This reuses the Frostcrust "dust" tile-state code with a new skin.

### Board composition (24 tiles)

| Tile | Count |
|------|-------|
| Start | 1 |
| Gold | 4 |
| Shop | 2 |
| Recruit | 2 |
| Campfire | 1 (other maps have 2; scarcity is part of the realm) |
| Vault | 1 |
| Trap | 2 |
| Ambush | 3 |
| Gamble | 1 |
| Upgrade | 2 |
| Pyre Shrine | 2 |
| Brimstone Vent | 2 |
| Captive Ember | 1 |

---

## 4. Lap Structure (Normal, 10 Laps)

### The +50% rule
- **Every monster on this map** gets base **HP ×1.5 and ATK ×1.5**. This covers waves, ambushes, elites, mini-bosses, the boss and the rematch guardians.
- Charge speed, Shield and status-stack counts are **unchanged**, so the threat stays readable rather than faster.
- **Stacking order:** `final = base × 1.5 (realm) × difficulty multiplier × (1 + 0.05 × Debt, gates only)`. Elite affixes are applied after this.
- **UI:** a small coal badge on every monster portrait, with the tooltip *"Realm Below: +50% HP/ATK."*

### Gate schedule

| Lap | Gate | Notes |
|-----|------|-------|
| 1 | Elite (1 affix) | Teaches burn and mark |
| 2 | Elite (1 affix) | — |
| 3 | **Mini-boss: Twin Cinderhounds** | A pair. When one falls, the other **enrages** (existing). Counterplay: split damage evenly. |
| 4 | Elite (2 affixes) | — |
| 5 | Elite (2 affixes) | Adds **drain_charge** casters |
| 6 | **Mini-boss: The Chain-Scribe** | Uses **windup → special**: "Writes a Debt" adds +1 Debt to your meter unless interrupted within the 2-turn windup. Counterplay: burst it during the windup; a Frost Chill extends the windup by 1 turn. |
| 7 | Elite (2 affixes) | Adds **reorder** and **ward** |
| 8 | Elite (3 affixes) | — |
| 9 | **Mini-boss: Marrowgate Warden** | **summon** (2 Ash Imps per windup) plus **ward** on summons. Counterplay: AoE (Cinderseer Scorch, Thunderwright chains) clears imps; prioritise the Warden when its ward drops. |
| 10 | **FINAL: the Lord Below** (two forms) | Debt applies. Each remaining heart buys a rematch against the **Ember Guardian**, which gains **+15% HP/ATK per retry** on top of the realm and Debt scaling. |

The infernal monster roster will be specified in its own document. This map uses only existing blocks so far: burn, blast, mark, drain_charge, summon, ward, enrage, reorder.

### Hard and Hell
The structure stretches proportionally, with the final boss always on the last lap:
- **Hard (15 laps):** mini-bosses on laps 4, 9 and 14.
- **Hell (20 laps):** mini-bosses on laps 5, 10, 15 and 19.
- **Elite affixes:** +1 affix every 4 laps after lap 4.

---

## 5. Richer Rewards

| Reward | Other maps | The Sunken Wager |
|--------|------------|------------------|
| Base tile gold | ×1.0 | **×1.4** (before Greed) |
| Bone chips per run | ×1 | **×2**, plus **+5 per mini-boss** |
| Elite gate relic choice | pick 1 of 2 | **pick 1 of 3** |
| Mini-boss drop | 1 relic | **1 relic + 1 upgrade** |
| First clear (any difficulty) | — | Unique relic + cosmetics (below) |

### Unique relic: Ashbound Die
- **On this map:** your first Nudge each lap costs **0 Debt**.
- **On other maps:** once per lap, you may Nudge ±1 for free.
- This is intentionally small: a quality-of-life prize, not a power spike.

### Cosmetics
- **First clear:** the **Ember-Crowned Pawn** skin and the **Obsidian Dice** roll skin (black dice with glowing coal pips).
- **Clear on Hell:** the title **"Paid in Full."**
- **Achievement — *Clean Ledger*:** defeat the Lord Below with **0 Debt** at the final gate.

### Unlock condition text
> **Locked — The Sunken Wager**
> *"Win a run on every other map — Classic, Gale Road, Cinderfrost Deeps and Ebbing Reach — and the way down will open."*
> Progress: ☐ Classic ☐ Gale Road ☐ Cinderfrost Deeps ☐ Ebbing Reach

---

## 6. First-Time Intro Card

> ### **The Sunken Wager**
> *Down here, the dice will bend for you — every favour costs a coal.*
> *The Lord Below keeps the ledger. Mind what you owe when you reach his gate.*

---

## NEW Engine Features Required

1. **Debt Meter (0–10).** A HUD resource with gate-icon preview text. *Note: a per-run integer on the run state, rendered as coal pips.*
2. **Loaded Throw action.** *Note: roll 2 d6, show both, the player picks one, +1 Debt; disabled at 10.*
3. **Nudge action.** *Note: post-roll ±1 clamp to 1–6, +1 Debt; must hook before the movement resolves.*
4. **Greed reward multiplier.** *Note: multiply tile reward outputs by (1 + 0.08 × Debt), with a whitelist of affected reward types.*
5. **Debt gate scaling and lap-end halving.** *Note: apply the multiplier when spawning gate monsters; floor(Debt / 2) on a gate win, skipped on a loss and before lap 10.*
6. **Collector's Due affix.** *Note: a new elite affix entry that reuses burn; trigger every 4th enemy attack, targeting the highest-charge hero.*
7. **Overdue → Ashen tile conversion.** *Note: reuse the Frostcrust tile-state system with a new "ashen" state (no effect, –1 next roll).*
8. **Pyre Shrine tile.** *Note: a 3-option tile menu; payment cost = 15 + 5 × lap; Offer Blood sets the next-fight start HP to 70%.*
9. **Brimstone Vent tile with visible countdown.** *Note: a per-tile counter (2, 1, ERUPT) advanced each turn, with a badge rendered on the tile.*
10. **Captive Ember / Shade Ally.** *Note: a temporary hero-side summon in a 7th slot with a fight-count expiry; adapt the existing monster summon code for the hero team.*
11. **Chain-Scribe "Write a Debt" special.** *Note: a boss special whose effect modifies run state (+1 Debt), cancelled if the caster is interrupted during windup.*
12. **Map-wide monster stat multiplier (×1.5).** *Note: a map-config field applied at monster spawn, before difficulty, plus a portrait badge.*
13. **Rematch guardian Debt inheritance.** *Note: rematch spawns read the current Debt and add +15% per retry.*
14. **Map unlock gate.** *Note: a check of per-map win flags on the profile, plus a progress checklist UI.*
15. **Reward modifiers.** *Note: map-config multipliers for gold and bone chips, and relic choice count 3 on elite gates.*
16. **Ashbound Die relic, cosmetics, title and achievement.** *Note: the relic hooks into the Nudge cost; the pawn/dice skins, title and Clean Ledger achievement are profile unlocks.*