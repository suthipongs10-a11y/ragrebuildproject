## 5. Review notes (written by hand)

จากการเปิดดูภาพตอนรับไฟล์และตอนตรวจ gallery — ทุกข้อรอเจ้าของโปรเจกต์ตัดสิน ยังไม่มีภาพไหนถูกแก้

### ต้องตัดสินก่อนใช้ในเกม
- **ชื่อ id ของชิ้นที่ manifest ไม่ได้ตั้งชื่อ ตั้งแล้ว** (2026-11-28 เจ้าของโปรเจกต์ให้ตั้งเองเป็นภาษาอังกฤษ) — อยู่ใน `tools/assets/names.json` 28 ชีต ตั้งจากสิ่งที่เห็นในภาพ เช่น `tile_forge`, `relic_war_drum`, `status_poison`, `btn_gold_pressed` · เปลี่ยนได้จนกว่าจะปล่อยเกม
- **ภาพแนวตั้งในเกมแนวนอน:** `ui_menu_bg`, `ui_run_map`, `keyart_portrait` เป็น 1080×1920 แต่เกมเป็น 16:9 แนวนอน → แนะนำสร้าง `ui_menu_bg` และ `ui_run_map` ใหม่เป็นแนวนอน (`prompts/25_U-title-bg.md`, `prompts/24_U-runmap.md`) · `mock_*` 4 ไฟล์เป็นแนวตั้งเช่นกัน ใช้อ้างอิงสไตล์เท่านั้น ไม่ได้แพ็ก
- **หน้าเต๋าพิเศษมี 6 หน้า** (`dice_faces_special`: ดาว, วาร์ป, ทอง, เต๋าคู่, หัวกะโหลก, มงกุฎ) แต่กติกาใน CLAUDE.md §5 มี 5 หน้า (★, วาร์ป, ทอง, x2, มงกุฎ) → หัวกะโหลกคือหน้าอะไร และเต๋าคู่ = x2 ใช่ไหม

### สไตล์
- **ชุด `03_icons`, ภาพหน้า (`portrait_*`, `leader_*_portrait`) และหมาก (`pawn_*`) ขอบนุ่ม/ไล่สี** ส่วนชุด `05_effects` และ `04_ui` เป็น pixel art คมเป็นบล็อก — ดูในแท็บ icons เทียบกับ ui แล้วตัดสินว่ารับได้หรือสร้างใหม่
- **เอฟเฟกต์วาดติดมาในท่าทาง:** ท่า attack มีเส้นฟัน/ประกาย, hurt มีดาวกระแทก, victory มีขีดดีใจ (ตัวละครทุกตัว และมอนส่วนใหญ่) — จะซ้อนกับเอฟเฟกต์ที่โค้ดเล่น (`fx_slash`, กระพริบขาว) ต้องเลือกว่าใช้ของที่วาดมาหรือของโค้ด
- **ของตกแต่งหลังแบนเนอร์บางอันหยาบ:** สี่เหลี่ยมคางหมูหลัง `LEVEL UP!`, ก้อนสีเข้มหลัง `BOSS!` (`ui_banners_1`) — ตัวสะกดถูกทั้ง 8 อัน (`prompts/22_U-banners-1.md` ถ้าจะสร้างใหม่)

### เรื่องขนาด
- ตัวละคร/มอนถูกย่อให้ **ท่าที่กว้างที่สุด** พอดีผืน 256 (สเกล 0.36–0.62) ท่า attack ที่มีเส้นฟันกว้างจึงดึงให้ตัวเล็กลงทั้งชุด — เช่น `mon_necromancer` สเกล 0.36 ตัวจะดูเล็กกว่ามอนอื่น ถ้าอยากให้ตัวใหญ่ขึ้นต้องยอมให้ท่า attack ล้นผืน (ตัดสินตอน M3 เมื่อเห็นในฉากจริง)
- 7 ไฟล์ใน `04_ui` ขนาดไม่ตรง `gen_size` ใน manifest เพราะถูกขยายเป็นขนาดใช้งานมาแล้ว — ใช้ได้

### อื่น ๆ
- `raw/00_style_anchor.png` (จาก zip มอน) และ `raw/00_style_anchor_characters.png` (จาก zip ตัวละคร ชื่อเดิมซ้ำกัน) ไม่อยู่ใน manifest ไม่ได้ใช้ในเกม
- manifest ทุกชุดอ้าง `prompts/*.md` แต่ไม่มีโฟลเดอร์ `prompts/` ส่งมา

## 6. ชุด 09 (`raw/09_gear_fx/`, 68 ไฟล์ จาก `docs/ART_REQUEST_09.md`)

