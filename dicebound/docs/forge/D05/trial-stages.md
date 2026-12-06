# DICEBOUND Trial Stages (ด่านท้าทาย)
Unlocked after the first win. Each trial lasts 6 laps. Hearts, rerolls and battle rules are unchanged.

---

### 1. The Dwindling Ring / วงแหวนเลือนหาย
- **Rule:** After each boss gate, the player deletes 2 tiles of their choice, except the start tile and the gate. The ring shrinks from 16 to 6 tiles by lap 6. Lightning chains are checked on the remaining tiles, so deleting tiles between same-kind tiles can create new chains.
- **Tests:** Tile-star investment, deciding which tile types the build needs, and chain planning.
- **Boss:** Hollow Cartographer / ช่างแผนที่กลวง. **Signature: "Erase the Margin" (ลบขอบแผนที่).** In turn 2 it marks the two rear allies (wind-up of 1 turn). In turn 3 it deals 150% ATK damage to them and silences their skill charge for 1 turn. Marked allies take 40% less damage if the Bulwark is alive.
- **Reward:** Charm "Folded Map" (แผนที่พับ): once per lap, the first tile deleted or cursed grants 1 reroll. Also unlocks the trial title.
- **Risk:** **Medium.** Tile deletion UI, plus chain and star data must tolerate a shorter ring.

### 2. The Ashen Footsteps / รอยเท้าเถ้าถ่าน
- **Rule:** A tile you land on turns cursed after its effect resolves. If you land on a cursed tile, its effect does not trigger. Instead, a random unit gains Hex (-15% ATK for the next battle). All curses clear when you pass a Shrine tile (3 fixed tiles per ring) or finish a lap.
- **Tests:** Route planning, and using nudge and force dice to avoid cursed tiles.
- **Boss:** Cinder Confessor / ผู้สารภาพเถ้า. **Signature: "Litany of Soot" (บทสวดเขม่า).** It channels for 2 turns (wind-up) while shown as vulnerable (+25% damage taken). When the channel ends, it deals AoE damage equal to 20% of max HP per Hex stack on the team. If it is killed mid-channel, the stacks are cleared.
- **Reward:** Charm "Soot Ward" (เครื่องรางกันเขม่า): the first Hex each lap is ignored. Also grants a legendary accessory choice (1 of 3).
- **Risk:** **Low.** A tile state flag, a status effect and a reset hook.

### 3. The Two-Faced Die / ลูกเต๋าสองหน้า
- **Rule:** Rolls alternate by number within a lap: odd rolls use d4, even rolls use d8. Combos work on the faces shown. Straights and triples are rarer on a mixed pair, so each combo pays +1 bonus on success.
- **Tests:** Probability reading, saving rerolls for the d4 rolls, and using nudge to land on key tiles.
- **Boss:** The Coin-Warden / ผู้คุมเหรียญ. **Signature: "Heads or Tails" (หัวหรือก้อย).** It telegraphs one of two stances for 1 turn (wind-up): "Heads" is a heavy single-target strike on the highest-ATK unit, and "Tails" is a weak AoE. The stance matches the parity of the lap, so it is readable and can be prepared for.
- **Reward:** Charm "Loaded Pip" (ลูกเต๋าถ่วง): once per lap, a rolled 1 becomes a 2. Also unlocks the d4/d8 dice skin.
- **Risk:** **Low.** Die size is data-driven, but the combo thresholds need checking.

### 4. The Blackout Road / ถนนมืดมิด
- **Rule:** Tiles more than 3 steps ahead are hidden ("?"). A Lantern tile (2 per ring) reveals the full board for 1 lap. Hidden tiles on a wind map still shift movement as normal.
- **Tests:** Memory, risk assessment, and judging when to spend nudges and rerolls blind.
- **Boss:** Gloam Weaver / ช่างทอสนธยา. **Signature: "Snuff the Lights" (ดับแสงไฟ).** It winds up for 2 turns while the party's skill charge bar is hidden. It then blinds the highest-Speed unit, giving that unit a 50% miss chance for 2 turns. Killing its "Wick" add stops the attack.
- **Reward:** Charm "Pocket Lantern" (โคมพกพา): reveals 2 extra tiles. Also unlocks the dark-ring cosmetic.
- **Risk:** **Medium.** Mostly UI and tile-visibility state, with little sim impact.

### 5. The Sixfold Summons / พันธสัญญาหกหน้า
- **Rule:** Every 6 rolled on any die adds one elite (a regular monster with +1 skill) to the next battle. Elites drop 1 gold-equivalent each and have a 10% chance to drop a charm shard.
- **Tests:** Dice control (rerolls and nudges to avoid or seek 6s) and balancing risk against reward.
- **Boss:** The Tally-Reaper / ผู้เก็บแต้ม. **Signature: "Count of Six" (นับถึงหก).** It gains 1 charge per ally attack and releases at 6 charges (wind-up shown as a counter on screen). The release deals 120% ATK to all allies. Killing an elite resets the counter by 2.
- **Reward:** Charm "Six-Leaf Clover" (ใบโคลเวอร์หกแฉก): elites drop +1 gold-equivalent. Also unlocks the elite-hunter badge.
- **Risk:** **Low.** A roll-result hook that adds a flagged spawn to the wave.

### 6. The Two-Way Road / ถนนสองทิศ
- **Rule:** Movement direction alternates each roll: clockwise, then counter-clockwise. Wind (Gale Road) still adds ±1 on top. Lightning chains work in both directions.
- **Tests:** Position planning, tile sequencing, and nudge timing.
- **Boss:** The Ferryman of Echoes / คนพายเรือแห่งเสียงสะท้อน. **Signature: "Backwash" (คลื่นย้อน).** In turn 1 it marks a unit (wind-up of 2 turns). In turn 3 it pulls that unit's last 2 damage dealt back as damage to that unit.
- **Reward:** Charm "Two-Way Compass" (เข็มทิศสองทาง): once per lap, the player may choose the direction for one roll. Also grants an advanced weapon choice.
- **Risk:** **Low–Medium.** Direction logic is easy, but pathing for chains and wind must be audited.

---

**Ranking by fun per effort:** Ashen Footsteps > Sixfold Summons > Two-Faced Die > Two-Way Road > Dwindling Ring > Blackout Road.
