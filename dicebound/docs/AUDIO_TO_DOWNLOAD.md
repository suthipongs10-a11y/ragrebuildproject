# เสียงที่ต้องดาวน์โหลดเอง (kenney.nl / itch.io)

เครื่องที่ Claude ใช้เข้า kenney.nl ไม่ได้ (403) และ itch.io ถูกบล็อก จึงยังไม่ได้ใช้แพ็กพวกนี้
ข้อมูลด้านล่างได้จาก web search เท่านั้น → **เปิดหน้าแพ็กอ่าน licence เองก่อนใช้ทุกครั้ง** (เซฟหน้า licence/ไฟล์ licence เก็บไว้ด้วย)

ตอนนี้เกมมีเพลง 16 เพลง + เสียงประกอบ 35 เสียงจาก OpenGameArt ครบแล้ว (ดู `docs/LICENSES.md`)
แพ็กข้างล่างเป็น "ของเสริม" ไว้แทนเสียงที่ยังไม่ชอบเท่านั้น ไม่ต้องโหลดทั้งหมด

## วิธีใส่เข้าเกมหลังโหลด

1. แตก zip ไว้ที่ `raw/audio/sfx/<pack>/` (เสียงประกอบ) หรือ `raw/audio/music/<pack>/` (เพลง) — `<pack>` = id ในตาราง
2. เพิ่ม pack ใน `tools/audio/sources.json` (id, kind, title, author, page, licence, licenceUrl, `"downloads": []` เพราะโหลดมือ)
   licence ตอนนี้รับแค่ CC0 / CC-BY 3.0 / CC-BY 4.0 / OGA-BY 3.0 — แพ็กที่ใช้ licence ของผู้ขายเอง (Leohpaz, alkakrab) ต้องเพิ่มชนิด licence ใน `tools/audio/sources.ts` ก่อน (ให้ Claude ทำ)
   แล้วชี้เสียงที่อยากเปลี่ยนในส่วน `sfx` / `music` ไปที่ไฟล์ใหม่
3. `npm run audio:build` → สร้าง `assets/audio/` + ตารางเครดิตใน `docs/LICENSES.md` / `docs/AUDIO_SOURCES.md` ให้อัตโนมัติ
4. `raw/audio/` อยู่ใน `.gitignore` — เก็บ zip ต้นฉบับไว้ที่อื่นด้วย เพราะ `npm run audio:fetch` โหลดให้ได้เฉพาะของจาก OGA

## kenney.nl (CC0 ทั้งหมด · เครดิต "Kenney.nl" ไม่บังคับแต่จะใส่ให้)

| id | แพ็ก | licence ที่เห็น | จะใช้ทำอะไร |
|---|---|---|---|
| `kenney_rpg` | [RPG Audio](https://kenney.nl/assets/rpg-audio) (50 ไฟล์) | CC0 (หน้า kenney.nl) | เสียงเดิน, ใส่ของ/เกราะ, ดึงดาบ, เหรียญ — แทน `step` `equip` `sword_draw` |
| `kenney_casino` | [Casino Audio](https://kenney.nl/assets/casino-audio) (50 ไฟล์, v1.1) | CC0 (หน้า kenney.nl) | **เสียงทอย/เต๋าตกโต๊ะ** + ชิป — แทน `dice_roll` `dice_land` `coin` `jackpot` (สำคัญสุด เกมเราเป็นเกมเต๋า) |
| `kenney_interface` | [Interface Sounds](https://kenney.nl/assets/interface-sounds) (100 ไฟล์) | CC0 (หน้า kenney.nl) | คลิกเมนู, ยืนยัน/ยกเลิก — แทน `click` `bad` |
| `kenney_impact` | [Impact Sounds](https://kenney.nl/assets/impact-sounds) (130+ ไฟล์) | CC0 — ตรวจบนหน้าเว็บ (เจอแค่จากเว็บอื่น) | เสียงตีโดน/บล็อก — แทน `hit` `block` `death` |

## itch.io (ต้องอ่านเงื่อนไขบนหน้าเอง)

| id | แพ็ก | licence ที่เห็นจาก search | จะใช้ทำอะไร | หมายเหตุ |
|---|---|---|---|---|
| `obsydianx_interface` | [Interface SFX Pack 1](https://obsydianx.itch.io/interface-sfx-pack-1) — ObsydianX | CC0 (ชื่อแพ็กบอกเอง) | เสียง UI แนว RPG สำรองของ Kenney | ฟรี/จ่ายตามใจ · แพ็ก 2–4 เป็นของเสียเงิน |
| `leohpaz_rpg_essentials` | [RPG Essentials SFX – Free!](https://leohpaz.itch.io/rpg-essentials-sfx-free) — Leohpaz | ใช้เชิงพาณิชย์ได้ ห้ามขายต่อ/แจกต่อตัวไฟล์ — ตรวจบนหน้าเว็บ | 48 เสียง RPG (UI, ดาบ, เวทมนตร์) | คนเดียวกับแพ็ก heals/magic ที่เราใช้อยู่ → เสียงเข้ากัน |
| `tallbeard_loops` | [FREE Music Loop Bundle](https://tallbeard.itch.io/music-loop-bundle) — Tallbeard Studios (ศิลปิน Abstraction) | CC0 + "ใช้เชิงพาณิชย์ได้" — ตรวจบนหน้าเว็บ | เพลงวนสั้นสำรอง | ⚠️ หน้าแพ็กบอกว่า "ไม่สนับสนุน" การใช้ในโปรเจกต์ที่เกี่ยวกับ AI (ไม่ใช่ข้อห้ามทางกฎหมาย) — เกมเราใช้ภาพจาก AI แนะนำ **ไม่ใช้** เพื่อเลี่ยงดราม่า |
| `alkakrab_fantasy` | [Free 25 Fantasy RPG Game Tracks](https://alkakrab.itch.io/free-25-fantasy-rpg-game-tracks) — alkakrab | "Free for commercial use" แต่คำตอบผู้เขียนในคอมเมนต์ไม่ตรงกัน → อ่านไฟล์ License Info PDF ในแพ็ก | เพลงแผนที่/เมือง สำรอง | สไตล์ไม่ใช่วงออร์เคสตราแบบ Jonathan Shaw ที่ใช้อยู่ ฟังก่อนว่าเข้ากันไหม |
| `ppeak_exploration` | [Fantasy Exploration](https://ppeak.itch.io/fantasy-exploration) — PPEAK | CC BY 4.0 (ต้องใส่เครดิต) — ตรวจบนหน้าเว็บ | เพลงสำรวจ/แผนที่ | |

**ไม่ใส่ในรายการ:** แพ็กที่ราคาขั้นต่ำ > 0 (เช่น Fantasy RPG Music Pack ของ frodonut $20), แพ็กที่บอกแค่ "royalty free" แต่ไม่มีข้อความ licence, และแพ็กที่ licence ไม่ชัด

## ลำดับที่แนะนำ

1. **Kenney Casino Audio** — เสียงเต๋าจริงดีกว่าเต๋าไม้ที่ใช้อยู่ (ของ OGA เป็นเสียงเต๋าบนโต๊ะไม้ อัดเอง ค่อนข้างเบา)
2. **Kenney RPG Audio** + **Interface Sounds** — เสียงเดิน/คลิกที่ใช้อยู่ฟังแล้วชอบอยู่แล้วก็ข้ามได้
3. ที่เหลือโหลดเมื่ออยากได้เพลงเพิ่ม (เช่น เพลงเฉพาะ Act 2–3 ของโหมดอื่น)
