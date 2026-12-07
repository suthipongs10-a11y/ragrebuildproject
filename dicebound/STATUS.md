# STATUS — DICEBOUND

อัปเดตล่าสุด: 2026-12-07

## ตอนนี้อยู่ที่
**กระดานมีชีวิต (living board) — ภาพล้วน ไม่แตะ sim (2026-12-07, ยังไม่ commit)**
- เต๋ากลางกระดาน (`views/DieView.ts`, `DieAura.ts`, `DieSixFx.ts`, `ResultPop.ts`): รอทอย = ลอยขึ้นลง เรืองแสง วงเวทหมุน ประกายโคจร ทุก ~3 วิ กระโดดส่าย + ปุ่ม ROLL พองตาม · ทอย = พุ่งขึ้นมีหาง หมุนหน้าเต๋ากะพริบช้าลง กระแทกลง (ฝุ่น ประกาย สั่นเบา) ตัวเลขเด้งใหญ่แล้วบินเข้าช่องประวัติ · 6 = รัศมีทอง + ไฟสองข้าง · 1 = เทา ห่อเหี่ยว ควันจาง · reduced motion = แสงนิ่ง ไม่ลอย/ไม่หมุน
- ระหว่างตัดสินใจ: ลำแสงบนช่องปลายทาง (`views/TargetBeacon.ts`) ช่องดีไอคอนเด้ง · ช่องกับดัก/ซุ่มโจมตีกะพริบแดง · โชค (fate/gamble) สีม่วง
- เดิน (`LivingCues.ts`, `views/WalkFx.ts`, `views/TileMotion.ts`): ช่องยุบใต้เท้า ฝุ่นสี ตัวเลขก้าว (สีอุ่นขึ้นตามจำนวน) เสียงติ๊กเสียงสูงขึ้น 2 ก้าวสุดท้ายช้าลง กระดานซูมเข้าก้าวสุดท้ายแล้วคืน ผ่านประตู = กระดาษสีโปรย · สไลด์น้ำ (ebbing_reach) ไม่มีตัวเลข
- ตกช่อง: ภาพระเบิด 1 ชุดตามชนิดช่อง (ตาราง `anim/livingBoardArt.ts` — ใส่ภาพ `raw/14_living_board` แล้ว `npm run assets` ใช้ได้ทันทีไม่ต้องแก้โค้ด) · ตัวเลขทั้งหมดอยู่ `anim/livingTuning.ts` (`TUNING.living`)
- เสียง: `audio.play(id, rate)` เพิ่ม pitch ผ่าน `speed` ของ @pixi/sound (ไม่แตะ settings)
- **ทดสอบแล้ว:** `npm run check` ผ่าน (501 เทสต์) · Playwright 1920x1080: idle, ทอย, 6, 1, ช่วงตัดสินใจ, เดินผ่านประตู, ตกช่องทุกชนิด (gold/shop/recruit/atk/shield/heal/damage/enemy_atk/fate/gamble), reduced motion, ebbing_reach, cinderfrost, ความเร็ว ×2
- **ยังไม่ได้ทดสอบ:** gamepad (ไม่ได้แก้โฟกัส แต่ปุ่ม ROLL เปลี่ยน pivot เป็นกึ่งกลาง), เสียงติ๊กจริง (ไม่มีลำโพงใน headless), จบรัน/โหลดเซฟกลางเดิน, จอมือถือ, gale_road
- **ภาพชุด 14 มาแล้ว (2026-12-07):** ทุกช่องในตาราง `livingBoardArt.ts` ใช้ภาพจริง · ภาพพื้นชมพู (กับดัก, กระดาษสี) วาดแบบ normal ไม่ใช่ add (`GameAssets.blendOf`) · วงเวทโหลดตอนบูต (`LIVING_IMAGES`) · ลูปประกาย/ลำแสงเล่นไป-กลับ (`pingPong`) · ลำแสงจาง 50% ให้ไอคอนช่องยังอ่านออก · กระดาษสีจากประตูขยับเข้าในกระดาน 22% · ตัวที่วาดด้วยโค้ดไม่ซ้อนกับภาพแล้ว
- **รู้ว่ายังไม่ดี:** ลำแสงบนช่องดียังทำให้ไอคอนสว่างขึ้นพอสมควร (มี PathLight ทับอยู่ด้วย) · เปลวพลังโจมตีเห็นไม่ชัดเพราะซ้อนกับวงแสงของ LandingCues เดิม

**แมพที่ 2 "Gale Road / ถนนสายลมกรรโชก" (2026-12-06, ยังไม่ commit)**
- `src/data/game/maps.json` + `mapSchema.ts`: แมพแรก = แมพเดิม (กระดานจากหน้าตั้งค่า, รอบตามระดับความยาก) · แมพอื่นกำหนดกระดาน/ลิสต์รอบ (`laps_gale.json`, มี `backdrop` แยกจาก theme)/กฎลมเองได้ · `RunState.map`, `RunState.wind {current, forecast}`, event `WindChanged` · `RUN_SAVE_VERSION` 8 · โปรไฟล์ `SAVE_VERSION` 3 (`mapWins`)
- กฎลม: `src/sim/wind.ts` (`moveSteps`/`landingIndex` ใช้ทุก preview) · ช่อง `wind_vane` (ไอคอน `tile_storm`) · มอนหอคอย 18 ตัวเป็นมอนโหมดกระดาน (ทุกตัวมีสกิลเดิมที่มีอยู่) · Hard/Hell ล็อกไว้ที่แมพเดิม
- บาลานซ์ 1,000 รัน: แมพเดิมไม่ขยับ (hash ของ 540 รัน ตรงกับ HEAD) · gale_road สุ่ม 2.7% ฉลาด 37.1% / 46.5%
- **บอสสุดท้าย gale_road (2026-12-06):** `storm_tyrant` → `storm_tyrant_awakened` (onDeath.spawn แบบ dice_demon) · ท่า Thunder Cleave = special `target: "front"` ×3 · Gambler's Gust = เอฟเฟกต์ `flip_wind` (WindChanged source `boss`) + `empower` (บวกพลังโจมตีซ้อนทุกครั้ง) · Eye of the Storm = damage ทั้งทีม + `drain_charge` + `summon` (squall_wisp/spark_sprite อย่างละ ≤1, ติดเพดาน maxEnemies) · ฉากหลัง bg_gale_act1/2/3/final · บาลานซ์ gale สุ่ม 2.7% ฉลาด 38.5% / 48.5% · ลมที่บอสพลิกในรอบ 10 ไม่มีผลกับการเดินแล้ว (เป็นรอบสุดท้าย) · ยังไม่ทำ: splash เปิดตัวบอส (ไม่มี `boss_storm_tyrant_intro` → ตอนนี้ splash เป็นภาพขาว), กรอบ board_frame_gale
- **ต้องให้เจ้าของโปรเจกต์ยืนยัน:** ~~บอสสุดท้ายรอบ 10 ยังเป็น dice_demon (+ oracle_eye + star_wisp)~~ (เปลี่ยนเป็น storm_tyrant แล้ว) · ช่องที่สลับเป็นธงชี้ลม: buff_shield (11) กับ risk_trap (15) · คริ/คู่ไม่คูณของจากธงชี้ลม · ลมมีผลกับวาร์ปด้วย
**โหมดกระดาน: ย้ายความหายากไปอยู่ที่ไอเท็ม + สกิล + เครื่องราง + ระดับความยาก (2026-12-06)**
- **ระดับยูนิตถูกถอดออก** (`UnitState.rarity` เป็น common เสมอ, `UnitRarityUp` ไม่ถูกส่งแล้ว, `rules.rarity` ลบแล้ว) — บรรทัดเรื่อง "ระดับยูนิต/ปลุกพลัง" ด้านล่างเป็นประวัติ · ชุดขอภาพ `docs/ART_REQUEST_08.md` ส่วนชีตตัวละคร t4/t5 ไม่ต้องใช้แล้ว
- **สกิล:** ทุกคลาสมี 2 สกิล ผู้เล่นเลือกได้ (`chooseSkill`) · มอน 18/25 ตัวมีสกิล (มอนเก่งขึ้นด้วยสกิล ไม่เพิ่มค่าพลังพื้นฐาน — คำสั่งเจ้าของโปรเจกต์) · `src/sim/skills.ts, charge.ts, skillLevels.ts, strike.ts` · ภาพ `src/game/skillfx/**`
- **ไอเท็มสวมใส่:** 5 ระดับ (common/advanced/rare/legendary/mythic), 11 ฐาน, 6 affix, ค่าพลัง atk/hp/def/speed/magic/crit · ดรอป ~27 ชิ้น/รัน ใส่ช่องว่างอัตโนมัติ กระเป๋า 10 · `src/sim/items.ts, stats.ts, inventory.ts, drops.ts, manage.ts` · UI แบบ RPG `src/game/ui/inventory/**` · ระดับสกิลมาจากระดับอาวุธ
- **เครื่องราง + ดันเต๋า (nudge):** 27 เครื่องราง ถือได้ 6, เสนอตอนเริ่มรันและหลังประตูรอบ 2/4/6/8 · ดันแต้ม ±1 ได้ `rules.nudge.perLap` ครั้ง/รอบ · `src/sim/nudge.ts, charms.ts, charmOffer.ts, charmRules.ts` · UI `src/game/ui/charms/**, ui/nudge/**`
- **ระดับความยาก:** normal 10 รอบ / hard 15 / hell 20, อีลีต 5 แบบ, บอสเฟส 2, run modifier 10 แบบ (hell), เงินข้ามรัน "เศษกระดูกเต๋า" · `src/sim/difficulty.ts, elites.ts`, `difficulties.json, laps_hard.json, laps_hell.json` · โปรไฟล์ SAVE_VERSION 2 · **sim เสร็จ (commit 9715938) ชั้น game กำลังทำ**
- `RUN_SAVE_VERSION` = 7 · event union แยกไป `src/sim/events.ts`
- **บาลานซ์:** Normal สุ่ม 3.4% ฉลาด 60.7% / 68.5% (ผ่านเป้า) · Hard 0% / 39.3% / 43.1% · Hell 0% / 13.9% / 16.5%
- **เผยแพร่:** https://dicebound-9z4.pages.dev อยู่ที่ commit `b98e4b9` (ไอเท็ม+สกิล) — เครื่องราง/ดันเต๋า/ความยากยังไม่ขึ้น
- **ทดสอบแล้ว:** `npm run check` 332 เทสต์ · บอทเล่นในเบราว์เซอร์ขนาดจอมือถือ 844x390 ถึงรอบ 5 (เครื่องราง, ดรอป, ประตู) ไม่มี error
- **ยังไม่ได้ทดสอบ:** ของ legendary/mythic ในการเล่นจริง, จบรัน, Hard/Hell ในชั้น game, เสียง, ×2, reduced motion, iPhone จริง, gamepad กับหน้าจอใหม่ทั้งหมด
- **รู้ว่ายังไม่ดี:** เส้นทองเฉียงบนกระดานช่วงหนองน้ำ (ยังหาสาเหตุไม่เจอ) · ป้ายชื่อสกิลซ้อนกัน · ปีกตอนเลเวลอัปเป็นก้อนสีน้ำตาล · ชื่อยูนิต/มอนยังเป็นอังกฤษในภาษาไทย · เปิดกระเป๋าระหว่างร้าน/รางวัลไม่ได้ · ข้อความไทยของเครื่องรางยาว ≥4 บรรทัดอาจทับแถวดันเต๋า · ไม่มี tutorial ดันเต๋า
- **คิว (เจ้าของโปรเจกต์อนุมัติลำดับแล้ว):** UI ความยาก → เก็บงานภาพ (ปีก, เส้นทอง, ป้ายสกิล) → แมพใหม่ใช้มอนหอคอย → ต้นไม้ใช้เศษกระดูกเต๋า · งานเขียน/ไอเดียส่ง Forge (รอเจ้าของโปรเจกต์เพิ่ม repo ในรายการอนุญาตของ Forge)
- **ค้างคำตอบ:** สถิติการเล่นแบบไม่ระบุตัวตน — ยังไม่ทำจนกว่าจะตอบ

