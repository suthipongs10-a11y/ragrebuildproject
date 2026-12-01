# เอาเกมขึ้น CrazyGames — Muay Manager

เขียน 29 พ.ย. 2026 (ต้นแบบ 2.76) เจ้าของเกมสั่ง: "อยากทำครับ พร้อม เริ่มงานคุณได้เลย"
ที่มาของข้อกำหนด: เอกสารทางการ https://docs.crazygames.com/requirements/intro/ (อ่าน 29 พ.ย. 2026 ข้อกำหนดเปลี่ยนได้ ตรวจอีกครั้งก่อนส่ง)

## 1. CrazyGames ทำงานยังไง (สองขั้น)

| ขั้น | คืออะไร | ต้องมี |
|---|---|---|
| **Basic Launch** (ขั้นทดสอบ) | เกมขึ้นจริง 7–21 วัน (จบเมื่อครบ 7 วันและ 500 ครั้งที่เล่น หรือครบ 21 วัน) **ยังไม่มีโฆษณา ไม่มีรายได้** เขาวัดผู้เล่นจริง | ไฟล์เกม + ภาพปก 3 ขนาด + วิดีโอตัวอย่าง + คำอธิบาย **ไม่ต้องใส่ SDK** |
| **Full Launch** (ขึ้นเต็ม) | เฉพาะเกมที่ตัวเลขขั้นแรกดี จึงได้โฆษณาและส่วนแบ่งรายได้ | ใส่ SDK ของ CrazyGames (โฆษณา เสียงปิดได้ เริ่มเล่นทันที บัญชี CrazyGames) |

ตัวเลขที่เขาวัดในขั้นทดสอบ (เกมที่ไปต่อได้มักได้ราวนี้):
- **เวลาเล่นเฉลี่ยต่อครั้ง** 10 นาทีขึ้นไป
- **กลับมาเล่นวันถัดไป** 10–15%
- **เปิดหน้าเกมแล้วเล่นถึง 1 นาที** 80% ขึ้นไป (โหลดไม่เกินราว 10 วินาที ไฟล์เล็กกว่า 20 MB ยิ่งดี)
- **อัตราคลิกภาพปก** (เพิ่มตั้งแต่ 23 พ.ย. 2026)

สมัครและส่งเกมฟรี ทั้งสองขั้น

## 2. ไฟล์ที่ใช้ส่ง

| ไฟล์ | ใช้ทำอะไร | สร้างด้วย |
|---|---|---|
| `prototypes/fight3d/dist/MuayManager-crazygames.zip` | ไฟล์เกมที่อัปโหลด (ไฟล์เกมครบชุด 31 MB ไม่ใช่กรอบเปิดเว็บแบบ itch.io) | `node build.mjs && npm run portal` |
| `dist/portal-covers/cover-landscape-1920x1080.jpg` `cover-portrait-800x1200.jpg` `cover-square-800x800.jpg` | ภาพปก 3 ขนาด (บังคับ) | `python3 -I tools/portal-covers.py <โฟลเดอร์ภาพต้นฉบับ> dist/portal-covers` |
| `dist/clips/preview-landscape.mp4` (1920×1080) `preview-portrait.mp4` (1080×1620) | วิดีโอตัวอย่างตอนเอาเมาส์ชี้ภาพปก 18 วินาที ไม่มีเสียง (บังคับทั้งสองแนว) | `node tools/clips/preview.mjs --size 1920x1080 --name preview-landscape` และ `--size 1080x1620 --name preview-portrait` |

เวอร์ชันบน CrazyGames ต่างจากเว็บยังไง (`tools/portal-pack.mjs` ตั้ง `MUAY_PORTAL` แล้ว `src/game.js` `PORTAL` กับ `src/i18n.js` ทำตาม):

