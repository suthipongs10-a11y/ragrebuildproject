# คำสั่งสร้างภาพชุดที่ 11 — ปุ่มและ UI (20 ข้อ)

ร่างโดย Forge (งาน D07) จากรายการที่กำหนดไว้ ตรวจเลขข้อและชื่อไฟล์แล้ว

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/11_ui_polish/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง) · scene = ภาพฉากเต็ม
**ห้ามมีตัวหนังสือ:** ปุ่ม ป้าย และกรอบทุกชิ้นต้องว่าง ไม่มีตัวอักษรหรือตัวเลข เกมวางข้อความเองทั้งไทยและอังกฤษ ถ้าภาพมีตัวหนังสือติดมาให้สร้างใหม่
**ระวังแสงชมพู:** ชิ้นที่อยู่บนพื้น magenta ต้องไม่มีแสงเรืองหรือเงาสีชมพูรอบชิ้น
**ลำดับที่แนะนำ:** ข้อ 1 → 5 → 3 → 10 → 9 ก่อน (เห็นผลในเกมชัดสุด) แล้วค่อยทำที่เหลือ
**เคล็ดลับ:** ข้อ 12 ให้แนบ `raw/10_summons_arts/summon_small_sheet.png` เป็นภาพอ้างอิงเพิ่ม หน้าตาผู้ช่วยจะตรงกับในเกม

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ปุ่มการ์ดไอเทม 5 แบบ (ชีต) | `ui_item_buttons.png` | 1536x1024 | magenta | 15 ชิ้น 5 แถว x 3 |
| 2 | ไอคอนคำสั่ง 8 อัน | `icons_actions.png` | 1536x1024 | magenta | 8 ชิ้น 2 แถว x 4 |
| 3 | ผงหลอม 3 ชนิด (ชีต) | `icons_dust.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 4 | ป้ายตัวนับผง | `ui_dust_counter.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 5 | กรอบการ์ดไอเทมตามระดับ 5 แบบ | `ui_item_card_frames.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 6 | ช่องสวมใส่ว่าง 3 ช่อง | `ui_equip_slots.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว |
| 7 | ป้ายสถานะเปลี่ยน ขึ้น/ลง | `ui_stat_toast.png` | 1536x512 | magenta | 2 ชิ้น 1 แถว |
| 8 | แท็บตัวละครและปุ่มปิด | `ui_tabs_close.png` | 1536x512 | magenta | 4 ชิ้น 1 แถว |
| 9 | ฉากแท่นอัญเชิญ | `bg_summon_altar.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 10 | กรอบการ์ดผู้ช่วย 3 สถานะ | `ui_helper_cards.png` | 1536x1024 | magenta | 3 ชิ้น 1 แถว |
| 11 | ดาวผู้ช่วย | `ui_star_pips.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว |
| 12 | ภาพหน้าผู้ช่วยตัวเล็ก 5 ตัว | `icons_helpers_small.png` | 1536x512 | magenta | 5 ชิ้น 1 แถว |
| 13 | เอฟเฟกต์หลอมของ | `fx_smelt.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 14 | เอฟเฟกต์ยกระดับไอเทม | `fx_upgrade.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 15 | แสงลูกเต๋าทอยพิเศษ | `fx_die_promise.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 16 | ป้ายบอกประเภทของดรอป 3 แบบ | `ui_drop_badges.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว |
| 17 | ฉากหลังหน้ากระเป๋า/ตัวละคร | `bg_inventory.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 18 | ฉากหลังสมุดสะสม | `bg_codex.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 19 | ช่องสมุดสะสมและลูกศรเปลี่ยนหน้า | `ui_codex_cells.png` | 1536x512 | magenta | 5 ชิ้น 1 แถว |
| 20 | กรอบการ์ดได้ของ/ได้บัฟ | `ui_gain_card.png` | 1536x1024 | magenta | 2 ชิ้น 2 แถว x 1 |

## A. ปุ่มและไอคอน