### 2026-12-05 (ประวัติ)
**เปลี่ยนทิศ (2026-12-05): เจ้าของโปรเจกต์เล่นโหมดหอคอยแล้วงง ไม่สนุก → พักโหมดหอคอย ทำโหมดกระดานให้มี "การสุ่มแบบมีระดับ" (ความรู้สึกกาชา)** (เผยแพร่ build 15)
- โหมดหอคอยถูกซ่อนจากเมนู (เห็นเฉพาะ dev build) โค้ดและข้อมูลยังอยู่ครบ
- ตกช่องรับยูนิตของคลาสที่มีตัวตาย → ฟื้นด้วย HP `rules.tileReviveShare` (50%) · event `UnitRevived`
- **ระดับยูนิต + ลาง:** `UnitState.rarity` (common/advanced/rare/legendary) · `RunState.omen` สุ่มใหม่ทุก roll/reroll · `omenRarity()` ใน `src/sim/rarity.ts` ใช้ทั้งตอนโชว์และตอนตกช่อง · event `UnitRarityUp` · ตัวเลขใน `rules.rarity`
- ภาพ: ช่องเป้าหมายเรืองแสงตามระดับ (`views/RarityGlow.ts`), sting ตอนเต๋าหยุดที่ rare+ และวงแสงใต้เท้า (`RarityCues.ts`, `Actor.setRarity`) · เสียงผ่าน `GameHooks.onCue`
- เซฟรันมีเวอร์ชันของตัวเอง (`RUN_SAVE_VERSION` = 2) — รันเก่าถูกทิ้ง โปรไฟล์ไม่กระทบ
- log กระดานสั้นลง (ตัดบรรทัดที่จอแสดงอยู่แล้ว)
- **บาลานซ์ (ตั้งใจให้ง่ายขึ้นตามคำขอ "เกมยาก"):** โบนัสระดับ +10/+22/+40% → บอทสุ่ม 8.5% (เป้า <5% ไม่ผ่าน) · บอทฉลาด 72.3% / 73.0% (เป้า 50–70% ไม่ผ่าน) — รอผลเล่นจริงก่อนปรับ · บอทยังไม่ใช้ลางตัดสินใจทอยใหม่
- **ยังไม่ได้ทดสอบ:** sting (เสียง+แสง) ที่ความเร็วจริง, แสงระดับ advanced/rare, ข้อความไทยของป้ายระดับ, gamepad, reduced motion, resume หลังโหลด, ภาพตอนยูนิตฟื้น, ลิงก์ที่เผยแพร่ · ช่องยังเรืองแสงแม้ทีมเต็มและทุกตัวขั้นสูงสุด (ตกแล้วไม่ได้อะไร)
- **คิวถัดไป (เจ้าของโปรเจกต์รับทราบลำดับแล้ว ยังไม่ได้คัดค้าน):** พร 1 ใน 3 ก่อนประตูบอส → แท่นอัญเชิญ (จ่ายทอง เปิดการ์ด 3 เลือก 1) + ตัวนับการันตี → ฉากหลังเคลื่อนไหว → อาวุธ/โล่ → บทที่ 2 ใช้มอนหอคอย · สกิลติดตัวของระดับสูงยังไม่ได้ทำ
- **ต่อจากนั้น (2026-12-05):** ระดับที่ 5 `mythic`/เทพ (แดง) ได้จากการปลุกพลังเท่านั้น (ตำนาน + ลางตำนาน, `rules.rarity.awaken`) · หน้าตาตามระดับ ดาว = ขั้น (`unitLook.ts`, `views/TierStars.ts`) · ปีกตอนเลเวลอัป เอฟเฟกต์ปลุกพลัง เอฟเฟกต์ตีตามคลาส (`views/Wings.ts`, `AwakeningFx.ts`, `CombatFx.ts`, `hitTable.ts`) · ชุดขอภาพ `docs/ART_REQUEST_08.md` (รอไฟล์ใน `raw/08_rarity/`) · จอมือถือ: canvas ฟิตตามกล่อง host
- **คอมโบการทอย + สายฟ้าเชื่อมช่อง:** `src/sim/combos.ts`, `src/sim/chain.ts`, `RunState.rollHistory`, event `RollCombo`/`TeamShielded`/`TileChained`, ตัวเลขใน `rules.rollCombos` (คู่ ×1.5 · เรียง โล่ 12% · ตอง ทอง 20 + ลาง +1 ขั้น) และ `rules.chain` (50% / 34% ข้างละ 2 ช่อง) · ภาพ: `ComboCues.ts`, `views/RollStrip.ts`, `ChainPreview.ts`, `ChainBolt.ts`, `ComboBanner.ts` · `RUN_SAVE_VERSION` = 3
- **บาลานซ์ล่าสุด:** บอทสุ่ม 9.9% · บอทฉลาด 70.8% / 79.4% (เกินเป้าทั้งคู่ ตั้งใจ รอผลเล่นจริง) · กระดานเริ่มต้นไม่มีช่องชนิดเดียวกันติดกัน สายฟ้าเกิดเมื่อผู้เล่นวางช่องเอง (ลองสลับช่อง classic แล้วบอทฉลาดขึ้น 80% + เทสต์เก่าพัง 10 ตัว จึงถอย)
- **เผยแพร่:** Cloudflare Pages https://dicebound-9z4.pages.dev (ไฟล์อยู่ใน KV + `_worker.js`; `wrangler pages deploy` ใช้ไม่ได้ในสภาพแวดล้อมนี้) · artifact ค้างที่ build 16
- **ยังไม่ได้ทดสอบ (คอมโบ/สายฟ้า):** ตัวเลขโล่ลอยตอน "เรียง", ข้อความไทย, reduced motion, เสียง, มือถือจริง · แบนเนอร์คอมโบอยู่กึ่งกลางจอ คร่อมขอบกระดาน/ฉากสู้
- **คิวเพิ่ม:** ไอเดียทอย 3 (เต๋า 2 ลูกเลือก 1, เต๋าธาตุ, ชาร์จ) ต่อจากคอมโบ

### ก่อนหน้านี้
**โหมด THE SPIRE เล่นได้แล้วตั้งแต่ชั้น 1 ถึงจบรัน (รุ่นแรก ภาพแทนชั่วคราว) — รอเจ้าของโปรเจกต์ลองเล่น + ส่งภาพชุด 06** (2026-11-29)
- เจ้าของโปรเจกต์ยืนยันการออกแบบแล้ว: จัดเต๋า+คอมโบ · 30 ชั้น · ฮีโร่เดิม 5 + ใหม่ 3 (Trickster, Bard, Alchemist)
- sim: `src/sim/spire/` · ข้อมูล: `src/data/spire/*.json` + `spireSchema.ts` + `spireContent.ts` · หน้าจอ: `src/game/spire/` (SpireScene, SpireCombatView, spireText) · เข้าจากเมนูหลัก → `App.openSpireSetup`
- เทสต์ `tests/spire/` 15 เทสต์ · `npm run spire:stats` · ข้อความ EN/TH 217 คีย์ (`spire.*`)
- บาลานซ์ 300 รัน: บอทสุ่มชนะ 0% (ตายเฉลี่ยชั้น 7) · บอทฉลาด 65.7% · 4.3 ตา/การต่อสู้
- ทดสอบแล้ว: บอทเล่นจบ, เล่นในเบราว์เซอร์ผ่านสคริปต์จนจบรัน ทุกหน้าจอ (สู้/ประตู/รางวัล/ร้าน/ศาล/ข้อตกลง/จบ) ไม่มี error
- **ยังไม่ได้ทดสอบ:** คนจริงเล่น, gamepad จริง, Double or Nothing บนจอ (เห็นแค่ในบอท), ภาษาไทยทุกหน้าจอ (ดูแค่หน้าสู้/รางวัล/เลือกทีม)
- **แอนิเมชันต่อสู้หอคอย (2026-12-05):** เจ้าของโปรเจกต์ขอให้ตัวละครเดินเข้าไปตีกันแบบ Slotbound → ฮีโร่ยืนในสนามด้านซ้าย (`SpireActors`), เดินเข้าฉาก, พุ่งไปตีเป้าหมายแล้วเดินกลับ, ท่า attack/hurt/windup/special/enraged/defeated/victory ถูกใช้แล้ว, บอสตัวใหญ่ยืนนอกการ์ด, หลอดเลือดลดตามจังหวะที่โดนตี (`SpirePlayback` เล่น event ทีละจังหวะ แล้วค่อย redraw), กดอะไรก็ได้ระหว่างเล่นเพื่อเร่ง x5 · ค่าเวลาอยู่ที่ `TUNING.spire`
  - ทดสอบแล้ว: แคปภาพระหว่างตีในเบราว์เซอร์ (ศึกธรรมดาชั้น 1 + บอสชั้น 10) ไม่มี error · **ยังไม่ได้ทดสอบ:** โซน 2–3, ศัตรูตีหมู่, ฮีโร่ล้ม/ฟื้น, ตัวเลือกลดการสั่น (แอนิเมชันชุดนี้ยังไม่อ่านค่านั้น), ความรู้สึกจริงตอนคนเล่น
  - ยังไม่มีเฟรมเดิน (ภาพมีแค่ท่าหลัก) — การเดินเป็นการเลื่อน+กระโดดเบา ๆ ถ้าอยากได้ท่าเดินจริงต้องสร้างภาพเพิ่ม