| ข้อกำหนดของ CrazyGames | เกมเราทำยังไง |
|---|---|
| ไฟล์อ้างถึงกันด้วยทางสัมพัทธ์เท่านั้น | แปลงทุกทางใน `index.html` • เซิร์ฟเวอร์เกมยังเป็น `muay.eggpact.com/api` (อันดับ ท้าชก ศึกชิงถ้วยร่วมกับเว็บและ itch.io) |
| ห้ามมีปุ่มเต็มจอของเกมเอง | ซ่อนปุ่มเต็มจอ (ใช้ของ CrazyGames) |
| ห้ามพาไปเล่นที่อื่น ห้ามพูดถึงแพลตฟอร์มอื่น | ไม่มีปุ่ม "ชวนเพื่อนมาดู" (ลิงก์ไปเว็บเรา) • ไม่มีการ์ดแพ็กเจ้าของค่าย (พูดถึงแอปมือถือ) • ลิงก์นโยบายความเป็นส่วนตัวและข้อตกลงยังมี (อนุญาต) |
| แชทต้องมีตัวกรองและปิดได้ตามการตั้งค่าของเขา (ต้องใช้ SDK) | **ปิดแชทโลก** บน CrazyGames ไว้ก่อน จำนวนคนออนไลน์ยังแสดง |
| ต้องมีภาษาอังกฤษ และใช้ภาษาตามเครื่อง | ค่าเริ่มต้นอังกฤษ เครื่องไทยเป็นไทย เครื่องจีนเป็นจีน |
| อ่านออกในกรอบ 16:9 ขนาด 821×462 ถึง 1920×1080 | สองคอลัมน์ (เวทีซ้าย เมนูขวา) ตั้งแต่กว้าง 780 จุด (เว็บปกติเริ่มที่ 1000) |
| ผู้เล่นใหม่ต้องเห็นประกาศนโยบาย ถ้าเกมเก็บข้อมูล | บรรทัด "เริ่มเล่นถือว่ายอมรับ ข้อตกลงการใช้งาน และ นโยบายความเป็นส่วนตัว" ใต้ปุ่มเริ่มอาชีพ (ทุกที่ ไม่เฉพาะ CrazyGames) |
| ไฟล์รวมไม่เกิน 50 MB (เมื่อไม่มี SDK) | 31 MB |
| อัปเดตผ่านหน้าของ CrazyGames | ไม่ตรวจ `version.json` ไม่โหลดตัวเองใหม่ |
| เนื้อหาเป็นของเราเองหรือมีสิทธิ์ใช้ | **ตัดเพลงประกอบ 2 เพลงที่ยังไม่รู้ที่มา (`assets/music`) ออก** เกมเล่นดนตรีปี่กลองที่สร้างจากโค้ดแทน (CrazyGames หารายได้จากโฆษณา ความเสี่ยงสูงกว่าเว็บเราเอง) ถ้าเจ้าของเกมยืนยันสิทธิ์ได้ ค่อยใส่กลับ |
| ชื่อบนหน้าเกม | ป้ายรุ่นเป็น "v2.81" แทน "ต้นแบบ" (2.81: โหลดครั้งแรก ~6 MB ที่เหลือโหลดเบื้องหลัง ต้องอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์ a/ รวมไฟล์ .html สองไฟล์) |

ทดสอบ: `npm run portal -- --web http://127.0.0.1:8788 && npm run e2e:portal` (30 ข้อ: เปิดจากโฟลเดอร์ย่อยในกรอบข้ามโดเมน ที่ 907×510 821×462 1216×684 1920×1080 และมือถือ 390×760) **แพ็กใหม่ด้วย `npm run portal` (ชี้เซิร์ฟเวอร์จริง) ก่อนอัปโหลดทุกครั้ง**

## 3. ขั้นตอน (เจ้าของเกมทำ)

หน้าเว็บเป็นภาษาอังกฤษ ชื่อช่องอาจต่างจากนี้เล็กน้อย ติดตรงไหนส่งภาพหน้าจอให้ Claude

1. สมัครบัญชีผู้พัฒนาที่ https://developer.crazygames.com (ฟรี)
2. กดส่งเกมใหม่ (Submit game / Add game)
3. ชื่อเกม: `Muay Manager`
4. อัปโหลดไฟล์เกม: `MuayManager-crazygames.zip` (ถ้าถามชนิด เลือก HTML5 ไฟล์หลักคือ `index.html`)
5. แนวจอ: คอม **Landscape** • มือถือ **Portrait** (แนวตั้ง) ติ๊กว่ารองรับมือถือ
6. หมวด (Category): **Sports** ถ้ามี Fighting หรือ Management / Simulation ให้เลือกเพิ่ม
7. แท็ก: `muay thai` `boxing` `fighting` `management` `simulation` `3d` `sports`
8. คำอธิบายและวิธีเล่น: ข้อ 4
9. ภาพปก 3 ขนาด และวิดีโอ 2 ไฟล์: ข้อ 2
10. ถ้าถามว่าเล่นหลายคนไหม: เกมหลักเล่นคนเดียว มีตารางอันดับและท้าชกออนไลน์ (เลือกเล่นคนเดียว ถ้าไม่มีตัวเลือกที่ตรงกว่า)
11. ก่อนกดส่ง ใช้เครื่องมือ Preview / QA ของเขาเปิดเกมดูหนึ่งรอบ แล้วกดส่ง (Submit)