### 1. ปุ่มการ์ดไอเทม 5 แบบ (ชีต)
**ไฟล์:** `ui_item_buttons.png` · **ใช้ทำอะไร:** ปุ่มคำสั่งบนการ์ดไอเทม 5 แบบ แบบละ 3 สถานะ (ปกติ/กด/ใช้ไม่ได้)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 15 wide buttons in 5 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. Each button is a wide rounded gold-trimmed plate about 3.5 times wider than tall, with a round socket holding an emblem at the left end and a flat empty centre where text will go. Columns: normal, pressed (darker, shifted down 1-2 px, inner shadow), disabled (desaturated grey-purple, no shine); same size and outline in all three. Rows: emerald green with a small gauntlet emblem; slate blue-grey with an open hand; gold with a coin; ember orange-red with a dark iron rim and a small crucible with a flame; royal purple with gold trim and an anvil with a star. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** นับให้ครบ 15 ปุ่ม และดูว่าแต่ละคอลัมน์ขนาดกับเส้นขอบเท่ากัน พื้นที่กลางปุ่มต้องโล่งไม่มีตัวอักษร ถ้าปุ่มชนกันหรือมีตัวอักษรหลุดมาให้สั่งใหม่

### 2. ไอคอนคำสั่ง 8 อัน
**ไฟล์:** `icons_actions.png` · **ใช้ทำอะไร:** ไอคอนคำสั่งหลักของเกม เช่น สวมใส่ ขาย หลอม อัปเกรด ย้อนกลับ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 8 icons in 2 rows and 4 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. In order, left to right, top row first: a gauntlet gripping a sword hilt; an open hand letting go of a ring; a stack of gold coins; a crucible pouring glowing metal; an anvil with a rising gold star; a glowing summoning circle with a tiny flame; a feather drifting away; a curved arrow pointing left. Each icon has a bold simple silhouette, thick dark outline, and a few strong colours so it stays readable at 48 px. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ย่อภาพเหลือราว 48 px แล้วดูว่าแต่ละอันยังดูออกว่าคืออะไร ลำดับต้องตรงตามที่สั่ง ถ้ารายละเอียดเล็กเกินจนอ่านไม่ออกให้สั่งใหม่

### 3. ผงหลอม 3 ชนิด (ชีต)
**ไฟล์:** `icons_dust.png` · **ใช้ทำอะไร:** ไอคอนผงเหล็ก ผงหนัง ผงอัญมณี ทั้งแบบหยิบมือและแบบถุงพูน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 6 icons in 2 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. Columns: iron dust (steel grey-blue metallic filings with tiny sparks), hide dust (tan and brown leather shavings with stitched scraps), gem dust (violet crystal shards and glitter). Top row: a small pinch of dust in a tiny dish. Bottom row: a heaped pouch overflowing with dust. The dish and the pouch use the same shape in every column so the six read as one family, only the dust differs. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าจานและถุงมีทรงเดียวกันทุกคอลัมน์ และสีของผงทั้งสามแยกออกจากกันชัดเจน ถ้าทรงจานหรือถุงเปลี่ยนไปในแต่ละช่องให้สั่งใหม่

### 4. ป้ายตัวนับผง
**ไฟล์:** `ui_dust_counter.png` · **ใช้ทำอะไร:** แถบแสดงจำนวนผงทั้ง 3 ชนิด เกมจะวางไอคอนและตัวเลขทับเอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single wide plate centred on the canvas, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. The plate is a dark purple horizontal bar with gold trim, seen straight-on, symmetrical, with clean rectangular outer edges. It holds three round empty sockets evenly spaced along the bar, each followed by a flat empty dark purple area where a number will be drawn. Small gold rivets sit at the left and right ends. Keep the sockets empty, with no icons inside. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าช่องกลมทั้ง 3 ว่างและห่างเท่ากัน พื้นที่ข้างช่องต้องเรียบพอสำหรับวางตัวเลข ขอบสี่เหลี่ยมต้องตรงสมมาตร ถ้ามีไอคอนหรือตัวเลขหลุดเข้ามาให้สั่งใหม่

## B. การ์ดไอเทม