- **ระบบไอเท็มดรอป (2026-12-05):** เจ้าของโปรเจกต์อนุมัติ: ฮีโร่ถือได้คนละ 1 ชิ้น, เฉพาะหอคอย · 22 ชิ้น 3 ระดับ (`src/data/spire/items.json`, เอฟเฟกต์ 8 แบบผูกกับเต๋า ใน `src/sim/spire/items.ts`) · มอนธรรมดาดรอป 15% อีลิท/บอสดรอปแน่นอน สูงสุด 2 ชิ้น/ศึก (`rules.loot`) · เฟสใหม่ `loot` ก่อนหน้ารางวัล (ให้ฮีโร่/ขาย, ของเก่าขายอัตโนมัติ) · หน้าจอ: `SpireItemBadge`, `SpireDrop`, case `loot` ใน `SpireScene` · ใช้ไอคอนที่มีอยู่ ยังไม่มีภาพไอเท็มเฉพาะ
  - บาลานซ์: มีไอเท็มแล้วบอทฉลาดชนะ 80% → เพิ่ม `enemyGrowthPerFloor` 0.06 → 0.0864 (สองขั้น ขั้นละ 20%) → บอทฉลาด 65.5%, บอทสุ่ม 0% (200–300 รัน)
  - วิธีทำงาน: เจ้าของโปรเจกต์ขอให้แบ่งงานให้โมเดลย่อย — Opus ทำ sim/เทสต์/บาลานซ์, Sonnet ทำหน้าจอ, Haiku ทำข้อความ EN/TH (55 คีย์) แล้วตรวจรวมที่ session หลัก
  - ทดสอบแล้ว: เทสต์ 127 ข้อ, เล่นในเบราว์เซอร์ถึงอีลิทชั้น 5 ของตกจริง → หน้าเลือก → ใส่ → เห็นบนการ์ดฮีโร่ ไม่มี error · **ยังไม่ได้ทดสอบ:** gamepad บนหน้าไอเท็ม, ข้อความอังกฤษบนจอ, ความแรงรายชิ้น (`crown_of_hands`, `first_light` น่าจะแรงสุด), บอสดรอป, คนจริงเล่น
- **ชุดภาพ 07 (2026-12-05):** เจ้าของโปรเจกต์ส่งครบ 41/41 ตัดผ่านหมด (`raw/07_spire_extra/`, atlas `spire_extra-0..1`) · ต่อเข้าหน้าจอแล้ว: ไอคอนไอเท็ม 22 ชิ้น, กรอบช่องไอเท็ม, หีบ+เอฟเฟกต์หน้าของตก, แถบบนแบบไอคอน + หลอด Overdrive (`SpireHud`), ไอคอนข้อตกลง/เหตุการณ์, ตราในหน้าเลือกทีม, ฉากชนะ/แพ้, ท่าเดิน 2 เฟรมตอนวิ่งไปตี/เดินกลับ (เดินกลับแบบถอยหลังหันหน้าเข้าศัตรู) · pipeline: ชีต `_walk` ถูกปรับสเกลให้สูงเท่าท่า idle ของตัวเดียวกัน (`matchedScale` ใน `tools/assets/process.ts`) เพราะ AI วาดท่าเดินใหญ่กว่าเดิม 12–47% · แถบ Overdrive เปลี่ยน slice ใน manifest เป็น `slice 1x2` · `store_itch_cover` ยังเป็น 1536x1024 ต้องครอป 630x500 ตอนทำหน้าร้าน · **ยังไม่ได้ทดสอบ:** ศัตรูเดินมาตีในโซน 2–3, จังหวะสลับเฟรมเดินที่ความเร็วจริง, ข้อความอังกฤษ
- **เซฟรันหอคอย (2026-12-05):** เซฟอัตโนมัติทุก action ลง `spire-run.json` (ผ่าน `SaveStore` เดิม: เว็บ = localStorage, Electron = userData/saves เขียนแบบ atomic + .bak) · `src/app/spireSave.ts` ตรวจรูปร่าง + id ทุกตัวต้องมีใน content, `saveVersion` 1 + migrate · เมนู The Spire มี "เล่นต่อ (ชั้น N)" / "เริ่มรันใหม่" · pause มี "เซฟแล้วกลับเมนู" · ล้างเซฟเมื่อจบรัน/ทิ้งรัน · โค้ดหอคอยใน App ย้ายไป `src/app/spireSession.ts` (App.ts เหลือ 336 บรรทัด) · dev: `window.diceboundApp.spire` เป็น session แล้ว ตัวฉากคือ `.spire.scene` · เทสต์ 148 ข้อ · **ยังไม่ได้ทดสอบ:** Electron เขียนไฟล์จริง, ไฮไลต์เต๋าที่เลือกค้างไว้ไม่ถูกเซฟ
- **ยังไม่ได้ทำ:** แอนิเมชันทอย, สถิติ/ปลดล็อก/สมุดสะสมของโหมดนี้, ฉากหลังตามโซน
- จุดที่ทำต่างจากเอกสารออกแบบจดไว้ท้าย `docs/SPIRE_DESIGN.md` (หัวข้อ "สถานะการทำจริง")
- `src/app/App.ts` ยาว 379 บรรทัด (เกินเกณฑ์ ~300) — ควรแยกส่วนเมนูหอคอยออกเป็นไฟล์ของตัวเอง
- ชุดภาพ `raw/06_spire/`: **ครบ 49/49** (2026-11-29) ตัดผ่านหมด ไม่มีคำเตือน · ใช้ในหน้าจอแล้ว: ฮีโร่ใหม่ 3, มอน 12, อีลิท 3, บอส 3 (ท่า idle), ภาพเปิดตัวบอส (พื้นหลังหน้าข้อตกลง), ฉากหลัง 3 โซน, เต๋า 6 ชนิด, ไอคอนเงื่อนไข/เจตนา/ประตู/เรลิก, เอฟเฟกต์ 10 ชุด
  - Trickster/Bard: เจ้าของโปรเจกต์เลือกชุด `Spire_4_Heroes_Complete` (2026-11-29) — ใช้ชุดนั้นแล้ว · Alchemist มาจาก `Spire_3_Heroes`
  - ลำดับไอคอนบนชีตตรงกับคำสั่งสร้างภาพทุกชีต (ตรวจด้วยตาแล้ว) · แผนที่ลำดับอยู่ใน `src/game/spire/spireText.ts`
  - `ui_spire_tower` ยังไม่ได้ใช้ (ยังไม่มีหน้าแผนที่หอคอย) · `GameAssets.has()` ตอนนี้ไม่นับเฟรม placeholder
- Tower Defense: เจ้าของโปรเจกต์อยากทำภายหลัง ยังไม่ได้ตัดสินวิธี (ข้อเสนอ: ต้นแบบเฉพาะตรรกะก่อน)
- M6 ส่งมอบแล้ว ยังรอเจ้าของโปรเจกต์ลองเล่น/ตรวจ (เกณฑ์ผ่าน M6: "คนใหม่เล่นเองได้โดยไม่ต้องอธิบาย")
- M7 (Steam) ยังไม่เริ่ม: ต้องการ Steam app id และเครื่อง Windows ที่ลง Steam จากเจ้าของโปรเจกต์
- ลิงก์เล่นบนเบราว์เซอร์ (ส่วนตัว โหลด ~10.6 MB): https://claude.ai/artifact/Lx54YP2JHKYjakMj9hYLpc · อัปเดตด้วย `npm run build:play` แล้ว publish `dist/play.html` + ไฟล์ใน `dist/play-files.json` (ชื่อไฟล์ js เปลี่ยนทุก build ต้องลบของเก่าด้วย) · ตอนนี้เป็นเวอร์ชัน 13 (หอคอย + ไอเท็ม + ภาพชุด 07 + เซฟรัน) · js ที่ publish อยู่: `BitmapFont-CbwpGuiw`, `CanvasRenderer-DuJ6WzAb`, `Filter-BISBLdRa`, `RenderTargetSystem-B724pkvg`, `WebGLRenderer-DE9J6xIJ`, `WebGPURenderer-CGGxJWSa`, `browserAll-Dgr9zmmP`, `getTexelRangeRects-BZcyDSOr`, `index-ykIBncj0`, `init-K2ejgJIR`, `webworkerAll-Cz4_1QSp` · ต้อง list ไฟล์ของ artifact ก่อน publish ทับ `manifest.json`
- Gallery: https://claude.ai/artifact/SLAa4PiLNfbGRkDptKUrca
- แผนภาษาอื่น: `docs/LOCALIZATION.md` (เจ้าของโปรเจกต์ขอ 2026-11-29)
- กติกาที่ตีความเองอยู่ใน `docs/DESIGN_ASSUMPTIONS.md` — ข้อ 44–46 อนุมัติแล้ว ที่เหลือยังไม่ได้ยืนยันทีละข้อ
- M0 ยังค้างข้อเดียว: เปิด .exe บน Windows จริง

