# คำสั่งสร้างภาพชุดที่ 26 — สายสกิล อัศวิน นักดาบ นักธนู (19 ข้อ)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดไปวางในตัวสร้างภาพ แนบ `00_style_anchor.png` (อยู่ใน zip) ทุกครั้ง · ข้อ 7–9 แนบภาพฮีโร่ตัวนั้นที่อยู่ใน zip ด้วย
**บันทึกไฟล์ที่:** `raw/26_paths_b/<ชื่อไฟล์>` ชื่อต้องตรงเป๊ะตามตาราง
**พื้นหลัง:** magenta = ชมพู #FF00FF ล้วน (ตัวละคร ตรา ไอคอน) · black = ดำสนิท (แสง/เอฟเฟกต์ เล่นแบบเรืองแสงทับ)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

**ใช้ที่ไหน:** สายสกิลใหม่ 6 สาย (อัศวิน: Gatewarden, Thornoath · นักดาบ: Bloodroar, Fateblade · นักธนู: Bramble, Gale) ตอนนี้ยืมภาพของสายนักบวชไปใช้ ภาพชุดนี้ทำให้แต่ละสายมีท่าไม้ตาย ภาพคัตอิน ตรา ไอคอน และเอฟเฟกต์ของตัวเอง เหมือนสายเมจกับนักบวช
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ภาพสำรองไปก่อน ภาพที่ได้มาจะเข้าไปแทนทีละข้อ
**ถ้าทำไม่ครบ ทำตามลำดับนี้:** ข้อ 1–6 (ท่าไม้ตาย) → 7–9 (คัตอิน) → 10–11 (ตรา สถานะ) → ที่เหลือ

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ท่าไม้ตาย Gatewarden: ประตูสุดท้าย | `fx_ult_knight_gate.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 2 | ท่าไม้ตาย Thornoath: ชดใช้ด้วยหนาม | `fx_ult_knight_thorn.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 3 | ท่าไม้ตาย Bloodroar: พายุผ่าจันทร์ | `fx_ult_warrior_blood.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 4 | ท่าไม้ตาย Fateblade: พิพากษาหกหน้า | `fx_ult_warrior_fate.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 5 | ท่าไม้ตาย Bramble: เก็บเกี่ยวตางู | `fx_ult_archer_bramble.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 6 | ท่าไม้ตาย Gale: ห่าธนูหกสายลม | `fx_ult_archer_gale.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3 |
| 7 | ภาพคัตอิน อัศวิน | `portrait_knight_cutin.png` | 1024x1024 | magenta | ภาพเดียว |
| 8 | ภาพคัตอิน นักดาบ | `portrait_warrior_cutin.png` | 1024x1024 | magenta | ภาพเดียว |
| 9 | ภาพคัตอิน นักธนู | `portrait_archer_cutin.png` | 1024x1024 | magenta | ภาพเดียว |
| 10 | ตราประจำสาย 6 แบบ | `ui_path_emblems_b.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 11 | ไอคอนสถานะใหม่ 6 แบบ | `ui_status_icons_paths_b.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 12 | ไอคอนสกิลสาย 6 แบบ | `icons_path_skill_b.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 13 | ไอคอนคุณสมบัติสาย 7 แบบ | `icons_path_trait_b.png` | 1536x1024 | magenta | 7 ชิ้น 2 แถว x 4 (ช่องสุดท้ายว่าง) |
| 14 | ไอคอนท่าไม้ตาย 6 แบบ | `icons_path_ultimate_b.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 15 | เอฟเฟกต์รับดาเมจแทนเพื่อน (Intercept) | `fx_path_intercept.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 16 | เอฟเฟกต์หนามสะท้อน | `fx_path_thorns.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 17 | เอฟเฟกต์พิษระเบิดบาน (Bloom) | `fx_path_bloom.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 18 | เอฟเฟกต์ฟันแห่งโชคชะตา (Fated Strike) | `fx_path_fated.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 19 | เอฟเฟกต์ยิงสวนตามลม (Crosswind) | `fx_path_crosswind.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |

**กฎของชีตหลายเฟรม (ข้อ 1–6, 15–19):** ช่องเท่ากันทุกช่อง เรียงเวลา ซ้าย→ขวา บน→ล่าง เอฟเฟกต์อยู่กลางช่องเดียวกันทุกเฟรม ไม่ข้ามช่อง ไม่ชนขอบ

---

### 1. ท่าไม้ตาย Gatewarden: ประตูสุดท้าย

**ไฟล์:** `fx_ult_knight_gate.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ตอนอัศวินสาย Gatewarden ใช้ท่าไม้ตาย "The Last Gate" (โล่ให้ทั้งทีม แล้วรับการโจมตีแทนทุกคน 2 รอบ) เล่นทับแนวทีมเรา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a guardian knight's ultimate "The Last Gate", a great gate of golden light raised to protect allies, palette lantern gold #E8B64C, warm amber #FFC15E, white-gold #FFF3D6. Frame 1: a thin bright golden line appears on the ground across the lower middle of the cell with a few rising sparks. Frame 2: two tall pillars of golden light rise from the ends of the line. Frame 3 (peak): a huge arched gate of translucent golden light stands complete between the pillars, its arch lined with small glowing lantern shapes, a dazzling white-gold flash at its centre. Frame 4: the gate glows steady and a wide dome-shaped shimmering shield of gold light spreads out from it. Frame 5: the gate's outline pulses and small hexagonal shield-plate sparkles drift off it. Frame 6: the gate fades to a faint golden outline with a few drifting motes, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** 6 ช่องเท่ากัน · เฟรม 3 เห็นซุ้มประตูแสงทองเต็มชัด · พื้นดำสนิท ถ้าไม่ผ่านให้สร้างใหม่

