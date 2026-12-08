# Ashen Abyss (หุบเถ้าอเวจี): Design Decisions

The endgame map, built for a team that got lucky: legendary and mythic gear across the board.
The monsters are tougher, harsher and faster, and the boss most of all.

Sources: Forge drafts in `docs/forge/D16/`. Where a draft disagrees with this file, **this file wins**.
The drafts use working names, so swap them as follows:

| Draft name | Real name |
|---|---|
| The Sunken Wager / The Underhearth / The Underreach | **Ashen Abyss** (th: หุบเถ้าอเวจี) |
| the Lord Below / Ossvane / Lord of the Underreach | **Orrund, the Tallyking Below** (th: ออร์รันด์ ราชาผู้นับแต้ม) |
| Ossvane Unbound / Form 2 Unbound | **Orrund Unbound** (th: ออร์รันด์ ผู้หลุดพันธนาการ) |
| Tithe Seals / Tithe pips | **Ember Debt** (th: หนี้ถ่าน) |

Subtitle: "The Realm Below" (th: แดนเบื้องล่าง).

## 1. Unlock

- The map unlocks after winning a run on **every other map**: Classic, Gale Road, Cinderfrost and Ebbing Reach, each on normal.
  - **New engine work:** `unlockedBy` must accept a list of maps.
- The map-select card shows a progress checklist for those four maps.
- At first only **normal** is offered, as with the other side maps.

## 2. Realm scaling ("tougher, harsher, faster")

| Who | HP | ATK | Speed (chance of an extra action, existing stat) |
|---|---|---|---|
| Every monster on the map: waves, ambushes, elites, mini-bosses | ×1.5 | ×1.5 | +15 |
| Orrund, both forms | ×1.8 | ×1.8 | +20 |

- **Stacking order:** `base × realm × difficulty × (1 + 0.05 × Debt)`, with the Debt term only at gates. Elite affixes apply after that.
- The final-gate retry rule (`rules.finalGateRetry`, +20% per retry) stacks on top.
  - Use it for Orrund's rematches. Drop the drafts' own +15%-per-retry numbers.
- All numbers go in `maps.json`, under a `realm` block on this map. No magic numbers in the sim.
- **View:** a small coal badge on monster portraits, with the tooltip "Realm Below: +50% HP/ATK, faster."

## 3. Ember Debt (หนี้ถ่าน)

The realm lends you luck, and every favour is written down as a coal.

It reuses the existing **nudge** and **reroll** actions (`src/sim/nudge.ts`, `apply.ts`) instead of the drafts' new "Loaded Throw" action.

- **Debt meter:** 0–10, part of the run state. It shows on the HUD as coal pips and on the gate icon.
- **Borrowing:**
  - With no nudges in hand, you may still nudge by taking **+1 Debt**.
  - With no free rerolls left, a reroll can be paid with **+1 Debt** instead of gold.
  - You cannot borrow at 10 Debt.
- **Greed (the reward):** tile gold, vault gold and heal amounts gain **+8% per Debt**.
  - Greed does not apply to shop prices, Pyre Shrine payments or relic counts.
- **The Collection (the risk) at every gate:**
  - Gate monsters gain **+5% HP and +5% ATK per Debt**.
  - At **5+ Debt**, the gate gains **Collector's Due**: every 4th enemy attack applies 1 burn to the hero with the most charge. This is a new elite affix built from the existing burn.
  - At **10 Debt**, gate enemies start with Empower (existing).
  - **After a gate win, Debt halves (rounded down). After a loss, it stays.**
- **Overdue:** if a lap starts at 8+ Debt, 2 random tiles turn **Ashen** for that lap. An Ashen tile has no effect and gives −1 to the next roll. Reuse the Frostcrust dust / Ebbing swept-dry tile-state code.
- **Final gate:** Debt applies to Orrund and to every retry.
- **Readability:**
  - The gate icon always previews the exact bonus, e.g. "Gate: +35% HP/ATK, Collector's Due."
  - Cleric cleanse removes Collector's Due burns.
  - Knight taunt pulls attacks away.
- **The exploit and why it fails:** farming high Greed is profitable early and a trap late, because halving makes Debt bleed into the next gate, and Pyre Shrine prices scale with the lap.

## 4. New tiles

The source is map.md §3.

- **Pyre Shrine ×2.** Choose one:
  - **Pay:** clear up to 3 Debt at `15 + 5 × lap` gold per coal.
  - **Offer Blood:** clear 2 Debt for free; the highest-HP hero starts the next fight at 70% HP.
  - **Stoke:** take +2 Debt and get one upgrade now.