## ทำไปแล้ว
- รับภาพครบ 5 ชุด ตรง manifest ทุกชุด: `01_characters` 26/26, `02_monsters` 32/32, `03_icons` 18/18, `04_ui` 29/29, `05_effects` 26/26 (รวม 131 ไฟล์)
- **M0:** โครง Vite + TypeScript (strict) + PixiJS v8 + Electron, โฟลเดอร์ตาม CLAUDE.md §3
  - `npm run dev` (เบราว์เซอร์) · `npm run dev:electron` · `npm run build:win` → `release/DICEBOUND 0.0.0.exe` (portable) + `release/win-unpacked/`
  - `npm run check` = typecheck + lint + test + validate data (ผ่าน: 8 เทสต์)
  - ESLint บังคับกฎ sim: `src/sim/` ห้าม import pixi/electron/ชั้นบน ห้าม `Math.random` / `Date.now` / `window`
  - seeded RNG (`src/sim/rng.ts`) state เป็น JSON ได้ + เทสต์ seed เดิมผลเดิม
  - i18n `t('key')` EN/TH + ตรวจ key สองภาษาตรงกันใน `validate:data`
  - `PlatformService` + `WebPlatform` (no-op)
  - letterbox 1920×1080 (integer scale เมื่อจอ ≥ design, เศษส่วนเมื่อเล็กกว่า)
  - Electron: `contextIsolation`, `sandbox`, ไม่มี `nodeIntegration`, DevTools ปิดใน build จริง, CSP ไม่มี `unsafe-eval`
  - CI: `.github/workflows/dicebound.yml` (check บน Linux → build .exe บน Windows แล้วแนบเป็น artifact)

- **M1:** `npm run assets` (≈25 วิ รันซ้ำได้) → `assets/atlases/*.png` (13 หน้า, 482 ชิ้น) + `assets/images/*.webp` (22 ภาพใหญ่) + `assets/manifest.json` + `docs/ASSET_REPORT.md` + `docs/asset-samples/`
  - ตัดชีตจากพิกเซลจริง: ท่าทาง = ก้อนพิกเซลที่ต่อกัน (กัดขอบ mask ชั่วคราวถ้าท่าชนกัน), เอฟเฟกต์พื้นดำ = ช่วงคอลัมน์ที่มีแสง, กริด = ก้อนพิกเซลจัดเข้าช่อง, ช่องกระดาน = หารอยต่อจาก alpha
  - ทุกชีตตัดได้ครบตามจำนวนใน manifest (131 ไฟล์: 127 ใช้ในเกม + 4 mock อ้างอิง) ไม่มี placeholder
  - หน้า gallery (`gallery/index.html`, dev เท่านั้น ไม่เข้า build เกม): แท็บตามหมวด, สลับพื้นหลัง, ค้นหา id, เล่นวนเอฟเฟกต์, แท็บเทียบ nearest กับ lanczos
  - เทสต์ pipeline 9 ข้อ (`tests/tools/assets.test.ts`) รวมทั้งหมด 17 เทสต์

- **M2:** ตัวจำลองเกมล้วนใน `src/sim/` (ไม่มี Pixi/DOM/เวลา/`Math.random` — lint บังคับ)
  - `createRun(content, seed)` และ `applyAction(content, state, action) → { state, events }` · state เป็น JSON ทั้งก้อน (รวมสถานะ RNG) · ไม่แก้ state ที่ส่งเข้ามา
  - ครบวงจร Act 1: ทอย / ทอยใหม่ / เต๋าบังคับ, เดิน, ผลช่อง 9 แบบ, อัปช่อง, ซินเนอร์จี, คลื่นมอน + NEXT WAVE, สู้ 4 ยกต่อตา, ด่านประตู (อีลิท/บอสมีท่าตั้งท่าเตือน), หัวใจ, ชนะ/แพ้
  - events 29 ชนิดให้ชั้น game เอาไปเล่นแอนิเมชัน (`src/sim/types.ts`)
  - ข้อมูลเกมอยู่ใน `src/data/game/*.json` 8 ไฟล์ + schema (zod) + ตรวจ id ซ้ำ/อ้าง id ที่ไม่มี ใน `npm run check`
  - บอทสุ่ม (`src/sim/bots/randomBot.ts`) · `npm run sim:stats` = 1,000 รันใน 0.7 วิ
  - เทสต์ sim 30 ข้อ (รวมทั้งโปรเจกต์ 47)

- **M3 (รอบแรก):** ชั้นแสดงผล PixiJS ใน `src/game/` — อ่าน state + เล่น events เท่านั้น ทุกการกระทำส่งเป็น action เข้า sim
  - จอ 1920×1080: กระดานซ้าย (ภาพกระดาน Act 1, ช่อง 16 ช่อง + กรอบดาว, หมากกัปตันกระโดดทีละช่อง, กรอบเป้าหมาย, เส้นซินเนอร์จี, ลูกเต๋ากลิ้งกลางกระดาน) · ฉากต่อสู้ขวา (ฉากทะเลทราย, ทีม/มอน/อีลิท/บอสด้วยภาพจริง, แถบเลือด)
  - แอนิเมชันด้วย tween ตาม CLAUDE.md §4: หายใจ, ย่อ-พุ่ง-เด้งกลับ, เฟรม hurt + กระพริบ + ถอย, ยุบตอนตาย, เอฟเฟกต์ additive, ตัวเลขดาเมจเด้ง, สั่นจอ, แบนเนอร์ (SIX / LEVEL UP / SYNERGY / BOSS / LAP CLEAR / VICTORY / DEFEAT) · ค่า timing ทั้งหมดใน `src/game/anim/tuning.ts`
  - แผง NEXT WAVE, ทอง/หัวใจ/รอบ, ข้อความอธิบายช่องเป้าหมายก่อนตัดสินใจ, เปรียบเทียบก่อน/หลังอัป, บันทึกเหตุการณ์ 5 บรรทัด, ปุ่มความเร็ว ×1/×2, หน้าจบรัน + เริ่มใหม่
  - เมาส์ + คีย์บอร์ด (Space/Enter = ปุ่มทอง, R/Esc = ปุ่มม่วง, 1–6 = เต๋าบังคับ, F = ความเร็ว)
  - ข้อความทั้งหมดผ่าน `t()` มี EN + TH (145 key) · ชื่อเฉพาะใช้ภาษาอังกฤษทั้งสองภาษา
  - atlas เปลี่ยนเป็น WebP → `assets/` 33 MB เหลือ 11 MB

- **M4:** ระบบลึก ทั้งใน sim และหน้าจอ
  - ผู้นำทีม 3 คน (หน้าเลือกตอนเริ่มรัน, หมากบนกระดานเปลี่ยนตามผู้นำ) · รางวัล 1 ใน 3 หลังชนะด่านประตู · วางช่องใหม่ทับช่องบนกระดาน · หน้าเต๋าพิเศษ 6 แบบ · เรลิก 18 ชิ้น · ร้านค้า (Bazaar) · การ์ดดวง (Fate Deck) 8 ใบ · ช่องใหม่ 7 แบบ
  - โบนัสถาวรทุกอย่าง (ผู้นำ/เรลิก/ซินเนอร์จี) ใช้คำศัพท์ชุดเดียว (`mods`) และผลทันทีทุกอย่าง (ช่อง/การ์ด/ของในร้าน/หน้าเต๋า) ใช้ `instant` ชุดเดียว → เพิ่มเนื้อหาใหม่ได้ด้วยข้อมูลล้วน
  - หน้าจอ: ชี้ที่ช่องไหนก็ได้เพื่อดูว่าทำอะไร + ค่าอัป · ชี้ที่เรลิก/ซินเนอร์จี/หน้าเต๋าพิเศษเพื่อดูผล · แถวหน้าเต๋า 6 ด้านและเรลิกในแผงขวา
  - บอทฉลาด (`src/sim/bots/smartBot.ts`) · `npm run sim:stats` แสดงผลบอท 2 แบบ × ผู้นำ 3 คน

- **M5:** เนื้อหาครบ 10 รอบ
  - Act 2 (หนองน้ำ), Act 3 (ปราสาท), Final (ห้วงลูกเต๋า): มอนใหม่ 12 ตัว + ลูกน้อง, อีลิท 2, บอส 3 (บอสสุดท้าย 2 ร่าง) · ความสามารถ: พิษ, แตกตัว, ระเบิด, ฮีล, อัญเชิญ, คลั่ง
  - ช่องอันตราย Bog (Act 2) และ Curse (Act 3 + Final) · กระดาน/ฉากเปลี่ยนตาม Act · ภาพเปิดตัวบอสเต็มจอ
  - `npm run balance` → `docs/BALANCE_REPORT.md` (บอท 3 แบบ × 1,000 รัน: สุ่ม / โลภอัปทุกช่อง / เน้นซินเนอร์จี)

- **ที่ใช้ทอง 3 อย่าง** (เจ้าของโปรเจกต์ขอแทนการลดทอง): ซื้อทอยใหม่ราคาขึ้นทีละขั้น · แจ็กพอตสะสมที่ Devil's Dice (โชว์ตัวเลขบนช่อง) · แคมป์หลังชนะด่านประตู (สุ่มรางวัลใหม่ / ซื้อรางวัลชิ้นที่สอง / ซื้อหัวใจคืน) · `npm run balance` มีตารางเศรษฐกิจเพิ่ม

