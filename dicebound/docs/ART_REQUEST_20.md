# คำสั่งสร้างภาพชุดที่ 20 — ภาพเมนู: การ์ดแมพ ตราแมพ กุญแจล็อก กรอบแผง (8 ข้อ)

ร่างโดย Forge (งาน D20)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/20_menu/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · scene = ภาพเต็ม
**ห้ามมีตัวหนังสือ** ในทุกภาพ

**ใช้ที่ไหน:** หน้าเลือกแมพ/ตั้งค่ารัน — การ์ดแมพถนนเก่ากับแมพลมจะมีภาพและตราเหมือนแมพน้ำแข็ง/น้ำท่วม · หุบเถ้าอเวจีเตรียมไว้สำหรับแมพใหม่ · กุญแจล็อกใช้ทุกจุดที่ยังปลดไม่ได้ · กรอบแผงใช้เป็นพื้นการ์ดและแผงเมนู
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ภาพสำรองที่วาดด้วยโค้ดไปก่อน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | การ์ดแมพถนนเก่า | `bg_classic_map_card.png` | 1024x1024 | scene | ภาพเดี่ยว |
| 2 | ตราแมพถนนเก่า | `ui_classic_emblem.png` | 1024x1024 → 256 | magenta | ภาพเดี่ยว |
| 3 | การ์ดแมพลม | `bg_gale_map_card.png` | 1024x1024 | scene | ภาพเดี่ยว |
| 4 | ตราแมพลม | `ui_gale_emblem.png` | 1024x1024 → 256 | magenta | ภาพเดี่ยว |
| 5 | การ์ดหุบเถ้าอเวจี | `bg_ashen_map_card.png` | 1024x1024 | scene | ภาพเดี่ยว |
| 6 | ตราหุบเถ้าอเวจี | `ui_ashen_emblem.png` | 1024x1024 → 256 | magenta | ภาพเดี่ยว |
| 7 | ไอคอนกุญแจล็อก | `ui_lock_badge.png` | 1024x1024 → 256 | magenta | ภาพเดี่ยว |
| 8 | กรอบแผงเมนู (ยืดได้) | `ui_panel_plate.png` | 1024x1024 → 512 | magenta | ภาพเดี่ยว (9-slice) |

---

### 1. การ์ดแผนที่ถนนเก่า (The Old Road)
**ไฟล์:** `raw/20_menu/bg_classic_map_card.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นภาพการ์ดของด่านแรก "The Old Road" บนหน้าเลือกแมพ ให้ความรู้สึกเหมือนบ้าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square postcard view of The Old Road, an inviting home realm, full painted scene edge to edge. Green patchwork farmland in light and dark squares, trimmed hedgerows, and a winding cobbled road in warm tan stone running from the foreground to a crossroads. At the crossroads stands a giant weathered grey stone six-sided die monument with deep carved round pips, mossy at the base, with a few wildflowers around it. In the middle distance sits a small village of thatched roofs and timber walls, chimneys sending up soft smoke. Warm late-afternoon sky in peach, gold and soft blue with a few cream clouds and long gentle shadows. No characters. Composition centred with the die monument as the clear focal point, readable when shown small, strong value contrast between dark hedges and bright fields. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าลูกเต๋าหินอยู่กลางภาพและเห็นชัดแม้ย่อเล็ก และภาพเต็มขอบโดยไม่มีตัวละคร ถ้าลูกเต๋าเล็กจมไปกับฉากหรือภาพมืดทึบ ให้สร้างใหม่

### 2. ตราแผนที่ถนนเก่า
**ไฟล์:** `raw/20_menu/ui_classic_emblem.png` · **ผืนผ้าใบ:** 1024x1024 (ใช้จริง 256x256) · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นตราประจำด่าน The Old Road ที่วางบนการ์ดแผนที่และหน้าเลือกด่าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single emblem centred on flat #FF00FF magenta, with clear empty space all around it. A round bronze crest with a bevelled rim, framed by a laurel of golden wheat ears curving up both sides. In the middle sits a carved grey stone die seen at a slight angle, its front face showing five round pips in a clean X pattern. Behind the crest, a small wooden signpost arrow pokes out at the upper right, kept simple. Perfectly symmetrical, bold shapes, thick dark outline around every part, warm bronze, wheat gold and stone grey colours. No pink or magenta anywhere inside the subject, and any glow stays inside the outline and never bleeds onto the magenta. Readable at small size. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าไม่มีสีชมพูหรือม่วงแดงเล็ดลอดเข้าไปในตรา ขอบเรียบคมแยกจากพื้น magenta ได้ และเห็นลูกเต๋า 5 แต้มชัดเมื่อย่อเล็ก ถ้าขอบเป็นสีชมพูหรือพื้นไม่เรียบ ให้สร้างใหม่

### 3. การ์ดแผนที่เกลโร้ด (Gale Road)
**ไฟล์:** `raw/20_menu/bg_gale_map_card.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นภาพการ์ดของด่าน "Gale Road" บนหน้าเลือกแมพ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square postcard view of Gale Road, full painted scene edge to edge. Windswept golden grass plains on top of tall rocky cliffs, the grass bending in one direction. Two spinning wooden windmills with cream sails stand on the plain, the larger one centred. Colourful red, yellow and teal kites tug on taut strings tied to wooden stakes in the grass. Pale curling streaks of wind sweep across a bright blue sky with fast stretched white clouds, giving a strong feeling of motion. No characters. Composition centred on the big windmill, readable when shown small, strong value contrast between the dark cliff face, golden grass and bright sky. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่ากังหันลมหลักอยู่กลางภาพ อ่านออกเมื่อย่อเล็ก และเห็นความรู้สึกเคลื่อนไหวจากลมและว่าว ถ้าภาพนิ่งหรือสีจืดจนว่าวกลืนกับท้องฟ้า ให้สร้างใหม่