## 4. ข้อความ (วางในแบบฟอร์ม)

**คำอธิบาย (Description)**
```
Muay Manager is a Muay Thai fighter-management game. You don't throw the punches: you build the fighter. Train him on the beat, pick his opponents, set the game plan, then watch the fight play out in 3D from your corner and change tactics between rounds.

Start at the temple fair and climb to the national stadium. Hire coaches, grow your camp, learn signature moves like the Flying Knee and the Crocodile Tail Spin, win belts and tournaments, then test your fighter against other players' fighters in ranked bouts and the weekly Players' Cup.

Real Muay Thai all the way: punches, kicks, teeps, knees, elbows and the clinch, the wai kru before the bell, and a ringside commentator calling every round.
```

**วิธีเล่น (Controls)**
```
Mouse or touch: tap the menus to train, pick a fight and set your game plan.
Training drills: tap the strike the coach calls as it reaches the circle (keyboard: A Q S E).
Running drill: tap left and right in turn (keyboard: ← →).
During a fight: watch, use Speed ×2 or skip to the result, and pick a new plan at the round break.
```

## 5. หลังส่ง

- ระหว่างขั้นทดสอบ อัปเดตเกมได้ตลอด (อนุมัติอัตโนมัติ): สร้าง zip ใหม่แล้วอัปโหลดแทน
- ดูตัวเลขได้ที่ Developer Dashboard ของเขา • ในเกมเราเห็นผู้เล่นที่มาจาก CrazyGames ด้วย `tools/rank-admin.mjs sources` (`src` = `crazygames`)
- **เซิร์ฟเวอร์:** ผู้เล่น CrazyGames ใช้เซิร์ฟเวอร์เดียวกับเว็บ (Cloudflare แผนฟรี 100,000 คำขอต่อวัน) ถ้าคนเข้าเยอะจนใกล้เพดาน ต้องอัปเป็นแผนเสียเงิน (ราว 5 ดอลลาร์ต่อเดือน) ให้ Claude เช็กตัวเลขในสัปดาห์แรก

## 6. ถ้าได้ไปต่อ Full Launch (ยังไม่ทำ)

| งาน | หมายเหตุ |
|---|---|
| ใส่ SDK ของ CrazyGames: เริ่ม/หยุดเล่น (gameplayStart/Stop) โฆษณาคั่นและโฆษณาแลกรางวัล | เกมมีจุดโฆษณาของแอปมือถืออยู่แล้ว (`src/mon.js`: หลังชนะ นวด ล้างตา ข้ามไฟต์) ต่อเข้ากับ SDK ได้ |
| ปุ่มปิดเสียงตามการตั้งค่าของเขา • ผู้เล่นใหม่เข้าเกมได้ทันทีหรือไม่เกิน 1 คลิก | ต้องให้เริ่มด้วยนักมวยสำเร็จรูปแล้วเข้าไฟต์แรกเลย |
| ผูกความคืบหน้ากับบัญชี CrazyGames (โมดูล data ของ SDK) | แทนรหัสย้ายเครื่อง |
| แชท: เปิดได้ถ้าทำตามการตั้งค่า disableChat ของเขา | ตัวกรองคำมีแล้ว |
| ไฟล์โหลดครั้งแรกไม่เกิน 20 MB เพื่อขึ้นหน้าแรกมือถือ | ตอนนี้ราว 24 MB ก่อนบีบอัด: แยกโมเดลเป็นไฟล์ไบนารีแทน base64 โหลดนักมวยเฉพาะคู่ที่ใช้ |
| กันโกงเต็มรูปแบบ (`docs/SERVER_WORK_PLAN.md`) | คนเล่นเยอะขึ้น คนโกงก็เยอะขึ้น |
