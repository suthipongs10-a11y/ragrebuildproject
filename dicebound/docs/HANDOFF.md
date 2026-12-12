# HANDOFF — คู่มือส่งต่องาน DICEBOUND (สำหรับ Claude session ใหม่)

> เขียนให้ Claude ที่เปิดแชทใหม่อ่านแล้วทำงานต่อได้ทันที เหมือนคนเดิม
> **ลำดับการอ่าน:** `dicebound/CLAUDE.md` (กฎหลัก) → ไฟล์นี้ → `dicebound/STATUS.md` (บันทึกงานรายวัน ล่าสุดอยู่บนสุด) → `git log --oneline -15`
> อัปเดตล่าสุด: 2026-12-12 (ก่อนย้ายไปแชทใหม่) · ไฟล์นี้ต้องอัปเดตเมื่อวิธีทำงาน/งานค้าง/การตัดสินใจเปลี่ยน (STATUS.md เก็บรายละเอียดรายงาน ไฟล์นี้เก็บ "วิธีทำงาน + ภาพรวม")

---

## 0. สรุป 30 วินาที

- **ชื่อเกมตอนนี้คือ PIPBOUND** (เปลี่ยนจาก DICEBOUND 2026-12-08 เพราะชื่อซ้ำเกมบน Steam) ชื่อโฟลเดอร์/รหัสภายใน/prefix เซฟ ยังเป็น `dicebound` ตั้งใจไม่เปลี่ยน · โลโก้ใหม่รอภาพชุด 23
- **DICEBOUND** = roguelike auto-battler บนกระดานวนรอบแบบเกมเศรษฐี ทอยเต๋า เดิน ตกช่อง ทีมสู้อัตโนมัติ เป้าหมายขายบน **Steam** (จ่ายครั้งเดียว)
- โค้ดอยู่ที่ `dicebound/` ใน repo `suthipongs10-a11y/ragrebuildproject` (โฟลเดอร์อื่นใน repo เป็นโปรเจกต์ Ragnarok คนละเรื่อง — **ไม่เกี่ยว** CLAUDE.md ที่ root ของ repo เป็นของ Ragnarok)
- เล่นได้ที่ **https://dicebound-9z4.pages.dev** (Cloudflare Pages) — เจ้าของทดสอบบนมือถือ iPhone + PC
- Stack: TypeScript strict · Vite · PixiJS 8 · Vitest · zod · Electron (สำหรับ Steam ภายหลัง)
- branch ที่ใช้ทำงาน: **`claude/ecstatic-cray-ijhpj1`** (push ตรงนี้เท่านั้น ห้ามเปิด PR ถ้าเจ้าของไม่ขอ)
- เจ้าของ: คุยภาษา**ไทย** กระชับ ไม่ใช่โปรแกรมเมอร์สาย TS ลึก แต่ตัดสินใจเรื่องดีไซน์/ความรู้สึกเอง เล่นจริงแล้วส่งภาพหน้าจอมาบอกปัญหา
- **สถานะ ณ 2026-12-12:** ไม่มีงานที่ทำค้างกลางทาง · working tree สะอาด (ยกเว้น `.claude/` ที่ไม่ commit) · ทุกอย่าง push + deploy แล้ว · `npm run check` ผ่าน 762 เทสต์ / 78 ไฟล์ · งานล่าสุด = **เสียงต่อสู้ตรงจังหวะภาพ** → **รอเจ้าของฟังแล้วบอกผล** (ดู §9 ข้อ 1 และ §11 ประวัติล่าสุด)

---

## 1. เกมตอนนี้มีอะไรแล้ว

### เนื้อหา
| หมวด | มีอะไร |
|---|---|
| แมพ (`maps.json`) | `classic` ถนนสายเก่า (normal/hard/hell) · `gale_road` ถนนสายลมกรรโชก (ลม ±1 ช่อง) · `cinderfrost` ห้วงเตาหลอมใต้ธารน้ำแข็ง (ช่องแข็ง/หลอมเหลว) · `ebbing_reach` ชายฝั่งน้ำลด (น้ำขึ้นลงทุก 3 ทอย) — แมพใหม่ปลดล็อกตามลำดับ ชนะ normal ของแมพก่อน |
| แมพที่กำลังออกแบบ | **Ashen Abyss / หุบเถ้าอเวจี** บอส Orrund — ดีไซน์ครบใน `docs/ASHEN_ABYSS.md` ภาพชุด 17 ติดตั้งแล้ว **ยังไม่ได้เขียน sim** |
| อาชีพ (`units.json`) | knight, warrior, cleric, mage, archer · เลเวล/ดาว 3 tier ภาพเปลี่ยนตาม tier |
| สายสกิล (`paths.json`) | **ครบ 5 อาชีพ 11 สาย:** mage `cinderseer` `rimeweaver` `thunderwright` · cleric `lanternkeeper` `sunbrand` · knight `gatewarden` `thornoath` · warrior `bloodroar` `fateblade` · archer `bramble` `gale` · เลือกสายที่ Lv2 · **สายที่สอง** ที่ Lv5 ใช้ได้ทีละสาย สลับฟรีนอกศึก · เกจ ultimate 3 ขีด · ภาพสาย knight/warrior/archer = ชุด 26 · บาลานซ์สาย: เจ้าของสั่ง "เอาตามนี้ไปก่อน" (2026-12-10) |
| ผู้นำ (`leaders.json`) | captain, gambler (ปลดที่รอบ 4), merchant (ปลดที่รอบ 7) |
| กระดาน (`boards.json`) | classic, crossroads + กระดานประจำแมพ |
| ระบบอื่น | ช่อง 26 แบบ ★1–3 + ซินเนอร์จี · เรลิก 18 · หน้าเต๋าพิเศษ 6 · charm · fate (การ์ดดวง) · wanderers/roamers บนกระดาน · fortune spirits (คอมโบเต๋า แจ็กพอต) · elite + affix · mini-boss · ไอเทม/ของสวมใส่ + หลอม (smelt) · มังกรผู้ช่วย 2 ตัว (`ashmaw`, `moonscale`) + familiars · ช่องอันตราย swamp/curse · retry ประตูสุดท้าย (+20% ATK/HP ต่อครั้ง) · ปุ่ม Next Map หน้าผลรัน |
| Meta | Bone Chips → ต้นไม้ Bone Chip (`chip_tree.json` 24 โหนด) · ปลดล็อก (`unlocks.json`) · Ascension 0–10 · ระดับ normal/hard/hell · Collection (สมุดสะสม) · tips ตอนรันแรก |
| โหมดเสริม | **The Spire** (`src/sim/spire/`, ดีไซน์ `docs/SPIRE_DESIGN.md`) |
| บอส | 8 บอส มี **ท่าประจำตัว (signature moves)** ใน sim + เตือนล่วงหน้า (`docs/BOSS_SKILLS.md`) — golem หินตก, swamp_witch หม้อ/กะโหลก, fire_dragon พ่นไฟ, Baron เหรียญ, Grand Mechanism เฟือง, Fortuna วงล้อ, Storm Tyrant เสาสายฟ้า ฯลฯ · ภาพชุด 25 |
| ฉากต่อสู้ | แบบ **Duel** ทุกแมพ (ตัวประชิดวิ่งเข้าตี, อัศวินแบบ rig ชุด 24) · Settings → Battle style สลับเป็น Classic ได้ · ลดการสั่น = Classic เสมอ · โค้ด `game/duelMode.ts`, `views/DuelMoves.ts`, ค่า `anim/duelTuning.ts` · ท่าประจำตัวบอสใช้ภาพชุด 25 (`game/bossskill/`, `anim/bossSkillTuning.ts`) |
| ฮีโร่ถืออาวุธ/โล่ | warrior/archer/mage/cleric วาดเป็นตัวมือเปล่า + อาวุธ/โล่แยกชิ้นตามของที่ใส่ (ชุด 27) · knight ใช้ rig (ชุด 24) · **ไม่เปลี่ยนชุดเกราะ** (เจ้าของตัดสิน: เอาแค่อาวุธกับโล่) |
| ภาษา | 14 ภาษา (`src/data/locales/`): EN + TH แปลจริงครบ · อีก 12 ภาษา (de es fr it ja ko pl pt-br ru tr zh-hans zh-hant) แปลแล้วส่วนใหญ่ ข้อความใหม่ใส่อังกฤษไว้ + จดใน `tools/i18n-pack/pending.json` (ชุดแปลเพิ่ม `python3 tools/i18n-pack/make-delta.py <out>`) |
| UI/ภาพ | หน้าเปิดเกมแบบเคลื่อนไหว (แผนที่โลก กล้องเลื่อนผ่านแดน บอสโผล่) · เมนู/ปุ่ม 9-slice สไตล์นิทาน · การ์ดแมพมีภาพ+ตรา · หน้าฮีโร่มีแผงสกิล/สาย/ไอคอน · มังกรกระพือปีก/พ่นไฟหลายเฟรม · EN + TH ครบ |
| เสียง | **เพลง 16 + SFX 127 จาก OpenGameArt** (licence ใน `docs/LICENSES.md`, รายไฟล์ `docs/AUDIO_SOURCES.md`) · ต้นฉบับ `raw/audio/` (gitignored) โหลดคืนด้วย `npm run audio:fetch` → `npm run audio:build` (ตั้งค่าใน `tools/audio/sources.json`) · เพลงเล่นผ่าน `app/music.ts` (loop ด้วยจุดวนในไฟล์, crossfade) เลือกเพลงที่ `app/musicDirector.ts` + `app/audioTuning.ts` · เสียงต่อสู้เล่นจากจอตรงเฟรม ดูหัวข้อ "เสียงในการต่อสู้" ใต้ §8 · SFX สังเคราะห์เดิม (`npm run audio`) เป็นตัวสำรอง · แพ็กที่ต้องโหลดมือ `docs/AUDIO_TO_DOWNLOAD.md` |

