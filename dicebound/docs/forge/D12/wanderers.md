# Board Wanderers: Design Doc

## Shared Rules (all three)

**Turn order:**
1. Roll and adjust the die.
2. The pawn hops. Pass checks fire tile by tile.
3. Map push, if any (wind or tide).
4. The tile fires.
5. Land checks fire.
6. Wanderers move in fixed order: Pest, Pedlar, Hare.
7. Walk-onto checks fire.
8. The sim computes each wanderer's next intent and emits it.
9. Battle.

**Readability:** Each wanderer always shows its next move as a ghost footprint trail, a number badge and an arrow, in its own colour. The running light marks wanderer tiles on the pawn's predicted path with a small icon pip, so you know the meeting before you commit the roll.

**Placement:**
- Wanderers never stand on the Gate (tile 0). They count it as a step but cannot stop there.
- Two wanderers never share a tile. A mover that would end on an occupied tile stops one step short.
- Spawns only happen on tiles at least 3 steps from the pawn in both directions.

**Determinism:** All rolls use the sim's seeded rng. All rates, steps and amounts live in `wanderers.json`.

**Crits:** A 6 that lands on a wanderer also doubles that wanderer's landing effect.

**Bounty marker:** Never relocates onto a wanderer's tile. If no tile is free, it picks the next free tile clockwise.

---

## A. The Friendly Traveller

**Names:** Mossbell, Old Tumblepack, Wicker Wend. **Pick: Mossbell.**

**Look:** A squat, moss-green tortoise-folk pedlar in a red scarf, bent under a towering wicker pack with a big brass bell swinging on top. The bell and pack give a clear silhouette at 64 px.

**Appears:**
- From lap 2.
- 40% chance at the start of each lap, if not already on the board.
- Never in a lap that ends in a gate battle.

**Moves:**
- 1 step clockwise per turn.
- Rests every 3rd turn, shown as a "zzz" intent.
- Never enters a tile adjacent to the pawn's current tile when moving. It politely waits instead, and the intent shows "wait".

**Pawn LANDS on it:**
- Opens Mossbell's Stall: 3 seeded items at a 25% discount, plus a free gift chosen by seeded pick (heal 15% team HP, or +1 nudge this lap).
- Buying is optional.
- A crit doubles the gift and adds a 4th item.

**Pawn PASSES it:**
- A tip of +4 gold.
- Mossbell rings his bell and his next move changes to "rest".

**IT walks onto the pawn:** Cannot happen, because of the adjacency rule above.

**Leaves:** After 7 turns, after 2 stall visits, or at the end of the lap if a gate battle is next. A goodbye log fires one turn before he leaves, and his intent shows "leaving".

**Counterplay:** None needed. The decision is whether to divert your roll (reroll, nudge or force die) to reach him rather than the tile you wanted.

**Logs:**
- EN: "Mossbell rings his bell: 'Fine wares, fair prices!'" TH: "มอสเบลล์สั่นกระดิ่ง: 'ของดี ราคาเป็นธรรม!'"
- EN: "You pass Mossbell. He tosses you a coin for luck." TH: "คุณเดินผ่านมอสเบลล์ เขาโยนเหรียญให้เป็นเครื่องราง"
- EN: "Mossbell shoulders his pack and wanders off the road." TH: "มอสเบลล์แบกห่อของแล้วเดินลับทางไป"

---

## B. The Hostile Pest

**Names:** Tollgnaw, Pinchwhisker, Sackrat Moll. **Pick: Tollgnaw.**

**Look:** A plum-purple rat in an oversized dented tin helmet, clutching a bulging patched coin sack with gold glinting out. The sack size scales with the gold stolen (3 tiers via tint and a sparkle overlay).

**Appears:**
- From lap 2.
- 35% chance at the start of each lap.
- Never if the player has less than 15 gold.

**Moves:**
- Hunts: 2 steps per turn along the shorter arc toward the pawn.
- On a tie, it moves counter-clockwise.
- Every 4th turn it "sniffs" and moves 0 steps. This is shown in advance, giving the player a safe window.