ตรวจด้วยตาจากภาพรวมชิ้นที่ตัดแล้ว (montage 8 ภาพ) · ทุกไฟล์ตัดได้จำนวนชิ้นตรงกับ manifest (พบ/ที่ควรมี เท่ากันทั้ง 68 ไฟล์ ไม่มีไฟล์ที่ต้อง fail) · ไม่มีภาพไหนถูกแก้ ตัดเท่านั้น
- **พื้นหลังชมพู (magenta) 29 ไฟล์:** pipeline ตัดพื้น #FF00FF ออกแล้ว (รวมรูกลางแหวน/สร้อย) และคืนสีขอบที่เปื้อนชมพูจากพิกเซลข้างเคียง — ดูขอบขยาย 3 เท่าแล้วไม่มีขอบชมพูเหลือ ยกเว้นข้อที่ระบุข้างล่าง (ที่เป็นสีชมพูที่ภาพวาดมาเอง ไม่ใช่ขอบ)
- **ผ่าน (OK):** ข้อ 1-4, 6-8 (ไอเทม 11 ชิ้น ×5 ชีต + ช่องสวมใส่ 3 + หีบ 10 ตรงลำดับ ดาบ ธนู คทา มีดสั้น / เกราะเหล็ก เสื้อคลุม เกราะหนัง แหวน / สร้อย เครื่องราง นาฬิกาทราย, ช่องที่ 12 ว่าง) · ข้อ 9-44 (เอฟเฟกต์ดำทั้งหมด: 4/5/6 เฟรมครบ ไม่มีเฟรมซ้อน พื้นดำสนิท) · ข้อ 19 (เต๋า 1-6 แต้มถูกต้องตามลำดับ) · ข้อ 20 (หมุน 8 ท่า สองท่าท้ายแบน) · ข้อ 45-46 (แบนเนอร์ `LEVEL UP!` / `เลเวลอัป!` อ่านออก สะกดถูก) · ข้อ 47-48, 50-58 · ข้อ 61 (พอร์เทรตบอส) · ข้อ 62-63 (พายุ 6 เฟรม, มินเนียน 2 ตัว×2 ท่า หันซ้าย เท้าอยู่เส้นเดียวกัน) · ข้อ 64-68 (ฉาก 4 + กรอบกระดาน)
- **ใช้ได้แต่ควรดู:**
  - **ข้อ 5 `item_set_legendary.png`:** ✅ สร้างใหม่แล้ว (2026-12-06) แสงเป็นทอง/ขาว ไม่มีชมพู
  - **ข้อ 49 `ui_bag_button.png`:** ✅ สร้างใหม่แล้ว (2026-12-06) ปุ่มที่ 3 ขอบทอง
  - **ข้อ 52 `ui_stat_icons`, ข้อ 56 `ui_wind_indicator`, ข้อ 54 `ui_difficulty_emblems`:** ตัวนับ "พิกเซลคล้าย magenta" ขึ้นสูง (หลักพัน) แต่เป็นสีม่วงของลูกแก้วเวท/ลูกศรไวโอเล็ต/ลูกเต๋าแดงที่ถูกต้อง ไม่ใช่ขอบ — ไม่ต้องแก้ (เตือนนี้ใน section 3 เป็น false alarm)
  - **ข้อ 68 `board_frame_gale.png`:** ขอบหนาประมาณ 170 px (คาดว่า 120 px ตามที่สั่ง) ตรงกลางเรียบสีน้ำเงินเข้ม — ตรวจช่องว่างให้ตรงกริด 5x5 ก่อนใช้
  - **ข้อ 30 / 31:** กรอบเรืองบอกใบ้ 5 สี ครบ · สายฟ้าลูกโซ่ 4 เฟรมถูกย่อเป็น 768x128 (ต้นฉบับกว้างเต็ม 1536) เส้นจึงบางมาก
- **ต้องสร้างใหม่:**
  - **ข้อ 59 `boss_storm_tyrant_a.png`:** ✅ สร้างใหม่แล้ว (2026-12-06) ร่าง 1 เป็นน้ำเงินเทาตรงกับภาพหน้าบอส
  - **ข้อ 60 `boss_storm_tyrant_b.png`:** ✅ สร้างใหม่แล้ว (2026-12-06) ท่า cast และร่าง 2 เป็นน้ำเงินเทา ขนาดและเกราะเข้าชุดกับชีต A แล้ว
