# DICEBOUND Boss Mechanics Draft

## Dice Demon (Classic)

### 1. Loaded Die (the player's last roll seals a face)
- **Rule:** The demon rolls a visible d6 at the start of each round, and the next round's face is previewed.
  - 1–2 **Claw:** 150% ATK to the front unit.
  - 3–4 **Hex:** the highest-ATK unit gets −25% ATK for 2 rounds.
  - 5 **Ward:** the demon gains a shield of 10% max HP.
  - 6 **Doom Slam:** 90% ATK to all units.
- The number of the player's final roll before the fight is **sealed**. That face is rerolled whenever it comes up.
- **Player sees:** A giant die over the demon, with the sealed face cracked and greyed. A one-round preview icon sits beside it.
- **Counterplay:** Aim the final roll at a 6 using positioning, reroll charms or the die-glow. Otherwise, bring shields or a cleric for Slam rounds, and put a low-ATK unit at the front so Hex hits something cheap.
- **Fair:** Everything is previewed. The seal is a bonus the player earns, never a penalty, and an unlucky roll still leaves the plain fight.

### 2. Countdown Die (Snake Eyes)
- **Rule:** A d6 on the demon's chest starts at 6 and drops by 1 each round. At 0 the demon casts **Snake Eyes** (70% ATK to all, then resets to 6).
- Any single round in which the team deals ≥12% of the demon's max HP **cracks** the die, pushing it back +2.
- **Player sees:** A large number on the demon and a thin damage-threshold bar that fills during the round.
- **Counterplay:** Burst damage from mage skills and attack-buff tiles delays the cast. Shield tiles and a cleric absorb it when it lands. Frequent small hits do not crack it, which rewards deliberate team building.
- **Fair:** The timer is always visible and the threshold is a fixed percent. Stalling is possible but costly.

### 3. Weighted Die (risk tiles loosen the faces)
- **Rule:** The demon's die has 6 faces. For each Ambush, Trap or Gamble tile landed on this lap (max 3), one face is replaced by **Bust**. On Bust the demon skips its action and takes +50% damage that round.
- **Player sees:** Bust faces drawn as skulls on the die, building up as the lap goes.
- **Counterplay:** Take risk tiles on purpose when the team can afford the cost, or avoid them for a safer, tougher demon.
- **Fair:** The player chooses how much risk to take, the reward is shown before the fight, and the baseline fight is still beatable.

---

## Storm Tyrant (Gale Road)

### 1. Wind Die (formation rotation)
- **Rule:** Each round the Tyrant rolls a wind arrow, previewed one round ahead. **Left** or **Right** rotates the team one slot, with the end unit wrapping around. **Calm** does nothing. After the rotation, a **Bolt** (160% ATK) strikes the slot marked by a rune.
- The player's final roll sets the pattern. An even roll gives 3 Calm faces, and an odd roll gives 2 Calm faces and 1 extra Bolt.
- **Player sees:** An arrow die, a rune over one slot, and ghost icons showing where each unit will stand after the shift.
- **Counterplay:** Order the line so the sturdiest unit ends up in the marked slot after the rotation. A knight or shield buff takes the Bolt, and a cleric heals through it.
- **Fair:** The rotation is previewed and the result is readable at a glance, so it is a pure placement puzzle with no hidden information.

### 2. Cloud Dice (a sum decides the strike)
- **Rule:** Three cloud dice float beside the Tyrant, each with 150 HP at base scale (about 8% of boss HP). Each round all three roll, and the sum picks the Tyrant's attack:
  - ≤8 **Drizzle:** 60% ATK to the front unit.
  - 9–13 **Bolt:** 110% ATK to two units.
  - ≥14 **Thunderfall:** 180% ATK to all units.
- A destroyed cloud counts as 0 from then on and respawns after 4 rounds.
- Archers and mages target clouds with their first attack each round.
- **Player sees:** Three dice with HP pips, and the sum shown as a thermometer with the three thresholds marked.
- **Counterplay:** Ranged units pop clouds to cap the sum. Alternatively, ignore the clouds and stack shields for Thunderfall rounds.
- **Fair:** The odds are visible. Thunderfall is rare, and the player always has both a prevention option and a mitigation option.

### 3. Stored Gale (wind pushes carry over)
- **Rule:** Each time wind pushed the player's token off its intended tile this lap, the Tyrant gains 1 **Gale pip** (max 4). Each round it discharges 1 pip, dealing 50% ATK to the back-line unit and draining 20% of that unit's mana.
- **Player sees:** Gale pips around the Tyrant. The pips are earned on the board, so the player has watched them accumulate during the lap.
- **Counterplay:** Choose landing tiles that avoid wind pushes, or use wind-resist charms. A sturdy unit in the back absorbs the discharge. A pip-free lap gives a calm opening.
- **Fair:** Pushes during the lap are shown, and the cap of 4 keeps the worst case bounded and survivable.

---

## Generic Boss Rules

| Rule | Numbers | Notes |
|---|---|---|
| **Phase shift** | At 66% and 33% HP the boss swaps to a new action set (e.g. new die faces). | Strongly readable and easy to data-drive. Use freely. |
| **Add waves** | At 75% and 40% HP, summon 2 minions with 20% of the boss's HP each. | Rewards AoE and a balanced team. Moderate use. |
| **Break gauge** | The boss has a shield equal to 20% max HP that blocks its own skill casts until broken. It recovers after 5 rounds. | Pairs well with burst builds, and is readable through a visible bar. |
| **Enrage timer** | From round 14, boss ATK rises by 8% each round. | **Use sparingly.** |

**Recommendation:** Use the **enrage timer** sparingly, on at most one boss or one map. It invalidates healing and shield-heavy teams, which the board is designed to reward. It also collides with the rule that difficulty should come from mechanics rather than raw numbers. If you use it, set it late (round 14 or beyond) and keep the scaling small so it works as a soft cap.

**Add waves** are the second-most-limited choice. Keep them to at most one wave per boss, since they slow fights down and can bury the boss's own die mechanic.
