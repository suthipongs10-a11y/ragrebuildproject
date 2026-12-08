# DICEBOUND: Elite System

An elite is a regular monster plus affix(es), using the same base stats. Its only boost is **+25% max HP** (flat, to survive long enough to show the trick). Each affix has a tag: **DEF**, **OFF** or **DEBUFF**.

## 12 Affixes

| # | Name (tag) | Rule | Marker | Counterplay |
|---|---|---|---|---|
| 1 | **Thornhide** (DEF) | Reflects 15% of damage from basic attacks to the attacker. Skills are not reflected. | Bone spikes along the back | Skill users (mage, cleric), or a high-HP knight in front |
| 2 | **Spellglass** (DEF) | The first skill that targets it each fight is cancelled, and the caster takes 50% of that skill's damage. | Glassy halo | Bait with a cheap skill, or hit it with basic attacks |
| 3 | **Ironbound** (DEF) | A single hit cannot deal more than 20% of its max HP. | Iron chains wrapped around the body | Many small hits (archers, multi-hit gear). Don't stack burst |
| 4 | **Windstep** (DEF) | Dodges the 1st, 3rd and 5th attack against it each fight (a fixed pattern, not RNG). | Streaking wind trails | Skills can't be dodged. Sacrifice a cheap hit on rounds 1, 3 and 5 |
| 5 | **Revenant** (DEF) | Revives once, 2 rounds after death, at 40% HP. It cannot revive if its killing blow was a skill. | Ghostly second outline | Save a mage skill for the finishing blow |
| 6 | **Bodyguard** (DEF) | Takes 30% of damage dealt to the monster directly behind it. | Glowing tether to the ally | Kill the tethered ally first, or use AoE |
| 7 | **Manaleech** (OFF) | Each attack drains 15 mana from the target. | Violet wisps | Cleric, mana gear, kill it quickly |
| 8 | **Backstabber** (OFF) | Always targets the last unit in line, at 120% ATK. | Arrow icon over its head pointing backward | Put a shielded or high-HP unit at the back |
| 9 | **Warbanner** (OFF) | Every 3 rounds, all monsters gain +20% ATK (max 3 stacks). It needs at least 2 monsters in the wave. | A banner planted on its back | Kill it first. The banner falls on death and the stacks vanish |
| 10 | **Cinderbrand** (OFF) | Its hits apply Burn: 4% of target max HP per round for 3 rounds, no stacking. Burn is extinguished if the target has an active shield. | Ember cracks in the skin | Shield tiles and shield buffs |
| 11 | **Hexmark** (DEBUFF) | At round 1, and every 5 rounds, marks the highest-ATK unit. The marked unit takes +30% damage for 4 rounds. | Red sigil over the marked unit | Shield the marked unit, or kill the elite before the next cast |
| 12 | **Buffeater** (DEBUFF) | Every 4 rounds, strips the attack or shield tile buff (whichever is larger) from one unit. | Mouth glowing with a swallowed buff icon | Spread buffs across units. A cleric can restore a stripped buff (cleric skill: restore 1 buff) |

## Combination Rules

An elite gets 1 affix normally, or 2 on Hell from lap 6.

- **Max 1 DEF affix** per elite. This also forbids Thornhide + Spellglass (double reflect) and Ironbound + Revenant (an unkillable wall).
- **Never combine:**
  - Hexmark + Buffeater (two debuffs make "what hurt me" unreadable).
  - Backstabber + Hexmark (the target logic collides).
  - Cinderbrand + any base monster with poison.
  - Revenant + any base monster with split-on-death, self-destruct or summon.
  - Warbanner + Bodyguard (aura and tether on one unit are too busy).
- **Allowed 2-affix pairs** are therefore DEF + OFF, DEF + DEBUFF, or OFF + one different OFF/DEBUFF.
- **Readability:** the wave preview, shown when the player reaches the final tiles, displays each affix icon. The player can use the last dice rolls to choose board tiles (shield, campfire, recruit) in response.

## Spawn Rules

```
elite_rules:
  min_lap:        Normal 3 | Hard 2 | Hell 1
  chance_per_monster (base, per lap past min): Normal 8% (+3%/lap) | Hard 12% (+4%/lap) | Hell 18% (+5%/lap)
  chance_cap:     Normal 30% | Hard 40% | Hell 55%
  max_elites_per_wave: Normal 1 | Hard 2 | Hell 3
  affixes_per_elite: Normal 1 | Hard 1 (2 from lap 8) | Hell 1 (2 from lap 6)
  pity: if 3 laps pass with no elite (from min_lap), the next wave gets 1 guaranteed elite
  boss_waves: the boss is never elite; escorts may be, at half chance
  mini_boss_lap (every 4th lap): 1 guaranteed elite, Hard and Hell only
```

Affix selection is a weighted random pick from the pool, seeded per run. OFF/DEBUFF affixes get weight 2 on laps 1-4 so early elites are easier to read. DEF affixes get weight 2 from lap 5.

## Elite Rewards

All rewards fit the existing economy: equipment drops, die glow, and iron/hide/gem dust.

1. **Bonus drop:** each elite kill rolls one extra equipment drop. The slot type matches the affix tag:
   - OFF drops a weapon.
   - DEF drops armor.
   - DEBUFF drops an accessory.
2. **Rarity floor and upgrade chance** (ladder: common → uncommon → rare → epic → legendary → mythic):

| Difficulty | Floor | Chance of +1 rarity | Chance of +2 rarity |
|---|---|---|---|
| Normal | uncommon | 25% | 0% |
| Hard | uncommon | 30% | 5% |
| Hell | rare | 35% | 8% |

3. **Dust bonus** (granted immediately, no smelting needed), matching the drop slot:
   - OFF gives iron.
   - DEF gives hide.
   - DEBUFF gives gem.
   - Amount: Normal 4, Hard 6, Hell 8. A 2-affix elite gives the dust of both tags, 75% each.
4. **Glow token:** killing an elite makes the next die roll glow (a high-rarity drop is possible) with a 100% chance. This is not stackable, and it is a modest nudge toward the high-rarity tiles.
5. **Gold:** +50% of the wave's normal gold share per elite.
6. **Anti-cheese:** an elite killed only by self-damage or a hazard gives no bonus drop. A Revenant gives its rewards only after its final death.

## Balance Knobs (per-affix, tunable)

Every number above lives in data, for example:

`{id: "cinderbrand", tag: "OFF", burn_pct_maxhp: 4, burn_rounds: 3, shield_cancels: true, weight_early: 2, weight_late: 1}`

Telemetry targets: elite waves should have a 10-20% higher team-loss rate than non-elite waves on the same lap, and no single affix should account for more than 15% of elite-caused defeats. If one does, tune its numbers before changing base monster stats.