**Pawn LANDS on it:**
- Bonk. Tollgnaw is beaten and drops its sack: stolen gold × 1.5, plus 10 gold.
- It flees off the board.
- A crit doubles the bonus part.

**Pawn PASSES it:**
- It nips a toll of 5 gold, which goes into the sack.
- This is the price of ignoring it, and it is readable because the running light shows the pip.

**IT walks onto the pawn:**
- Steals 15% of current gold, minimum 6 and maximum 25, into its sack.
- Then it hops 3 steps away (in the direction away from the pawn) and skips its next hunt turn.
- Shield blocks the theft completely and consumes the shield.

**Leaves:** After 8 turns, escaping with the sack (the gold is lost), or when beaten. On turn 7 its intent shows "escaping next turn", as a final chance to catch it.

**Counterplay:**
- Land on it exactly, using a reroll, nudge or force die.
- Stay more than 2 tiles out of its path, since the intent is shown.
- Raise a shield first.
- Spend gold before it reaches you.

**Logs:**
- EN: "Tollgnaw snatches {gold} gold and scurries off!" TH: "ทอลล์นอว์ฉก {gold} ทอง แล้ววิ่งหนีไป!"
- EN: "Bonk! Tollgnaw drops its sack: +{gold} gold." TH: "โป๊ก! ทอลล์นอว์ทำถุงหล่น: +{gold} ทอง"
- EN: "Tollgnaw vanishes with its sack. Your gold is gone." TH: "ทอลล์นอว์หายไปพร้อมถุงเงิน ทองของคุณหายไปแล้ว"

---

## C. The Shy Lucky Creature

**Names:** Glimmerhare, Clovertuft, Wisp-of-Fern. **Pick: Glimmerhare.**

**Look:** A tiny snow-white hare with oversized ears and a glowing four-leaf-clover tail that pulses mint-gold. A soft glow ring under it keeps it readable on any tile colour.

**Appears:**
- From lap 3.
- 20% chance at the start of each lap.
- Not if one appeared in the previous 2 laps.
- Spawns in the half of the ring farther from the pawn.

**Moves:**
- Flees. If the pawn is within 6 steps behind it (counter-clockwise), it hops 1-3 steps clockwise (seeded).
- Otherwise it idles (0 steps).
- The exact number is shown in advance, so you can plan the catch.
- It never moves onto or through the pawn. If its path is blocked, it stops before the block.

**Pawn LANDS on it:**
- Caught. The player picks one of 3 seeded gifts: a force die, 1 rare item, or a 25-xp team boost.
- A crit adds a second pick.
- The rarity halo behind the die lights when the current roll range can reach the hare.

**Pawn PASSES it:**
- It is startled and its next move gains +1 step.
- It also drops a sprig worth +1 free reroll this lap (maximum once per hare).

**IT walks onto the pawn:** Never happens. This is part of its design.

**Leaves:** After 5 turns, it fades away. Its intent shows "fading" on the last turn.

**Counterplay:** You know the exact distance one turn ahead. Force dice and nudges are your catch tools, and saving them is the strategy.

**Logs:**
- EN: "A Glimmerhare peeks out from the grass…" TH: "กระต่ายกลิมเมอร์โผล่หน้าออกมาจากพงหญ้า…"
- EN: "Caught! The Glimmerhare leaves you a gift." TH: "จับได้แล้ว! กระต่ายกลิมเมอร์ทิ้งของขวัญไว้ให้"
- EN: "The Glimmerhare melts into the morning mist." TH: "กระต่ายกลิมเมอร์จางหายไปในหมอกยามเช้า"

---

## Numbers (`wanderers.json`)