### 5. กรอบการ์ดไอเทมตามระดับ 5 แบบ
**ไฟล์:** `ui_item_card_frames.png` · **ใช้ทำอะไร:** กรอบการ์ดไอเทมแต่ละระดับความหายาก ใช้ยืดแบบ nine-slice
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 6 landscape rounded-rectangle card panels in 2 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour. Order: common with iron grey trim, advanced with green vine trim, rare with blue crystal trim, legendary with gold filigree trim and small wings at the top centre, mythic with crimson and black trim and glowing ember cracks, and a plain neutral panel with dark purple fill and a thin gold line. Every panel is straight-on and symmetrical with clean rectangular outer edges. Ornaments sit only at the corners and edge centres. The middle is plain flat dark purple. All panels are empty: no letters, no numbers, no words, no watermark. On flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background.
```
**ตรวจหลังได้ภาพ:** เช็กว่าลวดลายอยู่เฉพาะมุมและกึ่งกลางขอบ ตรงกลางเรียบ และทั้ง 6 กรอบขนาดเท่ากัน ถ้าลวดลายล้ำเข้ามาตรงกลางหรือมีตัวอักษร ให้สร้างใหม่

### 6. ช่องสวมใส่ว่าง 3 ช่อง
**ไฟล์:** `ui_equip_slots.png` · **ใช้ทำอะไร:** ช่องอุปกรณ์ว่างสำหรับอาวุธ เกราะ และเครื่องประดับ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 3 square equipment slots in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour. Each slot is a dark recessed square frame in deep purple with small gold corner pieces and an inner shadow that makes it look sunk in. In the middle of each is a faint engraved silhouette, slightly darker than the frame: a sword on the left, a chest armour in the centre, a ring on the right. The silhouettes are subtle, and the slots clearly read as empty. No letters, no numbers, no words, no watermark. On flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background.
```
**ตรวจหลังได้ภาพ:** เช็กว่าเงาไอคอนจางและมืดกว่ากรอบ จนดูเป็นช่องว่าง ไม่ใช่ไอเทมจริง และทั้ง 3 ช่องเป็นสี่เหลี่ยมจัตุรัสขนาดเท่ากัน

### 7. ป้ายสถานะเปลี่ยน ขึ้น/ลง
**ไฟล์:** `ui_stat_toast.png` · **ใช้ทำอะไร:** ป้ายเด้งแจ้งค่าสถานะเพิ่มหรือลด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 2 wide rounded plates in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour. Both plates have the same shape and size, with a dark purple body. The left plate is a gain plate with a bright green and gold glowing border and a small upward arrow crest at the top centre. The right plate is a loss plate with a deep red border and a small downward arrow crest at the top centre. The glow stays inside the plate edge. The middle of each plate is a large, flat, empty dark area for lines of text. No letters, no numbers, no words, no watermark. On flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background.
```
**ตรวจหลังได้ภาพ:** เช็กว่าทั้งสองป้ายรูปทรงเหมือนกัน ต่างกันแค่สีและทิศลูกศร ตรงกลางโล่งพอใส่ข้อความ และแสงเรืองไม่เลอะพื้นแมเจนต้า

### 8. แท็บตัวละครและปุ่มปิด
**ไฟล์:** `ui_tabs_close.png` · **ใช้ทำอะไร:** แท็บเลือกตัวละคร (ไม่เลือก/เลือก) และปุ่มปิด (ปกติ/กด)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 4 square pieces in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour. First: a square portrait tab frame, unselected, in dull bronze with a flat empty dark purple centre for a portrait. Second: the same tab frame, same size and outline, selected, in bright gold with a small glow kept inside the edge. Third: a square close button with an X made of two crossed bones, normal. Fourth: the same close button pressed, darker, shifted down 1-2 px, with an inner shadow. No letters, no numbers, no words, no watermark. On flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background.
```
**ตรวจหลังได้ภาพ:** เช็กว่าแท็บทั้งสองและปุ่มทั้งสองขนาดและเส้นขอบตรงกัน กระดูกไขว้อ่านเป็นกากบาทชัด และช่องกลางแท็บโล่งสำหรับใส่รูป ถ้าสถานะกดไม่เข้มลงหรือไม่ขยับลง ให้สร้างใหม่