- **Brimstone Vent ×2.**
  - A visible **2 → 1 → ERUPT** countdown, which advances each turn.
  - Landing on ERUPT gives 40 gold (Greed applies), and the front 2 heroes start the next fight with 2 burn.
  - Landing at any other time gives 15 gold.
- **Captive Ember ×1.** The Shade Ally hero summon is **deferred to phase 2**. Until then the tile is a Gamble tile.
- **Board:** 24 tiles, using map.md's board composition table. There is only 1 campfire; scarcity is part of the realm.

## 5. Gates and bosses (normal)

Mid-run foes come from **minibosses.md**, which is the detailed set. map.md's Twin Cinderhounds, Chain-Scribe and Marrowgate Warden are **not used**.
The Chain-Scribe's "Writes a Debt" idea is a phase 2 stretch.

| Lap | Gate |
|---|---|
| 3 | Elite: **Old Tollclapper** (charge timing) |
| 4 | Mini-boss: **The Kiln-Jailer** (sustained damage, Heat Gauge) |
| 6 | Elite: **Sir Turnabout** (hero line order) |
| 7 | Mini-boss: **Mother Gutterwick** (healing and cleansing) |
| last | **Orrund**, two forms (final_boss.md §3) |
| other laps | Normal elite pool, using the Ashen roster from monsters.md |

- minibosses.md already includes the +50% in its numbers.
  - When moving those numbers into JSON, **divide them back out** so the realm multiplier is applied only once.

Orrund changes from final_boss.md:

- **1C "Collect the Debt"** (replaces "Collect the Tithe"). It reads the Debt meter D (0–10):
  - **Charge drain:** every hero loses 1 charge per 3 Debt, rounded up, max 3.
  - **Empower:** Orrund gains +4% ATK per Debt for 10s.
  - **D = 0:** he instead loses 5% of his max HP ("Nothing owed? Impossible.").
  - **Tear the Page:** dealing 4% of his max HP during the windup ignores 3 Debt for this cast.
- **Retries:**
  - Use the shared retry rule. The drafts' named retry twists ("Amended with Interest", "Rewritten in Red", "Final Audit") are a phase 2 stretch.
  - The party starts each retry with +1 ultimate pip, as final_boss.md §4 says.
- 1A "Tally the Roll", 1B, 2A, 2B and 2C stay as written.
- Time-based numbers (seconds) must be mapped onto the sim's round and charge model by the sim agent.
  - Keep the *order* of the threats and their counterplay. The exact timings are not a rule.

## 6. Rewards

| | Other maps | Ashen Abyss |
|---|---|---|
| Tile gold | ×1.0 | ×1.4 (before Greed) |
| Bone chips per run | ×1 | ×2, plus 5 per mini-boss |
| Elite gate relic choice | 1 of 2 | 1 of 3 |
| Mini-boss drop | 1 relic | 1 relic + 1 upgrade |

**First clear:**

- **Relic: Ashbound Die.** On this map, the first borrowed nudge each lap costs no Debt. On other maps, it gives one free nudge per lap.
- Cosmetics (the pawn skin and dice skin), the Hell title and the "Clean Ledger" achievement come later, with the Steam work.

## 7. Balance targets (geared bots)

Use the balance runner with bots that start with legendary/mythic gear:

- **Geared smart bot, normal:** about 40–50% win rate.
- **Ungeared smart bot, normal:** below 15%. This map is for lucky, fully geared teams.
- **Every path stays within ±8 points of the others.**

## 8. Build order

1. **Sim, phase 1 (Opus):**
   - the map entry and list unlock;
   - realm scaling, including speed;
   - Ember Debt: borrowing, Greed, the Collection, halving and Overdue;
   - Pyre Shrine and Brimstone Vent;
   - rewards.

   Use existing monsters as placeholders. Write the tests first.
2. **Sim, phase 2 (Opus):**
   - the Ashen roster from monsters.md;
   - the four gate foes;
   - Orrund's two forms;
   - the Captive Ember Shade Ally.
3. **View (Sonnet):** Debt pips, the gate preview text, new tiles, the coal badge and the unlock checklist, with fallbacks until art lands.
4. **Art:** packs A → B → C from art_list.md, requested as `ART_REQUEST_17` and onward.
5. **Balance** with geared bots, then deploy.