### 2. ท่าไม้ตาย Thornoath: ชดใช้ด้วยหนาม

**ไฟล์:** `fx_ult_knight_thorn.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ท่าไม้ตาย "Debt Repaid in Thorns" (ตีศัตรูทุกตัว แรงตามดาเมจที่อัศวินรับมา) เล่นทับแนวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a vengeful knight's ultimate "Debt Repaid in Thorns", glowing crimson thorn vines erupt from the ground and pierce, palette crimson #B8323F, hot red #FF5A4E, pale rose-gold highlights #FFD9A8 (no pink). Frame 1: thin glowing crimson cracks spread across the ground at the bottom of the cell. Frame 2: sharp thorny vines start bursting up from the cracks. Frame 3 (peak): a dense burst of tall jagged thorn spikes of crimson light shoots up across the whole width, with a bright flash at their tips. Frame 4: the spikes stand at full height, small red shards and glowing thorn splinters flying outward. Frame 5: the thorns crack and break into falling crimson fragments. Frame 6: only faint glowing thorn stubs and a few red embers remain, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เฟรม 3 หนามแสงแดงพุ่งขึ้นเต็มความกว้าง · สีแดงเข้ม ไม่เป็นชมพู · พื้นดำสนิท

### 3. ท่าไม้ตาย Bloodroar: พายุผ่าจันทร์

**ไฟล์:** `fx_ult_warrior_blood.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ท่าไม้ตาย "Moonsplitter Rampage" (ฟันวน 3 ระลอกใส่ศัตรูทุกตัว) เล่นทับแนวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a berserker warrior's ultimate "Moonsplitter Rampage", three spinning crescent slashes of blood-red light, palette blood red #C8102E, ember orange #FF7A3D, white-hot #FFF3D6. Frame 1: a faint red crescent-moon glow at the top of the cell. Frame 2: the first huge horizontal crescent slash sweeps across the cell, bright red with a white-hot edge. Frame 3: a second crescent slash crosses the first diagonally, red sparks flying. Frame 4 (peak): a third giant crescent slash splits a glowing crescent moon shape in half at the centre, with a big red-and-white burst. Frame 5: the three slash trails linger as fading red arcs with flying red embers. Frame 6: only faint red streaks and a few embers, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เห็นรอยฟันจันทร์เสี้ยว 3 รอยชัดเจน · เฟรม 4 พระจันทร์เสี้ยวถูกผ่า · พื้นดำสนิท

### 4. ท่าไม้ตาย Fateblade: พิพากษาหกหน้า