## C. แท่นอัญเชิญ

### 9. ฉากแท่นอัญเชิญ
**ไฟล์:** `bg_summon_altar.png` · **ใช้ทำอะไร:** พื้นหลังเต็มจอของหน้าอัญเชิญผู้ช่วย ให้การ์ดวางทับตรงกลางได้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted scene filling the whole canvas: a dim stone chamber seen straight on, with a round rune-carved altar sitting low in the centre. Three shallow bowls rest on the altar: one holds grey metal filings, one holds tan leather scraps, one holds violet crystal dust. Faint blue-white summoning light rises gently from the altar. Candles and hanging charms appear only at the far left and right edges. The middle and the upper two thirds stay dark, calm and uncluttered, just shadowed stone wall, because cards will be drawn on top. The runes are simple abstract marks. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าตรงกลางและด้านบนสองในสามมืดและโล่งจริง ถ้ามีของวางกลางภาพหรือแสงสว่างจ้าให้สร้างใหม่ และต้องไม่มีตัวอักษรในรูนหรือบนผนัง

### 10. กรอบการ์ดผู้ช่วย 3 สถานะ
**ไฟล์:** `ui_helper_cards.png` · **ใช้ทำอะไร:** กรอบการ์ดผู้ช่วยสามสถานะ คือพร้อมใช้ เป็นเจ้าของแล้ว และล็อก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 3 tall cards in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. All three cards are dark purple, straight-on, symmetrical, the same size and outline, with clean rectangular outer edges and ornaments only in the corners and edge centres. Each has an empty arched window in the upper half and a plain flat empty lower half. Left: available, silver-blue trim. Middle: owned, gold trim and three empty star sockets under the window. Right: locked, dimmed, with a chain across the window. No letters, no numbers, no words, no watermark; the windows stay empty.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าการ์ดทั้งสามใบขนาดและขอบนอกเท่ากัน และครึ่งล่างเรียบพอวางข้อความ ถ้าช่องหน้าต่างมีรูปสัตว์หรือมีตัวอักษรให้สร้างใหม่

### 11. ดาวผู้ช่วย
**ไฟล์:** `ui_star_pips.png` · **ใช้ทำอะไร:** ดาวแสดงระดับผู้ช่วย ได้แก่ ช่องว่าง ดาวเต็ม และดาวที่เพิ่งได้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 3 pieces in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. All three are chunky five-point stars of identical size and the same outline. Left: an empty star socket made of dark metal with a hollow recessed centre. Middle: a filled gold star with a soft top-left highlight. Right: the same filled gold star with a bright cream-white sparkle burst at its centre, kept inside the cell. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าดาวทั้งสามดวงใหญ่เท่ากันและมีห้าแฉกชัดเจน ถ้าประกายแสงล้นออกนอกช่องหรือกลืนกับพื้นหลังให้สร้างใหม่

### 12. ภาพหน้าผู้ช่วยตัวเล็ก 5 ตัว
**ไฟล์:** `icons_helpers_small.png` · **ใช้ทำอะไร:** ไอคอนวงกลมของผู้ช่วยห้าตัวสำหรับแถบทีมและรายการ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 5 round portrait medallions in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. Each medallion has a thin gold ring, and every creature faces right. In order: a palm-sized orange flame spirit with two coal eyes; a round grey granite puppy with moss on its ears and glowing cracks; a tiny winged sprite in a leaf dress holding a large water droplet; a slate-blue hawk with white wind streaks; a pale purple imp wearing a tiny cracked helm, with a lantern tail. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามีครบห้าตัว เรียงตามลำดับ และหันขวาทั้งหมด วงแหวนทองต้องบางและขนาดเท่ากัน ถ้าตัวใดหันซ้ายหรือสีม่วงอมชมพูของอิมป์กลืนกับพื้นหลังให้สร้างใหม่

## D. เอฟเฟกต์และป้าย

