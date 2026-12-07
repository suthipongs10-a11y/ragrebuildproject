# DICEBOUND: Fortune Spirits (Roll-Combo Cut-ins)

## 1. Core Rules

- **The show plays on every combo.** Every TRIPLE or STRAIGHT gets the slot-line presentation: chasing board lights, a slam word, and a coin burst. The **spirit** is the rarer second beat that sometimes follows.
- **Separate random stream.** Spirit checks use their own seeded stream, `rng.spirit`. Adding or removing spirits never shifts any other roll, so balance A/B runs stay comparable.
- **One spirit per combo, chosen by priority.** Priority is jackpot, then triple, then straight. A 6-6-6 never also counts as a plain triple.
- **Offers and picks.** A spirit offers 3 blessings (4 for the jackpot) through the existing gift phase. The player picks 1. Blessings are drawn without replacement from that spirit's pool.

## 2. The Spirits

### spirit_triple
- **Candidates:** Tumblewick, Lady Threefold, Moggin Threelamp. **Pick: Moggin Threelamp** (TH: ม็อกกิน สามตะเกียง)
- **Personality:** A round, sleepy lantern-cat who wakes up grinning whenever three lights match.
- **Arrival line:** "Three lamps lit! Make your wish." / "สามตะเกียงสว่างแล้ว! ขอพรเลย"
- **Appearance:** 45% base, +2% per lap. Pity adds +15% per triple without a spirit. Cap 90%. Pity resets on appearance.

### spirit_straight
- **Candidates:** Stairwhisk, Pip Upandown, Laddermere. **Pick: Laddermere** (TH: แลดเดอร์เมียร์)
- **Personality:** A brisk ribbon-heron who loves paths, momentum and a tidy staircase of numbers.
- **Arrival line:** "Step by step, the road opens!" / "ก้าวทีละขั้น ทางก็เปิดออก!"
- **Appearance:** 35% base, +2% per lap. Pity adds +12% per miss. Cap 85%. This is lower than the triple because straights are more common (8/216 vs 6/216) and keep their shield.

### spirit_jackpot
- **Candidates:** Old Crown Sixpenny, The Gilded Hush, Auntie Sixfold. **Pick: Auntie Sixfold** (TH: ป้าหกทบ)
- **Personality:** A towering, cackling coin-dragon auntie who pays out loud and pinches cheeks.
- **Arrival line:** "Six, six, six! Auntie pays in full!" / "หก หก หก! ป้าจ่ายเต็มที่!"
- **Appearance:** Always appears (100%) on a natural 6-6-6. No pity counter.

## 3. Blessing Pools

Values are listed as laps **1-3 / 4-6 / 7-10**.

### Moggin Threelamp (luck and dice)

| id | Blessing | Values |
|---|---|---|
| mt_gold | Gold | 30 / 45 / 60 |
| mt_force | Force dice | 1 / 1 / 2 |
| mt_reroll | Banked free rerolls | 2 / 3 / 3 |
| mt_skill | Skill level to a class (seeded among owned classes; class shown on card) | +1 / +1 / +2 |
| mt_item | Item drop | advanced / rare / rare |
| mt_tile | Tile upgrade (seeded, owned tiles below star 3) | 1 / 1 / 2 |
| mt_face | Special die face | gold / double / crown |
| mt_xp | Team xp | 40 / 80 / 120 |

### Laddermere (path, motion, protection)

| id | Blessing | Values |
|---|---|---|
| lm_nudge | Nudges | 1 / 2 / 2 |
| lm_heal | Team heal % max HP | 25 / 35 / 45 |
| lm_xp | Team xp | 30 / 60 / 100 |
| lm_dust | Dust (seeded kind) | 20 / 35 / 50 |
| lm_face | Special die face | warp / warp / star |
| lm_tile | Tile upgrade | 1 / 1 / 2 |
| lm_reroll | Banked free rerolls | 2 / 2 / 3 |

### Auntie Sixfold (grand)

The jackpot pot pays out first, always: **50% / 60% / 75%** of the pot. Then the player picks 1 of 4 offered blessings:

| id | Blessing | Values |
|---|---|---|
| as_relic | Relic | 1 / 1 / 1 |
| as_item | Item drop | legendary / legendary / mythic |
| as_heart | Heart (if at max 3: gold instead) | 1 / 1 / 1 (fallback 80 / 100 / 120 gold) |
| as_crown | Crown die face | 1 / 1 / 1 |
| as_tiles | Tile upgrades | 2 / 3 / 3 |
| as_force | Force dice | 2 / 3 / 3 |
| as_charm | Charm | 1 / 1 / 1 |
| as_skill | +1 skill level to N classes (seeded) | 1 / 2 / 2 |