**ไฟล์:** `fx_ult_warrior_fate.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ท่าไม้ตาย "Six-Faced Judgment" (ฟัน 6 ครั้งใส่ศัตรูที่แกร่งที่สุด ทุกครั้งเป็นฟันแห่งโชคชะตา) เล่นทับศัตรูเป้าหมาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a fate-cutting swordsman's ultimate "Six-Faced Judgment", six golden sword slashes that form the six-pip face of a die, palette fate gold #E8C547, pale gold #FFF0B0, silver-white #F4F4FF, with thin violet thread accents #8E7CFF. Frame 1: a faint golden square outline of a die face appears at the centre, with thin glowing violet threads crossing it. Frame 2: two straight golden slashes cut across it, leaving two round glowing pip marks. Frame 3: two more slashes, four round glowing pips now. Frame 4 (peak): the last two slashes, all six round glowing pips in two columns of three blaze white-gold, the violet threads snapping apart with a bright flash. Frame 5: the die face of six pips bursts outward into golden shards. Frame 6: fading gold sparks and broken thread wisps, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เฟรม 4 ต้องเห็นจุด 6 จุด 2 คอลัมน์ x 3 แบบหน้าลูกเต๋า (ไม่ใช่ตัวเลข) · พื้นดำสนิท

### 5. ท่าไม้ตาย Bramble: เก็บเกี่ยวตางู

**ไฟล์:** `fx_ult_archer_bramble.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ท่าไม้ตาย "Snake-Eyes Harvest" (พิษศัตรูทุกตัว แล้วพิษระเบิดบาน) เล่นทับแนวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a poison archer's ultimate "Snake-Eyes Harvest", poison briars bloom into toxic flowers, palette briar green #4E8A3A, toxic lime #A8E05A, pale yellow-green #E8FFB0. Frame 1: two small round glowing green pips like a snake's eyes open at the centre. Frame 2: thorny green briar vines with small arrowheads curl outward from the two pips. Frame 3: the vines cover the cell and sprout many closed glowing flower buds. Frame 4 (peak): all the buds burst open into bright toxic lime flowers releasing puffs of glowing poison spores. Frame 5: the spore puffs drift and pop into small green sparkles. Frame 6: faint green spores and withered vine outlines, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เฟรม 4 ดอกพิษบานเต็มช่อง โทนเขียวมะนาว · พื้นดำสนิท

### 6. ท่าไม้ตาย Gale: ห่าธนูหกสายลม

**ไฟล์:** `fx_ult_archer_gale.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3
**ใช้ทำอะไร:** ท่าไม้ตาย "Six-Winds Barrage" (ธนู 6 ระลอกใส่ศัตรูทุกตัว แล้วลูกสุดท้ายใส่ตัวแกร่งสุด) เล่นทับแนวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a wind archer's ultimate "Six-Winds Barrage", waves of arrows riding spiralling winds, palette sky cyan #7FD4E8, pale wind white #E8FBFF, soft teal #3FA8C0. Frame 1: a swirling cyan wind spiral gathers at the left of the cell. Frame 2: a first wave of glowing arrows with white wind trails flies to the right. Frame 3: more arrow waves on six curved wind streams fill the cell. Frame 4: the arrows rain down diagonally, white wind streaks everywhere. Frame 5 (peak): one giant glowing arrow wrapped in a cyan tornado strikes the centre with a bright burst of wind rings. Frame 6: fading wind curls and a few feathers of light, mostly dark. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เห็นธนูหลายระลอกกับสายลม · เฟรม 5 ลูกธนูยักษ์ในทอร์นาโด · พื้นดำสนิท

---

### 7. ภาพคัตอิน อัศวิน

**ไฟล์:** `portrait_knight_cutin.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว
**แนบภาพอ้างอิง:** `char_knight_t1_sheet.png` (ใน zip) + `00_style_anchor.png`
**ใช้ทำอะไร:** ภาพครึ่งตัวสไลด์เข้ามาตอนอัศวินใช้ท่าไม้ตาย (ทั้ง 2 สาย โค้ดย้อมสีประจำสายทับเอง จึงใช้แสงอุ่นกลาง ๆ)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Cut-in bust portrait of the game's knight hero, matching the attached character sprite sheet exactly in armour and colours: silver-lilac plate armour, a closed round helmet with a visor with vertical slits and a big curly red plume, a red cape, a brown leather belt with a gold buckle, a red kite shield with a gold cross-shaped ornament and gold rim, a steel longsword with a gold cross-guard. Dynamic three-quarter view, waist-up, a heroic guarding pose: the shield raised in front at chest height and the sword held high behind it ready to strike, the cape and plume blowing sideways. Neutral warm golden light rising from below, a few small warm sparkles. Strong readable silhouette, bold dark outline, rich shading, the whole figure fully inside the frame with a little empty space around it. No pink or magenta anywhere on the character (the plume and cape are red, not pink). Background pure flat magenta #FF00FF, no gradient, no shadow on the background. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** หน้าตาชุดเหมือนอัศวินในเกม · พู่และผ้าคลุมเป็นแดง ไม่ใช่ชมพู · ไม่ล้นขอบ