### 13. เอฟเฟกต์หลอมของ
**ไฟล์:** `fx_smelt.png` · **ใช้ทำอะไร:** เล่นแอนิเมชันตอนไอเทมถูกหลอมสลายเป็นฝุ่นแสง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 6 animation frames in 2 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, read left to right then down. Frame 1: a small object-sized glow heating to orange. Frame 2: the glow cracks. Frame 3: it breaks into glowing embers. Frame 4: the embers swirl into a tight spiral of dust. Frame 5: the dust streams upward. Frame 6: nearly empty, a few fading sparks. The effect is centred identically in every cell. On pure flat black, glowing light effect only. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าจุดศูนย์กลางของทั้ง 6 เฟรมตรงกันและไม่มีเอฟเฟกต์ล้ำข้ามช่อง ถ้าเฟรมสุดท้ายยังเต็มเกินไปให้สร้างใหม่

### 14. เอฟเฟกต์ยกระดับไอเทม
**ไฟล์:** `fx_upgrade.png` · **ใช้ทำอะไร:** เล่นแอนิเมชันตอนตีบวกหรืออัปเกรดไอเทมสำเร็จ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 6 animation frames in 2 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, read left to right then down. Frame 1: a hammer-strike flash at the centre. Frame 2: a ring of gold sparks bursting outward. Frame 3: a vertical pillar of white-gold light. Frame 4: the pillar with four-point star glints around it. Frame 5: the pillar thinning. Frame 6: a few drifting gold motes. Neutral gold-white colour so the game can tint it. On pure flat black, glowing light effect only. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าสีเป็นทองขาวกลางๆ ไม่ติดโทนสีจัด และเสาแสงอยู่กึ่งกลางทุกเฟรม ถ้ามีรูปค้อนหรือตัวอักษรโผล่มาให้สร้างใหม่

### 15. แสงลูกเต๋าทอยพิเศษ
**ไฟล์:** `fx_die_promise.png` · **ใช้ทำอะไร:** ออร่าเรืองแสงวนลูปรอบลูกเต๋าที่ทอยได้ผลพิเศษ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 6 animation frames in 2 rows and 3 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, read left to right then down. A looping pulsing aura around an empty centre: a soft ring of light with eight short rays and small orbiting sparks, the ring swelling and shrinking across the frames, frame 6 flowing back into frame 1. White-gold light so the game can tint it blue, gold or red. The centre of every frame stays empty and dark, with no die drawn. On pure flat black, glowing light effect only. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่ากลางวงว่างและมืดทุกเฟรม มีรัศมี 8 เส้นครบ และเฟรม 6 ต่อกับเฟรม 1 ได้เนียน ถ้าเฟรมกระโดดห่างกันเกินไปให้สร้างใหม่

### 16. ป้ายบอกประเภทของดรอป 3 แบบ
**ไฟล์:** `ui_drop_badges.png` · **ใช้ทำอะไร:** ป้ายกลมเล็กบอกว่าของดรอปเป็นอาวุธ เกราะ หรือเครื่องประดับ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 3 small round badges in 1 row, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour. Left: a steel-blue badge with a crossed sword emblem (weapon). Middle: a tan leather badge with a chest-plate emblem (armour). Right: a violet badge with a ring-and-gem emblem (accessory). Thick dark outline, simple bold emblem shapes that stay readable at 40 px, same size and same rim style on all three. On flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. No letters, no numbers, no words, no watermark.
```
**ตรวจหลังได้ภาพ:** ย่อภาพเหลือ 40 px แล้วดูว่าแยกดาบ เกราะ แหวนออกได้ชัด และขอบป้ายไม่มีสีชมพูปน ถ้าลายเล็กจนอ่านไม่ออกให้สร้างใหม่

## E. ฉากหลังและกรอบ

### 17. ฉากหลังหน้ากระเป๋า/ตัวละคร
**ไฟล์:** `bg_inventory.png` · **ใช้ทำอะไร:** พื้นหลังเต็มจอของหน้ากระเป๋าและตัวละคร มีแผงกับไอเทมวางทับ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted scene filling the whole 1536x1024 canvas: the inside of an adventurer's tent or wagon seen straight on. Dark patched canvas walls fill the scene. A wooden weapon rack and a small iron-banded chest stand at the far left edge. A hanging lantern sits in the top right corner, and a worn woven rug runs along the bottom edge. The whole middle area is very dark, calm and low-contrast, with soft deep purple-brown shadow and no focal detail, because panels and items will be drawn on top. Warm lantern and candle light appears only near the edges and corners. No letters, no numbers, no words, no symbols, no watermark, no characters.
```
**ตรวจหลังได้ภาพ:** ดูว่ากลางภาพมืดเรียบและไม่มีของเด่นหรือสว่างจัด ถ้ามีของวางตรงกลางหรือมีตัวหนังสือให้สร้างใหม่