### 4. ตราเกลโร้ด
**ไฟล์:** `raw/20_menu/ui_gale_emblem.png` · **ผืนผ้าใบ:** 1024x1024 (ใช้จริง 256x256) · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นตราประจำด่าน Gale Road ที่วางบนการ์ดแผนที่และหน้าเลือกด่าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single emblem centred on flat #FF00FF magenta, with clear empty space all around it. A sky-blue rounded crest with a bevelled silver rim. Inside it, a bold spiral of pale teal wind curls around a white feather and a small diamond-shaped kite with a short tail, the feather and kite clearly separate from the spiral. Thick dark outline around every shape, simple bold forms, colours of sky blue, pale teal, white and silver. No pink or magenta anywhere inside the subject, and any glow stays inside the outline and never bleeds onto the magenta. Readable at small size. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าไม่มีสีชมพูเล็ดลอดเข้าตรา ขอบคมแยกจากพื้น magenta ได้ และเห็นขนนกกับว่าวแยกจากเกลียวลมชัดเมื่อย่อเล็ก ถ้าเกลียวลมกลืนกับพื้นตราหรือมีสีชมพูปน ให้สร้างใหม่

### 5. การ์ดแผนที่แอชเชนอะบิส (Ashen Abyss)
**ไฟล์:** `raw/20_menu/bg_ashen_map_card.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นภาพการ์ดของด่านลับสุดท้าย "Ashen Abyss" บนหน้าเลือกแมพ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square postcard view of Ashen Abyss, the hidden final realm, full painted scene edge to edge. A vast dark chasm of coal-black rock with glowing ember cracks in the walls. Deep orange glow rises from the bottom centre, fading to dark red toward the edges. Drifting grey ash flakes fill the air, and faint teal soulfire flickers in small wisps far down in the depths. A crumbling stone bridge made of giant die blocks with worn carved pips spans the chasm in the centre, a few blocks broken and falling away. No characters. Ominous and a little mysterious but still readable, composition centred on the bridge, readable when shown small, strong value contrast between black rock and the bright orange glow. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าสะพานบล็อกลูกเต๋าอยู่กลางภาพและแยกจากหินดำได้ด้วยแสงส้ม ภาพมืดแต่ยังอ่านรายละเอียดได้เมื่อย่อเล็ก ถ้าดำทึบจนมองไม่เห็นสะพานหรือสว่างจนหมดความน่ากลัว ให้สร้างใหม่

### 6. ตราแอชเชนอะบิส
**ไฟล์:** `raw/20_menu/ui_ashen_emblem.png` · **ผืนผ้าใบ:** 1024x1024 (ใช้จริง 256x256) · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นตราประจำด่านลับ Ashen Abyss ที่วางบนการ์ดแผนที่และหน้าเลือกด่าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single emblem centred on flat #FF00FF magenta, with clear empty space all around it. A dark ash-grey rounded crest with a bevelled rim edged in glowing orange. In the middle sits a cracked black obsidian die with glowing ember-orange pips and thin orange cracks. Above the die rests a jagged iron crown with sharp points, set with small teal soulfire gems. Thick dark outline around every part, bold simple shapes, colours of obsidian black, ash grey, ember orange, iron and teal. No pink or magenta anywhere inside the subject, and the orange glow stays inside the outline and never bleeds onto the magenta. Readable at small size. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าแสงส้มไม่เล็ดลอดออกนอกขอบไปบนพื้น magenta ไม่มีสีชมพูในตรา และเห็นลูกเต๋าดำกับมงกุฎชัดเมื่อย่อเล็ก ถ้าลูกเต๋าดำกลืนกับพื้นตราเทาเข้ม ให้สร้างใหม่

### 7. ไอคอนล็อก
**ไฟล์:** `raw/20_menu/ui_lock_badge.png` · **ผืนผ้าใบ:** 1024x1024 (ใช้จริง 256x256) · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นไอคอนล็อกรวมที่วางทับการ์ดแผนที่ ระดับความยาก และตัวนำทีมที่ยังไม่ปลดล็อก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single lock icon centred on flat #FF00FF magenta, with clear empty space all around it. A chunky iron padlock with a thick curved shackle and a bold gold rim around the body. The keyhole is a single round die pip, a plain dark circle, centred on the lock face. A short heavy iron chain is draped behind the padlock in a loose U shape, with only a few big links. Very simple, bold, oversized shapes, thick dark outline, dark steel grey and gold colours with one bright highlight at the top left. No pink or magenta anywhere inside the subject, and any glow stays inside the outline and never bleeds onto the magenta. Must read clearly at 48 pixels. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ย่อภาพเหลือ 48 พิกเซลแล้วต้องยังเห็นเป็นแม่กุญแจพร้อมรูกุญแจกลมชัดเจน และไม่มีสีชมพูที่ขอบ ถ้าโซ่ละเอียดเกินจนรกหรือรูกุญแจไม่ชัด ให้สร้างใหม่

### 8. แผ่นกรอบแผงเมนู (9-slice)
**ไฟล์:** `raw/20_menu/ui_panel_plate.png` · **ผืนผ้าใบ:** 1024x1024 (ใช้จริง 512x512, 9-slice) · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** เป็นกรอบแผงแบบ 9-slice สำหรับการ์ดเมนูและส่วนต่างๆ ในหน้าตั้งค่าก่อนเริ่มเกม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A flat front-on rectangular storybook panel centred on flat #FF00FF magenta, filling most of the canvas with a clear empty magenta margin around it. A dark warm brown wood frame of uniform width, about 80 pixels on all four sides, with a gold corner cap at each of the four corners, each cap holding one small round die-pip stud. The frame is otherwise plain wood with straight edges and no decoration along the middle of any edge, so it can stretch. The centre is a plain flat deep indigo parchment with only very faint even texture. Perfectly symmetrical, thick dark outline around the outer edge. No pink or magenta anywhere inside the subject, and any highlights stay inside the outline. Bold shapes, readable at small size. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าขอบตรงเป๊ะ มุมทั้งสี่เหมือนกัน ความกว้างกรอบเท่ากันทั้งสี่ด้าน และกลางแต่ละด้านเป็นไม้เรียบไม่มีลายหรือหมุด เพื่อให้ยืดแล้วไม่เพี้ยน ถ้ามุมไม่เหมือนกัน กรอบเอียง หรือมีลายกลางขอบ ให้สร้างใหม่