## 4. What the Existing Payouts Become

- **TRIPLE.** Always pays +20 gold.
  - Without a spirit, it also grants the random +1 class skill level, unchanged from today.
  - With a spirit, the random skill level is **replaced** by Moggin's gift. The gift is chosen rather than random, so it is better, but it is not stacked on top of the skill level.
- **STRAIGHT.** Always keeps the 12% max-HP team shield, because it is the combat-visible payoff. Laddermere's gift is added on top; this is affordable because the pool is mid-weight and the chance is lower.
- **6-6-6.** Pays the triple's +20 gold, the pot share and Auntie's gift. It does **not** also grant the random skill level.
- **Charmed pair-as-triple.** Gets the full triple payout (+20 gold and the random skill level) plus a small light show. It gets **no spirit** and pity does not change. The charm stays good but does not farm spirits.

## 5. Chasing Combos Without Trivialising Them

Each combo records how its **final die** was produced, and that sets the spirit chance multiplier:

| Final die | Combo payout | Spirit chance | Pity |
|---|---|---|---|
| Natural roll or reroll | full | ×1.0 | normal |
| Nudged | full | ×0.6 | +half |
| Force die | full | ×0.25 | no change |

**Force-completed 6-6-6:** the pot share is halved, and the result is treated as a triple for spirit purposes (Moggin at ×0.25), not Auntie. A force die can therefore never guarantee the jackpot.

**How skill is rewarded:**
- Rerolls are the honest chase tool, so they keep the full chance.
- Nudges are a clever but cheaper tool, so they get a partial chance.
- Pity rewards persistence across dry streaks.
- The HUD shows a "line forming" glow on the last two dice whenever a pair or a 2-step run is live. Players can see the chase and spend rerolls deliberately.
- A combo-hunting player should see a spirit roughly every 1.5-2 laps. A casual player sees one roughly every 3 laps.

## 6. Sim Events

All events are JSON-serialisable and emitted in this order:

- `ComboResolved {kind: "pair"|"triple"|"straight"|"jackpot", dice: int[3], direction: "up"|"down"|null, completedBy: "roll"|"reroll"|"nudge"|"force", charmed: bool, gold: int, shieldPct: number|null, skillClass: string|null}`
- `ComboFanfare {kind, intensity: 1|2|3, lap}` is a pure view cue for chasing lights, the slam word and coins. Intensity is 1 for pair, 2 for triple or straight, 3 for jackpot.
- `SpiritCheck {spiritId, baseChance, lapBonus, pityBonus, multiplier, finalChance, roll, appeared: bool, pityAfter: int}`
- `SpiritArrived {spiritId, lineKey, lap}` triggers the cut-in. `lineKey` maps to the EN/TH strings.
- `JackpotPaid {amount, share, potBefore, potAfter}`
- `GiftOffered {source: spiritId, options: [{blessingId, grants}], picks: 1}` (existing event, new `source` field)
- `SpiritBlessingGranted {spiritId, blessingId, grants: [{type, value}]}`
- `SpiritDeparted {spiritId}`

## 7. JSON