- **M6:** Meta + UX
  - **เซฟ:** `profile.json` + `run.json` · เซฟอัตโนมัติทุกครั้งที่เกมรอผู้เล่น · เล่นต่อจากเมนูหลัก · `saveVersion` + migrate ทีละเวอร์ชัน · ไฟล์เสียไม่ทำเกมพัง · desktop เขียนแบบ atomic (.tmp → rename) + เก็บ .bak ใต้ `userData/saves` · เบราว์เซอร์ใช้ localStorage
  - **เมนู:** เมนูหลัก, หยุดเกม (Esc / Start), ตั้งค่า (เสียง 3 ระดับ, ภาษา, ความเร็ว, ลดการสั่น, ปิดเสียงเมื่อไม่ focus, โหมดหน้าต่าง, รีเซ็ตเซฟ), เครดิต, ออกจากเกม, หน้าสรุปผลรัน
  - **ปลดล็อก (ตัวเลือก ไม่ใช่ตัวเลข):** ผู้นำ 2 คน, ช่อง 3 แบบ, หน้าเต๋า 3 แบบ, กระดาน Crossroads · **Ascension 1–10** (ข้อเสียเปรียบสะสม) · **สมุดสะสม** (มอน/เรลิก/ช่อง/หน้าเต๋า เงาดำจนกว่าจะเจอ)
  - **Tutorial รันแรก:** คำแนะนำ 10 ใบ ขึ้นครั้งแรกที่ถึงสถานการณ์นั้น จำไว้ในโปรไฟล์
  - **Gamepad + คีย์บอร์ดครบทุกหน้าจอ:** ทุกอินพุตแปลงเป็น action กลาง (`src/app/input.ts`) · เลื่อน focus ในเมนู, การ์ด, ปุ่ม, หน้าเต๋า, และเลือกช่องวางบนกระดาน · ป้ายปุ่มบนจอเปลี่ยนตามอุปกรณ์ ([Space]/[R] หรือ [A]/[X])
  - **เสียง:** เสียงประกอบ 23 เสียงสังเคราะห์จากโค้ด (`npm run audio`) ผูกกับ event ของเกม · ยังไม่มีเพลง
  - **ภาษา:** ทะเบียนภาษา, ตรวจ placeholder, ภาษาทดสอบ `qps`, `npm run i18n:export` / `i18n:import`, 365 ข้อความ EN + TH

## ทดสอบแล้ว / ยังไม่ได้ทดสอบ
- ✅ M6: 91 เทสต์ผ่าน (เซฟ/โปรไฟล์/ปลดล็อก/Ascension/ภาษา/tips 13 ข้อใหม่) · ในเบราว์เซอร์เห็นด้วยตา: เมนูหลัก (EN + TH), ตั้งค่า, สมุดสะสม, หน้าเลือกผู้นำ (ตัวที่ล็อกบอกวิธีปลดล็อก), tip, หยุดเกม, **รีโหลดหน้าแล้วกด Continue กลับมาที่ตาเดิม**, focus ด้วยลูกศร, หน้าสรุปผลพร้อมรายการปลดล็อก · ตัว desktop (Electron บน Linux) เปิดได้ไม่มี error
- ❌ M6: **ยังไม่ได้ทดสอบด้วย gamepad จริง** — ทดสอบได้แค่ทางคีย์บอร์ดซึ่งใช้ action ชุดเดียวกัน · ยังไม่ได้ทดสอบบน Steam Deck
- ❌ M6: **ยังไม่ได้ฟังเสียงจริง** (เครื่อง build ไม่มีลำโพง) — ไฟล์ถูกสร้างและโหลดได้ แต่ความดัง/ความเหมาะของแต่ละเสียงต้องให้คนฟัง
- ❌ M6: เซฟบน desktop (IPC + atomic write) ยังไม่ได้ทดสอบจริง ทดสอบแค่ทาง localStorage และ unit test · โหมดหน้าต่าง/ไร้ขอบ/เต็มจอ ยังไม่ได้ทดสอบ
- ❌ M6: "คนใหม่เล่นเองได้" ยังไม่ได้พิสูจน์ — ต้องให้คนที่ไม่เคยเห็นเกมลอง
- ✅ ที่ใช้ทอง: 78 เทสต์ผ่าน (6 ข้อใหม่) · บาลานซ์หลังเพิ่ม: บอทสุ่ม 4.1%, บอทฉลาด 54.1% / 61.9% · เห็นด้วยตาในเบราว์เซอร์: หน้าแคมป์ทั้งสองขั้น, ร้านค้า, การวางหน้าเต๋า, ตัวเลขแจ็กพอตบนช่อง, คำอธิบายตอนชี้ที่ช่อง
- ⚠️ แก้ข้อสรุปเดิม: "ทองเหลือเฟือ" เกินจริง — ตัววัด "อัปอย่างน้อย 1 ครั้ง" อิ่มตัวเสมอ วัดเป็นเงินจริงแล้วกระดานจบที่ดาวเฉลี่ย 2.28/3 และเหลือทอง ~10% (ดู `docs/DESIGN_ASSUMPTIONS.md` ท้ายไฟล์)
- ✅ M5 เป้าบาลานซ์ §5: บอทสุ่มชนะ 4.3% (< 5%) · บอทฉลาด 51.2% / 57.8% (50–70%) · บอส 4 ตัวชนะใน 7.8–10.7 ยก (8–14) เหลือเลือด 37–54% (30–60%)
- ⚠️ M5 เป้า "ช่องที่ถูกอัปในรันที่ชนะ 10–60%" **ยังไม่ผ่านตามตัววัดเดิม** (ช่องเริ่มต้น 69–99%) — ตัววัดนี้นับ "อัปอย่างน้อย 1 ครั้ง" จึงอิ่มตัวกับบอทที่อัปทุกครั้ง ไม่ได้แปลว่าทองล้น (ดูตารางเศรษฐกิจใน `docs/BALANCE_REPORT.md`)
- ⚠️ M5: บอสโกเลม (รอบ 3) บอทฉลาดชนะแค่ 65% ขณะที่บอส Act 2 ชนะ 88% — กราฟความยากไม่เรียบ ยังไม่ได้แก้
- ✅ M5: 72 เทสต์ผ่าน (12 ข้อใหม่) · เล่นอัตโนมัติในเบราว์เซอร์ 640 การกดผ่านถึง Act 3 ไม่มี error · เห็นด้วยตา: กระดาน/ฉาก Act 2 และ Act 3, มอนใหม่, ช่องอันตรายบนกระดาน, หน้าเลือกรางวัล
- ❌ M5: ยังไม่ได้เห็นด้วยตา: ภาพเปิดตัวบอส, บอส Act 2/3 และบอสสุดท้าย, รอบ 10 (ฉาก final_void), หน้าชนะ · ยังไม่ได้เปิดลิงก์ที่ publish รอบนี้ · ยังไม่ได้รันใน .exe
- ✅ M4: 60 เทสต์ผ่าน (13 ข้อใหม่ของระบบ M4) · บอทฉลาด 1,000 รันจบทุกรันและใช้ครบทุกระบบ (ร้าน, การ์ดดวง, รางวัลทั้ง 3 แบบ, เรลิก, ซินเนอร์จี)
- ✅ M4: เล่นอัตโนมัติในเบราว์เซอร์ 230 การกดผ่านหลายรัน ไม่มี error · เห็นด้วยตา: หน้าเลือกผู้นำ, ช่องใหม่ถูกสร้างบนกระดาน, เรลิกขึ้นในแผง, การสู้บอสโกเลม (ตั้งท่า + Seismic Slam)
- ❌ M4: ยังไม่ได้เห็นด้วยตา: หน้าร้านค้าและหน้าเลือกรางวัล (ใช้ component เดียวกับหน้าเลือกผู้นำ), การวางหน้าเต๋า, คำอธิบายตอนชี้ที่ช่อง
- ❌ M4: ยังไม่ได้เปิดลิงก์ที่ publish รอบนี้ · ยังไม่ได้รันใน .exe
- ✅ M3: เล่นอัตโนมัติในเบราว์เซอร์ 260 การกด (หลายรันจนจบ ทั้งชนะและแพ้ + เริ่มรันใหม่) ไม่มี error · ดูภาพหน้าจอ: ทอย, เลือกเดิน, อัปช่อง, ซินเนอร์จี, อีลิท, สู้คลื่น, หน้าแพ้
- ✅ M3: หน้า static ที่ publish (`dist/play.html`) รันผ่าน static server ที่ 1280×800 และ 900×560 — แสดงผลถูก ตัวอักษรอ่านได้
- ❌ M3: **ยังไม่ได้เปิดลิงก์ที่ publish จริง** (ทดสอบไฟล์ชุดเดียวกันในเครื่อง build)
- ❌ M3: ไม่เคยเห็นการสู้บอสโกเลมแบบเต็ม ๆ ด้วยตา (ท่าตั้งท่า/ไม้ตาย/ตาย) — เทสต์ sim ผ่าน แต่ภาพยังไม่ได้ตรวจ
- ❌ M3: ยังไม่ได้รันในตัว Electron/.exe หลังเพิ่มเกม · ยังไม่ได้ทดสอบภาษาไทยในเกม · ยังไม่มี gamepad (M6)
- ❌ M3: "รู้สึกดีไหม" ตัดสินไม่ได้จากเครื่อง build — ต้องให้เจ้าของโปรเจกต์เล่น
- ✅ M2 เกณฑ์ผ่าน: บอทสุ่ม 1,000 รันจบทุกรันไม่ crash · seed เดิมได้ event และ state เดิมทุกตัวอักษร · เซฟ/โหลดกลางรันแล้วเล่นต่อได้ผลเท่ากัน
- ❌ M2: ยังไม่มีใครลองเล่นจริง — ความสนุกและบาลานซ์ยังไม่ได้พิสูจน์ (บอทสุ่มชนะ 12.5% เป้า M5 คือ < 5%)
- ✅ M1: `npm run check` ผ่าน · เปิด gallery ทุกแท็บในเบราว์เซอร์ที่ 1500px และ 400px ไม่มี error ไม่มีเลื่อนแนวนอน
- ✅ M1: ดูด้วยตาแล้ว — ตัวละคร (archer ทั้ง 3 tier, cleric t1), มอน 8 ตัว, เอฟเฟกต์ 2 ชุด, ตัวอย่างย่อภาพ 3 คู่: เท้าเส้นเดียวกัน สเกลคงที่ ไม่มีชิ้นส่วนข้ามท่า
- ❌ M1: ยังไม่ได้ดูด้วยตาทีละชิ้น: icons, ui, ภาพใหญ่, บอส/อีลิท และตัวละคร/มอน/เอฟเฟกต์ที่เหลือ — ให้เจ้าของโปรเจกต์ตรวจใน gallery
- ❌ M1: ยังไม่ได้เปิดหน้า gallery ที่ publish แล้วด้วยตัวเอง (ทดสอบไฟล์เดียวกันผ่าน dev server)
- ✅ `npm run check` ผ่าน · `npm run build` ผ่าน
- ✅ dev server ในเบราว์เซอร์ที่ 1920×1080 และ 1280×800 (ไทย) — แสดงผลถูก ไม่มี console error
- ✅ แอป Electron (Linux, จอเสมือน) โหลด build จริง — มี canvas, bridge `window.dicebound`, renderer ไม่มี `require`
- ✅ `npm run build:win` บน Linux ได้ไฟล์ .exe
- ❌ **ยังไม่ได้เปิด .exe บน Windows จริง** (เครื่อง build เป็น Linux ไม่มี wine) — เจ้าของโปรเจกต์ต้องเปิดเอง = เกณฑ์ผ่าน M0
- ❌ `npm run dev:electron` ยังไม่ได้รันทั้งคำสั่ง (ทดสอบแยกส่วน: vite dev และ electron โหลด build)
- ✅ CI รันแรกผ่านทั้ง 2 job (check บน Linux, build-win บน Windows) ได้ artifact `dicebound-win-portable`
- ❌ tag `dicebound-m0` สร้างในเครื่อง build แล้วแต่ push ไม่ขึ้น (remote ตัดการเชื่อมต่อ) — M0 อยู่ที่ commit `67d5fa2`