### 18. ฉากหลังสมุดสะสม
**ไฟล์:** `bg_codex.png` · **ใช้ทำอะไร:** พื้นหลังหน้าสมุดสะสม เป็นหนังสือหนังเล่มใหญ่ที่เปิดอยู่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted scene filling the whole 1536x1024 canvas: an open giant leather-bound book lying on a dark wooden desk, seen from directly above. Blank aged cream parchment pages fill most of the canvas, with a faint grid of empty square outlines drawn lightly on them. A ribbon bookmark lies in the gutter, and at the corners of the desk sit a small inkwell and a single die. The pages are plain and unmarked: no writing, no letters, no numbers, no words, no symbols, no watermark. Keep the page centre soft and low-contrast so cells can be drawn on top, with the darker desk and leather edges framing the scene.
```
**ตรวจหลังได้ภาพ:** ดูว่าหน้ากระดาษว่างจริง ไม่มีตัวอักษรหรือลายคล้ายตัวอักษร และตารางจางพอไม่ชนกับช่องที่วางทับ ถ้าตารางเด่นเกินให้สร้างใหม่

### 19. ช่องสมุดสะสมและลูกศรเปลี่ยนหน้า
**ไฟล์:** `ui_codex_cells.png` · **ใช้ทำอะไร:** ช่องไอเทมที่ยังไม่พบและพบแล้ว กรอบเลือก และลูกศรเปลี่ยนหน้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 5 pieces in 1 row and 5 columns, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. Pieces in order: 1) a square cell frame for an undiscovered entry, dark purple with a faint plain round wax seal shape in the centre; 2) a square cell frame for a discovered entry, aged parchment with gold corners and a flat empty centre; 3) a bright gold square selection ring frame with an empty centre; 4) a left page-arrow shaped like a folded page corner; 5) the same arrow mirrored to point right. All pieces are empty: no letters, no numbers, no words, no question marks, no symbols, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าครบ 5 ชิ้น เรียงตามลำดับ และตราขี้ผึ้งไม่ดูเป็นตัวอักษรหรือเครื่องหมายคำถาม ลูกศรขวาต้องเป็นภาพสะท้อนของซ้าย ถ้าไม่ครบหรือมีตัวหนังสือให้สร้างใหม่

### 20. กรอบการ์ดได้ของ/ได้บัฟ
**ไฟล์:** `ui_gain_card.png` · **ใช้ทำอะไร:** การ์ดป๊อปอัปตอนได้ของหรือบัฟ พร้อมริบบิ้นคำบรรยายสั้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 2 pieces stacked in 2 rows and 1 column, evenly spaced, each centred in its own cell with clear empty space between cells, nothing touching or overlapping a neighbour, on flat #FF00FF magenta, no pink or magenta in the subject, no glow or shadow bleeding onto the background. Top: a wide popup card frame, dark purple with gold trim, straight-on and symmetrical with clean rectangular outer edges, a round empty socket at the left for an icon, a flat empty area at the right for two lines of text, and small gold sparkle ornaments at the corners only. Bottom: a narrower ribbon banner plate in the same dark purple and gold style with a flat empty centre for a short caption. Both pieces are empty: no letters, no numbers, no words, no symbols, no watermark.
```
**ตรวจหลังได้ภาพ:** ดูว่าขอบเป็นสี่เหลี่ยมตรงและสมมาตร ลวดลายอยู่แค่มุมกับกลางขอบ เพื่อยืดแบบ nine-slice ได้ และพื้นที่ใส่ข้อความต้องเรียบ ถ้าขอบเอียงหรือมีตัวอักษรให้สร้างใหม่