### 8. ภาพคัตอิน นักดาบ

**ไฟล์:** `portrait_warrior_cutin.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว
**แนบภาพอ้างอิง:** `char_warrior_t1_sheet.png` (ใน zip) + `00_style_anchor.png`
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Cut-in bust portrait of the game's warrior hero, matching the attached character sprite sheet exactly in face, hair and outfit (a young swordsman with messy brown hair, his outfit, scarf, sword and small round shield exactly as in the sheet). Dynamic three-quarter view, waist-up, an aggressive charging pose: the sword swung back over the shoulder ready for a big slash, the other arm forward, a fierce determined grin, hair and scarf whipping in the wind. Neutral warm golden light, a few small warm sparkles and flying dust. Strong readable silhouette, bold dark outline, rich shading, the whole figure fully inside the frame with a little empty space around it. No pink or magenta anywhere on the character. Background pure flat magenta #FF00FF, no gradient, no shadow on the background. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เทียบหน้า ผม ชุดกับนักดาบในเกมว่าเป็นคนเดียวกัน · ดาบไม่ล้นขอบ

### 9. ภาพคัตอิน นักธนู

**ไฟล์:** `portrait_archer_cutin.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว
**แนบภาพอ้างอิง:** `char_archer_t1_sheet.png` (ใน zip) + `00_style_anchor.png`
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Cut-in bust portrait of the game's archer hero, matching the attached character sprite sheet exactly in face, hair and outfit (the elf archer with the green hood and outfit, hair, bow and quiver exactly as in the sheet). Dynamic three-quarter view, waist-up, drawing the bow at full draw toward the viewer's side with an arrow nocked, one eye focused along the arrow, a calm confident look, hood edge and hair blown by the wind. Neutral warm golden light, a few small warm sparkles. Strong readable silhouette, bold dark outline, rich shading, the bow and arrow fully inside the frame with a little empty space around everything. No pink or magenta anywhere on the character. Background pure flat magenta #FF00FF, no gradient, no shadow on the background. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** เทียบกับนักธนูในเกม · คันธนูและลูกธนูอยู่ในกรอบครบ

---

### 10. ตราประจำสาย 6 แบบ

**ไฟล์:** `ui_path_emblems_b.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**ลำดับ:** แถวบน: gate · thorn · blood — แถวล่าง: fate · bramble · gale
**ใช้ทำอะไร:** ตราแสดงข้างหลอดเลือดฮีโร่และบนการ์ดเลือกสาย ย่อเหลือเล็กสุดราว 32 px ต้องเรียบ หนา อ่านง่าย ให้เข้าชุดกับตราของสายเมจ/นักบวช
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Icon sheet of exactly 6 path emblems, 2 rows x 3 columns, equal cells, same size and outline weight, each centred with clear gaps. Each emblem is a round badge with a gold rim and a thick dark outline, a bold simple silhouette that stays readable at 32 pixels, minimal fine detail, strong contrast. Top row: 1) gate: a small arched castle gate with a lantern glow in the doorway, lantern gold on a dark brown face. 2) thorn: a single thorny vine curled into a ring with sharp thorns, crimson on a deep charcoal face. 3) blood: a roaring beast fang over a crescent moon, blood red and white on a deep maroon face. Bottom row: 4) fate: a sword cutting a thin thread above a die face showing six round pips, pale gold and violet thread on a deep navy face. 5) bramble: an arrowhead wrapped in a green thorny briar with a small poison drop, briar green on a dark olive face. 6) gale: a feathered arrow riding a swirl of wind, sky cyan and white on a deep teal face. No pink or magenta anywhere in the emblems. Background pure flat magenta #FF00FF, no gradient, no shadow on the background. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** ครบ 6 ตรา เรียงตามลำดับ · ย่อเหลือ 32 px ยังแยกออกจากกันได้

### 11. ไอคอนสถานะใหม่ 6 แบบ

**ไฟล์:** `ui_status_icons_paths_b.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**ลำดับ:** แถวบน: guard (รับแทน) · thorns (หนาม) · grudge (แค้นสะสม) — แถวล่าง: bloodied (เลือดเดือด) · fate (ลูกเต๋าโชคชะตา) · crosswind (ลมสวน)
**ใช้ทำอะไร:** ไอคอนเล็กเหนือหัว/ข้างหลอดเลือด บอกสถานะของสายใหม่ (ย่อเหลือราว 24 px)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Icon sheet of exactly 6 small status icons, 2 rows x 3 columns, equal cells, same size and outline weight, each centred with clear gaps, each a bold simple symbol on a small round dark badge with a coloured rim, readable at 24 pixels. Top row: 1) guard: a small kite shield with a curved arrow bending onto it, gold rim. 2) thorns: a ring of three sharp thorns, crimson rim. 3) grudge: a clenched fist with a small red flame, dark red rim. Bottom row: 4) bloodied: a single blood drop with a crack of fire inside, bright red rim. 5) fate: a small ivory die showing a single glowing gold pip, pale gold rim. 6) crosswind: two short curved wind lines crossing with a tiny arrow, cyan rim. No pink or magenta anywhere in the icons. Background pure flat magenta #FF00FF, no gradient. No text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** ครบ 6 ไอคอน เรียงตามลำดับ · ย่อเล็กแล้วยังดูออก