## ค้างอยู่ (รอเจ้าของโปรเจกต์)
- [ ] **ให้คนที่ไม่เคยเล่นลองโดยไม่อธิบาย** (เกณฑ์ผ่าน M6) แล้วบอกว่าติดตรงไหน
- [ ] ฟังเสียงประกอบ แล้วบอกเสียงไหนดัง/เบา/น่ารำคาญ · ลอง gamepad ถ้ามี
- [ ] ตัดสินเรื่องภาษาอื่นใน `docs/LOCALIZATION.md` ข้อ 3 (ชื่อเฉพาะแปลไหม, ฟอนต์, ใครแปล, แบนเนอร์ที่เป็นภาพ)
- [ ] หาเพลง (BGM) ที่มีสิทธิ์ใช้เชิงพาณิชย์ — ระบบเสียงพร้อมรับแล้ว
- [ ] ลองเล่นรันเต็ม 10 รอบ แล้วบอกสิ่งที่ไม่ตรงใจ (ดู `docs/DESIGN_ASSUMPTIONS.md` ข้อ 24–46) — โดยเฉพาะ: รันยาวไปไหม (≈45 ตา), ที่ใช้ทอง 3 อย่างสนุกไหม ราคาเหมาะไหม, บอสตัวไหนยาก/ง่ายเกิน

## รู้ว่ายังขาด (ยังไม่ได้ทำ)
- เพลง (BGM) ยังไม่มี · ฟอนต์ยังใช้ของเครื่อง ไม่ได้ฝัง (ดู `docs/LOCALIZATION.md`)
- เลือกความละเอียดจอและ VSync (§6) ยังไม่มี — มีแค่โหมดหน้าต่าง 3 แบบ
- global error handler ที่เขียน log ลงไฟล์ (§6) ยังไม่ได้ทำ → M8
- `src/game/GameScene.ts` ยาว 312 บรรทัด เกินเกณฑ์ ~300 เล็กน้อย
- ชื่อ/เลือดตัวเลขของมอนและยูนิต, ไอคอนสถานะ (บัฟ/โล่) บนตัว
- เส้นซินเนอร์จีใช้เส้นวาดธรรมดา ยังไม่ได้ใช้ภาพ `fx_synergy_lines`
- ท่า attack/hurt มีเอฟเฟกต์วาดติดมา ซ้อนกับเอฟเฟกต์ของโค้ด — ยังไม่ได้เลือกอย่างใดอย่างหนึ่ง
- บาลานซ์: กด "เดิน + อัปทุกครั้ง" ก็ชนะได้บ่อย — ง่ายเกิน (ตัวเลขยังเป็นร่างแรก)
- [ ] **อ่าน `docs/DESIGN_ASSUMPTIONS.md` แล้วบอกข้อที่ไม่ตรงใจ** (ข้อที่กระทบความรู้สึกเกมมากสุด: 1, 6, 11–12, 17, 21)
- [x] ตรวจ gallery — โอเค (2026-11-28)
- [x] วิธีย่อภาพ: **lanczos + sharpen** — เจ้าของโปรเจกต์ให้เลือกวิธีที่ดีที่สุด (2026-11-28) ปิดข้อ 9.2 ใน CLAUDE.md
- [ ] ข้อที่ต้องตัดสินอื่น ๆ อยู่ใน `docs/ASSET_REPORT.md` หัวข้อ 5
- [ ] เปิด .exe บน Windows ยืนยัน M0
- [ ] `04_ui`: `ui_menu_bg`, `ui_run_map` เป็นแนวตั้ง 1080×1920 แต่เกมเป็นแนวนอน — สร้างเวอร์ชันแนวนอนหรือไม่ (`mock_*` 4 ไฟล์ก็แนวตั้ง แต่ใช้อ้างอิงเท่านั้น)
- [ ] `03_icons`: ชื่อของช่อง/ไอคอนแต่ละชิ้น (manifest บอกแค่ `tile_<name>` / `icon_<name>`) — ขอโฟลเดอร์ `prompts/` หรือรายชื่อ
- [ ] `03_icons` + ภาพหน้า/หมากใน `01_characters`: ขอบนุ่มกว่าชุด effects/UI — ดูใน gallery (M1) แล้วตัดสินว่าสร้างใหม่ไหม

## ขั้นต่อไป
**M7 — Steam** (เริ่มเมื่อ M6 ได้รับการยืนยัน): SteamPlatform, achievements 25–30 อัน, cloud save, overlay, rich presence, Demo build, อัปโหลดผ่าน steamcmd
M7 ต้องการจากเจ้าของโปรเจกต์: **Steam app id** (ต้องสมัคร Steamworks และจ่ายค่า app ก่อน) และเครื่อง Windows ที่ลง Steam สำหรับทดสอบจริง — เครื่อง build นี้ทดสอบ Steam ไม่ได้

