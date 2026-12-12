# STATUS — PIPBOUND (เดิม DICEBOUND)

อัปเดตล่าสุด: 2026-12-11

## ตอนนี้อยู่ที่
### 2026-12-12 (ส่งต่องานไปแชทใหม่)
- ไม่มีโค้ดเปลี่ยน · อัปเดต `docs/HANDOFF.md` ทั้งไฟล์: สถานะ ณ วันนี้ (§0), เนื้อหาเกมล่าสุด (§1 สาย 11 สาย, ท่าบอส, hand gear, 14 ภาษา), เลขภาพชุดถัดไป = **28** (§4), deploy 429 (§6), **งานค้างเรียงลำดับใหม่** (§9 — ข้อ 1 คือรอเจ้าของฟังเสียงต่อสู้), การตัดสินใจใหม่, ของนอก repo (§10 `raw/audio/` ต้อง fetch), ประวัติคำขอ 12-09→12-12 (§11), กับดักที่เคยเจอ (§12)
- เพิ่ม `PIPBOUND_START_HERE.md` ที่ root ของ repo ชี้ลำดับการอ่านให้แชทใหม่
- **ขั้นต่อไป:** รอเจ้าของฟังเสียงต่อสู้แล้วบอก id จาก Sound log (HANDOFF §9 ข้อ 1)
### 2026-12-11 (เสียงต่อสู้ตรงจังหวะภาพ + เสียงแยกตามท่า/มอน/สาย)
- **เปลี่ยนหลัก:** เดิม `AudioService.playEvents` เล่นเสียงทั้ง batch ตอนต้น แล้วเดาเวลาด้วย setTimeout → เสียงตีห่างภาพจริงเฉลี่ย 1–2 วินาที · ตอนนี้ลบทิ้งแล้ว **เสียงต่อสู้ทุกเสียงเรียกจากชั้นแสดงผล ณ เฟรมที่ภาพเกิด** ผ่าน `sfx()` (`src/game/sfx/sfx.ts`) จุดเดียว → ตาม x1/x2, Duel/Classic, ข้าม/ลดการเคลื่อนไหวเอง และไม่มีเสียงซ้ำ (event บนกระดานใช้ `shownSound()` ซึ่งคืน null ให้ event ต่อสู้/เต๋า)
- **เล่นที่ไหน:** วืดตอนเริ่มพุ่ง (`Actor.attack` callback `onLunge`) · ยิง/ร่ายตอนกระสุนออก · โดนพร้อมแฟลช/ตัวเลข (`CombatFx.attack`) · บล็อกเต็ม = `block`, บล็อกบางส่วน = ทับ `absorb`, คริ = ทับ `crit_ring` · ตาย (poof/ระเบิดบอส) · สกิลร่าย/โดนรายเป้า · ไม้ตาย: คัตอิน `ult_cutin` + เฟรมพีกเสียงประจำสาย 11 แบบ · ท่าบอส: หินตก, เสาสายฟ้า, เฟืองบด, ไฟมังกร, หม้อแม่มด (ฟอง 3 ที + กะโหลกบิน + ระเบิดพิษ), เหรียญ (โยน/ตก/หัว-ก้อย), วงล้อ (ติ๊กทุกช่อง pitch ลดลงตามที่ช้าลง, หยุด, ผล), เต๋า · สถานะ poison/burn/freeze/thorns/intercept/bloom/fated/crosswind/brand/vigil/drain · ฮีล (ฝั่งศัตรู pitch ต่ำลง) / โล่
- **เสียงแยก:** ฮีโร่ 5 อาชีพ (ดาบ/โล่-กระบอง/ธนู/เวท/ศักดิ์สิทธิ์) · มอน 11 ตระกูล (beast/claw/slime/undead/brute/flyer/spit/magic/bomb/thief/boss) — brute/boss มีเสียงฮึดตอนเหวี่ยง · ตาย: มอนทั่วไป/สไลม์/กระดูก/บอส/ฮีโร่ (ล้ม + ร้อง) · ตาราง `src/game/anim/sfxTuning.ts`, เลือกด้วย `src/game/sfx/combatSounds.ts`
- **ความเป็นธรรมชาติ:** `src/app/sfxGate.ts` — สุ่ม variant ไม่ซ้ำตัวเดิม (19 กลุ่ม), pitch ±6% ความดัง −0..15%, cooldown ต่อเสียง (ค่าเริ่ม 45 ms, ฮีล 110, สายฟ้า 140 ...), สูงสุด 3 ต่อเสียง / 12 พร้อมกัน ตัดตัวเก่าสุด · ค่าใน `app/audioTuning.ts`
- **เสียงใหม่ 92 ไฟล์ (รวม SFX 127, ขนาด SFX 1.1 MB mono MP3)** จาก 6 แพ็กใหม่ + ไฟล์เพิ่มจากแพ็กเดิม (artisticdude RPG/Battle, rubberduck 80 RPG, leohpaz magic/buffs, StarNinjas) — แพ็กใหม่: Fleshy Fight Sounds (will_leamon, **OGA-BY 3.0** เครดิต "Additional Sound FX by Will Leamon"), Swishes Sound Pack (artisticdude, CC0), Fantasy Sound Effects Tinysized (Vehicle, CC0), Deep Bone Crack/Break (Zane Little Music, CC0), Bell dings/chimes (PWL, CC0), SkeletonSFXShortPack (Colodical, CC0) · licence อ่านจากหน้า OGA ของแต่ละชิ้น · เครดิตในเกม/LICENSES/AUDIO_SOURCES อัปเดตจาก build เอง
- **Build:** `align: "peak"` ใน sources.json = เริ่มไฟล์ก่อนจุดดังสุด 12 ms (เสียงที่หัวยาว เช่น ฟันดาบ, กรงเล็บ) · `audio.json` มี `peak` ทุกไฟล์ · เพลงไม่เปลี่ยน
- **Skill Lab:** มีเสียงเกมจริง (gate เดียวกัน) กดครั้งแรกปลดล็อก · แถว Sound = สไลเดอร์ + Mute · บรรทัด "Sound log" ใต้สถานะ = id + ms หลังกด · กดขัดจังหวะ = ตัดเสียงที่ค้าง · `window.skillLab.audio`
- **วัดจังหวะ (Playwright, dev server, swiftshader):** patch `Actor.hurt/setPose/die` + `AudioService.play` แล้วจับคู่กับเสียงกระทบที่ใกล้สุด
  | ที่ | สไตล์ | ความเร็ว | เดิม (HEAD): มีเสียงกระทบภายใน 40 ms / ห่างเฉลี่ย | ใหม่: ภายใน 40 ms / ห่าง (median, max) |
  |---|---|---|---|---|
  | เกม | duel | x1 | 3/29 (10%) · 2093 ms | 29/29 · 0 ms, 0 ms |
  | เกม | duel | x2 | 5/47 (11%) · 1524 ms | 45/45 · 0 ms, 0 ms |
  | เกม | classic | x1 | 1/29 (3%) · 2102 ms | 29/29 · 0 ms, 0 ms |
  | เกม | classic | x2 | 10/50 (20%) · 1103 ms | 48/50 · 0 ms, 0 ms |
  | Lab Real fight | duel | x1 / x2 | (เดิมไม่มีเสียง) | 47/47 · 0 ms, ≤2 ms |
  | Lab Real fight | classic | x1 / x2 | (เดิมไม่มีเสียง) | 47/47 · 0 ms, ≤1 ms |
  - วืดตอนพุ่ง 0 ms ทุกชุด · เสียงตาย 0 ms · 2/50 ที่ไม่มีเสียงกระทบคือทีมโดนดาเมจจากช่องบนกระดาน (`TeamDamaged`) ซึ่งเล่นเสียง `bad` ตรงเฟรมเดียวกัน (0 ms) แต่ไม่ได้นับเป็นเสียงกระทบ
  - "0 ms" = เสียงสั่งในจังหวะเดียวกับที่ภาพเปลี่ยน · ภาพขึ้นจอเฟรมถัดไป: บนเครื่อง cloud 40–68 ms (swiftshader ช้า) บนเครื่องจริง 60 fps ≤17 ms และ latency ของการ์ดเสียง (~10–40 ms) ชดเชยกันอยู่ → คาดว่าห่าง |≤ ~20 ms| บนเครื่องจริง แต่**ยังไม่ได้วัดบนเครื่องจริง**
