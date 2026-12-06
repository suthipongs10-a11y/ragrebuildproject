## Lap Quests (ภารกิจรอบ)

| id | EN goal | TH goal | Counter and target | Laps | Reward |
|---|---|---|---|---|---|
| `lap_victor` | Win 3 battles this lap | ชนะการต่อสู้ 3 ครั้งในรอบนี้ | `battles_won` ≥ 3 | 1-2 | 40 gold |
| `combo_starter` | Roll a combo (pair, straight or triple) | ทอยคอมโบ (คู่ เรียง หรือสาม) | `combos_rolled` ≥ 1 | 1-3 | 1 reroll |
| `spell_rhythm` | Your units auto-cast skills 4 times | ยูนิตร่ายสกิลอัตโนมัติ 4 ครั้ง | `skill_casts` ≥ 4 | 1-3 | 30 gold + 5 Bone Chips |
| `coin_purse` | Gain 80 gold in one lap | หาทองได้ 80 ในรอบเดียว | `gold_gained` ≥ 80 | 1-3 | 1 reroll |
| `crit_hunter` | Land 6 critical hits | ตีคริติคอล 6 ครั้ง | `crit_hits` ≥ 6 | 1-4 | 8 Bone Chips |
| `gale_rider` | Get shifted by wind 2 times (Gale Road) | ถูกลมพัดเลื่อนตำแหน่ง 2 ครั้ง (เกลโร้ด) | `wind_shifts` ≥ 2 | 1-5 | 1 force die |
| `steady_hand` | Reach the boss gate without using a reroll | ถึงประตูบอสโดยไม่ใช้รีโรล | `rerolls_used` = 0 at gate | 1-5 | 70 gold |
| `chain_spark` | Trigger a lightning chain | จุดสายฟ้าลูกโซ่ 1 ครั้ง | `chains_triggered` ≥ 1 | 2-5 | 60 gold |
| `star_walker` | Land on 2-star or 3-star tiles 2 times | หยุดบนช่อง 2-3 ดาว 2 ครั้ง | `star_tiles_landed` ≥ 2 | 2-5 | 50 gold + 5 Bone Chips |
| `clean_sweep` | Reach the boss gate without losing a heart | ถึงประตูบอสโดยไม่เสียหัวใจ | `hearts_lost` = 0 at gate | 2-5 | 1 force die |
| `healing_hands` | Heal allies 3 times | ฟื้นฟูพวกพ้อง 3 ครั้ง | `heal_events` ≥ 3 | 3-5 | Advanced item |
| `full_roster` | Reach the boss gate with 5+ living units | ถึงประตูบอสโดยมียูนิตรอด 5 ตัวขึ้นไป | `units_alive` ≥ 5 at gate | 3-5 | 12 Bone Chips + 1 reroll |

**Notes (หมายเหตุ)**
- Each lap rolls one quest from the entries whose laps column includes the current lap. `gale_rider` only appears on Gale Road. On The Old Road it is replaced by `coin_purse`.
- Counters reset at the start of each lap. Targets are sized for about 4-5 rolls and battles per lap.
- Failure has no cost. Rewards are capped at advanced rarity, because rare and higher gear should come from boss gates and shops.