```json
{
  "fortuneSpirits": {
    "rngStream": "spirit",
    "bands": [[1,3],[4,6],[7,10]],
    "completedByMultiplier": { "roll": 1.0, "reroll": 1.0, "nudge": 0.6, "force": 0.25 },
    "pityGainOnNudge": 0.5,
    "pityGainOnForce": 0.0,
    "charmedPairSpawnsSpirit": false,
    "comboPayouts": {
      "triple": { "gold": 20, "randomSkillLevel": 1, "skillReplacedBySpirit": true },
      "straight": { "shieldPctMaxHp": 12 },
      "jackpot": { "gold": 20, "randomSkillLevel": 0 }
    },
    "spirits": {
      "spirit_triple": {
        "nameKey": "spirit.triple.name", "lineKey": "spirit.triple.line",
        "baseChance": 0.45, "perLap": 0.02, "pityStep": 0.15, "cap": 0.90,
        "offerCount": 3, "picks": 1,
        "pool": {
          "mt_gold":   { "type": "gold", "value": [30,45,60] },
          "mt_force":  { "type": "forceDie", "value": [1,1,2] },
          "mt_reroll": { "type": "freeReroll", "value": [2,3,3] },
          "mt_skill":  { "type": "skillLevel", "target": "seededOwnedClass", "value": [1,1,2] },
          "mt_item":   { "type": "item", "rarity": ["advanced","rare","rare"] },
          "mt_tile":   { "type": "tileUpgrade", "value": [1,1,2] },
          "mt_face":   { "type": "dieFace", "face": ["gold","double","crown"] },
          "mt_xp":     { "type": "teamXp", "value": [40,80,120] }
        }
      },
      "spirit_straight": {
        "nameKey": "spirit.straight.name", "lineKey": "spirit.straight.line",
        "baseChance": 0.35, "perLap": 0.02, "pityStep": 0.12, "cap": 0.85,
        "offerCount": 3, "picks": 1,
        "pool": {
          "lm_nudge":  { "type": "nudge", "value": [1,2,2] },
          "lm_heal":   { "type": "teamHealPct", "value": [25,35,45] },
          "lm_xp":     { "type": "teamXp", "value": [30,60,100] },
          "lm_dust":   { "type": "dust", "kind": "seeded", "value": [20,35,50] },
          "lm_face":   { "type": "dieFace", "face": ["warp","warp","star"] },
          "lm_tile":   { "type": "tileUpgrade", "value": [1,1,2] },
          "lm_reroll": { "type": "freeReroll", "value": [2,2,3] }
        }
      },
      "spirit_jackpot": {
        "nameKey": "spirit.jackpot.name", "lineKey": "spirit.jackpot.line",
        "baseChance": 1.0, "perLap": 0, "pityStep": 0, "cap": 1.0,
        "potShare": [0.50,0.60,0.75], "forcedPotShareMult": 0.5,
        "forcedFallbackSpirit": "spirit_triple",
        "offerCount": 4, "picks": 1,
        "pool": {
          "as_relic": { "type": "relic", "value": [1,1,1] },
          "as_item":  { "type": "item", "rarity": ["legendary","legendary","mythic"] },
          "as_heart": { "type": "heart", "value": [1,1,1], "fullFallbackGold": [80,100,120] },
          "as_crown": { "type": "dieFace", "face": ["crown","crown","crown"] },
          "as_tiles": { "type": "tileUpgrade", "value": [2,3,3] },
          "as_force": { "type": "forceDie", "value": [2,3,3] },
          "as_charm": { "type": "charm", "value": [1,1,1] },
          "as_skill": { "type": "skillLevel", "target": "seededOwnedClasses", "classes": [1,2,2], "value": [1,1,1] }
        }
      }
    }
  }
}
```

## 8. Win-Rate Impact and Tuning

**Estimate for a good bot on map 1 (about 46 turns per run):**

| Source | Expected per run | Spirits per run |
|---|---|---|
| Triples | ~1.6 (with rerolls), ~55% spawn | ~0.9 Moggin |
| Straights | ~2.0, ~45% spawn | ~0.9 Laddermere |
| 6-6-6 | ~0.25 | ~0.25 Auntie |

- **Net effect:** about 1.8 gifts per run. Moggin's gifts mostly replace the random skill level, so the net gain is about **+1.0 to +1.5 win-rate points**, which keeps the run near **64-64.5%**. This is inside the +2 limit.

**Tuning, in order of lever size:**
1. If the bot exceeds +2, lower `baseChance` by 0.05 steps, starting with straight.
2. If the overshoot is late, trim band-3 values: the `mt_skill` 2 and the `as_item` mythic.
3. Lower `pityStep` before touching caps.
4. If players feel spirits are too rare, raise `baseChance` but shrink band-1 values. The spectacle matters more than the reward size.
5. Watch force-die abuse in telemetry. If force-completed combos exceed 30% of all spirit spawns, drop the `force` multiplier to 0.15.

**Validation:**
- Run 10k seeded bot runs with spirits on and off, using the same seeds. The separate rng stream makes this a clean comparison.
- Also run a "combo-greedy" bot that spends every reroll chasing lines. It should gain no more than about 3 points over the baseline bot.

## 9. Text Keys

| Key | EN | TH |
|---|---|---|
| spirit.triple.name | Moggin Threelamp | ม็อกกิน สามตะเกียง |
| spirit.straight.name | Laddermere | แลดเดอร์เมียร์ |
| spirit.jackpot.name | Auntie Sixfold | ป้าหกทบ |
| combo.slam.triple | TRIPLE! | ทริปเปิล! |
| combo.slam.straight | STRAIGHT! | สเตรท! |
| combo.slam.jackpot | JACKPOT! | แจ็กพอต! |

Each blessing also needs `blessing.<id>.name` and `blessing.<id>.desc` keys in EN and TH, with `{value}` placeholders filled from the band.