## การตัดสินใจ + เหตุผล
- **โปรเจกต์อยู่ในโฟลเดอร์ `dicebound/` ของ repo `ragrebuildproject`** — เจ้าของโปรเจกต์ขอให้แยกโฟลเดอร์ใน repo เดิม · path ใน `CLAUDE.md` นับจาก `dicebound/` · `CLAUDE.md` ที่ root ของ repo เป็นของโปรเจกต์ Ragnarok ไม่ใช้กับโฟลเดอร์นี้
- **TypeScript 6.0.3 ไม่ใช่ 7.x** — `typescript-eslint` 8.74 รองรับ TS `<6.1.0` เท่านั้น อัปเมื่อ typescript-eslint รองรับ
- **Electron main/preload คอมไพล์เป็น CommonJS** (`dist-electron/`) — preload แบบ sandbox เป็น ES module ไม่ได้
- **ไลบรารี runtime (pixi.js, @pixi/sound, zod) อยู่ใน `devDependencies`** — Vite bundle เข้า `dist/` แล้ว ถ้าอยู่ใน `dependencies` electron-builder จะก๊อป `node_modules` ซ้ำเข้า `app.asar` (+86 MB)
- **`win.signAndEditExecutable: false`** — แก้ icon/metadata ของ .exe ต้องใช้ wine บน Linux; ยังไม่มีไอคอนแอป (รอ pipeline M1) → ตั้งไอคอน + เปิดกลับตอน build บน Windows/CI
- **import `pixi.js/unsafe-eval`** — ให้ Pixi ทำงานภายใต้ CSP ที่ไม่มี `unsafe-eval`
- **tag ใช้ชื่อ `dicebound-m<N>`** แทน `m<N>` — repo นี้มีหลายโปรเจกต์ กันชื่อชน
- **M1 — ย่อด้วย lanczos + sharpen (ตัดสินแล้ว)** — เจ้าของโปรเจกต์มอบให้เลือก · ภาพต้นฉบับไม่ได้อยู่บน pixel grid จริงและย่อด้วยอัตราส่วนไม่ลงตัว (0.36–0.85) nearest จะทิ้งพิกเซลแบบสุ่ม ทำให้เส้นขอบขาด/หนาไม่เท่ากัน lanczos เฉลี่ยพิกเซลจึงเก็บรายละเอียดครบ · ชุดเอฟเฟกต์ไม่ถูกย่อ (สเกล 1.00) จึงคมเท่าเดิมทั้งสองวิธี
- **M1 — id ของชิ้นที่ manifest ไม่ตั้งชื่อ ใช้เลขลำดับชั่วคราว** (`icons_items_3`) — ไม่เดาชื่อจากภาพ เพราะ id เปลี่ยนไม่ได้หลังปล่อยเกม
- **M1 — สเกลร่วมต่อ "ตัว"** — ตัวละครตัวเดียวกันทุก tier และบอสชีต A+B ใช้สเกลเดียวกัน (ท่าที่ใหญ่สุดพอดีผืน final_size ไม่ขยายเกิน 1.0) จัดชิดล่างกึ่งกลาง · เอฟเฟกต์จัดกึ่งกลางและใช้แถบแนวตั้งร่วมกันทั้งชีตเพื่อไม่ให้กระโดดระหว่างเฟรม
- **M1 — alpha ถูกปัดเป็น 0/255 ที่ค่า 128** — ต้นฉบับ alpha ไม่สะอาด (ตัวภาพ ~252, พื้น 0–7)
- **M1 — ภาพฉาก/ภาพใหญ่เก็บเป็น WebP แยกไฟล์ (คุณภาพ 92) ไม่เข้า atlas** — 22 ภาพรวม 4.2 MB (ถ้าเป็น PNG ≈ 50 MB) · ภาพโปร่งใสที่ใหญ่เกิน 512 (โลโก้) เป็น WebP lossless
- **M1 — atlas หน้าละ 2048 px** — ปลอดภัยกับการ์ดจอออนบอร์ดรุ่นเก่า
- **M1 — `assets/` commit ลง repo** — เกมและ CI build ได้โดยไม่ต้องรัน pipeline (33 MB)
- **M1 — Vite `publicDir: 'assets'`** — เกมโหลด `manifest.json` / `atlases/` / `images/` จาก root ของเว็บ
- **M2 — `applyAction(content, state, action)` ไม่รับ `rng` แยก** — สถานะ RNG อยู่ใน `state.rng` เพื่อให้ state ก้อนเดียวเซฟ/โหลด/replay ได้ครบ (CLAUDE.md §3 เขียน `applyAction(state, action, rng)`; ผลลัพธ์เดียวกัน: สุ่มผ่าน seeded RNG ตัวเดียว)
- **M2 — ความ pure ทำด้วย `structuredClone` ต้นฟังก์ชัน** แล้วแก้สำเนา — ง่ายและพิสูจน์ด้วยเทสต์ว่า input ไม่ถูกแก้ · เร็วพอ (1,000 รัน 0.7 วิ)
- **M2 — เนื้อหาเฉพาะ Act 1, จำนวนรอบมาจาก `laps.json`** — เพิ่ม Act 2–3 ตอน M5 ได้โดยเพิ่มข้อมูล
- **M2 — กติกาที่ CLAUDE.md ไม่ได้ระบุ ร่างไว้ก่อนแล้วจดใน `docs/DESIGN_ASSUMPTIONS.md`** — ไม่มีตัวเลข/รายละเอียดให้ทำตาม และเจ้าของโปรเจกต์ต้องการให้งานเดิน
- **M3 — atlas เป็น WebP** — ภาพที่ถูกย่อแล้ว (ตัวละคร/มอน/ไอคอน) ใช้ lossy คุณภาพ 92 + alpha lossless (เล็กลง ~5 เท่า มองไม่เห็นความต่าง) · pixel art ที่ไม่ถูกย่อ (ui/effects) ใช้ lossless · เหตุผล: เจ้าของโปรเจกต์เน็ตช้า และช่วยเพดานขนาดติดตั้ง
- **M3 — การเล่น event ทีละตัวตามลำดับ** — แต่ละ event รอถึง "จังหวะกระทบ" แล้วไปต่อ (ท่าเด้งกลับซ้อนกับตัวถัดไป) · จบทุก action จะ sync ทุก view กับ state จริงเสมอ กันภาพเพี้ยนสะสม
- **M3 — รับ input ไม่ได้ระหว่างเล่นแอนิเมชัน** — กันการเริ่ม action/รันใหม่ซ้อนกัน (เจอเป็นบั๊กตอนทดสอบ)
- **M3 — ลิงก์เล่นบนเบราว์เซอร์ใช้ไฟล์ build ชุดเดียวกับ .exe** (`tools/make-play-page.mjs` แค่ทำหน้า HTML ห่อ)
- **M4 — สถานะ "รอเลือก" อยู่ใน state** (`rewardOptions`, `shop`, `pendingTile`, `pendingFace`) + phase ใหม่ 4 แบบ — เซฟ/โหลดกลางหน้าร้านหรือหน้ารางวัลได้ และบอทเล่นผ่าน `legalActions` เหมือนผู้เล่น
- **M4 — หน้าเต๋าพิเศษยังเดินตามแต้มของด้านที่ใส่** — ลูกเต๋ายังเป็น 1–6 เสมอ การวางแผนระยะเดินไม่พัง
- **M4 — บอทฉลาดเป็นกฎตายตัว ไม่สุ่ม** และหมุนเลือกรางวัล 3 แบบ เพื่อให้เทสต์ครอบคลุมทุกระบบ
- **M5 — ความสามารถของมอนเป็นฟิลด์ข้อมูล** (`poison`, `healAllies`, `summon`, `onDeath`, `enrage`, `special.poison`) ไม่ใช่โค้ดเฉพาะตัว — มอนใหม่ทำได้ด้วยการผสมฟิลด์
- **M5 — บอส 2 ร่างใช้ `onDeath.spawn`** — กลไกเดียวกับสไลม์แตกตัว ไม่มีโค้ดพิเศษ
- **M5 — เป้า "อัปช่อง 10–60%" รายงานว่าไม่ผ่านตามจริง** ไม่ปรับตัววัดให้ผ่าน
- **M5 — ท่าที่มอนไม่มีภาพ ใช้ท่าใกล้เคียงแทน** (เช่น บอสสุดท้ายร่าง 2 ไม่มีเฟรม hurt/special → ใช้ idle/curse) — บังคับแค่ idle + attack
- **ที่ใช้ทอง — "reroll" เป็น action เดียว** ฟรีก่อน หมดแล้วจ่าย — ปุ่มเดียว ผู้เล่นไม่ต้องเรียนปุ่มใหม่
- **ที่ใช้ทอง — ทองที่โดนขโมยไม่เข้าแจ็กพอต** เฉพาะทองที่ผู้เล่นเลือกใช้เองและที่เสียให้ Devil's Dice
- **dev build เปิด `window.diceboundScene`** — ให้สคริปต์ทดสอบในเบราว์เซอร์อ่าน phase แล้วจับภาพหน้าที่ต้องการได้ (ไม่มีใน build จริง)
- **M6 — โปรไฟล์/เซฟ/เมนู อยู่ใน `src/app/`** ไม่ใช่ใน sim หรือ game — sim ไม่รู้จักการปลดล็อก รับแค่ตัวเลือกของรัน (`RunOptions`: ผู้นำ, ascension, กระดาน, คลังรางวัล)
- **M6 — Ascension ใช้คำศัพท์ `mods` ชุดเดียวกับเรลิก** (เพิ่ม `enemyAtkPct`, `hazardCount`, `startGold`, `hearts`) — ระดับใหม่เพิ่มได้ด้วยข้อมูล
- **M6 — รันที่เซฟจาก build คนละเวอร์ชันถูกทิ้ง ไม่ migrate** — รันสั้น โปรไฟล์ยาว: migrate เฉพาะโปรไฟล์
- **M6 — เปลี่ยนภาษา = สร้างหน้าจอใหม่ทั้งชุดจาก state ปัจจุบัน** — ง่ายและไม่มีข้อความค้างภาษาเก่า
- **M6 — เสียงประกอบสังเคราะห์จากโค้ด** — CLAUDE.md §9.5 ยังไม่มี asset เสียง: ทำเองไม่ต้องตามสิทธิ์ และเปลี่ยนเป็นไฟล์จริงทีหลังได้โดยวางทับใน `assets/audio/`
- **M6 — Esc = หยุดเกม** (เดิมเป็นปุ่มม่วง) ปุ่มม่วงใช้ R / X
- **M6 — dev build เปิด `window.diceboundApp`** แทน `diceboundScene` สำหรับสคริปต์ทดสอบ
- ขนาด build: `win-unpacked` 359 MB (เกือบทั้งหมดคือ Electron 45) → เหลือ ~140 MB สำหรับ asset+เสียง ใต้เพดาน 500 MB ต้องจับตา

## Dependency (พร้อมเหตุผล)
- ตาม CLAUDE.md §2: `typescript`, `vite`, `pixi.js`, `@pixi/sound`, `electron`, `electron-builder`, `vitest`, `zod` (schema ของ `data/`)
- เพิ่ม: `eslint` + `typescript-eslint` + `@eslint/js` + `globals` (lint และบังคับกฎชั้น sim) · `tsx` (รัน `tools/*.ts`) · `concurrently` + `wait-on` + `cross-env` (`dev:electron` ข้ามแพลตฟอร์ม) · `@types/node` · `sharp` (M1: อ่าน/ย่อ/เขียนภาพใน asset pipeline) · M6 ไม่ได้เพิ่ม dependency ใหม่ (`@pixi/sound` อยู่ใน stack เดิม)

## ข้อสังเกตเรื่องภาพ
ย้ายไป `docs/ASSET_REPORT.md` หัวข้อ 5 แล้ว (ต้นฉบับอยู่ที่ `tools/assets/review-notes.md`)

### 2026-12-06 (ค่ำ) — กดดูของสวมใส่ + การ์ดโชว์ของ/บัฟ
- แก้บั๊ก: ช่องไอเท็มที่ใช้กรอบภาพ (pack 09) กดไม่ติด เพราะไอคอนไม่รับ event → `ItemTile` มี hitArea เต็มช่อง การ์ดรายละเอียดของที่สวมอยู่เปิดได้แล้ว
- ใหม่: `GainCues` + `views/GainCard` + `anim/gainTuning.ts` — บัฟ/ฮีล/ทองจากช่อง/การ์ดดวง/เรลิก/เต๋าบังคับ/ทอยใหม่/หัวใจ เด้งการ์ดค้าง 1.2 วิ (ทอง 0.8 วิ) แล้วบินเข้าผู้รับ
- ไอเท็มดรอป: ยืดเวลาค้างเป็น 1.0–2.0 วิตามระดับ (`dropTuning.ts`)
- ยังไม่ได้ทดสอบ: โหมดลดการเคลื่อนไหว, ความเร็ว x2, iPhone จริง
- ใหม่: การ์ดแจ้งสเตตัสเปลี่ยนบนรูปตัวละคร (`StatsPanel` toast, `INV.statToast`) ▲ เขียว/▼ แดง ค้าง 1.5 วิ ตอนสวม/ถอด/สลับ — ทดสอบบนจอเฉพาะกรณีถอด
- การ์ดสเตตัสเปลี่ยนแยกเป็น `StatToast.ts`: แถววิ่งเข้าทีละบรรทัด + แสงวาบ + ประกาย (เขียว/ทองลอยขึ้น, แดงร่วงลง) แล้วลอยจางออก ค่าทั้งหมดใน `INV.statToast.fx`
- จอต่อสู้: ทีมใหญ่บีบระยะห่างอัตโนมัติ (`LAYOUT.battle.teamMinX`) ตัวหลังสุดไม่หลุดขอบซ้าย

