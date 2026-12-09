# ท่าประจำตัวบอส (signature moves)

บอส 8 ตัว (10 ร่าง) เลิกใช้ `special` กลางแล้ว ใช้บล็อก `signature` ใน `monsters.json` แทน
(`{ id, period, move }` · schema `src/data/signatureSchema.ts` · มีได้อย่างใดอย่างหนึ่ง `special` หรือ `signature`)

**จังหวะเดิม:** ทุก `period` เทิร์น บอสใช้เทิร์นก่อนหน้า "ง้าง" (wind-up) 1 เทิร์นแทนการตีปกติ (`BossWindup` บอกชื่อท่า + เป้าที่ถูกหมาย)
แล้วเทิร์นถัดไปปล่อยท่า (`BossSpecial`) · ท่าปกติ (skill gauge) และกลไกอื่นของบอสยังอยู่ครบ
ท่าที่ต้องทอยดวงส่ง `BossRolled` (หน้าเต๋า / หัวก้อย / ช่องวงล้อ) ให้ชั้น view เล่น

**สุ่มด้วย rng ของ sim เท่านั้น** (`enemyActs` รับ rng แล้ว) · ศึกประตูจบในแอ็กชันเดียว → รอยหมายเป้าไม่เคยถูกเซฟ (ไม่ bump `RUN_SAVE_VERSION`)

## ตัวเลขสุดท้าย

| บอส | ท่า (`id`) | ชนิด | period | กติกา |
|---|---|---|---|---|
| stone_golem | Rockfall (`rockfall`) | `marked_strike` random | 4 | ตอนง้าง หมายฮีโร่ 2 คนไม่ซ้ำ (สุ่มด้วย seed) → เทิร์นถัดไปหินตกใส่คนละ ATK×3.6 (ตายไปก่อน = ไม่ย้ายเป้า) |
| swamp_witch | Hex Cauldron (`hex_cauldron`) | `brew` | 3 | พิษ 3 ทั้งทีม แล้วฟื้น HP ตัวเอง 4% ของ HP สูงสุด ต่อฮีโร่ที่ติดพิษ (ไม่เกิน HP ที่หาย) |
| fire_dragon | Inferno Breath (`inferno_breath`) | `sweep` | 3 | ไล่จากหน้าไปหลัง ATK×1.98 → ×1.08 (ลดเป็นเส้นตรง) + พื้นไหม้ 3% HP สูงสุด 2 รอบ (ใช้ pool เดิม) |
| dice_demon | Loaded Dice (`loaded_dice`) | `dice` 1 ลูก ทั้งทีม | 4 | ทอย d6 → ทุกคนโดน ATK×1.00×แต้ม |
| dice_demon_awakened | Loaded Dice | `dice` 2 ลูก ตัวหน้า | 3 | ทอย 2d6 → ตัวหน้า (taunt/intercept ดึงได้) โดน ATK×1.10×ผลรวม |
| baron_snake_eyes | Coin Toss (`coin_toss`) | `coin` | 4 | 50/50 · หัว = ตัวหน้า ATK×2.6 · ก้อย = ขโมยทอง 10% (อย่างน้อย 5, ไม่ติดลบ) + ทุกคน ATK×1.44 |
| grand_mechanism | Gear Grinder (`gear_grinder`) | `front_strike` | 3 | 2 คนหน้าสุด ATK×2.59 ไม่สนเกราะ (armor แบนตัด, def% ยังลดอยู่) |
| fortuna | Wheel of Fate (`wheel_of_fate`) | `wheel` 8 ช่อง | 3 | ช่อง sun/skull สลับกัน 4+4 · sun = surge +58% ATK 2 รอบ + โล่ 6% HP · skull = ดูดเกจสกิลทั้งทีม + mark +20% ดาเมจที่ได้รับ 2 รอบ |
| storm_tyrant | Lightning Column (`lightning_column`) | `marked_strike` rear | 3 | หมาย 2 คนหลังสุด → ATK×2.2 คนละเสา |
| storm_tyrant_awakened | Lightning Column | `marked_strike` rear | 3 | หมาย 3 คนหลังสุด → ATK×1.5 |

ค่าที่ brief ให้ไว้ (~1.6, ~0.35 ฯลฯ) เป็นจุดเริ่ม แล้วจูนด้วยบอทฉลาด (ครั้งละตัวแปรเดียวต่อบอส ≤20%) ให้ win rate รวมกลับมาใกล้ก่อนเปลี่ยน:
ท่าเดิมของโกเลม/ปีศาจคือ "ตีทุกคน ×2.2 / ×2.0" ท่าใหม่ที่ตีแค่ 2 คนจึงต้องแรงต่อหัวกว่ามากถึงจะคงความยาก

`brannoch`, `kaldrith`, `brinegrave`, `hollow_bell` ไม่เปลี่ยนกติกา — เปลี่ยนแค่เอฟเฟกต์ wind-up/ตีปกติ (`BOSS_WINDUP`, `BOSS_HIT` ใน `hitTable.ts`)

## โค้ด

- sim: `src/sim/signature.ts` (จังหวะง้าง/ปล่อย, หมายเป้า) · `src/sim/signatureMoves.ts` (ตัวจัดการแต่ละชนิด) · `hitUnit(..., pierce)` · `landBossEffects` (skills.ts)
- view: `src/game/bossskill/` (`BossSkillCues` รับ event · `TargetMarks` เป้าแดงบนหัวฮีโร่ · `strikeLooks` / `hexLook` / `luckLooks`) · ค่าทั้งหมด `src/game/anim/bossSkillTuning.ts`
- ภาพ: ชุด 25 (`docs/ART_REQUEST_25.md`) · ระหว่างยังไม่มีภาพ ใช้ fx เดิม + รูปวาดด้วยโค้ด และสลับเป็นภาพจริงเองเมื่อ atlas มี id ครบ (`assets.has`)
- เทสต์: `tests/sim/bossSignatures.test.ts`
- ข้อความ: `signature.<id>.name/.desc` (+ `log.boss_*`, `float.heads/tails/...`) · หน้าสมุดสะสมของบอสแสดงชื่อท่า + คำอธิบาย
