# DICEBOUND: Moving Bounty

## 1. Name

| Candidate | Flavour |
|---|---|
| **Gadabout Purse** | A fat little coin-purse with feet. It never stays put and pays whoever catches it standing still. |
| Foxfire Lantern | A stolen lantern that hops tile to tile, leaving warm sparks where it lands. |
| The Loose Crown | A runaway crown hunting for a head and paying for the privilege. |

**Pick: Gadabout Purse.** It reads as "money" at a glance, its personality animates well, and it translates cleanly (TH: กระเป๋าเงินเร่ร่อน).

## 2. Rules

**Start.** On run start, the sim places the purse using the relocation rule, measured from the Gate (tile 0).

**Relocation (seeded `rng.bounty`).**
- Pick a forward ring distance uniformly from **4–9** tiles ahead of the pawn.
- Invalid targets are the Gate, the pawn's own tile, frozen tiles and currently submerged shoals. If the pick is invalid, step forward to the next valid tile.

**Why 4–9.**
- Distances 4–6 are reachable next roll but need one specific face (about 1/6). Rerolls and nudges then feel like real choices.
- Distances 7–9 need two turns, which encourages planning (sitting 1–3 tiles short).
- Never placing it at 1–3 avoids gimme claims right after relocating.

**Claim.**
- The pawn's final resting tile of the move phase equals the purse tile. Final resting tile includes the Gale wind push.
- Passing over it does nothing.
- The landed tile still fires normally.
- Crit (6) does **not** double the purse. Otherwise distance-6 placements would be a jackpot.

**Reward by lap:**

| Lap | Gold | Dust | Extra |
|---|---|---|---|
| 1 | 10 | 0 | none |
| 2 | 14 | 1 | none |
| 3 | 18 | 2 | +1 free reroll (this lap) |
| 4+ | 22 | 3 | +1 rarity step on next drop |

**Growth.**
- Each turn the purse is not claimed, it gains 1 stack: +3 gold per stack, max 4 stacks.
- At max stacks it also adds +1 rarity step.

**Expiry.** If unclaimed for 7 turns, it relocates with stacks reset. This prevents a "stuck behind the pawn" dead state.

## 3. Force dice

Force dice remain allowed, but a force-die claim **tarnishes** the purse:
- Gold and dust pay at 50%.
- The reroll and rarity rewards are dropped.
- Stacks reset as usual.

Rerolls, nudges and paid rerolls pay in full, because their limited charges or gold cost already is the price. This keeps force dice a valid fallback without making them the dominant purse key.

## 4. Maps

- **Cinderfrost.** The purse is never placed on a frozen tile. If its tile freezes at lap start, it slides forward to the next valid tile (event reason `freeze`). Molten tiles are valid targets. The tile doubles but the purse does not, which still makes a tempting stacked landing.
- **Ebbing Reach.** When a tide submerges the purse's shoal, it drifts forward to the next dry tile (reason `tide`). A tide sweep that moves the pawn onto the purse does **not** claim, because only the move phase claims.
- **Gale Road.** Wind is part of the move phase, so a wind push ending on the purse claims it. This is readable because the running light already shows the pushed path. A push off the purse means no claim.

## 5. What the player sees

- **On the tile:** the bobbing purse shows its gold value and a stack pips row, plus a small badge with the exact face needed ("4").
- **While the light runs:** the light flares gold as it crosses the purse. If it will stop there, the purse jumps excitedly.
- **In reach of the pending roll:**
  - The die halo gains a gold rim.
  - The faces that claim it glow on the badge.
  - A dashed ring appears if a nudge would reach it.
- **On claim:** the purse bursts and coins arc into the gold counter, with a "CAUGHT!" stamp. A tarnished claim shows grey coins and a "Tarnished" stamp.
- **On relocate:** the purse scurries tile by tile to its new spot, leaving footprints, so the direction is always visible.

## 6. Sim events

```
BountyPlaced   { tile, fromTile|null, reason: "start"|"claim"|"expire"|"freeze"|"tide", stacks:0, reward }
BountyGrew     { tile, stacks, reward }
BountyReach    { tile, claimFaces:[int], nudgeFaces:[int], forceable:bool }   // emitted after each roll/reroll
BountyClaimed  { tile, lap, via: "roll"|"reroll"|"nudge"|"paidReroll"|"force"|"wind", tarnished:bool,
                 reward:{ gold, dust, rerolls, raritySteps } }
```

`reward` is the full resolved object, so the view never computes numbers.

## 7. JSON

```json
"bounty": {
  "enabled": true,
  "placeMinDist": 4,
  "placeMaxDist": 9,
  "excludeGate": true,
  "excludeFrozen": true,
  "excludeSubmerged": true,
  "critDoubles": false,
  "passOverEffect": "none",
  "expireTurns": 7,
  "growth": { "goldPerStack": 3, "maxStacks": 4, "rarityAtMax": 1 },
  "byLap": [
    { "lap": 1, "gold": 10, "dust": 0, "rerolls": 0, "raritySteps": 0 },
    { "lap": 2, "gold": 14, "dust": 1, "rerolls": 0, "raritySteps": 0 },
    { "lap": 3, "gold": 18, "dust": 2, "rerolls": 1, "raritySteps": 0 },
    { "lap": 4, "gold": 22, "dust": 3, "rerolls": 0, "raritySteps": 1 }
  ],
  "force": { "goldMult": 0.5, "dustMult": 0.5, "keepRerolls": false, "keepRarity": false },
  "windClaims": true,
  "tideSweepClaims": false,
  "relocateOn": ["freeze", "tide"],
  "text": { "name": "bounty.name", "caught": "bounty.caught", "tarnished": "bounty.tarnished", "needs": "bounty.needs" }
}
```

Text keys resolve to EN and TH string tables.

## 8. Win rate and tuning

**Expected effect.**
- Roughly 1–1.4 claims per lap with average play, which is about 15–25 gold per lap. That is close to one extra shop item every two laps.
- Target: **+3 to +5 percentage points** win rate overall, with most of the gain going to skilled players who bank nudges for it.

**Tuning order:**
1. `byLap.gold` (main lever).
2. `placeMinDist`/`placeMaxDist` (claim frequency).
3. `growth.goldPerStack` (comeback pressure).
4. `force.goldMult`.

**Telemetry to log in seeded sims:**
- Claims per lap.
- Claim method mix (if force exceeds 30% of claims, cut `force.goldMult`).
- Gold share from the purse (keep it at or below 20% of total gold).

## Variants

**SIMPLE (ship first).**
- Gold and dust only: no reroll, no rarity.
- Growth, expiry and the force tarnish all stay.
- Map handling is limited to skipping frozen and submerged tiles at placement, plus the slide on freeze or tide.
- Events: Placed, Grew, Claimed (BountyReach is still emitted for the badge glow).

**SPICY (later).**
- **Skittish:** at max stacks, the purse shows an arrow and hops 1 tile forward at each turn end. It is telegraphed one turn ahead.
- **Pass-over shove:** passing over it pushes it 1 tile forward (counterplay: aim short).
- **Fate card hooks:** "Snare the Purse" pulls it to your current reach, and "Startle" relocates it with +2 stacks.
- **Gate bounty:** if claimed on the turn before a gate battle, the team also gets a shield.
- All new values go in a `bounty.spicy` JSON block.