### 2026-12-06 (ดึก) — ภาพชุด 10
- รับภาพชุด 10 ครบ 34 ไฟล์ (`raw/10_summons_arts/`) ตัดผ่านทั้งหมด: 1248 เฟรม 31 atlas 51 ภาพ · ยังไม่ต่อเข้าเกม · รายการที่ควรสร้างใหม่อยู่ใน `tools/assets/review-notes.md` ข้อ 7
- ร่างออกแบบจาก Forge: `docs/forge/D05/` (ท่าไม้ตายเทพ ผู้ช่วย มังกร ไอเท็ม สกิล ด่านท้าทาย ภารกิจรอบ)
- แผน: ต้นไม้เศษกระดูก → ภารกิจรอบ → หลอมไอเท็ม → ผู้ช่วย/มังกร/ท่าไม้ตาย → ด่านท้าทาย (ตัดสายย่อยคลาสออกตามเจ้าของโปรเจกต์)

- Pack 10 art replaced with the regenerated set (flying dragons). Asset tool can now key out a painted pink glow per sheet (`magentaHaloFiles`). Nothing in the game uses pack 10 yet.

- Bone Chip tree: 24 permanent perks in 4 branches (`chip_tree.json`), bought from the main menu, applied to new runs through `RunState.perks`. Smart bot, 300 runs: Normal 58% -> 83% with every perk, Hard 37% -> 75%, Hell 12% -> 42%. Not tested: gamepad, phone, reduced motion.

- Collection book: Items tab (every base x rarity, fed by `ItemDropped`), and all tabs now page (4 rows of 10). Not tested: pager buttons by tap, live drops filling the book in a real run, phone.

- Drops by tile family: every tile except gate/bazaar drops one slot (weapon / armor / accessory, `drops.tileSlots`), 11 more tiles can drop, a missed drop can still be a common "plain find" (8%). The die glows when a rare+ drop is in reach this turn (`rollPromise`). Normal, 1000 runs: smart bot 64.7% (was ~58%). Not tested on screen: rare/legendary glow, reduced motion, Thai, tooltip lines, phone.

- Forge step 1: smelt a bag item into dust (iron / hide / gem by slot; 1-16 by rarity) and spend dust to raise an item one rarity (3/6/12/24; values never drop). Dust lives in the run (`RunState.dust`). Bots do not smelt. Not tested on screen: Thai strings, upgrading a worn item, reduced motion, phone; the card buttons are touch/mouse only (as before).

- Forge step 2: Summoning Altar (from the bag screen) crafts five small helpers with dust (`helpers.json`); max 2, crafting again adds a star (max 3, +25% each). Helpers act after the units each round, return at full HP every turn's fight, do not take a team slot; flying ones hover above the team and are not picked by single-target enemy attacks. Smart bot, Normal, 300 runs with one 1-star helper from the start: 58% -> 61-67%. Bots do not craft. Not tested on screen: portal/leave effects, helper attack frames, Thai text, 6 units + 2 ground helpers, dismiss confirm, gamepad, phone.

- Pack 11 (UI polish) installed: item buttons with emblems, action / dust / helper icons, rarity card frames, helper cards, stars, drop badges, codex cells, gain card, three backgrounds, smelt / upgrade / die-promise fx. Not wired into the game yet.

- Pack 11 wired: emblem buttons on the item card, bone-cross close buttons, dust icons and counter plate, rarity card frames, altar backdrop and helper cards, equip slot and tab frames, stat toast plates, codex book backdrop/cells/arrows, die-promise / smelt / upgrade fx. Not wired: `bg_inventory`, `ui_gain_card_*`, `icon_action_*`, `icon_helper_*`, `ui_drop_badge_*`, `ui_star_shine`. Known: Thai text wraps mid-word in narrow cards; upgrade burst briefly covers the card text; fx playback only seen as still frames.

- Settings: tapping left of a value lowers it (mute works by tap). Not tested by a real click.

- Forge step 3: two flying dragons at the altar's "Dragons" tab (`helpers.json` tier `dragon`): Ashmaw (even rounds fire breath on all, 60% ATK) and Moonscale (even rounds shield on every unit). Cost 10/10/10 dust, locked until a Legendary or Divine item is smelted in the run (`forgeFlags.smeltedLegendary`), one dragon at a time, awakening cut-in on first craft, hovers in the upper battle area. Smart bot 300 runs with a 1-star dragon from the start, Normal / Hard: none 58 / 37%, Ashmaw 63 / 45%, Moonscale 78 / 62% at an 8% shield — shield then cut to 5%, NOT re-measured. Not tested: reduced motion, skipping the cut-in, dragon hurt frame, dragon plus a small flyer together, gamepad on the tabs, Thai cut-in.

- Altar: an owned helper card shows "In team" in green; Dismiss renamed "Remove (no refund)" (owner crafted then dismissed by mistake). Not seen on screen. Open question to owner: refund half the dust on remove?

- Third map `cinderfrost` (Cinderfrost Deeps), sim + data only, `hidden: true` (dev: `startRun(seed, { mapId: 'cinderfrost' })`). Frostcrust: 6 tiles freeze each lap; a frozen landing gives 2 dust and turns the tile molten; a molten landing doubles gifts and burns the front unit 5% (cap 15% per lap). New tiles anvil / slag_vent, six monsters with new mechanics (`mechanics` block: periodic, guard, plates, shelter, flee), mid-boss Brannoch (plates), final boss Kaldrith (3 rime pillars, phase 2 eruption scaled by unused molten tiles, `BossPhaseChanged`). All art is stand-in. Smart bot 300 runs Normal: classic 58.0, gale_road 41.7, cinderfrost 45.7%. Not tested: laps 5-10 in the browser, altar/smelting with frost dust, mid-fight saves with pool/chill. View work waits for art pack 12.
- Art requests: `docs/ART_REQUEST_12.md` (Cinderfrost, 25) and `docs/ART_REQUEST_13.md` (The Ebbing Reach, 26), drafted by Forge D09 (`docs/forge/D09/`). Second new map (tide mechanic, boss The Hollow Bell) not started in code.

- Art packs 12 (Cinderfrost, 25 sheets) and 13 (Ebbing Reach, 26 sheets) installed: 1513 frames, 42 atlas pages, 71 images. New `bottomAnchorGridFiles` in the asset config stands multi-row creature sheets on one ground line. Known: `tile_overlay_submerged` is opaque (draw it translucent), small pink smear under `mon_slagback_crawler_idle`. Nothing uses the new art yet.
- Fourth map `ebbing_reach` (The Ebbing Reach), sim + data only, hidden. Tide flips every 3 finished turns (ebb/flood, `tideForecast`); flood submerges shoal tiles (movement skips them); swept / dragged pawn; tiles pearl_bed, lantern_buoy, undertow_drain; six monsters (shell, mark, entangle, siphon, surge, reorder) with a crowd-control cap; Brinegrave (broadside, gunners); The Hollow Bell (toll counter, undertow, deep dive). Smart bot 300 runs Normal: 47.0% (others unchanged). The Hollow Bell ends about half of all runs — watch. Stand-in art; neither boss seen in the browser.

- Cinderfrost Deeps wired to its art and listed in the map picker (unlock: a Gale Road Normal win). Board frost/molten overlays with shatter fx and dust pops, new monsters' looks (crawler shell, golem rally aura, chill marker, magpie flee, cask pool), Brannoch (intro cut-in, plate pips, BLOCKED, molten phase 2), Kaldrith (frozen form with three pillars in front and a SHIELDED badge, Frost Breath, awakening flash + banner, sun form, Eruption along the team line). Map card + emblem on map select. Not tested: gamepad, reduced motion, Thai on screen, phone, magpie fly-off, cask pool, Kaldrith defeat fade. Eruption has no warning the round before (sim sends none).
- Owner questions answered (leaders, camp "one more" offer, status row icons). To fix next: text of the previous menu shows through behind "Choose your leader"; camp title should say it is a paid extra pick; status-row icons need a tap tooltip on phones.
- Fixed: menus opened from another menu now hide the one below (leader picker had the run-setup menu showing through); camp extra pick titled "Buy one more reward?" with "120 gold each · you have N"; status-row icons (relics, synergies) show their hint on click/tap, second tap hides it. Not tested on a real phone touch. Escape does not close the leader picker (not looked into).
- The Ebbing Reach wired to its art and listed (unlock: a Gale Road Normal win). Shoal glow at ebb, translucent flood overlay, TIDE forecast strip (top-left of the battle panel), pawn slides on sweep/drag, status marks (shell, mark, entangle, surge), line swaps animate, Brinegrave (broadside, gunners on his deck, SHELTERED), Hollow Bell (intro cut-in, toll pips, Great Toll, undertow, dive/resurface, EXPOSED). Not seen on screen yet: sweep/drag slide, pearl-bed pops, lantern-frozen tokens, riptide swap, RESIST, the dive banner and submerged state, the sinking defeat; Thai on screen, reduced motion, gamepad, phone.
- Elite monsters (`elites.json`): 8 affixes (summoner, berserk, warding, vampiric, thorned, splitting, ironbound, warbanner) on regular-wave monsters from lap 3 on Normal (10% +4%/lap, max 25%), more on Hard/Hell; +80% HP / +120% ATK on Normal; reward dust + next drop one rarity up. Elites show in NEXT WAVE with a colour ring. Old trait elites removed; run save version 8 -> 9 (runs in progress are discarded). Smart bot 300 runs: classic Normal 63.3 (above the 50-60 target, elites barely move it), gale 41.7, cinder 42.3, ebbing 48.7, classic Hard 40.7. Known: an elite previewed just before a gate may not come (preview discarded at lap start). Only the summoner seen on screen.
- Weapon glow by rarity: a light sits on the weapon tip of each hero frame (`spriteAnchors.json`, 60 frames) and follows the pose; colour/size per rarity in `gearTuning.ts`. Dev-only hat try-on (`?hatTest=<frameId>&hatMode=worn|float`) uses the head anchor. Not tested: phone, every frame of every class in motion, reduced motion.
- Hat try-on removed (owner cancelled hats); weapon glow stays. Head anchors kept in `spriteAnchors.json` (unused).
- Art pack 14 (living board, 19 sheets) installed: `raw/14_living_board/` + manifest, `docs/ART_REQUEST_14.md` (Forge D12 drafts + 4 character sheets). Wanderer/purse sprites are in the atlas but not used yet (sim is on branch `worktree-agent-a1adbdad1eed37885`, view still to do).
