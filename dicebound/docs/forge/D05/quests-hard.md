| id | EN goal | TH goal | Counter & target | Laps | Reward |
|---|---|---|---|---|---|
| flawless_waves | Win 2 waves with no ally dying | ชนะ 2 ศึกโดยไม่มีพวกเราตาย | `waves_no_death` ≥ 2 | 5-10 | 40 Bone Chips |
| frugal_roller | Reach the boss gate with 2 rerolls unused | ถึงประตูบอสโดยเหลือรีโรล 2 ครั้ง | `rerolls_unused` ≥ 2 at gate | 5-10 | Rare item (pick 1 of 2) |
| nudge_to_buff | Use nudge to land on a buff tile | ใช้การขยับ 1 ช่องเพื่อลงช่องบัฟ | `nudge_buff_landings` ≥ 1 | 5-10 | 30 Bone Chips |
| double_combo | Roll 2 combos (pair, straight or triple) | ทอยคอมโบ 2 ครั้ง (คู่ เรียง หรือสาม) | `combos_rolled` ≥ 2 | 5-8 | Rare item |
| chain_reaction | Trigger 2 lightning chains | จุดโซ่สายฟ้า 2 ครั้ง | `chains_triggered` ≥ 2 | 5-10 | Charm pick (1 of 3) |
| star_climber | Raise 2 tiles by one star each | อัปเกรดช่อง 2 ช่องขึ้นอีกหนึ่งดาว | `tile_star_ups` ≥ 2 | 5-9 | 50 Bone Chips |
| steady_hearts | Lose no heart this lap | ไม่เสียหัวใจเลยในรอบนี้ | `hearts_lost` = 0 at gate | 6-10 | Skill level +1 (chosen skill, max 5) |
| swift_victory | Win a wave by the end of turn 2 | ชนะศึกภายในจบเทิร์นที่ 2 | `fast_wins` ≥ 1 | 5-10 | Advanced item + 20 Bone Chips |
| skill_storm | Auto-cast skills 8 times this lap | สกิลทำงานอัตโนมัติ 8 ครั้งในรอบนี้ | `skill_casts` ≥ 8 | 6-10 | Skill level +1 (random unit's skill) |
| wind_chain | Land on a chain tile after a wind shift (Gale Road) | ลงช่องโซ่หลังถูกลมพัด (เกลโร้ด) | `wind_chain_landings` ≥ 1 | 5-10 | Rare item |
| star_tile_wins | Win 2 waves on tiles with 2+ stars | ชนะ 2 ศึกบนช่อง 2 ดาวขึ้นไป | `star_tile_wins` ≥ 2 | 7-10 | 60 Bone Chips |
| crit_burst | Land 10 crits in a single wave | ติดคริติคอล 10 ครั้งในศึกเดียว | `crits_in_wave` (max) ≥ 10 | 7-10 | Charm pick (1 of 3) |

**Rules for picking an always-achievable quest**
1. Offer only quests whose counter source exists on the current map: `wind_chain` needs Gale Road, and chain quests need at least 2 same-kind tiles on the ring.
2. Drop any quest whose resource the player lacks at lap start: `frugal_roller` needs 2 or more rerolls, `nudge_to_buff` needs a nudge, and `skill_storm` needs both skills unlocked.
3. Never offer a quest already at its target, and keep the target at about half of the events the lap can produce (about 5 rolls, 4 combat turns per wave).
4. Draw at random from the valid pool within the lap range; if the pool is empty, fall back to `flawless_waves` for 40 Bone Chips.