### ยังไม่มี (สำคัญ)
- Steam integration (M7): SteamPlatform, achievements (`achievements.json` ยังไม่มี), cloud save, demo build `DEMO=1`
- รอบประจำวัน (daily seed) · บทพูดตัวละคร/เนื้อเรื่อง · ปุ่มตัดทิ้ง/ล็อกตัวเลือกรางวัล

---

## 2. วิธีทำงานกับเจ้าของ (สำคัญมาก)

- **ตอบภาษาไทยเสมอ** กระชับ ใช้หัวข้อ/bullet · คำถามใน `AskUserQuestion` ต้องเป็น**ภาษาไทย** (เคยถามเป็นอังกฤษแล้วเจ้าของงง)
- เรื่อง**ดีไซน์/ความรู้สึก** → ถาม · เรื่อง**เทคนิค** → ตัดสินใจเองแล้วจดเหตุผล
- เจ้าของชอบ: ศัตรูยากขึ้นด้วย**กลไกที่อ่านออก** (ไม่ใช่แค่เลขโต) · เอฟเฟกต์**สวย สีสด** · ชื่อทุกอย่าง**ต้นฉบับ** (ห้ามลอกเกมอื่น)
- ภาพ: **ส่งคำสั่งสร้างภาพ (ART_REQUEST) ให้เจ้าของไปสร้างเอง** ดีกว่าวาดด้วยโค้ดฝืน ๆ ระหว่างรอภาพใช้ fallback
- หลังทำเสร็จทุกครั้ง: บอกว่าเปลี่ยนอะไร ดูได้ที่ไหน และ**บอกตรง ๆ ว่าส่วนไหนยังไม่ได้ทดสอบ**
- เจ้าของส่งภาพจากเกม (มักเป็นภาพหน้าจอมือถือ) + ข้อความสั้น ๆ → อ่านภาพให้ละเอียดแล้วตีความปัญหา
- เจ้าของส่ง zip ภาพมาที่ `/root/.claude/uploads/<session>/...zip` → ติดตั้งตามข้อ 5
- เจ้าของพูดว่า "งาน forge เสร็จแล้ว" = ให้ไปดึงผลงาน Forge ล่าสุดมาประกอบเป็น ART_REQUEST (ข้อ 4)
- ประหยัดค่าใช้จ่าย: ใช้ grep/glob เจาะจง อย่าอ่านทั้ง repo

### กฎที่เจ้าของสั่งไว้ (เดิมอยู่ใน memory ของ Claude — ย้ายมาไว้ที่นี่ให้ทุก session เห็น)
1. **ใช้ Forge ก่อนเสมอ** สำหรับงานที่ Forge ทำได้โดยไม่เสียคุณภาพ (ร่างข้อความยาว ๆ เช่น prompt สร้างภาพ เอกสารดีไซน์ที่ไม่ต้องอ่านโค้ด) เพื่อประหยัด token — **ส่งงานได้เลยไม่ต้องถาม** เจ้าของกดอนุมัติเองในแอป Forge
2. **เลือกโมเดลของ subagent:** งานโค้ดทั่วไป (view/UI, ปรับ data, แก้บั๊ก, ติดตั้งภาพ) ใช้ **Sonnet** · ใช้ **Opus** เฉพาะงานยาก (sim ซับซ้อน, save migration, ระบบใหม่ทั้งระบบ) · ตัวเองตรวจคุณภาพทุกครั้ง
3. ดึงผล Forge ด้วย subagent **haiku** (งานคัดลอกล้วน)

---

## 3. รูปแบบการทำงาน (orchestration)

1. เขียนสเปกละเอียดแล้วส่ง `Agent` (subagent) ทำ — ใส่ `isolation: "worktree"` และ `run_in_background: true` สำหรับงานโค้ด
   - บอก agent: อ่าน `dicebound/CLAUDE.md` · ถ้า worktree ไม่มี `dicebound/node_modules` ให้ symlink ไป `/home/user/ragrebuildproject/dicebound/node_modules` แต่**ห้าม commit symlink และห้าม commit `.claude/`** · commit ใน branch ของ worktree ไม่ต้อง push · ให้ถ่ายภาพหน้าจอแล้ว**ดูเอง** · อัปเดต STATUS.md · รายงาน branch/commit/ไฟล์/สิ่งที่ยังไม่ได้ตรวจ
2. agent เสร็จ → **ตรวจเอง**: ดูภาพหน้าจอที่ agent ถ่าย (Read ไฟล์ png) อ่านรายงาน
3. merge + check + push + deploy (รันเป็น background แล้วรอ notification):
```bash
cd /home/user/ragrebuildproject && git merge --no-edit <worktree-branch> && cd dicebound && npm run check > /tmp/check.log 2>&1; E=$?; echo EXIT=$E
# ถ้า E=0 เท่านั้น:
git fetch -q origin claude/ecstatic-cray-ijhpj1 && git merge -q --no-edit FETCH_HEAD && git push -q origin claude/ecstatic-cray-ijhpj1 && bash tools/deploy/deploy-cf.sh
```
4. **ห้าม commit ถ้า `npm run check` ไม่ผ่าน** (typecheck + lint + test + validate data) · test มี golden run ที่ pin hash ไว้ (`tests/sim/pathRuns.test.ts` ฯลฯ) — ถ้าเปลี่ยน sim โดยตั้งใจ ต้องคำนวณ pin ใหม่และเขียนคอมเมนต์ว่าทำไมเปลี่ยน
5. commit message อังกฤษ สั้น เช่น `art: ...`, `view: ...`, `sim: ...`, `docs: ...` และ**ลงท้ายด้วย**
```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: <ลิงก์ session ปัจจุบัน — ดูจาก system reminder ของ session นั้น>
```
   (ห้ามใส่ชื่อ model id อื่นในโค้ด/commit/PR)