```json
{
  "global": {
    "minSpawnDistance": 3,
    "gateBlocked": true,
    "moveOrder": ["pest", "pedlar", "hare"],
    "critDoublesLanding": true
  },
  "pedlar": {
    "id": "mossbell",
    "minLap": 2, "spawnChance": 0.40,
    "skipIfGateBattleLap": true,
    "steps": 1, "direction": "cw", "restEvery": 3,
    "avoidAdjacentToPawn": true,
    "stall": { "items": 3, "critExtraItems": 1, "discount": 0.25 },
    "gifts": [
      { "type": "healPct", "value": 0.15, "weight": 1 },
      { "type": "nudge", "value": 1, "weight": 1 }
    ],
    "passTipGold": 4,
    "maxTurns": 7, "maxVisits": 2
  },
  "pest": {
    "id": "tollgnaw",
    "minLap": 2, "spawnChance": 0.35, "minPlayerGold": 15,
    "steps": 2, "direction": "towardPawnShortest", "tieDirection": "ccw",
    "sniffEvery": 4,
    "stealPct": 0.15, "stealMin": 6, "stealMax": 25,
    "fleeStepsAfterSteal": 3, "skipTurnsAfterSteal": 1,
    "passToll": 5,
    "beatPayoutMult": 1.5, "beatBonusGold": 10,
    "shieldBlocks": true,
    "maxTurns": 8,
    "sackTiers": [0, 15, 40],
    "gateUnit": { "hpPctOfWaveAvg": 0.5, "atkPctOfWaveAvg": 0.4 }
  },
  "hare": {
    "id": "glimmerhare",
    "minLap": 3, "spawnChance": 0.20, "cooldownLaps": 2,
    "spawnFarHalf": true,
    "fleeTriggerRange": 6, "fleeStepsMin": 1, "fleeStepsMax": 3,
    "passStartleBonusSteps": 1, "passRerollGift": 1,
    "gifts": [
      { "type": "forceDie", "value": 1 },
      { "type": "rareItem", "value": 1 },
      { "type": "teamXp", "value": 25 }
    ],
    "giftChoices": 3, "critExtraPicks": 1,
    "maxTurns": 5
  }
}
```

---

## Interactions

### Bounty Marker
- A wanderer may stand on the bounty tile. Landing there resolves the bounty first, then the wanderer.
- **Mossbell on the bounty:** You get both rewards.
- **Tollgnaw on the bounty:** Landing beats it and claims the bounty. Its intent pip on the bounty tile reads as "guarded".
- **Glimmerhare on the bounty:** Catching it gives the bounty and the hare's gift. This is the jackpot moment, with an extra particle burst.
- When the bounty relocates, it never targets a wanderer's tile. Wanderers ignore the bounty when moving.

### Gate Battles
- **Mossbell:** Never spawns in a gate-battle lap. If one is already on the board, he leaves before the gate.
- **Tollgnaw:** If still on the board when a gate battle starts, it joins the enemy wave as a weak unit (stats are a fraction of the wave average, in JSON).
  - Killing it returns the whole sack × 1.5.
  - If the wave beats you, the gold is gone.
  - Either way, it leaves the board after the gate.
- **Glimmerhare:** Hides (0 steps) on gate-battle turns and does not age.
- Winning a gate does not spawn wanderers directly. Spawns roll at the start of the next lap.

### Gale Road (wind)
- The wind push applies to wanderers after their own move, using the same wind vector as the pawn, with these modifiers:
  - **Mossbell:** Too heavy, ignores wind.
  - **Tollgnaw:** Pushed normally.
  - **Glimmerhare:** Pushed +1 extra step. It is light, which makes it harder to catch, and this is shown in the intent number.
- If wind pushes the pawn onto a wanderer, it counts as a landing.
- Tiles crossed by the wind push do not count as passes.
- Intents already include the predicted wind.

### Cinderfrost (frozen and molten tiles)
- Frozen tiles are walls for all wanderers: they stop one step before. Intents show this.
- Wanderers never spawn on frozen tiles.
- **On the molten tile** (it doubles):
  - Mossbell's gift is doubled.
  - Tollgnaw's theft is doubled, still capped at 2 × stealMax, when it walks onto a pawn standing there.
  - Beating Tollgnaw there doubles the bonus.
  - The hare's gift gets +1 pick.