### 12. ไอคอนสกิลสาย 6 แบบ

**ไฟล์:** `icons_path_skill_b.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**ลำดับ:** แถวบน: gate_wall · bramble_challenge · reckless_whirl — แถวล่าง: thread_cutter · thornseed_shot · featherfall_volley
**ใช้ทำอะไร:** ไอคอนสกิลของแต่ละสาย กรอบย้อมสีประจำสาย เข้าชุดกับไอคอนสกิลสายเมจ/นักบวช
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 2 rows x 3 columns, every cell the same size, on flat #FF00FF magenta. Each cell holds one square skill icon with a bevelled frame, centred with clear empty space, same size, frame thickness and outline weight in all six, each frame bevelled metal tinted the path colour noted, around a deep navy inner background. Top row: 1) gate_wall, lantern-gold frame: a glowing wall of golden shield plates in front of a small lantern. 2) bramble_challenge, crimson frame: a sword pointing forward wrapped in a thorny red vine, a small challenge spark at its tip. 3) reckless_whirl, blood-red frame: a sword spinning in a red whirlwind circle with a few blood-red sparks. Bottom row: 4) thread_cutter, pale-gold frame: a gleaming blade slicing through a thin glowing violet thread. 5) thornseed_shot, briar-green frame: an arrow with a thorny seed for an arrowhead, trailing green poison drops. 6) featherfall_volley, sky-cyan frame: several arrows falling from above with feathers drifting on a wind curl. All glow stays inside each frame. No pink or magenta in the subjects, no text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** ครบ 6 ช่อง สีกรอบตรงสายและแยกกันชัด (ทองโคม vs ทองซีด ต้องต่างกัน)

### 13. ไอคอนคุณสมบัติสาย 7 แบบ

**ไฟล์:** `icons_path_trait_b.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 7 ชิ้น 2 แถว x 4 (ช่องขวาล่างว่าง)
**ลำดับ:** แถวบน: watchlight · kindled_guard · grudge_ledger · bloodied_fury — แถวล่าง: the_sixth_pip · briar_tipped · crosswind · (ว่าง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 2 rows x 4 columns of equal cells on flat #FF00FF magenta, with exactly 7 square passive-skill icons and the last cell (bottom right) left completely empty. Each icon has a bevelled frame tinted the path colour noted around a deep navy inner background, centred with clear empty space, same size and outline weight. Top row: 1) watchlight, lantern-gold frame: a lantern on a watchtower post with a beam of light pointing up at a small flying shape. 2) kindled_guard, lantern-gold frame: a shield with a small flame burning at its centre, an incoming strike breaking against it. 3) grudge_ledger, crimson frame: an open dark book with red thorny tally marks (no letters) and a small flame. 4) bloodied_fury, blood-red frame: a cracked helmet with glowing red eyes and rising red steam. Bottom row: 5) the_sixth_pip, pale-gold frame: an ivory die with its sixth pip glowing brightly gold. 6) briar_tipped, briar-green frame: an arrowhead wrapped in briar dripping green poison. 7) crosswind, sky-cyan frame: an arrow turning back against a crossing gust of wind. 8) empty. No pink or magenta in the subjects, no text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** มี 7 ไอคอน ช่องขวาล่างว่างจริง · หนังสือห้ามมีตัวหนังสือ

### 14. ไอคอนท่าไม้ตาย 6 แบบ

**ไฟล์:** `icons_path_ultimate_b.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**ลำดับ:** แถวบน: the_last_gate · debt_repaid_in_thorns · moonsplitter_rampage — แถวล่าง: six_faced_judgment · snake_eyes_harvest · six_winds_barrage
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 2 rows x 3 columns of equal cells on flat #FF00FF magenta. Each cell holds one square ultimate-skill icon with an ornate gold-trimmed bevelled frame tinted the path colour noted around a deep navy inner background, a little grander than normal skill icons, centred with clear empty space, same size and outline weight. Top row: 1) the_last_gate, lantern-gold frame: a great arched gate of golden light with a lantern at its keystone. 2) debt_repaid_in_thorns, crimson frame: huge crimson thorns erupting from the ground in a burst. 3) moonsplitter_rampage, blood-red frame: a crescent moon split by three red slash marks. Bottom row: 4) six_faced_judgment, pale-gold frame: a die face of six glowing pips crossed by golden slashes. 5) snake_eyes_harvest, briar-green frame: two glowing green snake eyes above blooming poison flowers. 6) six_winds_barrage, sky-cyan frame: a giant arrow inside a cyan tornado with smaller arrows around it. All glow stays inside each frame. No pink or magenta in the subjects, no text, letters or numbers.
```
**ตรวจหลังได้ภาพ:** ครบ 6 ช่อง เรียงตามลำดับ · กรอบดูหรูกว่าไอคอนสกิลปกติ

---

### 15. เอฟเฟกต์รับดาเมจแทนเพื่อน (Intercept)

**ไฟล์:** `fx_path_intercept.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนอัศวิน Gatewarden ดึงการโจมตีมารับแทนเพื่อน เล่นที่ตัวอัศวิน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame light-effect sheet, 2 rows x 2 columns of equal cells, frames in time order, the effect centred at the same spot in every cell. Frame 1: a golden curved arrow of light swoops in from the right toward the centre. Frame 2: it hits a glowing golden kite-shield shape at the centre with a bright flash. Frame 3: a ring of golden shield sparks bursts outward. Frame 4: a fading golden shield outline with a few motes. Palette lantern gold and white-gold. Light only, pure solid black background, nothing else. No text, letters or numbers.
```

### 16. เอฟเฟกต์หนามสะท้อน (Thorns)

**ไฟล์:** `fx_path_thorns.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนศัตรูตีอัศวิน Thornoath แล้วโดนหนามสะท้อน เล่นที่ตัวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame light-effect sheet, 2 rows x 2 columns of equal cells, frames in time order, the effect centred at the same spot in every cell. Frame 1: a small crimson spark. Frame 2: a burst of sharp crimson thorn spikes stabbing outward in a star shape. Frame 3: the thorns at full length with red shards flying. Frame 4: fading thorn splinters and red embers. Palette crimson and hot red with pale gold highlights, no pink. Light only, pure solid black background, nothing else. No text, letters or numbers.
```

### 17. เอฟเฟกต์พิษระเบิดบาน (Bloom)

**ไฟล์:** `fx_path_bloom.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนพิษของนักธนู Bramble ระเบิดบานบนตัวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame light-effect sheet, 2 rows x 2 columns of equal cells, frames in time order, the effect centred at the same spot in every cell. Frame 1: a closed glowing green flower bud. Frame 2: the bud bursts open into a bright toxic lime flower with thorny petals. Frame 3: a puff of glowing poison spores explodes outward from the flower. Frame 4: fading green spores drifting. Palette briar green, toxic lime and pale yellow-green. Light only, pure solid black background, nothing else. No text, letters or numbers.
```

### 18. เอฟเฟกต์ฟันแห่งโชคชะตา (Fated Strike)

**ไฟล์:** `fx_path_fated.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนนักดาบ Fateblade ฟันครบลูกเต๋า 6 หน้า (ฟันแห่งโชคชะตา) เล่นที่ตัวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame light-effect sheet, 2 rows x 2 columns of equal cells, frames in time order, the effect centred at the same spot in every cell. Frame 1: a thin glowing violet thread stretched across the centre with a small golden die-pip glow. Frame 2: a bright golden diagonal slash cuts the thread with a white flash. Frame 3: the two thread ends snap away and six small round golden pips burst outward in a ring. Frame 4: fading gold sparks and thread wisps. Palette fate gold, pale gold, silver-white, thin violet. Light only, pure solid black background, nothing else. No text, letters or numbers.
```

### 19. เอฟเฟกต์ยิงสวนตามลม (Crosswind)

**ไฟล์:** `fx_path_crosswind.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนนักธนู Gale ยิงสวนศัตรูที่ตีเพื่อนแถวหลัง เล่นที่ตัวศัตรู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame light-effect sheet, 2 rows x 2 columns of equal cells, frames in time order, the effect centred at the same spot in every cell. Frame 1: a curl of cyan wind sweeps in from the left. Frame 2: a glowing arrow rides the wind curl and strikes the centre with a small burst. Frame 3: wind rings spread out from the impact with a few feathers of light. Frame 4: fading wind wisps. Palette sky cyan, pale wind white and soft teal. Light only, pure solid black background, nothing else. No text, letters or numbers.
```

---

## สำหรับติดตั้ง (manifest)

บรรทัดที่ต้องใส่ใน `raw/26_paths_b/manifest.csv` (รูปแบบเดียวกับ `raw/16_paths` และ `raw/18_skill_icons`; ไฟล์จริงขึ้นบรรทัดแรกด้วย BOM เหมือนชุดอื่น) แล้วรัน `npm run assets` ตามขั้นตอนใน `docs/HANDOFF.md` โค้ดฝั่งเกมรอ id เหล่านี้อยู่แล้ว ภาพเข้าแล้วสลับเองโดยไม่ต้องแก้โค้ด

```csv
pack,prompt_id,title_th,save_as,gen_size,background,slice,final_size,prompt_file
26_paths_b,P01-fx_ult_knight_gate,ข้อ 1: ท่าไม้ตาย Gatewarden ประตูสุดท้าย (6 เฟรม),fx_ult_knight_gate.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#1
26_paths_b,P02-fx_ult_knight_thorn,ข้อ 2: ท่าไม้ตาย Thornoath ชดใช้ด้วยหนาม (6 เฟรม),fx_ult_knight_thorn.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#2
26_paths_b,P03-fx_ult_warrior_blood,ข้อ 3: ท่าไม้ตาย Bloodroar พายุผ่าจันทร์ (6 เฟรม),fx_ult_warrior_blood.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#3
26_paths_b,P04-fx_ult_warrior_fate,ข้อ 4: ท่าไม้ตาย Fateblade พิพากษาหกหน้า (6 เฟรม),fx_ult_warrior_fate.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#4
26_paths_b,P05-fx_ult_archer_bramble,ข้อ 5: ท่าไม้ตาย Bramble เก็บเกี่ยวตางู (6 เฟรม),fx_ult_archer_bramble.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#5
26_paths_b,P06-fx_ult_archer_gale,ข้อ 6: ท่าไม้ตาย Gale ห่าธนูหกสายลม (6 เฟรม),fx_ult_archer_gale.png,1536x1024,black,slice 3x2,384x384 per frame,docs/ART_REQUEST_26.md#6
26_paths_b,P07-portrait_knight_cutin,ข้อ 7: ภาพคัตอินอัศวิน,portrait_knight_cutin.png,1024x1024,magenta,single image,768x768,docs/ART_REQUEST_26.md#7
26_paths_b,P08-portrait_warrior_cutin,ข้อ 8: ภาพคัตอินนักดาบ,portrait_warrior_cutin.png,1024x1024,magenta,single image,768x768,docs/ART_REQUEST_26.md#8
26_paths_b,P09-portrait_archer_cutin,ข้อ 9: ภาพคัตอินนักธนู,portrait_archer_cutin.png,1024x1024,magenta,single image,768x768,docs/ART_REQUEST_26.md#9
26_paths_b,P10-ui_path_emblems_b,ข้อ 10: ตราประจำสาย 6 แบบ,ui_path_emblems_b.png,1536x1024,magenta,"slice 3x2: path_emblem_gate, path_emblem_thorn, path_emblem_blood, path_emblem_fate, path_emblem_bramble, path_emblem_gale",128x128 each,docs/ART_REQUEST_26.md#10
26_paths_b,P11-ui_status_icons_paths_b,ข้อ 11: ไอคอนสถานะใหม่ 6 แบบ,ui_status_icons_paths_b.png,1536x1024,magenta,"slice 3x2: status_guard, status_thorns, status_grudge, status_bloodied, status_fate, status_crosswind",128x128 each,docs/ART_REQUEST_26.md#11
26_paths_b,P12-icons_path_skill_b,ข้อ 12: ไอคอนสกิลสาย 6 แบบ,icons_path_skill_b.png,1536x1024,magenta,"slice 3x2: icon_path_gate_wall, icon_path_bramble_challenge, icon_path_reckless_whirl, icon_path_thread_cutter, icon_path_thornseed_shot, icon_path_featherfall_volley",128x128 each,docs/ART_REQUEST_26.md#12
26_paths_b,P13-icons_path_trait_b,ข้อ 13: ไอคอนคุณสมบัติสาย 7 แบบ,icons_path_trait_b.png,1536x1024,magenta,"slice 4x2 used 7: icon_trait_watchlight, icon_trait_kindled_guard, icon_trait_grudge_ledger, icon_trait_bloodied_fury, icon_trait_the_sixth_pip, icon_trait_briar_tipped, icon_trait_crosswind",128x128 each,docs/ART_REQUEST_26.md#13
26_paths_b,P14-icons_path_ultimate_b,ข้อ 14: ไอคอนท่าไม้ตาย 6 แบบ,icons_path_ultimate_b.png,1536x1024,magenta,"slice 3x2: icon_ult_the_last_gate, icon_ult_debt_repaid_in_thorns, icon_ult_moonsplitter_rampage, icon_ult_six_faced_judgment, icon_ult_snake_eyes_harvest, icon_ult_six_winds_barrage",128x128 each,docs/ART_REQUEST_26.md#14
26_paths_b,P15-fx_path_intercept,ข้อ 15: เอฟเฟกต์ Intercept (4 เฟรม),fx_path_intercept.png,1536x1024,black,slice 2x2,384x384 per frame,docs/ART_REQUEST_26.md#15
26_paths_b,P16-fx_path_thorns,ข้อ 16: เอฟเฟกต์หนามสะท้อน (4 เฟรม),fx_path_thorns.png,1536x1024,black,slice 2x2,384x384 per frame,docs/ART_REQUEST_26.md#16
26_paths_b,P17-fx_path_bloom,ข้อ 17: เอฟเฟกต์พิษระเบิดบาน (4 เฟรม),fx_path_bloom.png,1536x1024,black,slice 2x2,384x384 per frame,docs/ART_REQUEST_26.md#17
26_paths_b,P18-fx_path_fated,ข้อ 18: เอฟเฟกต์ฟันแห่งโชคชะตา (4 เฟรม),fx_path_fated.png,1536x1024,black,slice 2x2,384x384 per frame,docs/ART_REQUEST_26.md#18
26_paths_b,P19-fx_path_crosswind,ข้อ 19: เอฟเฟกต์ยิงสวนตามลม (4 เฟรม),fx_path_crosswind.png,1536x1024,black,slice 2x2,384x384 per frame,docs/ART_REQUEST_26.md#19
```

**id ที่โค้ดคาดหวัง (ต้องตรงเป๊ะ)**
- ท่าไม้ตาย: `fx_ult_<class>_<key>` เฟรม `_0.._5` → `fx_ult_knight_gate`, `fx_ult_knight_thorn`, `fx_ult_warrior_blood`, `fx_ult_warrior_fate`, `fx_ult_archer_bramble`, `fx_ult_archer_gale`
- คัตอิน: `portrait_knight_cutin`, `portrait_warrior_cutin`, `portrait_archer_cutin`
- ตรา: `path_emblem_<key>` โดย key = `gate thorn blood fate bramble gale`
- ไอคอนสถานะ: `status_guard`, `status_thorns`, `status_grudge`, `status_bloodied`, `status_fate`, `status_crosswind`
- ไอคอนสกิล `icon_path_<skillId>` · คุณสมบัติ `icon_trait_<traitId>` · ท่าไม้ตาย `icon_ult_<ultimateId>` (id ตาม `paths.json`)
- เอฟเฟกต์เล็ก: `fx_path_intercept_0.._3`, `fx_path_thorns_*`, `fx_path_bloom_*`, `fx_path_fated_*`, `fx_path_crosswind_*`

**ชีตคุณสมบัติ 7 ชิ้น (ข้อ 13) บนกริด 4x2:** ใช้ `slice 4x2 used 7: ...` ตัวตัดชีต (`sliceGrid` ใน `tools/assets/slice.ts`) รองรับจำนวนชิ้นน้อยกว่าช่อง: ต้องมีภาพครบ 7 ช่องแรก (ซ้าย→ขวา บน→ล่าง) ถ้ามีช่องไหนใน 7 ช่องว่างจะรายงานพลาด และถ้ามีภาพหลุดเข้าช่องที่ 8 (ขวาล่าง) ก็รายงานพลาดเช่นกัน ดังนั้นช่องสุดท้ายต้องว่างจริง จำนวนชื่อใน manifest ต้องเท่ากับเลขหลัง `used` (ตรวจตอนอ่าน manifest)