6. หลังขึ้นเว็บ แจ้งเจ้าของเป็นภาษาไทยพร้อมลิงก์ และสิ่งที่ยังไม่ได้ทดสอบ

---

## 4. Forge — ระบบร่างคำสั่งสร้างภาพ

Forge = MCP server (`mcp__Forge__*`, โหลดด้วย ToolSearch `select:mcp__Forge__forge_propose_job,...`) รันงาน batch ผ่าน API ราคาถูก **เจ้าของต้องกดอนุมัติในแอป Forge** (https://forge.eggpact.com) ทุกงาน

**ขั้นตอนทำ ART_REQUEST ชุดใหม่** — เลขล่าสุด: **ART_REQUEST_27** (`raw/27_hand_gear/`) → **ชุดถัดไปคือ ART_REQUEST_28 / `raw/28_<ชื่อ>/`** (ชุด 23 โลโก้ยังรอภาพ จองเลข 23 ไว้ ใช้ `raw/23_logo/`) · งาน Forge ล่าสุดที่เก็บไว้คือ `docs/forge/D21/` — ชุด 22–27 Claude เขียน ART_REQUEST เองโดยตรง (ไม่ผ่าน Forge) ก็ได้ ถ้างานไม่ยาวมาก · รูปแบบดู `docs/ART_REQUEST_26.md`, `27.md` (มีหัวไทย, ตารางสรุป, prompt อังกฤษ, ส่วน "สำหรับติดตั้ง (manifest)" ท้ายไฟล์ ให้ก๊อปไปเป็น manifest.csv ได้เลย)
1. `forge_propose_job` type `prompt.batch`, `model: "sonnet"`, `max_tokens: 16000`, `save_to_repo: false`, `max_cost_usd: 1`, repo `suthipongs10-a11y/ragrebuildproject`, ref `claude/ecstatic-cray-ijhpj1`, `requested_by: "claude-code"`, title ภาษาไทยบอกว่าเป็นภาพอะไร
   - `system`: บอกรูปแบบ output ต่อข้อ (หัวข้อไทย, บรรทัด **ไฟล์/ผืนผ้าใบ/พื้นหลัง/ตัด**, **ใช้ทำอะไร**, prompt อังกฤษในกรอบโค้ด, **ตรวจหลังได้ภาพ**) และกฎ prompt: ขึ้นต้นด้วย `Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference.` · ลงท้ายด้วย `No text, letters, numbers or UI.` · พื้น magenta `#FF00FF` สำหรับ sprite/ไอคอน, black สำหรับเอฟเฟกต์แสง (additive), scene สำหรับฉาก · ชีตหลายเฟรมต้องบอก layout (เช่น 3x2 ช่องละ 512) และให้**ลำตัวอยู่ตำแหน่งเดิมทุกช่อง**
   - ดูตัวอย่าง job เดิมได้จาก `docs/forge/D20/`, `D21/` และ ART_REQUEST_20/21
2. บอกเจ้าของ: ลิงก์อนุมัติ + ค่าใช้จ่ายโดยประมาณ + รายการภาพ
3. เจ้าของบอก "งาน forge เสร็จแล้ว" → ส่ง subagent **haiku** ให้ `forge_job_status` + `forge_read_output` แล้วเขียนผล**คำต่อคำ**ลง `docs/forge/DNN/<item>.md`
4. ประกอบ `docs/ART_REQUEST_NN.md` = หัวภาษาไทย (วิธีใช้: แนบ `raw/00_style_anchor.png` ทุกครั้ง, บันทึกที่ `raw/NN_name/`, ห้ามมีตัวหนังสือ, ใช้ที่ไหน, ถ้ายังไม่ได้ทำภาพเกมก็เล่นได้) + **ตารางสรุป** (ข้อ/ชื่อ/ไฟล์/ผืนผ้าใบ/พื้นหลัง/ตัดยังไง) + `---` + เนื้อจาก forge → commit + push → `SendUserFile` ส่งไฟล์ให้เจ้าของ

---

## 5. ติดตั้งภาพที่เจ้าของส่งมา (art pack)

1. แตก zip ไปที่ scratchpad (โฟลเดอร์ใหม่ว่าง ๆ) · เปิดดูทุกภาพ (ทำ contact sheet ด้วย PIL แล้ว Read ดู) ว่าใช้ได้ไหม
2. ก๊อปไปที่ `dicebound/raw/<NN_name>/` (เป็นครั้งเดียวที่แตะ `raw/` ได้)
3. เขียน `raw/<pack>/manifest.csv` — **UTF-8 with BOM, CRLF** คอลัมน์ `pack,prompt_id,title_th,save_as,gen_size,background,slice,final_size,prompt_file` ดูตัวอย่าง `raw/18_skill_icons/manifest.csv`, `raw/20_menu/manifest.csv` · syntax ของ `slice` ดู `tools/assets/manifest.ts` (เช่น `single image`, `"slice 5x1: id_a, id_b, ..."`, `slice 3x2`)
4. เพิ่มชื่อ pack ใน `packs` ของ `tools/assets/config.ts`
5. `npm run assets` → ตรวจ `docs/ASSET_REPORT.md` ว่า pack นั้นตัดได้ครบ (ส่วน "Needs a new image" ต้องว่าง)
   - **id ห้ามซ้ำทั้งเกม** (pipeline fail) — เคยเจอ `status_locked` ซ้ำ จึงเปลี่ยนเป็น `ui_lock_badge`
   - ถ้ารัน fail กลางทาง `assets/` จะหายชั่วคราว → แก้แล้วรันใหม่จะกลับมา
   - ชีตที่ต้องทับพิกเซลต่อพิกเซลกับชีตเดิม (ชุด 27 ตัวมือเปล่า) → ใน `final_size` เขียน `... match char_<c>_t<n>_sheet.png` แล้วแต่ละชิ้นจะใช้สเกลและตำแหน่งของชิ้นเดียวกันในชีตเดิม (`tools/assets/matched.ts`)
   - ชีตมอน/ตัวละครหลายแถวที่ต้องยืนเส้นเดียวกัน → ใส่ใน `bottomAnchorGridFiles` · ชีตแอนิเมชันที่ต้องเล่นอยู่กับที่ (เช่นมังกรบิน) → `cellAnchoredFiles` (เก็บตำแหน่งในช่องไว้ ไม่ trim)
6. ผูกกับโค้ด/ข้อมูล (เช่น `maps.json` `art.card/emblem/frame`) → ถ่ายภาพหน้าจอดู → check → commit → deploy

สถานะภาพ: ชุด 22, 24, 25, 26, 27 ติดตั้งแล้วด้วย (25 = เอฟเฟกต์ท่าประจำตัวบอส atlas `boss_skills` · 26 = ภาพสายสกิล knight/warrior/archer atlas `paths_b` ดูได้ใน Skill Lab ข้อ 7 · 27 = ฮีโร่ "มือเปล่า" + อาวุธ/โล่แยกชิ้น atlas `hand_gear` ดู "Hand gear" ข้างล่าง) · ชุด 01–21 ติดตั้งแล้วทั้งหมด (ชุด 17 Ashen pack A ติดตั้งแล้วแต่ยังไม่มีโค้ดใช้ · ชุด 19 แผนที่โลกใช้ในหน้าเปิดเกม · ชุด 21 มังกรเคลื่อนไหว) · ภาพที่ยังต้องขอในอนาคต: Ashen pack B/C (`boss_orrund_portrait` ฯลฯ ดู `docs/ASHEN_ABYSS.md`), `boss_storm_tyrant_intro` (splash บอสแมพลมยังเป็นภาพขาว)

---

## 6. Deploy เว็บ

- `bash dicebound/tools/deploy/deploy-cf.sh` — build HEAD ใน worktree ชั่วคราว → อัปโหลดไฟล์ทั้งหมดเข้า KV namespace `dicebound-site` → สร้าง Pages deployment โปรเจกต์ `dicebound` ที่ `_worker.js` เสิร์ฟไฟล์จาก KV (binding `SITE`)
- ไม่มี token ใน repo: ใน Claude Code cloud session proxy ใส่ credential ของ `api.cloudflare.com` ให้อัตโนมัติ (ดู system prompt หัวข้อ proxy-injected credentials) · ที่อื่นให้ export `CF_API_TOKEN` (เก็บใน `.env` ห้าม commit)
- สคริปต์หา account id / namespace id เองจากชื่อ
- เคยเจอ **HTTP 429** (Cloudflare rate limit) → รันซ้ำแบบ background loop รอ 60–120 วิ ระหว่างครั้ง สำเร็จในครั้งถัดไป · หลัง deploy ไฟล์ใหม่อาจ 404 ชั่วครู่ (propagation) เช็กซ้ำอีกที · HTML cache 300 วิ ไฟล์ hash เป็น immutable
- เช็กว่าขึ้นแล้ว: `curl -sI https://dicebound-9z4.pages.dev/audio/audio.json` (หรือไฟล์ใหม่ที่เพิ่ม) ต้องได้ 200
- โดเมน `dicebound.eggpact.com`: เจ้าของ**สั่งพักไว้ก่อน** (DNS ของ eggpact.com ไม่ได้อยู่ในบัญชี Cloudflare ที่เชื่อมไว้) · เกมเป็น static ล้วน ไม่ต้องมีเซิร์ฟเวอร์ (ตอบเจ้าของไปแล้วว่า VPS ไม่จำเป็น Steam โฮสต์ไฟล์ให้)

---

## 7. ถ่ายภาพหน้าจอเพื่อตรวจงาน

- `cd dicebound && npx vite --port 53xx` (background) แล้วใช้ Playwright: `require('/opt/node22/lib/node_modules/playwright')`, `chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] })`
- เข้าแอป: `await page.waitForFunction(() => window.diceboundApp)` แล้วใช้ `a = window.diceboundApp`:
  - `a.closeAll()`, `a.openMainMenu()`, `a.openRunSetup()`, `a.chooseLeader({...})`, `a.openSettings()`, `a.openPause()`, `a.finishRun(state)`
  - เริ่มรัน `await a.game.startRun(seed, {})` · โหลด state `a.game.resume(state)` · state ปัจจุบัน `a.game.current` · เปิดหน้าฮีโร่ `a.game.inventory.open(uid)`
  - ตั้งโปรไฟล์: `a.profile.mapWins = {...}`, `a.profile.settings.language = 'th'; a.applySettings()`
  - ปิด tips: `a.profile.tips = new Proxy([], { get: (o,k) => k === 'includes' ? () => true : o[k] })`
- ขนาด: เดสก์ท็อป 1920x1080, มือถือ 844x390 (แนวนอน) · ภาพที่ตัวเองดู deviceScaleFactor 1
- เครื่อง cloud ช้า (swiftshader) — ไม่สามารถวัดความลื่น/FPS จริงได้ ต้องบอกเจ้าของว่ายังไม่ได้ทดสอบความลื่นบนเครื่องจริง

### Skill Lab — ลองสกิล/ไม้ตาย/เอฟเฟกต์ของทุกสายบนจอต่อสู้จริง (หน้า dev)
- **เปิด:** เว็บที่ deploy `https://dicebound-9z4.pages.dev/skilllab.html` (หรือ `/pixellab.html?only=skills` ซึ่งเด้งไปหน้าเดียวกัน) · dev: `npx vite` แล้วเปิด `/skilllab.html`
- **ใช้:** กดชื่อสาย (6 สายใหม่อยู่บนสุด ตามด้วยสายจอมเวท/นักบวช) → **Skill** (สกิลสาย) / **Empowered** (สกิลขั้นอัป) / **Ultimate** (คัตอิน + ไม้ตาย) / **Real fight** (สู้จริงสูงสุด 6 รอบ) / **Reset** (สนามใหม่) · ปุ่มใต้ "Cues & status icons" เล่นเอฟเฟกต์เล็ก (intercept, thorns reflect, bloom, fated, crosswind, vigil) และไอคอนสถานะทีละอัน · "Whole screen / Battle only" สลับดูทั้งจอเกมกับเฉพาะสนาม (เริ่มที่ Battle only ทุกจอ · กดปุ่ม Hand gear แล้วเปลี่ยนเป็น Close-up เอง) · สถานะตัวใหญ่สีทองใต้ canvas, error ขึ้นแบนเนอร์แดง, กดซ้ำ = ขัดจังหวะ, watchdog 20 วิ · แถว Sound (สไลเดอร์ + Mute) + บรรทัด **Sound log** · ความเร็ว x0.25–x2 · ล่างสุดคือภาพทุกชิ้นของสายนั้น (ตรา ไอคอน สถานะ คัตอิน ทุกเฟรมของไม้ตายและ cue) ชิ้นที่ยังไม่มีขึ้น "not drawn"
- **URL:** `?path=<pathId>` เปิดสายนั้น · `?view=battle|full` · `?lang=th` ข้อความในเกมเป็นไทย
- **อะไรจริงอะไรสคริปต์:** Skill/Empowered/Ultimate/Real fight เรียกฟังก์ชัน sim จริง (`tryTeamCast`, `tryUltimate`, `playRound` — แบบเดียวกับ arena ในเทสต์ sim) แล้วส่ง event ให้ EventPlayer จริง · ปุ่ม cue/สถานะ = event ที่สร้างเองแต่เป็นชนิด `GameEvent` จริง (Real fight ก็ทำให้ Intercept/Thorns/Bloom/Sixth Pip/Crosswind เกิดเองจาก sim)
- **โค้ด:** `skilllab.html`, `src/game/skilllab/` (`LabStage` = GameScene ที่ไม่มีปุ่ม, `SkillLab` ตัวควบคุม, `labSim`/`labCues` สร้างสนามและ event, `ArtPanel` ภาพ DOM) · ค่าใน `src/game/anim/skillLabTuning.ts` (ทีม ศัตรู seed เลเวล จำนวนรอบ) · เทสต์ `tests/game/skillLab.test.ts`
- **Hand gear (ชุด 27):** แถว "Hand gear" ใต้ View: เลือกฮีโร่ (knight = rig ใน duel), ดาว ★1–3, เกรดอาวุธ Plain/Fine/Legend/Dagger/None (None = ไม่มีไอเทม → ถือชิ้น plain ไม่มีแสง), เกรดเกราะ = โล่ (None/Plain/Fine/Legend; ไม่มีเกราะ = โล่ plain), ท่า Idle/Attack/Hurt/Victory (Idle/Victory ค้างท่า) + **Duel run-in** (วิ่งเข้าตีมอนตัวแรกแล้ววิ่งกลับ), สลับ Duel/Classic · ปุ่ม View มี **Close-up** (ซูม 3 เท่ารอบฮีโร่ที่เลือก, `?view=hero`) · ทีมทั้งแถวใส่ของชุดเดียวกัน (`labDress` บนสำเนา state, Reset/Real fight ยังใส่อยู่)
- **Playwright:** `window.skillLab` = `{ lab, stage, choose(pathId), setView('full'|'battle'|'hero'), manual, step(ms), handGear, audio }` · `handGear.dress({ tier, weapon, armour })`, `handGear.pick('archer')`, `handGear.pose('attack')`, `handGear.runIn()`, `handGear.style('classic')` · ถือท่าค้างเพื่อแคป: `stage.battle.actor(lab.uidOf('mage')).setPose('hurt')` · ตั้ง `manual = true` แล้วเรียก `lab.ultimate()` (ไม่ต้อง await) และ `step()` ทีละ 16 ms **พร้อม `await new Promise(r => setTimeout(r, 0))` ระหว่างแต่ละ step** (ไม่งั้น promise ต่อทอดของ tween ไม่เดิน) · ตัวอย่างสคริปต์: scratchpad `skilllab/tools/shots.js`, `fight.js`, `page.js` (อาจหายเมื่อเครื่องรีเซ็ต)

---

## 8. แผนที่โค้ด (หาของเร็ว)

| เรื่อง | ไฟล์ |
|---|---|
| sim หลัก | `src/sim/apply.ts` (applyAction, legalActions), `types.ts` (Action/Event/RunState), `turn.ts`, `battle.ts`, `waves.ts`, `maps.ts` (`nextMapId`, unlock) |
| สายสกิล | `src/sim/paths.ts` (`pathCard`, `pathCards`), `pathLearn.ts`, `pathSwitch.ts` (`setActivePath`), `pathCast.ts`, `pathGauge.ts`, data `src/data/game/paths.json` |
| ต้นไม้ Bone Chip | `src/sim/chipTree.ts`, `src/data/game/chip_tree.json`, view `src/game/ui/chiptree/` |
| save | `src/app/profile.ts` (profile, settings), RUN_SAVE_VERSION (ตอนนี้ 14) + migrate, `electron/saves.ts` |
| บอท/บาลานซ์ | `src/sim/bots/` (`smartBot`, `randomBot`), `npm run balance` → `docs/BALANCE_REPORT.md`, `npm run sim:stats` |
| หน้าจอต่อสู้ | `src/game/views/BattleView.ts`, `Actor.ts`, `HelperSquad.ts`, `DragonMoves.ts` (+ `src/game/anim/dragonTuning.ts`), `src/game/*Cues.ts` (เล่น event) |
| เมนู | `src/app/menus.ts`, `src/game/ui/MenuView.ts`, `src/game/ui/menu/` (`MenuButton`, `SetupView`, `MapCard`, `PickCard`, `LeaderView`, `TitleColumn`, `tuning.ts`) |
| หน้าเปิดเกม | `src/game/title/*`, `src/app/titleHost.ts`, `src/game/anim/titleTuning.ts`, `titleArt.ts` |
| หน้าฮีโร่/กระเป๋า | `src/game/ui/inventory/` (`CharacterSheet`, `SkillCards`, `PathStrip`, `SkillTip`), `src/game/heroPaths.ts` |
| ข้อความ | `src/data/locales/en.json`, `th.json` (ทุกคำผ่าน `t()`) |
| ตัวเลข animation | `src/game/anim/tuning.ts`, `src/game/layout.ts` |
| อาวุธ/โล่ในมือ (ชุด 27) | ดูหัวข้อ "Hand gear" ด้านล่างตาราง |

### Hand gear — ฮีโร่ถืออาวุธ/โล่ตามของที่ใส่ (ชุด 27)
- **ภาพ:** ชีตมือเปล่า `char_<warrior|archer|mage|cleric>_t<1-3>_bare_<idle|attack|hurt|victory>` (ทับชีตเดิมพิกเซลต่อพิกเซล) + ชิ้น `gear_<cls>_<sword|bow|staff>_<plain|fine|legend>`, `gear_<cls>_dagger`, `gear_warrior_shield_<grade>`, `gear_archer_bow_<grade>_drawn` + `gear_archer_arrow` · rig อัศวิน: `knight_rig_shield_fine/_legend`
- **กติกา:** ระดับของ → เกรด: common/advanced = plain, rare = fine, legendary/mythic = legend (`gradeFor`, `anim/handGearTuning.ts`) · ฐาน `dagger` = มีดของอาชีพนั้น · โล่ (warrior และ rig knight) เกรดตาม**เกราะ** · ท่า attack ของนักธนูใช้คันง้าง + ลูกธนู · แสงตามระดับของ (WeaponLight เดิม) วิ่งตามช่วงของชิ้น (`light` ใน tuning) · knight ไม่ใช้ hand gear (ใช้ชีตเดิม/rig) · ภาพไหนไม่มี → ใช้ชีตเดิมทั้งตัว (ต่อท่าก็ได้) · ใช้ทั้ง duel และ classic
- **โค้ด:** `src/game/handgear/` — `handGearLook.ts` (เลือกชิ้นจากอาชีพ/อาวุธ/เกราะ), `handGearData.ts` (อ่าน `src/data/game/handGear.json`, schema `src/data/handGearSchema.ts`, `handLookForUnit`), `HandGear.ts` (ชั้นหลัง/หน้าตัวที่ลอกทรานส์ฟอร์มของ body ทุกเฟรม → ตามทุก tween: lunge, ถอย, กระโดดวิ่ง, หายใจ, กลับด้าน, จาง, tint, แฟลชขาวด้วย twin add) · `Actor.useHandGear(look)` (setPose เลือกเฟรม bare เมื่อมี) · ต่อใน `BattleView.syncTeam/addUnit` + `EquipFx` (`refreshHandGear`) · rig: `rigLook.ts` `shield` เป็นเกรด, `RigPuppet` สลับภาพโล่
- **จุดจับ (anchor):** `handGear.json` = ต่อเฟรมเดิม: `weapon/shield/arrow` `{x, y, angle (ทิศที่ปลายชิ้นชี้ บนจอ, -90 = ตั้งตรง), front, along (ไม้เท้า: จับที่สัดส่วนไหนของความยาว)}` + ต่อชิ้น `pieces` (จุดจับเป็นสัดส่วนของภาพ) + ต่ออาชีพ `classes` (`scale` ชิ้น→เฟรม, `hand` ขนาดกำปั้นที่วางทับด้ามให้ดูเหมือนกำอยู่)
- **เครื่องมือ:** `python3 tools/handgear/fit-anchors.py` (เทียบเฟรมเดิมกับเฟรมมือเปล่า หาอาวุธเดิมด้วย FFT correlation ~3 นาที → `tools/handgear/fitted.json`) แล้วรวมกับค่าที่จูนมือใน `tools/handgear/overrides.json` → เขียน `src/data/game/handGear.json` · แก้แค่ override: `python3 tools/handgear/fit-anchors.py --merge` · ดูผล: `python3 tools/handgear/preview.py out.png [warrior archer ...] [--grade plain|fine|legend|dagger] [--zoom 2]` (เฟรมเดิมคู่กับผลประกอบ จุดแดง = จุดจับ) · หรือ Skill Lab → Close-up
- **เทสต์:** `tests/game/handGear.test.ts`

### เสียงในการต่อสู้ — เสียงตรงกับภาพยังไง
- **หลักเดียว:** เสียงทุกเสียงในเกม (ยกเว้นเพลง/jingle ของ MusicDirector และคลิกเมนู) เรียกจาก**ชั้นแสดงผล ณ เฟรมที่ภาพนั้นเกิด** ผ่าน `sfx(id, {rate, gain})` ใน `src/game/sfx/sfx.ts` เท่านั้น — ไม่มีการเดาเวลาด้วย setTimeout อีกแล้ว (`AudioService.playEvents` เดิมถูกลบ) จึงตามความเร็ว x1/x2, การหยุด, การข้าม, Duel/Classic อัตโนมัติ เพราะ tween ทุกตัววิ่งด้วยนาฬิกาเกม
- **จุดที่เล่น:** ท่าตี `Actor.attack(pose, timing, onLunge)` → เสียงวืดตอนเริ่มพุ่ง · ยิง/ร่าย → เสียงปล่อยตอนกระสุนออก (`CombatFx.swing`) · โดน → `CombatFx.attack` ตรงบรรทัดเดียวกับ `fx.play` + `target.hurt()` (แฟลช/ตัวเลข/กระเด็นเริ่มพร้อมกัน) · ตาย → ตอน `fx_death_poof`/`fx_explosion` (`EventPlayer` UnitDied) · สกิล → ร่ายตอน SkillCast, โดนตอนแต่ละเป้า (`SkillCues`) · ไม้ตาย → คัตอิน + เฟรมพีก (`UltimateCues`) · ท่าบอส (`bossskill/*`: หินตก, หม้อแม่มด, ไฟ, เหรียญ, เฟือง, วงล้อติ๊ก/หยุด, เสาสายฟ้า) · สถานะ (`PathCues`, `ExtraEvents`) · ฮีล/โล่ · เต๋า (`DiceCues`: กลิ้งตอนเริ่ม, กระทบตอน slam) · event บนกระดาน (เดิน, ทอง, อัปช่อง, แบนเนอร์) = `shownSound()` ใน `src/game/sfx/eventSounds.ts` เล่นตอน EventPlayer แสดง event นั้น และคืน null ให้ event ต่อสู้/เต๋า → ไม่มีเสียงซ้ำ
- **ตารางเสียง:** `src/game/anim/sfxTuning.ts` (`SFX`: ฮีโร่ตามอาชีพ, มอนตามตระกูล beast/claw/slime/undead/brute/flyer/spit/magic/bomb/thief/boss + `monsterKind`, คริ, บล็อก/ดูดซับ, ตาย, สกิล, สายสกิล 11 สาย + ไม้ตาย, ท่าบอส, สถานะ) · ตัวเลือก `src/game/sfx/combatSounds.ts` (pure, มีเทสต์)
- **เล่นยังไง:** `src/app/sfxGate.ts` (pure) ตัดสินแต่ละเสียง: สุ่ม variant ไม่ซ้ำตัวเดิม, pitch ±6% / ความดัง −15% สุ่ม (ยกเว้น `steady`), cooldown ต่อเสียง (ค่าเริ่ม 45 ms — area 5 เป้าไม่ซ้อนเป็นเสียงแตก), สูงสุด 3 เสียงเดียวกัน / 12 เสียงพร้อมกัน (ตัดตัวเก่าสุด) · ค่าใน `app/audioTuning.ts` `SFX_TUNING` · `AudioService.play` (`app/audio.ts`) เก็บ log 40 เสียงล่าสุด (`recent()`, `onPlay`)
- **ไฟล์เสียง:** build ตัดหัวเงียบ หรือ `"align": "peak"` (เริ่มก่อนจุดดังสุด 12 ms) สำหรับเสียงที่มีหัวยาว → จุดกระทบตรงเฟรม · `audio.json` เก็บ `peak` ของทุกไฟล์ (วินาทีจากต้นไฟล์ถึงจุดดังสุด) ไว้ตรวจ
- **Skill Lab:** มีเสียงแล้ว (กดครั้งแรกปลดล็อก) แถว "Sound" = สไลเดอร์ + Mute · บรรทัด "Sound log" ใต้สถานะ = id เสียงล่าสุด + ms นับจากกดปุ่ม · Playwright: `window.skillLab.audio.recent()`
- **วัดจังหวะ:** สคริปต์ Playwright patch `Actor.prototype.hurt/setPose/die` + `AudioService.prototype.play` แล้วจับคู่เวลา (ดูตารางใน STATUS 2026-12-11 "เสียงต่อสู้") · เพิ่มเสียง: ใส่ใน `tools/audio/sources.json` → `npm run audio:fetch` → `npm run audio:build` → ชี้ id ใน `sfxTuning.ts` (เทสต์ `tests/game/sfx.test.ts` ตรวจว่าทุก id มีไฟล์)

---

## 9. งานค้าง / ขั้นต่อไป (เรียงตามลำดับที่ควรทำ · อัปเดต 2026-12-12)

1. **รอเจ้าของฟังเสียงต่อสู้** (งานล่าสุด ส่งแล้ว ยังไม่มีใครได้ยินจริง) — ขอให้ฟังใน Skill Lab: Real fight x1/x2 · ไม้ตาย 11 สาย · ท่าบอส 7 ตัวในเกมจริง · เสียงสไลม์/โครงกระดูก/ตัวบิน/บอสตาย · จอมเวทตีหมู่ซ้อนไหม · เจ้าของจะบอก **id จากแถบ Sound log** → แก้ที่ `src/game/anim/sfxTuning.ts` (ชี้ id ใหม่) หรือ `tools/audio/sources.json` (เพิ่ม/เปลี่ยนไฟล์, gain, align) → `npm run audio:build` → check → push → deploy
   - เพลง: เจ้าของบอก "เสียงใช้ได้ครับ" แล้ว (2026-12-11) แต่ยังควรถามเรื่องรอยต่อตอนวน (`map_final`, `map_frost`) ถ้ามีคำติ
   - ยังไม่มีเสียงตีพลาด เพราะ sim ไม่มีระบบหลบ/พลาด
2. **แพ็กเสียงที่ต้องโหลดมือ (ทางเลือก)** — `docs/AUDIO_TO_DOWNLOAD.md` (ภาษาไทย): Kenney Casino/RPG/Interface/Impact (CC0 — kenney.nl ตอบ 403 กับเครื่อง cloud, **ห้ามหลบด้วย user-agent ปลอม / ห้ามใช้ไฟล์ Kenney ที่คนอื่นอัปซ้ำ**) + แพ็ก itch.io ที่ใช้เชิงพาณิชย์ได้ · ถ้าเจ้าของส่ง zip มา: แตกในโฟลเดอร์ใหม่ว่าง → ตรวจ licence จากหน้าของแพ็กเอง → ถ้าเป็น licence ของผู้ขายเอง ต้องเพิ่มชนิด licence ใน `tools/audio/sources.ts` + `docs/LICENSES.md` · Tallbeard **ไม่แนะนำ** (หน้าร้านห้ามใช้กับงานที่เกี่ยวกับ AI)
3. **จุดหยาบที่รู้แล้ว (แก้ได้เมื่อเจ้าของบ่นหรือว่าง):**
   - อัศวินโหมด Classic: โล่ไม่เปลี่ยนตามเกราะ (rig มีแค่ใน Duel)
   - เงา/หมอกของตัวละครใช้ภาพมือเปล่า → เงาไม่มีอาวุธ · ชีตมือเปล่าสีเพี้ยนนิด (mage ★3 ชมพูขึ้น) · ท่า attack ไม่มีรอยฟันที่เคยวาดติดภาพ
   - ชื่อสกิลกับตัวเลขดาเมจซ้อนกันบางครั้ง
   - ไม้ตาย gale เฟรม 0–1 หมุนทับฮีโร่แถวหน้า · ไอคอนสถานะ warrior ลอยสูงไปนิด
   - ไอคอนสถานะ guard/grudge/bloodied/fate ไม่โผล่หลังโหลดเซฟกลางศึก (`PathBoard.sync` ไม่อ่าน counter จาก state)
   - แผง NEXT WAVE ใน Skill Lab แสดงคลื่นของรันปกติ (ไม่ใช่ศัตรูในแล็บ)
   - ไฟล์เกิน ~300 บรรทัด: `EventPlayer.ts` 329, `views/Actor.ts` 407, `GameScene.ts` 351 → แตกไฟล์เมื่อแตะครั้งต่อไป
   - Rig knight: วิ่งกลับซ้ายไม่หันตัว · ศัตรู 5–6 ตัวยังซ้อนกันบ้าง
   - FPS บนเครื่องจริง/มือถือ ยังไม่เคยวัด (cloud ใช้ swiftshader)
4. **ภาพที่ยังรอเจ้าของ:** ชุด 23 โลโก้ PIPBOUND (`docs/ART_REQUEST_23.md` → `raw/23_logo/logo_pipbound.png` ตอนนี้แสดงตัวหนังสือทองแทน) · Ashen pack B/C · `boss_storm_tyrant_intro` (splash บอสแมพลมยังขาว) · `board_frame_gale` มีภาพแต่ยังไม่ผูก
5. **ชุดแปลเพิ่ม (delta) ให้ 12 ภาษา** — ข้อความใหม่ทั้งหมด (เครดิตเสียง, Skill/ท่าบอส, สายใหม่ ฯลฯ) อยู่ใน `tools/i18n-pack/pending.json` รอเจ้าของส่งไปแปล
6. **Ashen Abyss** ตาม `docs/ASHEN_ABYSS.md`: sim เฟส 1 (Opus, worktree) → sim เฟส 2 → view → ภาพชุด B, C → บาลานซ์ (บอทฉลาดมีของ 40–50% normal)
7. **เรื่องภาพ AI** — เจ้าของกังวลผู้เล่นต่อต้านภาพ AI · ทดลอง Pixel Lab แล้ว (`pixellab.html`, `npm run pixel`, ยังไม่เข้าเกม) · ข้อเสนอเดิม (A) ใช้ภาพเดิม + จ้างคนวาด capsule/โลโก้/ตัวหลัก (แนะนำ) (B) จ้างเกลาฮีโร่/บอส (C) เปลี่ยนสไตล์ทั้งเกม · **ต้องแจ้ง AI ใน Steam เสมอ**
8. ข้อเสนอที่ผู้เล่น roguelite ชอบ (รอเจ้าของเลือกลำดับ): รอบประจำวัน (seed รายวัน ทำง่าย) · ตัดทิ้ง/ล็อกตัวเลือกรางวัล · บทพูดสั้น ๆ ผู้นำ/บอส + หน้าสรุป "แพ้เพราะอะไร" · demo/achievements/Steam
9. รอเจ้าของตัดสิน (เก่า): Lanternkeeper hard แรงเกิน (~64%) · มังกร: ความเร็วกระพือปีก, ท่ากัด/โดนตีในศึกจริง · ฝังฟอนต์ CJK/ซีริลลิก (Steam Deck อาจไม่มีฟอนต์)
10. คิวภายหลัง: knight เปลี่ยนชื่อ "Lanternkeep", mini-boss จาก D11, ช่องสร้อยที่ 2, **M7 Steam** (ต้องได้ Steam app id จากเจ้าของ + เครื่อง Windows)

**งานที่ปิดไปแล้ว (อย่าทำซ้ำ):** เงาตัวละคร + ยืนเฉียง (12-07) · ต้นไม้ Bone Chip v2 เป็นทางเลือก (12-08, `docs/CHIP_TREE_V2.md`) · สายสกิล knight/warrior/archer (12-08) · ชื่อ PIPBOUND (12-08) · 12 ภาษา + PWA + ลูกเต๋า 3D (12-08) · Duel ทุกแมพ + rig knight + formation (12-09) · ท่าบอส 8 ตัว + ภาพชุด 25 (12-09) · ภาพชุด 26 + Skill Lab (12-09) · ฮีโร่ถืออาวุธ/โล่ ชุด 27 (12-09) · Skill Lab ใช้ไม่ได้บนคอม → แก้แล้ว เจ้าของยืนยันผ่าน (12-09) · แสงอาวุธตำนานเบาลง + ป้าย BOSS! ไม่ถูกบัง (12-10) · เพลง 16 + SFX (12-11) · เสียงต่อสู้ตรงเฟรม (12-11)

### การตัดสินใจที่ทำไปแล้ว (อย่าถามซ้ำ)
- สายที่สองปลดที่ Lv5, ใช้ได้ทีละสาย, สลับฟรีนอกศึก
- ประตูสุดท้ายแพ้แล้วยังมีหัวใจ = สู้ซ้ำ ศัตรู +20% ATK/HP ต่อครั้ง
- mage path ลดพลัง: `powerByLevel` [0.7,0.78,0.88,0.97,1.06], chill/crit/ultimate ลด ~15%
- หน้าเปิดเกม: แบบ "แผนที่โลก + บอส"
- โดเมน: พักไว้ก่อน
- ต้นไม้ Bone Chip: เปลี่ยนเป็นทางเลือก
- หลักเดิม: ห้าม hardcode ภาษาในโค้ด, ภาพทุกอย่างผ่าน pipeline
- Duel (วิ่งเข้าตี) **ทุกแมพ** (`duelActive()` ไม่รับ map แล้ว) · Settings ยังสลับ Classic ได้ · ลดการสั่น = Classic
- อุปกรณ์อาชีพอื่น: **แค่อาวุธ + โล่** ไม่เปลี่ยนชุด · ไม่ทำ rig ให้อาชีพอื่น (ใช้ภาพมือเปล่า + ชิ้นอาวุธ) · โล่เกรดตามเกราะ
- แสงอาวุธตำนาน: ค่าปัจจุบันใน `anim/gearTuning.ts` (legendary alpha 0.7 width 36, mythic 0.78/40, core 0.32, sweep 0.7) — เจ้าของขอ "ลดลงอีกนิด" แล้วได้ค่านี้
- ป้าย BOSS! อยู่กลางฉากต่อสู้ `LAYOUT.bossBanner` {1348, 360} และยกขึ้นบนสุดทุกครั้งที่แสดง
- บาลานซ์สายสกิล: เอาตามนี้ไปก่อน (2026-12-10)
- เสียง: licence ได้แค่ **CC0 / CC-BY / OGA-BY** ตรวจจากหน้าของ asset เอง · ห้าม NC/ND/SA/GPL · เพลงทั้งหมด Jonathan Shaw (CC-BY 3.0) เครดิต `"ชื่อเพลง" Composed by Jonathan Shaw (www.jshaw.co.uk)` · ไฟล์ MP3 อย่างเดียว · ไม่เพิ่ม dependency เสียง (ใช้ @pixi/sound + WebAudio)

---

## 10. สิ่งที่อยู่นอก repo (session ใหม่ต้องรู้)

- **Forge app** — งานรออนุมัติ/ผลลัพธ์อยู่ใน Forge ไม่ใช่ใน repo (ผลที่ใช้แล้วถูกคัดลอกเข้า `docs/forge/` ทั้งหมด)
- **Cloudflare** — ทั้งเว็บอยู่ใน KV `dicebound-site` + Pages `dicebound` (deploy ใหม่จาก repo ได้เสมอ) · credential ของ `api.cloudflare.com` proxy ของ cloud session ใส่ให้เอง
- **ภาพต้นฉบับ** — อยู่ใน `raw/` ครบ (commit แล้ว)
- **เสียงต้นฉบับ** — `raw/audio/` **ไม่ commit** (~56 MB, gitignored) · session ใหม่ต้อง `npm run audio:fetch` ก่อน ถึงจะ `npm run audio:build` ได้ (ไฟล์ที่ build แล้วใน `assets/audio/` commit อยู่ เล่นเกม/deploy ได้โดยไม่ต้อง fetch)
- **Network ของ environment** — เพิ่ม `kenney.nl` กับ `opengameart.org` ในรายชื่อ host ที่อนุญาตแล้ว (เจ้าของอนุมัติ) · kenney.nl เองตอบ 403 กับเครื่องนี้ (ไม่ใช่ proxy) · itch.io ไม่ได้อยู่ในรายชื่อ → ให้เจ้าของโหลดมือ
- **Scratchpad** ของ session เก่า (`/tmp/claude-0/...`) หายเมื่อ session จบ — สคริปต์ Playwright ตัวอย่าง (`skilllab/tools/*.js`, สคริปต์วัดจังหวะเสียง) อาจหายแล้ว ต้องเขียนใหม่ตามคำอธิบายใน §7 / §8
- **worktree branch เก่า** (`worktree-agent-*` ใน `git branch -a`) merge เข้าหมดแล้ว ไม่ต้องสนใจ
- **Claude memory** ของบัญชีมีโน้ต 2 อัน (ใช้ Forge ก่อน, เลือกโมเดล subagent) — เนื้อหาคัดลอกไว้ในข้อ 2 แล้ว

---

## 11. ประวัติล่าสุด (2026-12-09 → 12-12) — สิ่งที่เจ้าของขอ และผล

| วัน | เจ้าของขอ | ทำอะไร | ผล |
|---|---|---|---|
| 12-09 | ส่งภาพชุด 25 (สกิลบอส) + "ทำการต่อสู้ทุกแมพให้เป็นแบบแมพแรก + ขอคำสั่งสร้างรูป" | ติดตั้งชุด 25 (atlas `boss_skills` 34 เฟรม) · Duel ทุกแมพ · เขียน `ART_REQUEST_26` (ภาพสาย knight/warrior/archer 19 ข้อ) | deploy แล้ว |
| 12-09 | ส่งภาพชุด 26 "ทำสกิลมาทดสอบก่อน" | ติดตั้งชุด 26 (atlas `paths_b`) · สร้าง **Skill Lab** `skilllab.html` | deploy แล้ว |
| 12-09 | "ตัวละครอื่นเปลี่ยนอุปกรณ์ด้วยไหม — เอาแค่อาวุธกับโล่" | เขียน `ART_REQUEST_27` (ตัวมือเปล่า + ชิ้นอาวุธ) | เจ้าของส่งภาพมา |
| 12-09 | ส่งภาพชุด 27 (+ warrior test) | ติดตั้ง atlas `hand_gear` · ระบบ `src/game/handgear/` · หาจุดจับด้วย `tools/handgear/fit-anchors.py` · ส่วน Hand gear ใน Skill Lab | deploy แล้ว |
| 12-09 | "หน้าทดสอบใช้ไม่ได้" (คอม Chrome/Edge กดแล้วไม่เกิดอะไร) | หาสาเหตุใน Playwright ไม่เจอ → ทำให้แล็บทนทาน: Battle only เริ่มต้น, สถานะตัวใหญ่, แบนเนอร์ error, กดขัดจังหวะ, watchdog, fallback ถ้า rAF หยุด | เจ้าของ: **"ผ่านครับ ทดสอบแล้วเยี่ยมเลย"** |
| 12-10 | "ลดแสงอาวุธตำนานอีกนิด / บาลานซ์เอาตามนี้ / ป้ายบอสถูกบัง" | `gearTuning.ts` เบาลง · ป้าย BOSS! ขึ้นบนสุด + ย้ายกลางสนาม | deploy แล้ว |
| 12-11 | "หาเสียงฟรีจาก itch.io และที่อื่น แนวผจญภัย RPG หลายแพ็ก ใส่เครดิต" | pipeline `tools/audio/` · เพลง 16 (Jonathan Shaw) · SFX จาก OpenGameArt · หน้า Credits 3 หน้า · `docs/AUDIO_SOURCES.md`, `LICENSES.md`, `AUDIO_TO_DOWNLOAD.md` | เจ้าของ: **"เสียงใช้ได้ครับ"** |
| 12-11 | "ทำเสียงตอนต่อสู้ — การฟัน การใช้สกิล ต้องตรงกับการสู้จริง" | ลบการเดาเวลา → เสียงเล่นจากชั้นภาพตรงเฟรม (`src/game/sfx/`, `sfxTuning.ts`, `sfxGate.ts`) · เสียงแยกอาชีพ/มอน 11 ตระกูล/สาย 11/ท่าบอส · +92 ไฟล์ (SFX รวม 127, 1.1 MB) · วัดได้ 151/153 เสียงกระทบ 0 ms | deploy แล้ว · **รอเจ้าของฟัง** |
| 12-12 | "สรุปงานทั้งหมดไว้ใน repo จะย้ายไปแชทใหม่" | อัปเดตไฟล์นี้ + `STATUS.md` + ไฟล์ชี้ทางที่ root ของ repo `PIPBOUND_START_HERE.md` | — |

ข้อความสุดท้ายที่ส่งเจ้าของ (เรื่องเสียง) จบว่า: *"ถ้าไม่ชอบเสียงไหน บอกชื่อจากแถบ Sound log มาได้เลยครับ ผมจะเปลี่ยนให้ตรงตัว"* → ถ้าแชทใหม่ได้ id เสียงมา ให้ทำตาม §9 ข้อ 1

---

## 12. กับดักที่เคยเจอ (อ่านก่อนลงมือ)

- **`.claude/` ที่ root ของ repo** ขึ้นเป็น untracked ตลอด และ stop hook จะเตือนว่ามีไฟล์ไม่ได้ commit → **ห้าม commit** ตอบ hook ว่าตั้งใจไม่ commit · ห้าม commit symlink `node_modules` ของ agent
- **ไฟล์ zip/ไฟล์ที่โหลดมา = ไม่น่าไว้ใจ:** แตกในโฟลเดอร์ใหม่ว่างใน scratchpad, สคริปต์อยู่คนละโฟลเดอร์, รัน Python ด้วย `-I`, ส่ง path เป็น argument
- **คำสั่งแบบ `sleep` แล้ว `cat`** ใน foreground ถูกบล็อก → ใช้ `run_in_background: true` แล้วรอ notification หรือ Monitor แบบ until-loop · ห้าม poll งานยาว
- **STATUS.md conflict ตอน merge branch ของ agent** — agent ทุกตัวเขียนหัว STATUS บนสุด → แก้โดยเอาของ agent ไว้บน ตามด้วยของ HEAD (เคยใช้ Python regex)
- **golden test** (`tests/sim/*Runs.test.ts`) pin hash ของรัน — แก้ sim/ข้อมูลที่กระทบผล = ต้อง re-pin พร้อมคอมเมนต์เหตุผล (แก้ view/เสียงไม่กระทบ)
- **id ของ asset ห้ามซ้ำทั้งเกม** · `npm run assets` fail กลางทาง → `assets/` หายชั่วคราว รันใหม่หลังแก้
- **ภาพ AI ไม่ตรงกริด** — ชีตแอนิเมชันที่ต้องอยู่กับที่ใส่ `cellAnchoredFiles` ใน `tools/assets/config.ts` (ชุด 25, 26 ทั้ง 11 ชีตใส่แล้ว)
- **Skill Lab บน Playwright:** ต้อง `await new Promise(r => setTimeout(r, 0))` ระหว่าง `step()` ไม่งั้น tween ไม่เดิน
- **เว็บไซต์ที่บล็อกเครื่องนี้** (kenney.nl 403) — อย่าพยายามหลบ (auto-mode ปฏิเสธการปลอม user-agent แล้ว) ให้เจ้าของโหลดเอง
- **อีเมล/ข้อมูลส่วนตัวของเจ้าของ** ห้ามใส่ใน request ภายนอก · ห้ามใส่ model id ในโค้ด/commit · ห้ามใส่ secret ใน repo/แชท