- Molten and crit doubling stack additively: ×3, not ×4.

### Ebbing Reach (tide)
When the tide turn hits, before wanderers move:
- **Mossbell:** Won't enter shoal tiles while they are submerged. He waits, and the intent shows "wait". If his own tile floods, he steps to the nearest dry tile clockwise.
- **Tollgnaw:** Swims and ignores submersion. It is the scariest on tide maps, but it cannot steal while it is itself submerged; its intent shows a "bubbles" icon.
- **Glimmerhare:** If its tile floods, it flees to the nearest dry tile away from the pawn.
- If the tide sweeps the pawn onto a wanderer's tile, it counts as landing.
- A sweep that carries the pawn across a wanderer is not a pass.

---

## Sim Events

All events carry `wandererId` and `tile` where relevant, and all values come from JSON.

| Event | Payload |
|---|---|
| `wanderer_spawn` | id, tile, lap |
| `wanderer_intent` | id, fromTile, path[], kind: move / rest / sniff / wait / leaving / escaping / fading / hidden |
| `wanderer_move` | id, path[], cause: self / wind / tide / flee |
| `wanderer_blocked` | id, tile, reason: frozen / occupied / gate / flooded / pawn |
| `wanderer_pass` | id, effect, amount |
| `wanderer_land` | id, crit, molten, mult |
| `pedlar_stall_open` | items[], discount, gift |
| `pedlar_tip` | gold |
| `pest_steal` | gold, sackTotal, blockedByShield |
| `pest_toll` | gold, sackTotal |
| `pest_beaten` | payout |
| `pest_join_gate` | sackTotal, unitStats |
| `pest_escape` | goldLost |
| `hare_startled` | bonusSteps, rerollGift |
| `hare_caught` | choices[], picks |
| `wanderer_leave` | id, reason: timeout / visits / beaten / caught / gate |
| `wanderer_log` | key, params. The view resolves EN/TH. |

The view uses these events to:
- Hop sprites along the path.
- Play the react frame on land, pass and steal.
- Add the intent overlay.
- Add running-light pips.
- Show the rarity halo for a reachable hare.

---

## Art List

All sheets share the same spec:
- 1536×512, magenta background (#FF00FF), no anti-aliasing to magenta.
- 3 frames of 512×512 in a row: `idle_a`, `idle_b`, `react`.
- Facing left, chunky 16-bit pixel art, warm storybook palette.
- The figure fills about 70% of the frame height and is readable when downscaled to 64-96 px.
- Bold 2-3 px dark outline and a soft ground shadow drawn in-sheet.

**1. `wanderer_mossbell.png`**
- **Look:** A squat moss-green tortoise-folk pedlar, red scarf, towering wicker pack with a big brass bell on top.
- **idle_a:** Standing.
- **idle_b:** Bell tilted, pack bobbing up 2 px.
- **react:** Arm raised in a wave, bell swinging, mouth open in a cheerful call.

**2. `wanderer_tollgnaw.png`**
- **Look:** A plum-purple rat in an oversized dented tin helmet, hugging a bulging patched coin sack with gold glints.
- **idle_a:** Crouched.
- **idle_b:** Whiskers twitching, sniffing, helmet tilted.
- **react:** Startled leap with helmet popping up and coins flying from the sack. Used for both steal and bonk.
- **Overlays:** Sack tiers are a separate tint or sparkle overlay, not extra frames.

**3. `wanderer_glimmerhare.png`**
- **Look:** A tiny snow-white hare with oversized ears and a glowing mint-gold four-leaf-clover tail, with a soft glow ring at its feet.
- **idle_a:** Sitting, ears up.
- **idle_b:** Ears flicked, tail glow brighter.
- **react:** Mid-leap, ears streaming back, a sparkle trail from the tail.