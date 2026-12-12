# เริ่มตรงนี้ — PIPBOUND (เกมลูกเต๋า, โฟลเดอร์ `dicebound/`)

> สำหรับ Claude ที่เปิดแชทใหม่: repo นี้มี 2 โปรเจกต์
> - **PIPBOUND** (ชื่อเดิม DICEBOUND) อยู่ใน `dicebound/` ← งานที่ทำอยู่
> - Ragnarok Rebuild (โฟลเดอร์อื่นทั้งหมด + `CLAUDE.md` ที่ root) ← **คนละเรื่อง ไม่ต้องอ่าน** ถ้าเจ้าของคุยเรื่องเกมลูกเต๋า/PIPBOUND

## อ่านตามลำดับนี้ก่อนทำอะไร
1. `dicebound/CLAUDE.md` — กฎหลัก สถาปัตยกรรม 3 ชั้น มาตรฐานโค้ด
2. `dicebound/docs/HANDOFF.md` — **คู่มือส่งต่องานฉบับเต็ม**: วิธีทำงานกับเจ้าของ, การส่ง subagent, ติดตั้งภาพ, deploy, Skill Lab, แผนที่โค้ด, **งานค้าง (§9)**, การตัดสินใจที่ห้ามถามซ้ำ, ประวัติล่าสุด (§11), กับดัก (§12)
3. `dicebound/STATUS.md` — บันทึกรายวัน ล่าสุดอยู่บนสุด (ไฟล์ยาว อ่านเฉพาะหัวข้อบน ๆ ก็พอ)
4. `git log --oneline -15`

## สั้นที่สุด
- ตอบเจ้าของเป็น**ภาษาไทย** กระชับ · คำถามก็ภาษาไทย
- branch: `claude/ecstatic-cray-ijhpj1` (push ที่นี่เท่านั้น ห้ามเปิด PR ถ้าไม่ได้ขอ)
- เว็บที่เล่นได้: https://dicebound-9z4.pages.dev · หน้าทดสอบสกิล/เสียง: https://dicebound-9z4.pages.dev/skilllab.html
- ก่อน commit: `cd dicebound && npm run check` ต้องผ่าน · deploy: `bash dicebound/tools/deploy/deploy-cf.sh`
- ห้าม commit `.claude/`
- **งานล่าสุด (2026-12-11):** เสียงต่อสู้ตรงจังหวะภาพ — ขึ้นเว็บแล้ว **รอเจ้าของฟัง** แล้วบอกชื่อเสียงจากแถบ "Sound log" ที่อยากเปลี่ยน