- **ขนาดที่เลือก:** ไอเทม/ไอคอน 128 · หีบ 256 · เต๋า 128 (หน้า) / 192 (หมุน) · เอฟเฟกต์ 256 (สายฟ้าลูกโซ่ 768x128) · กรอบ/ริบบิ้น/การ์ด ขนาดเดิม · บอสและมินเนียนใช้ 512 / 256 สเกลเดียวกันทั้งตัวละคร (บอสทั้ง 8 ท่าใช้สเกลเดียว มินเนียน 4 ท่าสเกลเดียว) · ฉาก 1920x1080 เท่าต้นฉบับ
- **ผลข้างเคียงต่อเกม:** `GameAssets.load` โหลด atlas ทุกหมวดตอนเริ่ม → หมวด `gear_fx` (6 หน้า ~3.5 MB) เพิ่มเวลาโหลดแรก ถ้าไม่ต้องการให้โหลดแบบ lazy เป็นงานแยก

## 7. ชุด 10 (`raw/10_summons_arts/`, 34 ไฟล์ จาก `docs/ART_REQUEST_10.md`)
- ได้ครบ 34/34 ตัดเฟรมผ่านทุกไฟล์ (manifest สร้างด้วย `tools/assets/gen-manifest-10.py`) ยังไม่ได้ต่อเข้าเกม รอระบบผู้ช่วย/ท่าไม้ตาย/ภารกิจ/ต้นไม้เศษกระดูก
- **ควรสร้างใหม่ (ไม่ด่วน):**
  - ข้อ 29 `ui_chip_tree_nodes.png`: ช่อง available และ keystone มีขอบเรืองแสงที่ผสมกับพื้นชมพู → ได้ขอบสีชมพู ให้สร้างใหม่แบบ "no outer glow, hard clean edge" (แสงเรืองทำด้วยโค้ดแทน)
  - ข้อ 4 `summon_dragon_moonscale.png`: มีเงาวงรีสีม่วงใต้ตัว (มังกรบินไม่ควรมีเงาพื้น) และโล่จันทร์ในท่า cast ติดโทนชมพูม่วง
- **ข้อสังเกต:** ข้อ 3 มังกร Ashmaw ยืนบนพื้นหิน (สร้างจากคำสั่งฉบับแรกก่อนแก้เป็นมังกรบิน) เจ้าของโปรเจกต์ชอบภาพนี้ → ในเกมให้ลอย/โฉบด้วยโค้ด · ข้อ 22 โคมของ Lanternwisp Rod ออกสีแดงอมชมพู ใช้ได้ · ข้อ 20 แบนเนอร์ไทยสะกด "ท่าไม้ตายเทพ" ถูกต้อง

### Pack 10, second delivery (full regenerated set)

- All 34 files replaced. Both dragons are now airborne in every pose (no ground shadow).
- `ui_chip_tree_nodes`: the pink glow on "available" and "keystone" is removed by the glow key
  (`magentaHaloFiles` in `config.ts`). A one-pixel pale rim remains; fine at node size.
- `fx_summon_leave` now shows a swordsman silhouette dissolving (was a fairy).
- Not looked at frame by frame: divine art fx sheets, item art, skill icons.

## 8. Pack 11 (UI polish, 20 files)

- All 20 delivered text-free; every sheet cut to the expected count (83 new frames).
- `ui_item_buttons`: 15 plates (equip / unequip / sell / smelt / upgrade x normal / pressed / disabled), emblem socket at the left.
- Not checked frame by frame: the three fx sheets on black.

## 9. Pack 25 (boss signature skill art, 10 files)

- All 10 cut to the expected count (34 frames, atlas `boss_skills`). Ids are the ones `src/game/anim/bossSkillTuning.ts` (`BOSS_SKILL_ART`) asks for.
- Animated fx (`fx_rockfall_dust`, `fx_hex_skulls`, `fx_inferno_stream`, `fx_grinder_sparks`, `fx_lightning_column`) are cell-anchored so the burst / bolt / stream stays put from frame to frame. `boss_hex_cauldron` is bottom-anchored (both frames stand on the same legs). `boss_fate_wheel` uses `native x0.5` so the pointer keeps its size next to the wheel.
- **Small flaws, visible in game but not worth a redo:** the three boulders carry pale pink motion streaks above them (keyed lighter but still pinkish; the code no longer spins the art rocks so the streak keeps pointing up) · `fx_rockfall_dust` frames 3-4 have a pinkish tint at the right of the cloud (magenta bleed in the art) · the key warnings for `boss_hex_cauldron` and `boss_fate_wheel` are the correct purple of the steam / wedges, not a fringe.
- If the rocks are ever redone: "no motion streaks, no pink, plain sandstone rock with pebbles".