- **เทสต์:** `tests/game/sfx.test.ts` (ทุก id ในตารางมีไฟล์, มอนทุกตัวมีตระกูล/บอสเป็น boss, ฮีโร่ 5 เสียงไม่ซ้ำ, block/absorb/crit, สายสกิล+ไม้ตาย 11 เสียงไม่ซ้ำ, ตาย, event ต่อสู้ไม่เล่นซ้ำจากกระดาน, gate: cooldown/variant/spread/steady/voice cap, เวลา x1/x2 ตามนาฬิกาเกม) · `npm run check` ผ่าน 762 เทสต์
- **การตัดสินใจ:** ไม่เพิ่ม dependency (ใช้ @pixi/sound เดิม) · ไม่มีระบบ "miss/หลบ" ใน sim (ไม่มี event) → ไม่มีเสียง miss · `hit_heavy` เดิม (ระเบิด, meteor) จุดดังอยู่ +0.3 วิ ไม่ได้ตัดเพราะเป็นเสียงที่เจ้าของอนุมัติแล้ว
- **ให้เจ้าของฟัง:** (1) Skill Lab ทุกสาย กด Real fight ที่ x1 และ x2 — ตี/โดนตรงไหม, ดังเกิน/เบาเกินไหม (2) ไม้ตาย 11 สาย — เสียงพีกเข้ากับภาพไหม (3) บอส: golem หินตก, swamp_witch หม้อ, fire_dragon ไฟ, baron เหรียญ, grand_mechanism เฟือง, fortuna วงล้อติ๊ก, storm_tyrant เสาสายฟ้า (4) มอนตระกูลต่าง ๆ (สไลม์, โครงกระดูก, ตัวบิน) และเสียงตายบอส (5) area ของจอมเวท 5 เป้าไม่แตก/ไม่ซ้อน (6) ถ้าเสียงไหนไม่ชอบ บอก id จาก Sound log ได้เลย
### 2026-12-11 (เพลง + เสียงประกอบมีลิขสิทธิ์ถูกต้อง จาก OpenGameArt)
- **เพลง 16 เพลง** (Jonathan Shaw — ชุด RPG Orchestral Essentials, CC-BY 3.0 ใช้ขายได้ ต้องใส่เครดิต `"ชื่อเพลง" Composed by Jonathan Shaw (www.jshaw.co.uk)`): หน้าเปิด, แมพละเพลงตามองก์ (classic: ทะเลทราย/หนองน้ำ/ปราสาท, gale_road: ลม, cinderfrost: น้ำแข็ง+ทะเลทราย, ebbing_reach: ทะเล+น้ำ), รอบสุดท้าย, ร้านค้า, The Spire, สู้อีลิท, สู้บอส, บอสสุดท้าย, เพลงผลชนะ/แพ้ · **SFX 35 เสียง** จาก 13 แพ็ก (CC0 / CC-BY 3.0 / CC-BY 4.0) แทน placeholder 23 เสียงเดิม + ใหม่: ท่าตีแยกอาชีพ (ดาบ/ธนู/เวท/ศักดิ์สิทธิ์), มอนตาย, บอสคำราม, ไม้ตาย, บล็อก, ใส่ของ, รางวัล, ดึงดาบตอนเข้าประตู, ร่ายสกิล · fanfare ชนะ/แพ้เป็น jingle (เพลงหลบเสียงลง)
- **ระบบเพลง** (`app/music.ts`): WebAudio บน AudioContext เดียวกับ @pixi/sound · วนด้วย loopStart/loopEnd ในไฟล์ (ไม่มีช่องเงียบตอนวน แม้ MP3 มี padding) · crossfade 1.8 วิ, เข้าฉากสู้ 0.9 วิ · กลับมาเพลงเดิมภายใน 150 วิ = เล่นต่อจากที่ค้าง · โหลดเพลงเมื่อจะเล่นเท่านั้น เก็บที่ถอดแล้วไม่เกิน 3 เพลง (เพลงละ ~35–70 MB ในแรม) · BGM 0% = ไม่โหลดเลย · ใช้ Master × BGM และหยุดเมื่อหน้าต่างไม่ focus (ตามตั้งค่า) · เปลี่ยนเพลง: เข้าฉากสู้ตอน event `GateFightStarted` **ถูกแสดง** (hook ใหม่ `EventPlayer.onShown`) กลับเพลงกระดานตอน onStable · ค่าทั้งหมด `app/audioTuning.ts` (เพลงต่อแมพ/องก์, ความดัง, เสียงตีต่ออาชีพ, fallback)
- **Pipeline:** `tools/audio/sources.json` (แพ็ก + licence + ไฟล์ + จุดวน) → `npm run audio:fetch` (โหลดจาก OGA ลง `raw/audio/`) → `npm run audio:build` (ตัดหัวเงียบ, ปรับความดัง, MP3 mono SFX / 96k stereo เพลง, ตรวจจุดวนหลัง encode, เขียน `assets/audio/audio.json` + ตารางเครดิตใน `docs/LICENSES.md` + `docs/AUDIO_SOURCES.md`) · หาจุดวนอัตโนมัติ `tools/audio/find-loop.ts` (เพลงชุดนี้เล่น loop 2 รอบในไฟล์) · ขนาดรวม ~23 MB (เพลง 22.6 + SFX 0.5) + wav สังเคราะห์เดิม 0.5 MB
- **เครดิตในเกม:** Main menu → Credits เป็น 3 หน้า (หน้า 1 เพลง, หน้า 2–3 SFX พร้อมลิงก์) คีย์ใหม่ `credits.music/composed_by/sfx/next` + แก้ `credits.body`, `settings.music_hint` (EN+TH, อีก 12 ภาษาเป็นอังกฤษ อยู่ใน pending.json)
- **การตัดสินใจ + เหตุผล:** MP3 ไฟล์เดียว (เล่นได้ทั้ง Chromium/Electron/Firefox/Safari ไม่ต้องทำ ogg คู่) · วนด้วย loop point ไม่ใช่ `<audio loop>` (กันรอยต่อ) · `raw/audio/` ไม่ commit (~56 MB) โหลดคืนได้จาก URL ใน sources.json · เพลงทั้งหมดจากคนแต่งคนเดียว → สไตล์เดียวกันทั้งเกม · **ไม่ใช้** ของ Kenney ที่มีคนอัปโหลดซ้ำบน OGA (kenney.nl เข้าไม่ได้ ไม่อ้อม) · ไม่รับ NC/ND/SA/GPL · ไม่มี dependency ใหม่ (ใช้ ffmpeg ที่มีในเครื่องตอน build เท่านั้น) · SFX สังเคราะห์เดิมเก็บไว้เป็น fallback ถ้าไฟล์ใหม่โหลดไม่ขึ้น
- **ตรวจแล้ว:** Playwright (dev server) — ไฟล์เสียงทั้งหมด 200, ไม่มี console error ใหม่ · เพลงเปลี่ยนถูก: เมนู→title, เริ่มรัน→map_desert, อีลิท→battle, บอส→boss แล้วกลับเป็นเพลงองก์ถัดไป (swamp/castle), รอบ 10→map_final + boss_final, ร้านค้า→shop, gale_road/cinderfrost/ebbing_reach→map_wind/map_frost/map_sea, แพ้→jingle แล้ว result_lost · ภาพหน้า Credits `/tmp/claude-0/s/787090382563/scratchpad/verify/credits*.png` · จุดวนหลัง encode คล้ายกัน 0.93–0.99
- **ยังไม่ได้ทดสอบ / ให้เจ้าของฟัง:** **ยังไม่มีใครฟังจริง** (เครื่อง cloud ไม่มีลำโพง) — รอยต่อตอนวนของทุกเพลง (map_final, map_frost ค่าต่ำสุด) · ความดัง SFX สั้นๆ (เต๋า/เดิน/เหรียญ) เทียบเพลง · fanfare แพ้ตัดที่ 7 วิ · บอสคำราม · ความรู้สึกตอนเพลงเปลี่ยนเข้าฉากสู้ · ร้านค้าสลับเพลงบ่อยไปไหม (ปิดได้ `MUSIC_TUNING.shopMusic`) · Safari/iPhone และแรมบนเครื่องจริง
- **โหลดมือ (ทางเลือก):** `docs/AUDIO_TO_DOWNLOAD.md` — Kenney Casino/RPG/Interface/Impact (CC0) + แพ็ก itch.io ที่ใช้เชิงพาณิชย์ได้ (แนะนำ Casino Audio เพื่อเสียงเต๋าที่ดีกว่า)
### 2026-12-10 (ลดแสงอาวุธตำนาน + ป้าย BOSS! ไม่ถูกบัง)
- **เจ้าของตัดสิน:** บาลานซ์สายสกิลใช้ตามที่เป็นอยู่ไปก่อน · หน้าทดสอบสกิล (skilllab.html) ผ่านแล้ว
- **แสงอาวุธตำนาน/เทพเบาลง** (`anim/gearTuning.ts`): legendary alpha 1→0.7 width 42→36, mythic alpha 1→0.78 width 46→40, white core 0.5→0.32, sweep 0.9→0.7 → เห็นลายดาบ/ธนูตำนานของชุด 27 ผ่านแสง
- **ป้าย BOSS!** (`HudView.banner`): ยกขึ้นบนสุดทุกครั้งที่แสดง (แผงลม/TIDE/ระฆังที่ใส่ทีหลังไม่บังอีก) และย้ายไปกลางฉากต่อสู้ `LAYOUT.bossBanner` (ป้ายอื่นอยู่ที่เดิม)
### 2026-12-09 (Skill Lab — แก้ "กดปุ่มแล้วไม่เกิดอะไร" บนเดสก์ท็อป)
- **เห็นผลชัด:** สถานะ (`#status`) ย้ายมาอยู่ใต้ canvas ตัวใหญ่สีทอง กะพริบทุกครั้งที่กดปุ่ม · error ทุกชนิด (`window.onerror`, `unhandledrejection`, ข้อผิดพลาดใน `SkillLab.run`, WebGL/โหลดภาพไม่ขึ้น) โชว์เป็นแบนเนอร์แดงบนหน้า (ข้อความ + stack 4 บรรทัด, ปุ่ม Dismiss) ไม่ค้างที่ "Loading…" อีก
- **ไม่ล็อกเงียบ:** กดซ้ำระหว่างเล่น = ขัดจังหวะ (สร้าง `LabStage` ใหม่ทั้งก้อน เพื่อไม่ให้ cut-in/ม่านที่เล่นค้างตกค้าง) แล้วเล่นอันใหม่ · watchdog 20 วิ (Real fight 60 วิ, หารด้วยความเร็วเกม) ปลด `busy` และรายงานในสถานะ+แบนเนอร์ · นาฬิกาแล็บไม่ผูกกับ focus/blur (โค้ด blur ใน `App.ts` กระทบแค่เสียง) แต่ถ้า rAF หยุด (แท็บซ่อน) มี timer สำรองเดินแอนิเมชันต่อ · `Tweener.cancelAll()`
- **มุมมองเริ่มต้น:** "Battle only" ทุกขนาดจอ (Whole screen ยังเลือกได้) · canvas ใช้ความกว้างที่เหลือ สูงไม่เกินจอลบแถบสถานะ · กดปุ่ม Hand gear (ฮีโร่/ดาว/อาวุธ/เกราะ/ท่า/run-in/style) = เปลี่ยนเป็น Close-up เอง · กด Skill/Empowered/Ultimate/Real fight/cue = กลับ Battle only (ถ้าอยู่ Whole screen คงไว้)
- ค่าอยู่ใน `anim/skillLabTuning.ts` (`watchdogMs`, `fightWatchdogMs`, `stallMs`, `statusGap` ...) · ไฟล์: `skilllab.html`, `skilllab/{main,SkillLab,labErrors}.ts`, `anim/tween.ts`
- **ตรวจ:** Playwright 1920×1080 และ 1536×864@1.25 (กด Skill/Ultimate/Archer+Legend+Attack/Real fight/กดรัว/โยน error → แบนเนอร์) · ภาพ `/tmp/claude-0/s/787090382563/scratchpad/labfix/` · ยังหาสาเหตุจริงบนเครื่องเจ้าของไม่เจอ (headless ปกติ) — ถ้ายังกดไม่ติด ให้ดูแบนเนอร์แดง/สถานะ
### 2026-12-09 (ภาพชุด 27 — ฮีโร่ถืออาวุธ/โล่ตามของที่ใส่)
- **ภาพชุด 27 ติดตั้งแล้ว** (`raw/27_hand_gear/manifest.csv`, atlas `hand_gear`): ชีตมือเปล่า 12 ชีต `char_<warrior|archer|mage|cleric>_t<1-3>_bare_<idle|attack|hurt|victory>` + ชิ้นอาวุธ `gear_<cls>_<sword|bow|staff>_<plain|fine|legend>`, `gear_<cls>_dagger`, `gear_warrior_shield_<plain|fine|legend>`, `gear_archer_bow_<grade>_drawn`, `gear_archer_arrow` + `knight_rig_shield_fine/_legend` · pipeline เพิ่มโหมด `match <sheet>.png` (`tools/assets/matched.ts`): ชิ้นมือเปล่าใช้สเกล/ตำแหน่งเดียวกับชิ้นในชีตเดิม → ทับกันพิกเซลต่อพิกเซล · ASSET_REPORT ไม่มีภาพที่ต้องสร้างใหม่ (มีเตือน "ยังเหลือชมพู" ที่ชุดจอมเวท = ชุด/ลูกแก้วสีชมพูม่วงตั้งใจ)
- **ในเกม:** warrior/archer/mage/cleric วาดเป็นตัวมือเปล่า + อาวุธที่ใส่อยู่ในมือ (ทุกท่า idle/attack/hurt/victory, ทั้ง duel และ classic) · เกรด: common/advanced = plain, rare = fine, legendary/mythic = legend · ฐาน dagger = มีด · ไม่มีอาวุธ = ชิ้น plain ไม่มีแสง · แสงตามระดับ (WeaponLight เดิม) วิ่งตามใบดาบ/คันธนู/หัวไม้เท้า · นักธนูท่ายิง = คันง้าง + ลูกธนู · นักดาบถือโล่เกรดตาม**เกราะ** · อัศวิน rig (duel) โล่เกรดตามเกราะเหมือนกัน (ปุ่มโล่ใน Pixel Lab → Plain/Fine/Legend/Off) อย่างอื่นของ rig ไม่เปลี่ยน · ภาพหาย = ชีตเดิม
- **โค้ด:** `src/game/handgear/` (`HandGear` ชั้นหลัง/หน้าลอกทรานส์ฟอร์ม body ทุกเฟรม → ตาม lunge/ถอย/วิ่งกระโดด/หายใจ/จาง/tint/แฟลชขาว; กำปั้นทับด้าม = ตัดสี่เหลี่ยมจากเฟรมมือเปล่ามาวางทับ) · `Actor.useHandGear` · `BattleView.syncTeam/addUnit/refreshHandGear` + `EquipFx` · data `src/data/game/handGear.json` + schema · ค่า `anim/handGearTuning.ts` · rig: `RigLook.shield` เป็นเกรด
- **จุดจับได้มายังไง:** `tools/handgear/fit-anchors.py` เทียบเฟรมเดิมกับเฟรมมือเปล่า (ส่วนต่าง = อาวุธเดิม) แล้วหามุม/ตำแหน่งชิ้นใหม่ด้วย FFT correlation (มุมตั้งต้นจาก spriteAnchors) → ได้จุดตั้งต้น แต่ชีตมือเปล่าขยับมือ/ลบรอยฟันไปบ้าง จึงจูนมือทุกเฟรมใน `tools/handgear/overrides.json` จากภาพกริด + `tools/handgear/preview.py` · ความยาวบนจอเทียบของเดิม: สเกลชิ้น warrior 1.0, archer 1.1, mage 1.2, cleric 1.0
- **Skill Lab:** แถว "Hand gear" (ฮีโร่, ★1–3, เกรดอาวุธ, เกรดเกราะ/โล่, ท่า, Duel run-in, Duel/Classic) + View "Close-up" ซูม 3 เท่า (`?view=hero`) · API `window.skillLab.handGear` (HANDOFF §7)
- **ภาพตรวจ:** `/tmp/claude-0/s/787090382563/scratchpad/handgear/contact.png` (รวม) · `c_<class>.png` ทุกดาว×ท่า×เกรด · `battle/duel_*.png`, `battle/classic_*.png` (รันจริงในเกม) · `page/*.png` (แล็บ 1280×720, 1920×1080, มือถือ 844×390 และแนวตั้ง, run-in ทีละช็อต) · `prev_w/a/m.png` (preview.py)
- **จุดอ่อน/ยังไม่ได้ทดสอบ:** เงา/หมอกของตัวละครยังใช้ภาพมือเปล่า (เงาไม่มีอาวุธ) · ชีตมือเปล่าสีเพี้ยนจากเดิมนิด (mage ★3 ชมพูขึ้น) · ท่า attack ไม่มีรอยฟันแล้ว (ชีตมือเปล่าลบออก) · ท่า hurt ของนักธนูเดิมทำธนูหล่น ตอนนี้ถือไว้ (ตำแหน่งคิดเอง) · legend ของดาบ/ธนูแสงแรงจนกลบลายชิ้น (ใช้ WeaponLight เดิม) · อัศวินในโหมด classic ยังเป็นชีตเดิม (โล่ไม่เปลี่ยนตามเกราะ เพราะ rig ใช้เฉพาะ duel) · มือถือจริง/FPS ยังไม่ได้ลอง · `Actor.ts` ~400 บรรทัด (เกินอยู่แล้ว)
- **check:** 745 (76 ไฟล์) เทสต์ผ่าน + typecheck + lint + validate data
### 2026-12-09 (Skill Lab — หน้าทดสอบสกิลสาย + จูนภาพชุด 26 ในเกม)
- **Skill Lab (dev):** เปิด `skilllab.html` (เว็บ: https://dicebound-9z4.pages.dev/skilllab.html หลัง deploy · หรือ `pixellab.html?only=skills` จะเด้งไปหน้านี้ · ลิงก์อยู่บน Pixel Lab) · จอสู้จริง (BattleView + EventPlayer + cue ทั้งหมด, duel เปิด) · เลือกสาย: 6 สายใหม่ก่อน แล้ว 5 สายเดิม (mage/cleric) · ปุ่ม Skill / Empowered / Ultimate (มี cut-in ทุกครั้ง กดซ้ำได้) / Real fight / Reset · ปุ่ม cue + ไอคอนสถานะของสายนั้น · Whole screen / Battle only (จอเล็กเปิดที่ Battle only) · ความเร็ว x0.25–x2 · ชั้นวางภาพ: ตรา สกิล (=Empowered) trait ไม้ตาย สถานะ portrait cut-in และเฟรมไม้ตาย/คิวทุกเฟรม (ไม่มีภาพ = "not drawn") · URL `?path=gale` `?lang=th` `?view=battle`
- **อะไรจริง อะไรสคริปต์:** Skill/Empowered/Ultimate/Real fight = sim จริงบนสำเนา state (seed 2612, ทีม 5 อาชีพ tier 2, ศัตรู Act 2–3 · Real fight = `playRound` 6 รอบ เกจเต็มเร็ว → ทุกสายยิงไม้ตาย + เจอ Intercept/Thorns/Bloom จริง มีเทสต์) · ปุ่ม cue = event สคริปต์รูปแบบเดียวกับที่ sim ส่ง (Intercepted, ThornsDamage, PoisonBloomed, PathTraitTriggered, PathCounter, PathStatusApplied) · ค่าทั้งหมดใน `anim/skillLabTuning.ts` · โค้ด `src/game/skilllab/` (labSim, labCues, LabStage, SkillLab, ArtPanel, main) · Playwright คุมนาฬิกาได้ผ่าน `window.skillLab` (ดู HANDOFF §7)
- **จูนภาพชุด 26 ในเกม:** ไม้ตายเทียบกับของ mage/cleric ชุด 16 แล้ว ขนาด 760 เท่ากันได้ · ต่อสายผ่าน `PATH_FX.artLook` (`ultArtLook`): gate/thorn/bramble/gale ตั้ง `groundAt` ใหม่ให้ฐานภาพแตะพื้น · gate/bramble halo จางลง (0.28) ไม่ให้ขาวโพลน · คิวเล็ก (intercept/thorns/bloom/fated/crosswind) ใหญ่ขึ้น 0.72–0.8 + เฟรมช้าลง 100 ms (`knackFrameMs`; `FxLayer.play` รับ frameMs) · ไอคอนสถานะ 44 px ลอยเหนือหัวจริงของตัวนั้น (`Actor.bodyHeight` + `headGap`, เลิกใช้ rise/bossRise) · ชื่อท่าสกิลยาวไม่ล้นขอบซ้ายจอสู้แล้ว (`callout.edge`)
- **ตราสาย (ขอบชมพู?):** ตรวจแล้วไม่มี — พิกเซลอมชมพูมีแค่ `path_emblem_fate` และเป็นด้ายโชคชะตาสีม่วงตั้งใจวาด · ไอคอนสกิลสะอาด · ไม่แก้ config ไม่ต้องรัน assets
- **ภาพตรวจ:** `/tmp/claude-0/s/787090382563/scratchpad/skilllab/contact.png` (รวม) · `g_*`/`h_*` ไม้ตายช่วงพีค · `d_*` cut-in · `sheet_c1.png` คิว · `sheet_c3.png` ไอคอนสถานะ · `f_gatewarden_*` ศึกจริง · `page_desk*` (1280×720) · `page_phone*` (iPhone 13 แนวตั้ง/นอน)
- **จุดอ่อน/ยังไม่ได้ทดสอบ:** ไม้ตาย gale เฟรม 0–1 หมุนวนทับฮีโร่แถวหน้า (x ถูก clamp อยู่แล้ว ปล่อยไว้) · ไอคอนสถานะของ warrior ลอยสูงไปนิด (ความสูงภาพรวมดาบ) · แผง NEXT WAVE ในแล็บโชว์คลื่นของ createRun ไม่ใช่ศัตรูในแล็บ · กด Reset ระหว่างเล่นอาจซ้อนท่าที่ค้างอยู่ชั่วครู่ · ยังไม่ได้ลองมือถือจริง/FPS · ปุ่ม cue ของ 5 สายเดิมมีน้อย · `status_mark` ยังไม่มีภาพ · `Actor.ts` ~380 บรรทัด (เกินอยู่แล้วก่อนแก้)
- **check:** 737 เทสต์ผ่าน (75 ไฟล์) + typecheck + lint + validate data
### 2026-12-09 (ภาพชุด 25 ท่าบอส + Duel ทุกแมพ)
- **ภาพชุด 25 ติดตั้งแล้ว** (`raw/25_boss_skills/manifest.csv`, atlas `boss_skills` 34 เฟรม): `boss_rockfall_boulders_0..2` · `fx_rockfall_dust_0..3` · `boss_hex_cauldron_0..1` · `fx_hex_skulls_0..3` · `fx_inferno_stream_0..3` · `boss_coin_toss_0..5` (หมุน 0-3, หัว 4, ก้อย 5) · `boss_grinder_gear` · `fx_grinder_sparks_0..3` · `boss_fate_wheel_0` (วงล้อ) + `_1` (เข็ม) · `fx_lightning_column_0..3` · id ตรงกับ `BOSS_SKILL_ART` เดิม → โค้ดสลับเป็นภาพจริงเอง · fx ที่เป็นแอนิเมชันใช้ `cellAnchoredFiles` (ไม่กระตุก) · หม้อ bottom-anchored · วงล้อ `native x0.5` (เข็มขนาดสัมพันธ์กับวงล้อ)
- **ปรับ view ให้เข้ากับภาพ:** หินใหญ่ขึ้น (`rockfall.artSize`) ไม่หมุน (เส้นความเร็วในภาพชี้ขึ้นเสมอ) + ฝุ่นวางที่เท้า · หม้อย้ายมาอยู่ช่องว่างระหว่างทีมกับแม่มด (`hex.at` 0.62 → 0.45, เดิมทับตัวแม่มด) · ลำไฟมังกรหนาขึ้น (`inferno.artHeight`) และเอียงลงไปที่กลางแถวทีม (ปลายแคบที่ปากมังกร) · เฟืองเริ่มกลิ้งจากหน้าเครื่องจักร (`grinder.startDx`) ไม่ใช่กลางตัว · เหรียญ/วงล้อ/สายฟ้า/ประกายไฟใช้ค่าเดิมได้เลย (วงล้อหยุดช่องถูก: ช่อง 0 = ดวงอาทิตย์ด้านบน ตามเข็มนาฬิกา)
- **แก้:** เป้าแดงของ Lightning Column ไม่มุดใต้แผงลมของ gale_road แล้ว — `TargetMarks` รับรายการแผงที่ลอยเหนือสนาม (ตอนนี้ = `WindIndicator`) แล้วดันเป้าลงมาใต้แผง (`marks.panelGap`)
- **Duel ทุกแมพ:** `duelActive()` ไม่รับชื่อแมพแล้ว ลบ `DUEL_TUNING.maps` · ยังสลับ Settings → Battle style ได้ และลดการสั่น = classic เสมอ · ป้าย "Duel (beta)" → "Duel" / "ดวล (เบต้า)" → "ดวล" (14 ภาษา, คีย์อยู่ใน pending.json แล้ว) · rig knight ตามไปทุกแมพด้วย · เทสต์ gate ใน `tests/game/rig.test.ts`
- **แก้บั๊ก duel ที่เจอตอนเล่นแมพอื่น:** ตัวที่วิ่งเข้าไปตีรับ "สเกลทั้งก้อน" ของเป้า (รวมสเกลขนาดภาพของเป้า) → ฮีโร่ที่วิ่งเข้าหามอนที่ภาพวาดใหญ่ (หนู/ก็อบลินแมพลม) หดเหลือครึ่งตัว · ตอนนี้รับแค่สเกลความลึกของเป้า (`DuelMoves.runIn`)
- **เล่นตรวจทุกแมพ (Playwright, แคปตอนมีตัววิ่งออกจากช่อง):** classic (Act 1/3, บอสแม่มด) · gale_road (รอบ 1/4, บอส Grand Mechanism — แผงลมอยู่ใน HUD เหนือสนาม ตัววิ่งไปทางขวาไม่ชนแผง) · cinderfrost (รอบ 2, บอส Brannoch — เกราะเกล็ดน้ำแข็ง/BLOCKED ปกติ) · ebbing_reach (รอบ 2 มีแผง TIDE, บอส Brinegrave + ลูกสมุน) · มอนบินโฉบเข้าปกติ · helper/มังกร/ฮีลเลอร์/บอส ไม่วิ่ง (เหมือนเดิม) · The Spire ใช้ฉากต่อสู้ของตัวเอง ไม่โดน duel · Ashen Abyss ยังไม่มีแมพ
- **ภาพตรวจ:** `/tmp/claude-0/s/787090382563/scratchpad/boss25/` (`m_*.png` ท่าบอส, `maps/*.png` ทุกแมพ)
- **ยังไม่ได้ทดสอบ/จุดอ่อน:** undertow/reorder ของ ebbing ระหว่างมีคนวิ่งอยู่ (EventPlayer settle ก่อน event อื่นอยู่แล้ว ไม่ได้เห็นด้วยตา) · ศึกบอสสุดท้ายแมพลม (storm_tyrant) ตอนฮีโร่วิ่งเข้า · มือถือ/FPS · แบนเนอร์ "BOSS!" ถูกแผงลม/แผง TIDE บังบางส่วน (มีมาก่อน ไม่เกี่ยวกับ duel) · ชื่อท่าสกิลกับคำลอย (TAUNT/+40) ซ้อนกันบางจังหวะ (มีมาก่อน)
- **check:** 719 เทสต์ผ่าน (73 ไฟล์) + typecheck + lint + validate data
- **ตำหนิภาพที่รู้ (ไม่ต้องสร้างใหม่ตอนนี้):** เส้นความเร็วสีชมพูอ่อนเหนือหิน · ฝุ่นเฟรม 3-4 ติดชมพู (จดใน `tools/assets/review-notes.md` → ASSET_REPORT)
### 2026-12-09 (เตรียม view รับภาพชุด 26 — สายสกิลอัศวิน/นักดาบ/นักธนู)
- **ทำอะไร:** ชั้น view ล้วน (sim/golden ไม่เปลี่ยน) · 6 สายใหม่เลิกยืมลุค 'sun' แล้ว: `PathKey` เพิ่ม `gate thorn blood fate bramble gale` (+ `keyColor` ตรงกับสีใน paths.json มีเทสต์เทียบ) · ท่าไม้ตายสำรองเป็นภาพวาดด้วยโค้ดสีประจำสาย (`pathfx/classFx.ts`, ค่าใน `pathFxTuning.ts`) · ตราสำรองเป็นรูปทรงของตัวเอง (`pathShapes.ts`) · ไอคอนสกิล/คุณสมบัติ/ไม้ตายเดิมมี fallback เป็นตราย้อมสีสายอยู่แล้ว
- **ภาพที่โค้ดรอ (ตรงชื่อใน `docs/ART_REQUEST_26.md` ส่วน "สำหรับติดตั้ง (manifest)"):** `fx_ult_{knight_gate,knight_thorn,warrior_blood,warrior_fate,archer_bramble,archer_gale}_0..5` · `portrait_{knight,warrior,archer}_cutin` (เข้า `PATH_IMAGES`) · `path_emblem_{gate,thorn,blood,fate,bramble,gale}` · `status_{guard,thorns,grudge,bloodied,fate,crosswind}` · `icon_path_<skill>` `icon_trait_<trait>` `icon_ult_<ultimate>` · `fx_path_{intercept,thorns,bloom,fated,crosswind}_0..3` · เทสต์ `tests/game/pathKeys.test.ts` อ่านบล็อก manifest ในเอกสารแล้วเทียบกับ id ที่โค้ดขอ (ไม่ตรง = เทสต์แดง)
- **คิวใหม่ (เดิมไม่มี):** Intercepted → เอฟเฟกต์ที่อัศวิน + "Intercept!" · ThornsDamage จากอัศวินที่มีสถานะ thorns → เอฟเฟกต์ที่มอน · PoisonBloomed → เอฟเฟกต์บาน + "Bloom!" · ฟันโชคชะตา (trait the_sixth_pip) และ Crosswind (trait crosswind) → เอฟเฟกต์ที่มอน (ชื่อ trait ลอยเหมือนเดิม) · มีไฟล์ `fx_path_*` ใน atlas = เล่นของจริง ไม่มี = เล่นเอฟเฟกต์เดิม (`fx_enemy_shield`, `fx_crit_slash`, `fx_poison_cloud`, `fx_six_burst`, `fx_arrow_hit`) ย้อมสีสาย (`PATH_TUNING.cue.knack`, `knackArt`)
- **ไอคอนสถานะ:** `MarkName` เพิ่ม grudge/bloodied/fate/crosswind อ่านจาก `PathCounter` (pips→guard, rally→grudge สายหนาม / bloodied สายเลือด, fate→fate) และ Crosswind แวบ 0.7 วิ · i18n 10 คีย์ (EN/TH จริง, 12 ภาษาอื่นอังกฤษ + pending.json)
- **ตรวจ:** Playwright บน dev server ยิง `UltimateCues.fire` ของทั้ง 6 สายในเกมจริง ไม่มี error · ภาพ `/tmp/claude-0/s/787090382563/scratchpad/paths26/*_sheet.png`
- **จุดอ่อน/ยังไม่ได้ทดสอบ:** ไอคอนสถานะ guard/grudge/bloodied/fate จะไม่โผล่หลังโหลดเซฟกลางศึก (`PathBoard.sync` ยังไม่อ่าน counter จาก state) · ขนาด/ตำแหน่งเอฟเฟกต์เล็กชุด 26 ของจริงยังไม่เห็น (scale 0.6 เดา) · เอฟเฟกต์ไม้ตายสำรองยังหยาบ · ยังไม่ได้ลองบนมือถือ/ในศึกจริงที่เจอ Intercept ฯลฯ
### 2026-12-09 (ท่าประจำตัวบอส — signature moves 8 บอส)
- **ทำอะไร:** บอส 8 ตัว (10 ร่าง) เลิกใช้ `special` กลาง เปลี่ยนเป็นบล็อก `signature` ใน `monsters.json` (schema `data/signatureSchema.ts`) · ยังง้าง 1 เทิร์นก่อนเสมอ (ตอนง้างขึ้นชื่อท่า + เป้าแดงบนหัวฮีโร่ที่ถูกหมาย สำหรับ Rockfall/Lightning Column) · ท่าปกติ/กลไกเดิมของบอสยังอยู่ · รายละเอียด+ตัวเลข: `docs/BOSS_SKILLS.md`
- **ท่า:** golem Rockfall (หมาย 2 คนสุ่ม → หินคนละ ATK×3.6) · witch Hex Cauldron (พิษ 3 ทั้งทีม + ฮีลตัวเอง 4%/คนที่ติดพิษ) · dragon Inferno Breath (หน้า×1.98 → หลัง×1.08 + พื้นไหม้ 3% 2 รอบ) · dice_demon Loaded Dice (d6 ×1.0/แต้ม ทั้งทีม; ร่างตื่น 2d6 ×1.1/แต้ม ตัวหน้า) · baron Coin Toss (หัว ×2.6 ตัวหน้า / ก้อย ขโมยทอง 10% ขั้นต่ำ 5 + ×1.44 ทั้งทีม) · grand_mechanism Gear Grinder (2 คนหน้า ×2.59 ไม่สนเกราะแบน) · fortuna Wheel of Fate (8 ช่อง: sun = surge +58% 2 รอบ + โล่ 6% / skull = ดูดเกจสกิล + mark +20% 2 รอบ) · storm_tyrant Lightning Column (2 คนหลังสุด ×2.2; ร่างตื่น 3 คน ×1.5) · brannoch/kaldrith/brinegrave/hollow_bell กติกาเดิม แค่ fx ง้าง/ตีของตัวเอง
- **sim:** `sim/signature.ts` + `sim/signatureMoves.ts` · `enemyActs` รับ rng (สุ่มด้วย seed) · event ใหม่ `BossRolled` (+ `move`/`targets` ใน `BossWindup`/`BossSpecial`) · `hitUnit(..., pierce)` · ศึกประตูจบในแอ็กชันเดียว → รอยหมายไม่เคยเข้าเซฟ **ไม่ bump RUN_SAVE_VERSION** · เทสต์ `tests/sim/bossSignatures.test.ts` (13)
- **golden ย้าย 27 pin** (chipTreeRuns, cinderRuns, difficulty, pathRuns, roamerRuns, spiritRuns) · ยืนยันแล้ว: ใส่ `special` เดิมของบอสกลับ = pin เดิมตรงทุกตัว → ผลต่างมาจากท่าบอสเท่านั้น
- **view:** `game/bossskill/` (BossSkillCues, TargetMarks, strikeLooks, hexLook, luckLooks) + ค่าใน `anim/bossSkillTuning.ts` · hook เล็กใน EventPlayer/CombatFx/FrostCues/hitTable · หน้าสมุดสะสมของบอสโชว์ชื่อท่า+คำอธิบาย · ภาพชุด 25 (`docs/ART_REQUEST_25.md`) ยังไม่มา → ใช้ fx เดิม + รูปวาดด้วยโค้ด สลับเป็นภาพจริงเองเมื่อ atlas มี id · เคารพความเร็วเกม/ลดการสั่น
- **i18n:** 30 คีย์ (EN/TH จริง, 12 ภาษาอื่นอังกฤษ + pending.json)
- **บาลานซ์ (บอทฉลาด 1,000 รัน, ก่อน → หลัง):** classic Normal 83.3 → 84.8 · classic Hard 60.0 → 61.6 · gale_road Normal 68.0 → 69.7 (gale เล่น Hard ไม่ได้) · ค่าตั้งต้นจาก brief เบาเกิน (ท่าเดิมตีทุกคน ×2.0–2.2) จึงจูนขึ้นทีละตัวแปรต่อบอส ≤20%
- **ยังไม่ได้ทดสอบ/จุดอ่อน:** การสลับเป็นภาพชุด 25 จริง (ยังไม่มีไฟล์) · FPS เครื่องจริง/มือถือ · บอทไม่ได้รู้จักท่าใหม่เป็นพิเศษ (ไม่หลบเป้า) · รอบสู้บอสยัง 6–9 รอบ (ต่ำกว่าเป้า 8–14 ตั้งแต่ก่อนแก้) · "debuff เดิม" ของ skull ใช้ mark (ไม่มี debuff ลด ATK ฮีโร่ในระบบ) · เป้าแดงของ Lightning Column ทับขอบแผงลมของ gale_road เล็กน้อย
### 2026-12-09 (Battle formation + ขนาดตัวละครสม่ำเสมอ — view ล้วน ทุกแมพ)
- **ทำอะไร:** ชั้น view ล้วน (sim/golden ไม่เปลี่ยน) · ฮีโร่ยืนเป็นแถวสลับลึก: แถวหน้า (role `melee`: knight/warrior) ใกล้ศัตรู แถวหลัง (archer/mage/cleric) ถัดไปทางซ้าย สูงกว่าและเล็กกว่านิดหน่อย · แต่ละคอลัมน์มีได้ 3 ช่องลึกเรียงเป็นบันได (ตัวแรกใกล้ผู้เล่นที่สุด) ไม่มีใครซ้อนหน้า/แถบ HP ทับกัน (มีเทสต์) · ถ้าแถวไหนเกิน 3 คนจะแบ่งเป็นหลายคอลัมน์เท่า ๆ กัน · แถวถูกกำหนดตามตำแหน่งในแถว ไม่ใช่ตาม role ล้วน ๆ → undertow/reorder สลับคนข้ามแถวได้ตามจริง
- **มอนสเตอร์:** เวฟถูกจัดตอน spawn: melee + บินอยู่หน้า (ตัวเล็กอยู่ใกล้ผู้เล่นกว่าตัวใหญ่ เพื่อไม่ให้ตัวใหญ่บังตัวข้าง ๆ) ตัวยิง/ร่าย (`rangedMonsters`) อยู่หลัง · มอนบินลอยสูงขึ้น `flyLift` (เงายังอยู่พื้น) · บอสอยู่กลางที่ว่างของตัวเอง (ลูกน้องยืนระหว่างทีมกับบอส) · summon ที่มาทีหลังต่อช่องถัดไป
- **ขนาด:** วัดความสูงส่วนที่ไม่โปร่งใสของเฟรม idle ทุกตัวด้วย `tools/assets/measure-heights.ts` → `src/game/anim/spriteHeights.json` แล้วสเกลให้ได้ความสูงเป้าหมายตามคลาส (`anim/sizeTuning.ts`): ฮีโร่ 155 (ทุกอาชีพ/tier; เดิมราว 197 → ~79%) · มอน tiny 80 / small 110 / medium 140 / large 185 · elite = คลาส x 1.15 (ตัวคูณ elite เดิม) · บอสทุกตัว 350 · map ของ id → คลาสอยู่ `anim/monsterClasses.ts` (id ที่ไม่มีใช้ medium) · แถบ HP ชดเชยสเกลให้กว้างเท่าเดิมบนจอ · ถ้าเพิ่มภาพ/มอนใหม่ให้รัน `npx tsx tools/assets/measure-heights.ts`
- **Duel:** เลิกย่อทุกคน x0.85 (`DUEL_TUNING.scale` = 1, ขนาดมาจาก sizeTuning แล้ว) · จุดหยุดวิ่งเข้าอยู่บนเส้นความลึกเดียวกับเป้า เลือกระยะแรกในลิสต์ `contact.offsets` ที่ห่างจากตัวอื่นบนเส้นนั้น ≥ `contact.clear` (ถ้าไม่มี เลือกที่ห่างสุด) · ตัวที่วิ่งเข้ามอนบินจะยืนที่พื้นใต้เป้า · วาดซ้อนตาม y (zIndex = y)
- **ไฟล์:** `anim/formationTuning.ts`, `anim/sizeTuning.ts`, `anim/monsterClasses.ts`, `sizeFit.ts`, `views/formationRows.ts`, `views/EnemySlots.ts` (ใหม่) · แก้ `BattleView`, `DuelMoves`, `anim/duelTuning.ts`, `views/formation.ts` (Spot.air) · เทสต์ `tests/game/sizes.test.ts` · `teamSpot/enemySpot` เดิมยังอยู่ให้ Pixel Lab arena
- **จุดอ่อน/ยังไม่ได้ทดสอบ:** ศัตรู 5-6 ตัวยังซ้อนกันบ้าง (ตัวหน้าบังตัวหลัง แต่เห็นหน้า) · ฮีโร่ 3 คอลัมน์ (เช่นหน้า 4 + หลัง 2) ชิดขอบซ้าย · ยังไม่ได้ดู undertow/reorder, helper/มังกร, summon กลางศึก, เป้าเล็ง/ultimate cut-in ด้วยตา · rig knight ไม่ได้ยืนยันด้วยภาพว่าถูกสเกลเท่าฮีโร่ (สเกลผ่าน Actor เหมือนเดิม) · มือถือ/FPS ไม่ได้วัด · `BattleView.ts` ยัง ~390 บรรทัด (เกินเดิม 348)
### 2026-12-09 (Rig knight — อัศวินแบบชิ้นส่วน+โครงกระดูก ในโหมด Duel)
- **ทำอะไร:** ชั้น view ล้วน (sim/golden ไม่เปลี่ยน) · ติดตั้งชุดภาพ 24 (`raw/24_knight_rig/`, atlas `knight_rig`) · อัศวินในโหมด duel วาดจากชิ้นส่วน 16 กระดูก (ลำตัว หัว ผ้าคลุมแกว่ง แขนหน้าถือดาบ แขนหลัง/ขาหลังสีเข้มถือโล่) · ท่าทำด้วยโค้ด: idle (ท่าตั้งการ์ด) / วิ่ง / ฟัน (ใช้ slash fx เดิม) / เจ็บ / ตาย (แล้ว poof เดิม) / ชนะ · ขนาด เส้นเท้า และตำแหน่งแถบ HP เท่ากับอัศวินเดิม
- **อุปกรณ์ที่เห็น:** ดาบตาม rarity ของอาวุธ (ไม่มี/common/advanced = plain · rare = fine · legendary/mythic = legend) · ไอเทมฐาน dagger = มีดสั้น · หัวตาม tier (t1 หมวกแดง, t2-3 หมวกทอง) · โล่แสดงเสมอ · แสงอาวุธเดิมย้ายไปเกาะใบดาบ · เฉพาะ knight
- **เปิดเมื่อ:** Battle style = Duel + แมพ `classic` + ไม่ลดการสั่น + atlas โหลดแล้ว (ไม่งั้นใช้ภาพวาดเดิม)
- **ไฟล์:** `game/rig/` (`knightParts.ts` = pivot/สเกลแก้/ข้อต่อ/ลำดับวาด, `RigMotion.ts`, `RigPuppet.ts`, `RigLink.ts`, `rigLook.ts`), `anim/rigTuning.ts` (ท่าหลัก+เวลา), `views/ActorHpBar.ts` (แยกออกจาก Actor ให้ไฟล์ไม่โต), `pixellab/RigPanel.ts` · เทสต์ `tests/game/rig.test.ts`
- **ตัดสินใจ:** pipeline เพิ่ม final_size `native x0.25` = ย่อทุกชิ้นด้วยตัวคูณเดียว ไม่ใส่ผืนผ้าใบ → ขนาดสัมพัทธ์ระหว่างชิ้นคงเดิม (0.25 = ความละเอียดเดียวกับเฟรมอัศวินเดิม 256 px บนจอ 1080p) · ชิ้นที่ AI วาดขนาดไม่ตรงกับภาพ ref ใช้ตัวคูณแก้ต่อชิ้น (วัดจาก overlay กับ ref) แทนการแก้ภาพ
- **ดู:** `/pixellab.html` ส่วน "Rig knight" (ปุ่มอาวุธ/หัว/โล่/ท่า/ความเร็ว/overlay กับ ref) · `?only=rig` = เฉพาะส่วนนี้ · ในเกม: เริ่มรัน Act 1 แมพ classic
- **จุดอ่อน/ยังไม่ได้ทดสอบ:** เงาใต้ตัวยังใช้เงาภาพวาดเดิม · ออร่า rarity บังใบดาบ fine/legend บางส่วน · วิ่งกลับซ้ายไม่หันตัว (ขาเดินถอยหลัง) · FPS บนเครื่องจริงยังไม่วัด · ชิ้นจาก AI สัดส่วนไม่ตรง ref (กำปั้นเล็ก ~1.3x, ลำตัวเล็ก 8-14%, ขาผอม ~10%, ชายผ้าคลุมแคบ) แก้ด้วยตัวคูณแล้วแต่แขนยังสั้น/ป้อม — ถ้าสร้างใหม่ให้สั่ง "วาดทุกชิ้นขนาดพิกเซลเท่า ref เป๊ะ, กำปั้นรวมข้อมือ ~90 px, ชายผ้าคลุมกว้างเท่า ref"
### 2026-12-09 (Duel — ท่าต่อสู้แบบวิ่งเข้าตี ในแมพ classic)
- **ทำอะไร:** ชั้น view ล้วน (sim/events/golden ไม่เปลี่ยน) · ตัวที่เป็น melee วิ่งเข้าหาเป้า (หยุดหน้าเป้า แถวเดียวกัน) → ย่อตัวสั้น ๆ → ตีที่เฟรม attack เดิม → เป้าสะบัดถอย+แฟลชขาว+hit-stop → วิ่งกลับช่อง · bob/squash ระหว่างวิ่ง (ไม่มีเฟรมวิ่ง) · ทุกคนวาดเล็กลง x0.85 (บอสคงขนาด)
- **แบ่งประเภท:** ฮีโร่ตาม `role` (knight/warrior = melee, archer/mage/cleric ยืนที่ช่องแล้วยิงลูกธนู/ประกายเวท) · มอนบิน = โฉบเข้าเป็นเส้นโค้ง · มอนที่ยิง/ร่ายอยู่ใน `rangedMonsters` (`anim/duelTuning.ts`) · บอสและฮีลเปอร์ = เหมือนเดิม · AoE/สกิล/อัลติเมต/ฮีล/มังกร = เหมือนเดิม
- **ไฟล์:** `anim/duelTuning.ts` (ค่าทั้งหมด), `game/duelMode.ts` (ตั้งค่า+จัดประเภท), `views/DuelMoves.ts` (วิ่ง/ยิง/settle), `views/HitFlash.ts`, แก้ `CombatFx`, `Actor`, `BattleView`, `EventPlayer` (settle ก่อน event ที่ไม่ใช่ UnitAttacked/UnitDied และท้ายชุด)
- **เปิด/ปิด:** Settings → "Battle style: Duel (beta) / Classic" (ค่าเริ่มต้น Duel, เก็บใน profile settings ไม่แตะ run-save) · ลดการสั่น = classic เสมอ · เฉพาะแมพ `classic` · คีย์ใหม่ 3 ตัว (EN/TH จริง, 12 ภาษาอื่นเป็นอังกฤษ, ต่อท้าย pending.json)
- **เวลา:** วัดเกมเวลา seed 12345 ทำ 45 action แรก: classic 377.6 s → duel 473.8 s (+25.5% รวมเวลาที่ไม่ใช่สู้ด้วย)
- **ยังไม่ได้ทดสอบ:** บอส/เอลิทใน Act 2-4, ทีมใหญ่ 6 คน (ตัววิ่งซ้อนตัวหน้า), helper/มังกรในทีม, มือถือ/FPS จริง, มอนบินที่ shadow ตอนโฉบ
### 2026-12-08 (ทดลอง pixel art — Pixel Lab, ยังไม่เข้าเกม)
- **ทำอะไร:** อัศวิน t1/t2 + sand_wolf เป็น pixel art ที่ "วาดด้วยโค้ด" (ไม่ใช้ภาพ AI) · อัศวิน idle 4 / run 6 / attack 6 / hurt 2 / death 5 / victory 2 · หมาป่า idle 4 / run 6 / bite 5 / hurt 2 / death 5 · paper-doll: ผ้าคลุม ตัว เกราะ หมวก แขน ไหล่ โล่ อาวุธ 3 แบบ (ดาบ/คทา/ขวาน) · t2 = เปลี่ยนพาเลต + หมวกหงอน
- **อยู่ไหน:** `tools/pixel/` (`npm run pixel` → `assets/pixel/` · `-- --contact <dir>` ได้ contact sheet x6) · หน้า `pixellab.html` + `src/game/pixellab/` · ค่าเวลาใน `src/game/anim/pixelLabTuning.ts` · เทสต์ `tests/pixel/` (ผลซ้ำเดิม, ขนาดชีต, ทุกชั้นครบทุกเฟรม, เท้าบนเส้นเดียว, ไม่มีอะไรล้นขอบเฟรม)
- **ดู:** `npx vite` แล้วเปิด `/pixellab.html` (build ใส่หน้านี้ด้วย → บนเว็บที่ deploy คือ `/pixellab.html`) · ปุ่มสลับอาวุธ/โล่/tier/ออร่า/ความเร็ว · ล่างสุดมีภาพเดิม (painterly) เทียบข้างกัน + ตัวดูทุกแอนิเมชันขยาย x5 · `?only=arena` = เฉพาะฉากสู้
- **ตัดสินใจ:** เฟรม 48 px แสดง **x4** (ไม่ใช่ x3 ตาม brief: x3 เม็ดเล็กกว่าฉากหลังและสไปรต์เดิมที่ ~4 px/เม็ด และตัวเล็กไป; x4 ยังเป็นจำนวนเต็มที่ 1080p/4K) · rig แบบ IK + ชิ้นส่วนวาดมือเป็นกริดตัวอักษร + หมุนแบบ RotSprite · อาวุธวาดใหม่ทุกเฟรม (ไม่ใช่ปักหมุด) + ธงต่อเฟรมว่าอยู่หน้า/หลังตัว · พาเลตเดียว 32 สี ขอบม่วงเข้ม แสงซ้ายบน · ออร่าใช้ `fx_boss_aura` (`fx_aura_def` มีเฟรมเดียว)
- **ไม่ได้แตะ** การต่อสู้จริง, sim, data, ภาษา · หน้า Lab เป็นเครื่องมือ dev ใช้ข้อความอังกฤษตรงๆ (เหมือน gallery)
- **ยังไม่ได้/จุดอ่อน:** ยังไม่เชื่อมเข้าเกม · ออร่าเดินตามเวลาจริงไม่ใช่ความเร็วเกม · FPS ยังไม่ได้วัดบนเครื่องจริง (เครื่องทดสอบใช้ software GL) · อัศวินดูเรียบกว่าภาพเดิม และสูงราว 75% ของภาพเดิม · เงาขนหมาป่ายังทึบ ขายังแข็ง · เส้น smear ตอนฟันใหญ่และลอย · ภาพ/วิดีโออยู่ scratchpad `pixel/` (contact_sheet, lab_t1, lab_t2_aura, before_after, duel.webm)
### 2026-12-08 (สายสกิลอัศวิน/นักดาบ/นักธนู — D14 phase A: sim, data, tests, bot, locale)
- 6 สายใหม่บนกรอบเดิมของเมจ/นักบวช (สกิล Lv2, trait Lv3, ultimate Lv3, empowered Lv4, สายที่สอง Lv5, เกจ 3 ขีดเดียว): อัศวิน **Gatewarden** (ผู้เฝ้าประตู — D14 "Lanternkeep" เปลี่ยนชื่อเพราะชนกับ Lanternkeeper ของนักบวช, Lantern Wall → Gate Wall) / **Thornoath** · นักดาบ **Bloodroar** / **Fateblade** · นักธนู **Bramble** / **Gale**
- sim ใหม่: `pathKnight.ts` (Intercept, Gate, Thorns, Debt), `pathWarrior.ts` (Grudge/Fury stack, Bloodied, leech, Fate Die), `pathArcher.ts` (Briar, Bloom, Crosswind), `pathClasses.ts` (ตัวกระจาย hook) · สถานะทั้งหมดอยู่ใน `pathField.kwa` (ระหว่างศึก ไม่ถูกเซฟ) → **ไม่เปลี่ยนรูปเซฟ ไม่ bump RUN_SAVE_VERSION** (เซฟเก่าได้ offer สายใหม่ผ่าน `sweepPaths` เอง)
- ข้อมูลทั้งหมดใน `paths.json` + schema ใหม่ (`classPathEffects`, trait/synergy/trigger ใหม่) · ซินเนอร์จีลูกเต๋า 6 อันใช้ hook เดียวกับเมจ/นักบวช · บอทไม่ต้องแก้ (`pathSense` อ่าน strong/weak)
- locale เพิ่ม **90 คีย์** (th แปลจริง, อีก 12 ภาษาใส่อังกฤษ, ต่อท้าย `tools/i18n-pack/pending.json`) · เทสต์ `tests/sim/pathClasses.test.ts` · เทสต์เดิมที่เดินผ่านช่องนักดาบ/triple (battle, charms, skillLevels) ใช้ paths off แล้ว, tide เลือกสายแรก
- golden pin ย้าย: ถอด 6 สายใหม่ออกจาก paths.json แล้ว pin เดิมยังตรงทุกตัว (ยืนยันแล้ว) → ผลต่างมาจากสายใหม่เท่านั้น
- เครื่องมือบาลานซ์: แถว `only:<id>` (สายนั้นสายเดียว คลาสอื่นไม่มีสาย) + `PATHS_FILE` (วัด paths.json ตัวแปรหลายชุดพร้อมกัน)
- **บาลานซ์ (บอทฉลาด classic 1,000 รัน Normal / Hard):**
  | แถว | ก่อนจูน | หลังจูน |
  |---|---|---|
  | off | 74.1 / 54.6 | 74.1 / 54.6 |
  | on (บอทเลือกเอง ทุกสาย) | 87.6 / 64.2 | **83.3 / 60.0** |
  | เฉพาะสายเมจ+นักบวช (= on แบบเดิม) | 75.0 / 45.5 | — |
  | only:gatewarden | 85.8 / 70.1 | **80.9 / 64.4** |
  | only:thornoath | 77.6 / 53.9 | 77.6 / 53.9 (ไม่แตะ) |
  | only:bloodroar | 80.9 / 62.7 | **78.4 / 59.2** |
  | only:fateblade | 84.8 / 65.1 | **81.4 / 62.4** |
  | only:bramble | 80.7 / 63.5 | **80.6 / 60.2** |
  | only:gale | 79.9 / 60.4 | **78.2 / 58.2** |
  | สายเดิม only: cinderseer / rimeweaver / thunderwright / sunbrand | 78.5/57.6 · 79.1/61.0 · 75.9/53.3 · 70.1/42.3 | — |
  - บังคับสาย (สายอื่นบอทเลือก) หลังจูน: gatewarden 88.2/68.6 · thornoath 83.6/59.8 · bloodroar 82.2/59.2 · fateblade 83.2/59.8 · bramble 83.4/59.5 · gale 83.5/59.8
  - จูน (ตัวแปรเดียวต่อสาย ≤20% ต่อขั้น): ultimate power ×0.8 → charge 5→6 → skill power ×0.8 (สายดาเมจ 4 สาย) · Gatewarden: ultimate ×0.8 → charge 6 → โล่ ×0.8 สองขั้น + โล่ The Last Gate 35→28 · ลองแล้วไม่ขยับ (คืนค่า): Bloom 30→24, Crosswind 40→32, Six-Faced 6→5 ฟัน
  - **ยังไม่ถึงเป้า ±3 จาก off:** ผ่านแค่ thornoath (+3.5/−0.7) และ gale ใกล้ (+4.1/+3.6) ที่เหลือ +4~+8 · เทียบสายเดิมที่ดีที่สุด (rimeweaver 79.1/61.0, +3 = 82.1/64.0) ทุกสายอยู่ในกรอบ ยกเว้น gatewarden Hard 64.4 (+0.4 ระดับ noise) · หมายเหตุ: สายเดิมเองวัดแบบ only ก็ +4~5 จาก off บน Normal
  - ablation (Hard 600 รัน): ถอด ultimate = −5~−8 จุด (ตัวหลักของความแรง) · ถอด mark / legendary+mythic ≈ 0 · ปรับตัวเลข 20% ขยับแค่ ~1 จุด → ถ้าจะลดอีกต้องคันโยกเชิงกติกา (เช่น ultimate Lv4 หรือ trigger ให้เกจช้าลง) รอเจ้าของตัดสิน
- **ต่างจาก D14 / ทำให้ง่ายลง:** รายการเต็มที่ `docs/forge/D14/IMPLEMENTED_NOTES.md` — ultimate Lv3 + เกจ 3 ขีด (เกจเฉพาะสายของ D14 → trigger +1) · การโจมตีที่โดน taunt ดึงไม่ถูก Intercept · Kindled เป็น trait · Debt เป็นการตีครั้งที่สอง (เกราะนับสองครั้ง) · Blood Up ประตู = +1 pip · Rolled Six ไม่มีโบนัส triple · fate_advance หยุดที่ 5 · Crosswind ยิงหลังมอนจบ action · Bloom ทะลุเกราะแต่เข้าโล่ · พิษไม่นับเป็น debt · สกิล Lv1 ไม่เปลี่ยน
- **ยังไม่ได้ทำ/ทดสอบ:** ชั้นแสดงผล (cut-in, ไอคอน, cue ของ `Intercepted` / `PathCounter` / `PoisonBloomed` — Bloom ใช้ cue แบบ burn ไปก่อน, สถานะ thorns/guard ใช้สัญลักษณ์แทน) · หน้าเลือกสาย/หน้าฮีโร่ผ่าน typecheck แต่ยังไม่ได้เปิดดูด้วยตา · ตัวเลข Kindled/legendary/mythic ยังไม่ได้วัดแยก · แผนที่อื่นนอก classic ยังไม่ได้วัด
### 2026-12-08 (ค่ำ — เปลี่ยนชื่อเกมเป็น PIPBOUND)
- ชื่อ DICEBOUND ซ้ำเกมบน Steam (Farkle roguelike, app 5321090/5381480) → เจ้าของเลือก **PIPBOUND** (ค้นเว็บแล้วไม่เจอชื่อซ้ำ/ใกล้ · ยังไม่ได้ค้นในร้าน Steam และยังไม่เช็กเครื่องหมายการค้า)
- เปลี่ยนเฉพาะชื่อที่คนเห็น: `app.title`/`menu.title`/`credits.body` 14 ภาษา, `<title>`, manifest PWA, `productName`, หัวรายงาน · **ไม่เปลี่ยน** ชื่อโฟลเดอร์ `dicebound/`, package name, `appId`, prefix เซฟ `dicebound:`, bridge `window.dicebound`, URL Cloudflare (เซฟเดิมยังอยู่ครบ)
- โลโก้: `TITLE_ART.logo` → `logo_pipbound` (ยังไม่มีภาพ → แสดงตัวหนังสือทองแทน) · คำสั่งสร้างภาพ `docs/ART_REQUEST_23.md` (แนบโลโก้เดิมเป็นแบบ) · ไอคอนแอป/ภาพปกไม่มีตัวหนังสือ ใช้ต่อได้
- เริ่มสายสกิล knight/warrior/archer (subagent, ตามร่าง `docs/forge/D14/`) · สาย LANTERNKEEP ของ knight เปลี่ยนชื่อเป็น **Gatewarden / ผู้เฝ้าประตู** เพราะชนกับ Lanternkeeper ของ cleric
### 2026-12-08 (เย็น — 12 ภาษาเข้าเกม)
- ใส่ fr it de es ru pl pt-br tr ko ja zh-hans zh-hant (ChatGPT แปลจากชุดฉบับแรก 1,594 ข้อ) → รวม 14 ภาษา · `resolveLocale` แมป zh-CN/zh-TW/pt-PT ฯลฯ
- ข้อความที่ยังไม่ได้แปล 134 ข้อ (ต้นไม้ใหม่ + 2 ข้อที่อังกฤษเปลี่ยน) ใส่อังกฤษไว้ก่อน รายการอยู่ `tools/i18n-pack/pending.json` · ชุดแปลเพิ่ม: `python3 tools/i18n-pack/make-delta.py <out>` (แนบ glossary ของแต่ละภาษาจาก `glossaries/`) → ได้ `<id>.update.json` กลับมาแล้วล้าง pending.json
- แก้คำแปลผิดที่เจอตอนตรวจ: fr "Auto"→"Voiture"(รถยนต์), de ตัวพิมพ์เล็ก "Neuer lauf" + "Spielgeschwindigkeit" ตัดกลางคำ → "Spieltempo", ja "(N)" เกิน, es/tr คำอังกฤษปน/แปลแปลก, tr มีจุดซ้อน U+0307 ทั้งไฟล์ → ลบ
- **ยังไม่ได้:** ฝังฟอนต์ CJK/ซีริลลิก (ตอนนี้ใช้ฟอนต์เครื่อง — iPhone/Windows/Mac มีครบ แต่ Steam Deck อาจไม่มี) · เจ้าของภาษาตรวจ (ต้องก่อนติ๊กภาษาบน Steam) · ภาพหน้าจอตรวจแค่เมนูหลัก+ตั้งค่า 6 ภาษา
### 2026-12-08 (บ่าย — ลดต้นไม้ Bone Chip, ลูกเต๋า 3D, PWA, ชุดแปล)
- **ลดต้นไม้** (เจ้าของเลือก "ลดลงหน่อย"): วัดทีละโหนดด้วย `tools/balance/chipNodes.ts` แล้วลดตัวที่แรงสุด — team_vow b +12→+6% (a ศัตรู +10→+5%), dice_court a ต้องเสีย nudge −1 ด้วย / b ทอง 10→5, dice_oath b ตัด nudge, team_drill b HP 6→4, team_line b 8/−5→6/−6, loot_hoard a ดอกเบี้ย 6→4 / b ดรอป 8→6
  - ผล `chipTree.ts 300`: Normal บอทฉลาด 68.7%→**80.3%** (เดิม 94%), บอทสุ่ม 4.3%→7.7% (เดิม 13.3%), Hell ฉลาด 7.7%→45.7% → เจ้าของเลือกทำ Hell ยากขึ้นแทน: คำสาป 1-2 → **2-3** อย่าง + `eliteChancePct` 12 → Hell ฉลาด ไม่มีต้นไม้ **5.3%** / ต้นไม้เต็ม **32.7%** (300 รัน, ฝั่งทางแยกชุดที่ดีที่สุดเดิม) · loadout นักธนู +12% ยังไม่แตะ
- **ภาพชุด 22** ลูกเต๋า 3D หน้าเปิดเกม ติดตั้งแล้ว (`cellAnchoredFiles`) · `Ambient.ts` ใช้ `TITLE_ART.dice3d` ถ้ามีครบ: พักบนเลขหนึ่ง `die3d.restS` แล้วเล่นเฟรมหมุน 6 เฟรม + พองเล็กน้อย ไม่มีภาพ = หน้าแบนเดิม
- **PWA**: `web/` (manifest + ไอคอนจาก `tools/pwa/make-icons.py`) คัดลอกเข้า build ด้วย plugin ใน `vite.config.ts` · iOS เต็มจอ + safe-area + หน้าหมุนจอ (SVG ไม่มีตัวหนังสือ) เมื่อถือแนวตั้ง
- **ชุดแปล 12 ภาษา** สำหรับ ChatGPT: `python3 tools/i18n-pack/make-pack.py <out>` (part01 = ชื่อเฉพาะ, ตัวตรวจ `check_translation.py`) · ตัดสิน: ชื่อเฉพาะแปลทุกภาษาเหมือนภาษาไทย
- deploy: token Cloudflare อยู่ใน environment "ragrebuildproject" ของ Claude (proxy ใส่ให้) ไม่ได้อยู่ใน repo
### 2026-12-08 (ต้นไม้ Bone Chip v2 — ทำตาม `docs/CHIP_TREE_V2.md` ที่เจ้าของอนุมัติ)
- โหนด 3 แบบ: **ทางแยก** (เลือก a/b สลับฟรีนอกรัน, เก็บ `profile.forks`), **ปลดของ** (charm 20 + เรลิก 7 + fate `smuggler`/`night_raid` ถูกล็อกจากคลังสุ่มจนกว่าจะซื้อ), **loadout** (เลือก 1 อย่างตอนเริ่มรัน) · 4 สาย × 6 ขั้น ราคาเดิม 5/10/18/28/40/60 · ไอคอนใช้ของเดิมทั้งหมด
- schema `chipTreeSchema.ts` (discriminated union + validator: id ไม่มีจริง, ฝั่งที่ไม่ทำอะไร, id ถูกล็อกซ้ำ 2 โหนด, loadout ต้องมี face/unit/mods อย่างเดียว) · `validate-data` เช็กคีย์ภาษาของทุกฝั่ง/ตัวเลือก + ไอคอนอยู่ใน manifest
- sim: `state.chip` (mods/forks/loadout/locked) แช่แข็งตอนเริ่มรัน · mod ใหม่ 12 ตัว (`noRerolls noFaceDrops rerollEchoGold goldCap noInterest hazardGold straightShieldPct bossPowerPct bossRelic extraChoices startOfferExtra spiritHeadStart`) · `RunOptions.forks/loadout` ไม่ใส่ก็ได้ · เซฟรัน 14 → 15 (รันค้างแปลงโหนดเดิมเป็น mod ผ่านตาราง v1 แช่แข็ง `src/data/legacy/chip_tree_v1.json` คลังไม่ล็อก)
- โปรไฟล์ 3 → 4: คืนชิปทั้งหมด ล้าง perks ตั้ง `forks {}` และ `chipRefund` → เมนูหลักโชว์ข้อความครั้งเดียวแล้วตั้งเป็น 0
- view: `ChipTreeView` + `ChipDetail` (การ์ด A/B คลิกสลับ / ปุ่ม "สลับฝั่ง", แถวไอคอน "ปลด:", "ตัวเลือก:"), `LoadoutView` (กริดการ์ด เมาส์/คีย์บอร์ด/จอย, มีตัวเลือก "ตัวเปล่า"), `app/chipScreens.ts` · `CharmOffer` ย่อการ์ดให้พอดีเมื่อมี 4+ ใบ
- golden pins ใหม่ (คลังถูกล็อก) พร้อมคอมเมนต์ · `chipTreeRuns.test.ts` พิสูจน์ว่าซื้อโหนดปลดของครบ + ไม่มีทางแยก = เล่นตรงกับ pin ก่อน v2 ทุก event
- บาลานซ์: `npx tsx tools/balance/chipTree.ts [runs]` — ไม่มีต้นไม้ vs ต้นไม้เต็ม+ฝั่งดีสุด (300 รัน/แถว, ค้นฝั่งแบบ greedy ทีละโหนด 100 รัน):
  | ความยาก | บอท | ไม่มีต้นไม้ | ต้นไม้เต็ม |
  |---|---|---|---|
  | normal | สุ่ม | 4.3% | 13.3% |
  | normal | ฉลาด | 68.7% | 94.0% |
  | hell | สุ่ม | 0.0% | 0.0% |
  | hell | ฉลาด | 7.7% | 44.3% |
  - ฝั่งที่ดีสุด normal: dice_hands:b team_vow:b loot_hoard:b ที่เหลือ a, loadout = ไม่เลือก · hell: dice_oath:b team_drill:b team_line:b loot_trade:b fort_last:b ที่เหลือ a, loadout = face_double
  - ⚠️ ต้นไม้เต็มทำให้บอทสุ่มบน normal ชนะ 13% (เป้า < 5% คือของรันไม่มี meta) และบอทฉลาด normal 94% — **ต้นไม้เต็มแรงเกินไป ต้องรอเจ้าของตัดสิน** ว่าจะลดตัวเลขหรือยอมรับเพราะต้นไม้เต็มคือปลายเกม (644 ชิป) · ยังไม่ได้เทียบกับต้นไม้ v1 เต็ม
- ภาพ: scratchpad `chip/` (tree_owned_fork / tree_unlock / tree_loadout / tree_unowned_fork / loadout / loadout_focus / refund / charm_offer_4 × en, th)
- **ยังไม่ได้ทดสอบ:** จอยจริง, Steam Deck/1280×800, การเล่นจริงทั้งรันด้วยมือ, ความรู้สึกของตัวเลข (ร่างแรกทั้งหมด)

**การตัดสินใจ + เหตุผล**
- รันแช่แข็ง mod/ฝั่ง/loadout ไว้ใน `state.chip` → แก้ข้อมูลต้นไม้หรือสลับฝั่งกลางทางไม่ทำให้รันที่ค้างเปลี่ยน และ replay จาก seed ได้ผลเดิม
- เก็บตาราง v1 แบบแช่แข็งไว้ใช้เฉพาะ migration แทนการอ่าน `chip_tree.json` ปัจจุบัน → แก้ต้นไม้ใหม่ได้โดยไม่ทำให้ migration เพี้ยน
- fork ที่ซื้อเริ่มฝั่ง a และเขียนลง `forks` ทันที → ค่าในเซฟชัดเจน ไม่พึ่งค่า default
- หน้าเต๋าจาก loadout วางอัตโนมัติที่หน้าว่างต่ำสุดที่ไม่ใช่คริ → ไม่ต้องมีหน้าจอเลือกหน้าเพิ่มตอนเริ่มรัน
- "ตัวเปล่า" อยู่ในหน้าเลือก loadout เสมอ → เล่นแบบไม่มี loadout ได้ (ใช้เทียบ/ท้าทายตัวเอง) · ไม่มี loadout ที่ซื้อ = ข้ามหน้านี้
- รายการที่ทำง่ายลงจากร่างอยู่ใน `docs/CHIP_TREE_V2.md` ข้อ 7

### 2026-12-07 (ความลึกฉากต่อสู้)
- เงาใต้ตัวละคร + ยืนเฉียง: `TUNING.shadow` (contact / cast / flyer, มี `enabled` แยกแต่ละชิ้น) และ `TUNING.depth` (`enabled`, ยืนเฉียง ตัวหลังสูงขึ้น+เล็กลง+เทาเข้ม) อยู่ใน `anim/depthTuning.ts` · ค่าเริ่มต้น = เปิดทั้งหมด
- เงาติดตัว (วงรีนุ่ม texture เดียวใช้ร่วม), เงาทอดจากแสงซ้ายบน (ซิลูเอตต์ดำแบนเอียงไปขวา) เปลี่ยนเฟรมตาม `Actor.setBodyTexture` จุดเดียว, มังกร/ตัวบินมีวงรีจางๆ บนเส้นพื้น หดและจางเมื่อลอยสูง · ไฟล์ `views/ActorShadow.ts`, `views/formation.ts` (ตำแหน่ง/สเกล/haze ของแถว)
- เทียบภาพ 4 แบบ: scratchpad `depth/compare.png` · เงาทอดถูกตัวข้างหน้าบังบางส่วนเพราะทีมยืนชิดกัน (ตั้งใจ ปรับ `cast.alpha/lean/flatten` ได้)
### 2026-12-07 (ภาพชุด 17/19/21)
- ติดตั้ง `raw/17_ashen_abyss` (10 ไฟล์, id ใหม่: `mon_<ชื่อ>_{idle,attack,hurt}`, `tile_pyre_shrine/brimstone_vent/captive_ember`, `tile_overlay_vent_ready/vent_erupt/ashen`, `ui_coal_empty/coal_lit/collectors_due`, `fx_brimstone_erupt_0..5`, `board_frame_ashen`, `bg_ashen_act1/2` — ยังไม่มีโค้ดใช้), `raw/19_title` (แผนที่โลก/เมฆ/หมุด/เอฟเฟกต์บอส) และ `raw/21_dragon_motion` (เฟรมบิน+โจมตีของมังกร) ตัดครบทุกชิ้น
- pipeline: ตัวเลือก `cellAnchoredFiles` (config.ts) = เก็บตำแหน่งชิ้นในช่องกริดแทนการชิดล่างตาม bbox ใช้กับชีตมังกร 4 ไฟล์ (ลำตัวไม่กระโดดเวลาปีกขยับ/ไฟพ่น) · แพ็กอื่นไม่เปลี่ยน
- title scene ใช้แผนที่จริงแล้ว ปรับจุดแดนใน `titleTuning.ts` ให้ตรงภาพ
- มังกรผู้ช่วยขยับแล้ว: วนเฟรมบินตอน idle, Ashmaw พ่นไฟ windup→inhale→breath_0(ไฟเริ่ม)→breath_1→recover, กัดใช้ `bite`/`recover`, Moonscale coil→rise→cast_0→cast_1→cast_2→recover (โดมโล่เปิดที่ cast_1) · เวลาอยู่ `dragonTuning.ts` (`motion`) · ลดการสั่น = ค้างที่ fly_0 · ไม่มีเฟรมใหม่ = ใช้ภาพนิ่งเดิม
### 2026-12-07 (ภาพ)
- ภาพชุด 20 `raw/20_menu` ติดตั้งแล้ว (ART_REQUEST_20): การ์ดแมพ/ตรา classic + gale_road (ใส่ `art` ใน maps.json), การ์ด/ตรา ashen (ยังไม่มีแมพ ใช้ตอนทำ Ashen Abyss), ไอคอนกุญแจ `ui_lock_badge` (ไฟล์ส่งมาชื่อ status_locked ซ้ำกับไอคอนสถานะเดิม → เปลี่ยนชื่อ, `LOCK_FRAME` ใน PickCard), กรอบแผง `ui_panel_plate` เป็น 9-slice หลังการ์ดแมพ/ผู้นำ (`MENU.plate`)
- หน้าเปิดเกมแบบเคลื่อนไหว (title scene) ขึ้นเว็บแล้ว — รอภาพชุด 19 (แผนที่โลก) · ภาพชุด 17 (Ashen pack A) ยังรอเจ้าของสร้าง
- `board_frame_gale` มีภาพแล้วแต่ยังไม่ผูกกับ gale_road (ค้างจากเดิม)

### 2026-12-07 (กติกา)
- Mage paths toned down (owner: too strong at high levels): skill/empowered `powerByLevel` [0.7,0.78,0.88,0.97,1.06] (was 1→1.4), chill/crit and ultimate numbers lowered ~15-25%; cleric paths unchanged. เมจสามสายอ่อนลงตามเลเวล (ต่ำตอนได้สาย โตถึงเต็มที่ Lv5) · ultimate -15% · เกจเดิม
- ประตูสุดท้าย: แพ้แล้วยังมีหัวใจ = เสียหัวใจแล้วสู้บอสซ้ำทันที (ขนนกฟีนิกซ์ = สู้ซ้ำฟรี 1 ครั้ง)

**สายที่สอง (second path) — sim/data/tests/bot/save + view เล็กน้อย (2026-12-07)**
- คลาสที่มีสายแล้วถึง Lv `tiers.secondPath` (= 5, paths.json, validate ว่า ≥ ทุก tier และ ≤ maxLevel) ได้เลือกสายที่สองจากสายที่ยังไม่ได้เรียน ผ่านเฟส `'path'`/`choosePath` เดิม (`PathOffered.second`, `PathChosen.second`) · นักบวชเหลือการ์ดใบเดียว · ได้ทุก tier ทันที · **ไม่ active เอง**
- state: `pathByClass` = สายที่ active (ตัวเดียวที่ทำงานในศึก: สกิล trait empowered ultimate ซินเนอร์จีเต๋า team effects) + ใหม่ `learnedPaths {class: [ลำดับที่เรียน]}` · sim ใหม่ `pathLearn.ts` (learned/unlearned/due) `pathSwitch.ts` (`classPaths` ให้ view, `setActivePath`)
- action `setActivePath {classId, pathId}` (manage action: ฟรี, ทุกเฟสยกเว้น `'path'`/`'ended'`, อยู่ใน legalActions, บอทสุ่มไม่ใช้) → event `PathSwitched {classId, from, to}` · เกจ ultimate คงเดิม · ซินเนอร์จีที่ prime ไว้ของสายที่ไม่ active ตอนเปิดศึก = หายไป
- เซฟ `RUN_SAVE_VERSION` 13 → 14 (`pathByClass` เดิม → `learnedPaths [สายนั้น]`)
- บอทฉลาด: เลือกสายที่สองด้วย pathSense เดิม · ก่อนศึกประตู ใช้สายที่ได้คะแนนดีที่สุดกับมอนประตูของรอบนั้น (เสมอ = ไม่สลับ) · `tools/balance/paths.ts` แถวบังคับสายไม่สลับออกจากสายที่บังคับ
- view: ชื่อจอ "Second Path" (`path.choose.second.*`), log `log.path_learned` / `log.path_switched` · **แผงสกิลฮีโร่/ปุ่มสลับสายยังไม่ทำ** (รอ view agent ใช้ `classPaths`)
- แก้บั๊ก `skillValues()` ไม่ใส่ `{n}` ให้ damage ที่มี `maxTargets` (Chain Lightning)
- บาลานซ์ (classic 1,000 รัน ก่อน → หลัง, Normal / Hard): off 86.5→86.5 / 56.6→56.6 · on 87.6→87.4 / 52.0→51.9 · cinderseer 87.4→87.2 / 51.5→51.4 · rimeweaver 86.8→86.7 / 54.5→54.7 · thunderwright 85.8→85.6 / 52.8→53.1 · lanternkeeper 89.6→89.5 / 65.3→65.2 · sunbrand 87.3→87.2 / 51.9→51.7 — ขยับ ≤0.3 ไม่ปรับตัวเลข (บอทแทบไม่สลับ เพราะสายแรกที่เลือกมักดีกับประตูอยู่แล้ว)
- golden `pathRuns`: classic normal/hard เปลี่ยนแค่ hash (field `second`), gale_road +6 event (เรียนสายที่สอง)

**สายสกิล (skill paths) เฟส A — sim/data/tests/bot/save/locale เท่านั้น ชั้น game ยังไม่ทำ (2026-12-07)**
- ดีไซน์: `docs/forge/mage.md`, `cleric.md`, `framework_ux.md` (D14) · ข้อมูล `src/data/game/paths.json` (schema `pathSchema.ts`, สวิตช์ `enabled` — `false` = พฤติกรรมเดิมทุกประการ golden เดิมผ่านไม่แก้)
- จอมเวท: Cinderseer (ไฟ/Scorch) · Rimeweaver (น้ำแข็ง/Chill+Frozen) · Thunderwright (สายฟ้า/คริ) · นักบวช: Lanternkeeper (โล่+ฮีล/Vigil) · Sunbrand (Brand: ฮีลศัตรูกลายเป็นดาเมจ) · knight/warrior/archer ไม่มีสาย · `chooseSkill` Lv1 ยังอยู่
- เลือกสายครั้งแรกที่คลาสถึง Lv2 (เฟส `'path'`, action `choosePath`) · รับยูนิตที่ Lv≥2 = เลือกทันที · ตัวซ้ำคลาสเดียวกันใช้สายเดียวกัน · ไม่มี respec ไม่มีเลื่อน · ระดับ: Lv2 สกิล / Lv3 trait / Lv4 สกิลเสริม / ultimate Lv3 (ย้ายจาก Lv2 2026-12-07)
- เกจ ultimate 3 ขีดต่อฮีโร่: +1 ต่อการร่ายสกิลสาย, +1 ตอนเริ่มศึกประตู, +1 จาก trigger ของสาย · ข้ามศึกได้ · เต็มแล้วยิงใน action ถัดไป ครั้งเดียวต่อศึก แล้วรีเซ็ต
- sim ใหม่: `paths.ts` (เลือก/คิว/ปลดระดับ), `pathField.ts` (hook ในศึก), `pathEffects.ts` (เอฟเฟกต์ใหม่), `pathCast.ts` (ultimate, Tithe, Wick, Vigil), `pathGauge.ts`, `teamEffects.ts` (แยกจาก skills.ts), บอท `bots/pathSense.ts` (ดูบทบาทมอนที่เหลือในรัน)
- เซฟ `RUN_SAVE_VERSION` 12 → 13 (migrate เติม `pathByClass {}, pendingPathChoices [], pathResume null, ultGauge {}, pathPrimed {}`)
- เทสต์: `pathChoice` `pathGauge` `pathStatus` `pathSynergy` `pathRuns` (golden เปิดสาย) · golden เดิมทุกตัวรันด้วย paths ปิด (`noPaths()`, และ `SPIRITS_OFF` ปิดสายด้วย)
- **บาลานซ์ (บอทฉลาด classic 1,000 รัน, `tools/balance/paths.ts`):** Normal ปิด 64.2% → เปิด 66.7% · Hard 45.3% → 46.4% · บังคับสาย (Normal/Hard): cinderseer 66.1/45.7 · rimeweaver 65.7/50.3 · thunderwright 64.4/45.7 · **lanternkeeper 82.2/70.9 (แรงเกิน)** · sunbrand 66.9/46.1
- **บาลานซ์รอบ 2 (ultimate Lv3, บอทฉลาด classic 1,000 รัน Normal/Hard):** ปิด 64.2/45.3 · เปิด 62.9/40.3 · cinderseer 63.1/40.0 · rimeweaver 61.5/43.7 · thunderwright 61.4/41.7 · sunbrand 63.1/40.5 · lanternkeeper 79.7/68.2 · ตัด shield Lanternkeeper ทีละ 20% ของค่าเดิม (สกิล+สกิลเสริมรวม legendary → ultimate → สกิล 60% → ultimate 60%): 78.4/67.1 → 78.4/68.0 → 77.7/66.3 → **78.0/66.1** · โล่อย่างเดียวแก้ไม่ได้ (ยังเกินสายอื่น ~15 จุด) ตัวเลขค้างที่ 60% ของเดิม · ต้องคันโยกอื่น (ฮีล/surge/ultimate Lv) รอเจ้าของโปรเจกต์ · Rimeweaver Hard 43.7 (+3.2 จาก sunbrand/cinderseer เล็กกว่ารอบก่อน)
- **บาลานซ์รอบ 3 (หลัง merge กฎด่านสุดท้ายใหม่ — ทุกแถวง่ายขึ้น, classic 1,000 รัน Normal/Hard):** ปิด 86.5/56.6 · เปิด 87.6/52.0 · cinderseer 87.4/51.5 · rimeweaver 86.8/54.5 · thunderwright 85.8/52.8 · sunbrand 87.3/51.9 · **lanternkeeper 89.6/65.3** (ฮีลสกิล+สกิลเสริม 30% ของเดิม = 5.4/6.6, charge 5→6) · ก่อน merge สวีป: heal 50/40/30% × charge 5/6 → Normal/Hard 75.1/63.0, 73.9/62.2, 72.6/61.2, 74.2/60.1, 73.2/59.5, 72.3/58.5 (ไม่มีเซลล์ถึงเป้า ≤68/≤49) · หลัง merge Normal ห่างสายอื่น +2.2 (ผ่าน) แต่ Hard ยังห่าง +10.8 · Rimeweaver Hard 54.5 (+2.6 จากสายอื่น)
- Lanternkeeper (Hard 400 รัน): ไม่มี wick 70.0 · ult โล่ 20 72.5 · ไม่มี trait 68.8 · สกิลไม่มีโล่ 69.8 · สกิล = holy_light เดิม 68.8 · **ultimate Lv5 (ตาม D14) 62.3** → ไม่มีตัวแปรเดียว ≤20% ที่แก้ได้ ยังไม่แก้ตัวเลข รอเจ้าของโปรเจกต์ตัดสิน (แนะนำ: ultimate Lv5 ตาม D14 ก่อน แล้วลดโล่ Hearthglow/ultimate ทีละ 20%)
- **ชั้น game ยังต้องทำ:** (1) **เฟส `'path'` — ตอนนี้ในเบราว์เซอร์จะค้างเมื่อจอมเวท/นักบวชถึง Lv2** จนกว่า view จะรองรับ (การ์ดจาก `PathOffered.options`) (2) เกจ ultimate (`UltGaugeChanged`) (3) ไอคอนสถานะ scorch/chill/mark/brand/frozen/surge (4) map event → key (`path.*`, `pathtrait.*`, `ultimate.*`, `status.*`, `pathsynergy.*`, `pathtrigger.*`)
- **ต่างจาก D14:** ultimate Lv2 (D14 = Lv5) · เกจ 3 ขีดสะสมข้ามศึกแทน Six-Pip Dial · Wick ติดหลังทุก action ธรรมดา · Tithe เปลี่ยน action ธรรมดาเป็นตี+ฮีล · Brand ไม่กลับ drainLife และฮีลจาก dive ของ reach · cleanse ไม่ล้าง Scorch · legendary "mark −1 รอบ" ของ Lanternkeeper ยังไม่ทำ · Burn ไม่คูณ power · บอทไม่เคยเลือก rimeweaver/thunderwright/lanternkeeper

**สัตว์คู่ใจ (familiars) แทนผู้ช่วยบินตัวเล็ก 3 ตัว (2026-12-07, ยังไม่ commit)**
- ember_wisp / dew_sprite / gale_hawk ย้ายจาก `helpers` ไป `familiars` ใน `helpers.json` (schema `familiarSchema.ts`) · เกาะฮีโร่ 1 ตัว ฮีโร่ละ 1 ตัว ไม่กินที่ผู้ช่วย · อัญเชิญครั้งแรกต้องเลือกฮีโร่ (`craftFamiliar {uid}`) ซ้ำ = +ดาว (`uid: null`) · ย้ายฟรี (`attachFamiliar`, ถ้าฮีโร่ปลายทางมีอยู่แล้ว = สลับ) · ฮีโร่ล้มในศึก = สัตว์คู่ใจไม่ทำงานศึกนั้น
- sim: `familiars.ts` (คราฟต์/ย้าย/ปล่อยเมื่อฮีโร่หายจากทีม), `familiarField.ts` (ผลในศึก), hook ใน `strike.ts` `battle.ts` `turn.ts` `manage.ts` · event `FamiliarCrafted/Attached/Detached/Proc` · บอทฉลาดวางให้ฮีโร่ที่เหมาะ (`bots/familiarSense.ts`, ไม่คราฟต์เอง)
- "การโจมตี" = action ที่โดนศัตรู ≥1 ตัว (ฮีล/ยั่วยุไม่นับ) · ember ติดทุกฮิต (AoE ติดพิษทุกเป้า) · dew/hawk ติดครั้งเดียวต่อการโจมตี · hawk คริแน่นอนทุกฮิตของการโจมตีแรก ไม่ใช้ rng
- เซฟ `RUN_SAVE_VERSION` 11 → 12: ย้ายผู้ช่วยบินเดิมเป็นสัตว์คู่ใจ (ดาวเดิม) เกาะฮีโร่ตัวแรกที่ว่าง · golden เดิมผ่านไม่แก้
- บาลานซ์ (บอทฉลาด Normal classic 1,200 ซีด, ไม่มี 62.7%): ember 1★ 67.7 (+5.0) · dew 1★ 67.2 (+4.5, ปรับ healPct 5/7/9 → 4/6/8 → 3.2/5/7) · hawk 1★ 65.8 (+3.1) · เทียบผู้ช่วยบินเดิม +5.1/+1.8/+5.7, Ashmaw +2.1, Moonscale +12.0
- view: `views/FamiliarPerches.ts` (เกาะไหล่ วงออร่า ไอคอนข้างแถบ HP), `FamiliarCues.ts` (hook บรรทัดเดียวใน `HelperCues.ts`), แท็บ Familiars + ขั้น "เลือกฮีโร่" (`ui/inventory/HostPicker.ts`, `familiarCard.ts`)
- **ยังไม่ได้ทดสอบ:** gamepad บนหน้าเลือกฮีโร่, ข้อความไทยบนการ์ด, ความเร็ว ×2 / reduced motion ด้วยตา, จอมือถือ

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

**กระเป๋าเงินเร่ร่อน + ผู้พเนจรบนกระดาน (2026-12-07, sim/data/tests/bot/save/locale เท่านั้น — ชั้น game ยังไม่ทำ, ยังไม่ commit)**
- ดีไซน์: `docs/forge/D12/bounty.md`, `wanderers.md` (ตามที่เจ้าของโปรเจกต์ตัดสินแบบง่าย) · ข้อมูล `src/data/game/bounty.json`, `wanderers.json` (schema `bountySchema.ts`, `wandererSchema.ts`, มีสวิตช์ `enabled`) · ใช้ทั้ง 4 แมพ ทุกระดับ ไม่ใช้ใน Spire
- sim: `bounty.ts` (วาง/โต/หมดอายุ/ไถลหนีน้ำแข็งและน้ำท่วม/จับ) · `wanderers.ts` (เกิด/วางแผน/intent) · `wanderAct.ts` (เดิน/ขโมย/หนีน้ำ) · `wanderMeet.ts` (เดินผ่าน/ตกทับ) · `gifts.ts` (เฟสใหม่ `'gift'` ใช้ action `chooseReward`) · `roamers.ts` (ผูกเข้า turn) · `roamerBoard.ts`, `roamerTypes.ts`, `roamerEvents.ts` · `drawShopOffers` แยกออกจาก `openShop` (ลำดับ rng เดิม)
- **การตัดสินใจ:** กระเป๋าจ่ายทอง+ผง (ผงชนิดตามช่องที่อยู่, ทองไม่ถูกบวกจาก mod ทอง) · เต๋าบังคับได้ 50% · คริไม่คูณ · ลมพาไปตกได้ · น้ำซัด/ถูกลากไม่นับ · Tollgnaw ไม่อยู่ถึงศึกประตู: intent บอก "ตาหน้าจะหนี" เมื่อการเดินครั้งหน้าอาจผ่านประตู (ถ้าไม่ทันก็หนีตอนผ่านประตู) · Mossbell ออกก่อนประตูเหมือนกัน · กระต่ายซ่อนตัวในตาที่ผ่านประตู · ผู้พเนจรไม่โดนลม · ของขวัญกระต่าย: เต๋าบังคับ +1 / ไอเท็มสูงขึ้น 1 ระดับ / XP ทุกตัว +2 (= ★3 ของ grimoire) · กระเป๋ากับผู้พเนจรช่องเดียวกัน → จับกระเป๋าก่อน
- **ตัวเลขที่ลดจากดีไซน์ (บาลานซ์):** ทองกระเป๋า 10/14/18/22 → 3/4/5/6, โตต่อสแต็ก 3 → 1, สแต็กสูงสุด 4 → 3 · Mossbell โอกาสเกิด 40 → 30%, ส่วนลด 25 → 10%, ฮีล 15 → 10%, ทิป 4 → 2 · Tollgnaw โอกาสเกิด 35 → 45%, ขโมย 15% (6–25) → 25% (8–30), ค่าผ่าน 5 → 6, ตีแตกได้ 150% → 100% ของถุง, โบนัส 10 → 4 · เหตุผล: ตามดีไซน์ classic +8 จุด (บอทฉลาด 1,200 ซีด) ทองคือตัวแปรหลัก
- **บาลานซ์ (บอทฉลาด, Normal, 300 ซีด ปิด → เปิด):** classic 63.3 → 66.0 · gale_road 41.7 → 35.7 · cinderfrost 42.3 → 50.7 · ebbing_reach 48.7 → 53.7 · classic Hard 40.7 → 47.3 · ที่ 300 ซีด noise ±3–4 จุด: classic 3,000 ซีด 62.9 → 64.1 (+1.2) · gale_road 3,000 ซีด 38.8 → 41.1 (+2.3) · ebbing_reach 3,000 ซีด 51.1 → 53.2 (+2.1)
- เซฟ: `RUN_SAVE_VERSION` 9 → 10 · **migrate** (ไม่ทิ้งรัน): เติม `bounty: null, wanderers: [], hareLap: 0, giftOffer: [], giftPicks: 0` · กระเป๋าจะโผล่เมื่อเริ่มรอบถัดไป · เทสต์ `tests/app/runSave.test.ts`
- เทสต์: `bounty.test.ts`, `wanderers.test.ts`, `wanderMeet.test.ts`, `roamerRuns.test.ts` (golden ต่อแมพ + determinism) · golden เดิมผ่านโดยไม่แก้ (เปลี่ยนแค่ content ของ golden อีลีตเป็น `noRoamers()`, `noElites()` ปิดทั้งสองฟีเจอร์ด้วย)
- **ชั้น game ยังต้องทำ:** (1) **เฟส `'gift'` — ตอนนี้ถ้าจับกระต่ายในเบราว์เซอร์เกมจะค้าง** จนกว่า view จะรองรับ (แสดง `state.giftOffer` ให้เลือกด้วย `chooseReward`) (2) sprite/ไอคอนกระเป๋าและผู้พเนจรบนกระดาน + ป้าย intent (ทางเดินจาก `intent.path`) (3) ของในร้านที่ `stall: true` ให้ดูต่างจากของร้านปกติ (4) map event → key ข้อความ (`bounty.*`, `log.bounty_*`, `wanderer.*`, `intent.*`, `log.mossbell_*`, `log.tollgnaw_*`, `log.hare_*`, `gift.*`, `info.gift`) (5) `BountyReach` ใช้ไฮไลต์หน้าเต๋าที่ถึงกระเป๋า
- types.ts ยาว 324 บรรทัด (เดิม 315) — ฟิลด์ใหม่ของ RunState ย้ายไป `RoamerRunState` ใน `roamerTypes.ts` แล้ว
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

- Gadabout Purse pays a free reroll instead of gold (`bounty.json`: `rerolls` per lap row, `gold` kept at 0, growth `dustPerStack`, force `rerolls` 0 / dust 50%); the reroll is banked for the lap (same path as the Glimmerhare's sprig) and a claim on a move that passes the gate carries into the new lap. Smart bot 1200 Normal, before -> after: classic 63.9 -> 62.7, gale_road 36.3 -> 37.3, cinderfrost 48.5 -> 47.7, ebbing_reach 52.0 -> 52.8 (bot purse score cut to 0.5 per reroll; at 1.0 classic fell to 57.2 because the bot chased the purse). Roamers-on goldens re-pinned; features-off goldens unchanged. Locale text (en + th) updated; the purse view is not built yet.
- Fortune spirits (sim + data only, `fortune_spirits.json`, `enabled: true`; not in the Spire). A triple may bring Moggin Threelamp (45% +2%/lap, pity +15, cap 90), a straight Laddermere (35% +2%/lap, pity +12, cap 85); a natural 6-6-6 (rolled, rerolled or nudged) is the jackpot: triple gold + 50/60/75% of the pot + Auntie Sixfold (4 blessings, no random skill level). Last die nudged: chance x0.6, pity gain halved; force die: x0.25, no pity gain; a forced 6-6-6 pays half the pot share and only rolls for Moggin. A charmed pair-as-triple pays in full, no spirit, pity untouched. With a spirit the triple's random skill level is replaced by the pick; the straight's shield always stays. Spirits roll on their own stream (`state.spirits.rng`, seeded from the run seed and `streamSalt`), never the run's rng: with them off every old golden is identical. Blessings reuse the gift phase (`state.giftSource` = 'hare' or a spirit id; a hare caught on the same move is picked first). Rescaled from the design: team xp Moggin 2/2/3, Laddermere 1/2/2 (xp_all tiles give 1-2, a hare 2); dust 3/4/6 of one seeded kind (an elite pays 3, a helper costs 6). Placement rules: a die face goes on the lowest blank side that is not the 6 (no blank side = not offered); tile stars, classes and dust kind are drawn when the offer opens and shown on the card; "banked" rerolls are this lap's free rerolls (they reset at lap start, as everywhere). Run save 10 -> 11 (`giftSource`, `spirits`; runs migrate). Smart bot picks the blessing worth most to it (never dust) and does not chase combos. Smart bot 1,200 seeds off -> on: classic 62.5 -> 66.3, gale 40.9 -> 41.5, cinder 50.4 -> 52.6, ebbing 51.3 -> 56.4, classic Hard 45.9 -> 49.2. Classic over 3,600 seeds: +2.2 on average (blocks of 1,200: +3.8 / +2.6 / +0.3, so about +-2 noise per block); chance -20%, pity -20%, caps -20% and single-star tile blessings all landed inside that noise, so the design numbers are kept — owner to decide.
  - **View still to do (nothing in `src/game/` yet):** the view does not draw phase 'gift' at all yet (hare or spirit), so a run that reaches it waits for a chooseReward the UI cannot send; if the view is not ready when this merges, set `enabled: false`. Then: `ComboFanfare` slot-line show (intensity 1/2/3; slam words `combo.triple` "ตอง!", `combo.straight` "เรียง!", `combo.jackpot` "แจ็กพอต!"); `SpiritArrived` cut-in with `spirit.<id>.name` / `.line`; `JackpotPaid` pot pour (the pot display follows `JackpotChanged`); blessing cards from `GiftOffered` (`blessing.<kind>.name` / `.desc`, `desc_full` for a heart when hearts are full; card fields: value, classes, tiles, face + faceId, dust, rarity, relicId, charmId); then `SpiritBlessingGranted` and `SpiritDeparted`. Needs art for three spirits and their cut-ins. `ComboResolved` / `SpiritCheck` are for the log and tests.
- Merged the fortune spirits sim with the purse reroll reward; spirit goldens re-pinned (purse now pays rerolls+dust). Added `src/game/blessingCard.ts`, a plain fallback card so a spirit's gift phase never sticks. Not deployed yet: waits for the spirits view (slot marquee, slam word, cut-in).
- Fortune spirits show merged and deployed (slot marquee over the 16 tiles and frame, slam word on a code ribbon, spirit cut-in, hovering spirit, spirit gift screen, rare-roll caption moved above the dice chips). Uses fallbacks until art pack 15 lands (ids in `src/game/anim/spiritArt.ts`). Star Blessing card now lists each tile once with its star count. Known: a top-row "Legendary" tag overlaps the strip's TRIPLE! label; the skill-level banner draws under the die. Not tested: audio, gamepad, forced jackpot, charmed triple, spirit queued behind a hare gift, resuming mid-gift.
- Art pack 15 (fortune) installed: `raw/15_fortune/` + manifest, 3 portraits, 3 spirit sheets (idle/cast/bless), summon / jackpot / blessing-shower fx, combo plate. The slam word now fits inside the painted plate's dark window (`slam.artWindow`). Report warns of a few magenta-ish pixels on the portraits (Auntie's 3199): not visible in the cut-in at 1920x1080. Seen on screen: jackpot slam + payout line, Laddermere cut-in (Thai), spirit gift screen. Not seen: Moggin's and Auntie's cut-ins with the new portraits, the cast/bless frames mid-animation.
- Familiars merged and deployed (Ember Wisp / Dew Sprite / Gale Hawk perch on a hero; save v12). Perch art enlarged (scale 0.42 -> 0.6, a little higher) after seeing them on screen: they now read as three creatures, but with four heroes they still cluster over the back row because the team stands close together.
- สายสกิล เฟส A — หน้าจอ (สร้างแล้ว ยังไม่ผ่านการเล่นจริงครบ): หน้าเลือกสาย (phase path, คีย์บอร์ด/แท็ป, EN+TH), ตราสายและแถบ 3 ช่องอัลติเมต, คัตอินอัลติเมต + เอฟเฟกต์ procedural 5 สาย (ใช้ art id fx_ult_*/path_emblem_*/status_* ทันทีที่มีภาพ), ไอคอนสถานะบนศัตรู, ป้ายเล็กของ trait/synergy/burn/brand/vigil. เพิ่ม 16_paths ใน packs (pipeline ข้ามโฟลเดอร์ที่ไม่มีได้). ทดสอบ: มจอมเวทเลเวล 2 -> เลือกสายด้วยคีย์บอร์ด -> สู้ต่อได้ ไม่ค้าง; resume กลางเฟส path ได้. ยังไม่ได้ดู: เอฟเฟกต์พายุ/ตะเกียง/อาทิตย์ ในเกมจริงจากอีเวนต์จริง, gamepad, เสียง, reduced motion.
- ด่านสุดท้าย: ผู้พิทักษ์แกร่งขึ้นทุกครั้งที่สู้ซ้ำ (`rules.finalGateRetry`: +20% ATK และ +20% HP ต่อรอบ สะสม ใช้กับร่างและตัวอัญเชิญในรอบนั้นผ่าน `makeEnemy` ด่านอื่นไม่โดน; อีเวนต์ `FinalGateRetry` มี retry/atkPct/hpPct, log/float en+th อัปแล้ว). บอทฉลาด 1000 รัน classic paths-on normal/hard: ไม่มี scaling 87.6/52.0, 15% 72.2/48.5, 20% 69.3/46.6 (เลือก), 25% 67.7/45.4. Lanternkeeper บังคับบน hard 63.5% เทียบเส้นอื่น 46.1-49.6% (ห่าง +14 ถึง +17 จุด ยังไม่ได้ปรับเส้น). Goldens ที่ไปถึงและแพ้ด่านสุดท้ายถูก re-pin 9 รายการ (ตั้ง 0/0 และคงรูปอีเวนต์เดิมแล้ว goldens ผ่านครบ). ยังไม่ได้ดูบนจอ: ข้อความ float/log ใหม่ EN/TH. `tools/balance/paths.ts` รับ RETRY_ATK / RETRY_HP ไว้ลองค่า.
