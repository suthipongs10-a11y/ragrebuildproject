# คำสั่งสร้างภาพชุดที่ 08 — Rarity (18 ภาพ)

ชุดนี้คือภาพของระบบความหายาก (rarity) และการเลื่อนระดับ: ตัวละครระดับ **Legendary (t4)** และ **Mythic (t5)** ของฮีโร่ทั้ง 5 อาชีพ, เอฟเฟกต์ปีกเมื่อเลเวลอัป, เอฟเฟกต์การปลุกพลัง (Awakening) และออร่าพื้นสี 4 ระดับความหายาก

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางใน ChatGPT image generator แล้วแนบภาพอ้างอิงตามที่ระบุในแต่ละข้อ
- ตัวละคร (ข้อ 1–10): แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ และแนบ **ชีต t3 ของตัวนั้น** (`raw/01_characters/char_<อาชีพ>_t3_sheet.png`) เป็นภาพอ้างอิงที่สอง เพื่อให้หน้า ผม รูปร่าง และสีประจำตัวตรงกับของเดิม
- เอฟเฟกต์ (ข้อ 11–18): แนบ `raw/00_style_anchor.png` เท่านั้น (ไม่มีชีตเดิมให้อ้างอิง)

**บันทึกไฟล์ที่:** `raw/08_rarity/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ (ไม่งั้นสคริปต์ asset จับคู่ไม่เจอ)

**ลำดับความสำคัญ:** 1 = ตัวละคร t4/t5 (ใช้ตอนเลื่อนระดับ) · 2 = เอฟเฟกต์และออร่า (ทำให้ระบบ rarity ดูครบ)

**หมายเหตุสำคัญ**
- ชุดนี้ **ไม่มีชีตท่าเดิน** สำหรับ t4/t5 เพราะชุด 07 มีท่าเดินของฮีโร่เฉพาะ t1 เท่านั้น (`char_*_t1_walk.png`) ไม่มีของ t2/t3 จึงไม่มีตัวเทียบให้ใช้
- อาชีพใช้ id ตาม `raw/01_characters/manifest.csv` คือ warrior, knight, archer, mage, cleric (ชื่อในเกมเดิมที่ผู้ใช้เรียกว่า blademaster / bulwark / hexweaver / healer คือตำแหน่งในระบบ spire ตาม `docs/SPIRE_DESIGN.md`)
- ออร่า Mythic เป็นสีแดง ส่วนออร่า Legendary เป็นสีทอง ให้ตรงกับสีประจำระดับ ไม่ใช้ชื่อเกมอื่นหรือศิลปินอื่นอ้างอิงในคำสั่งใดๆ ทั้งสิ้น

## ตารางสรุป

| ข้อ | ลำดับ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง |
|---|---|---|---|---|---|
| 1 | 1 | นักดาบ ★4 Legendary — ชีตท่าทาง 4 ท่า | `char_warrior_t4_sheet.png` | 1536x1024 | alpha |
| 2 | 1 | อัศวิน ★4 Legendary — ชีตท่าทาง 4 ท่า | `char_knight_t4_sheet.png` | 1536x1024 | alpha |
| 3 | 1 | นักธนู ★4 Legendary — ชีตท่าทาง 4 ท่า | `char_archer_t4_sheet.png` | 1536x1024 | alpha |
| 4 | 1 | จอมเวท ★4 Legendary — ชีตท่าทาง 4 ท่า | `char_mage_t4_sheet.png` | 1536x1024 | alpha |
| 5 | 1 | นักบวช ★4 Legendary — ชีตท่าทาง 4 ท่า | `char_cleric_t4_sheet.png` | 1536x1024 | alpha |
| 6 | 1 | นักดาบ ★5 Mythic — ชีตท่าทาง 4 ท่า | `char_warrior_t5_sheet.png` | 1536x1024 | alpha |
| 7 | 1 | อัศวิน ★5 Mythic — ชีตท่าทาง 4 ท่า | `char_knight_t5_sheet.png` | 1536x1024 | alpha |
| 8 | 1 | นักธนู ★5 Mythic — ชีตท่าทาง 4 ท่า | `char_archer_t5_sheet.png` | 1536x1024 | alpha |
| 9 | 1 | จอมเวท ★5 Mythic — ชีตท่าทาง 4 ท่า | `char_mage_t5_sheet.png` | 1536x1024 | alpha |
| 10 | 1 | นักบวช ★5 Mythic — ชีตท่าทาง 4 ท่า | `char_cleric_t5_sheet.png` | 1536x1024 | alpha |
| 11 | 2 | เอฟเฟกต์เลเวลอัป: ปีกกางออก (6 เฟรม) | `fx_level_up_wings.png` | 1536x1024 | black |
| 12 | 2 | เอฟเฟกต์เลเวลอัป: ขนนกลอยละล่อง (4 ชิ้น) | `fx_level_up_feathers.png` | 1536x1024 | black |
| 13 | 2 | เอฟเฟกต์ปลุกพลัง: เสาแสงแดง (6 เฟรม) | `fx_awaken_pillar.png` | 1536x1024 | black |
| 14 | 2 | เอฟเฟกต์ปลุกพลัง: วงคลื่นแดง (4 เฟรม) | `fx_awaken_ring.png` | 1536x1024 | black |
| 15 | 2 | ออร่าพื้น Uncommon สีเขียว (4 เฟรม วนลูป) | `fx_aura_green.png` | 1536x1024 | black |
| 16 | 2 | ออร่าพื้น Rare สีน้ำเงิน (4 เฟรม วนลูป) | `fx_aura_blue.png` | 1536x1024 | black |
| 17 | 2 | ออร่าพื้น Legendary สีทอง (4 เฟรม วนลูป) | `fx_aura_gold.png` | 1536x1024 | black |
| 18 | 2 | ออร่าพื้น Mythic สีแดง (4 เฟรม วนลูป) | `fx_aura_red.png` | 1536x1024 | black |

## ลำดับความสำคัญ 1 (ตัวละคร t4 / t5)

ทุกชีตใช้ผังเดียวกับชีต t3 ของอาชีพนั้น: 4 ท่า เรียงซ้ายไปขวาคือ **idle, attack, hurt, victory** หันหน้าไปทางขวา ขนาดเซลล์ 256x256 บนผืนผ้าใบ 1536x1024 เหมือนชุด 01

### 1. นักดาบ ★4 Legendary

Save as: `char_warrior_t4_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_warrior_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, spiky brown hair, body type, pose order and facing exactly. Upgrade only the equipment.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, hair, body type and colour identity. Legendary upgrade of the equipment only: ornate gold-trimmed plate armour with a longer red cape embroidered in gold, a gold winged circlet on the head, the sword blade glows pale gold with a golden edge, a subtle golden light rim on the armour.
The hero faces RIGHT, in side view, holding the same sword (now glowing) and shield as in the reference.
Poses, left to right, same order as the reference sheet: idle (relaxed guard stance), attack (lunge forward with the sword, same as the reference), hurt (recoiling back, eyes squeezed shut), victory (sword raised high in one arm). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 2. อัศวิน ★4 Legendary

Save as: `char_knight_t4_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_knight_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, body type, proportions, pose order and facing exactly. Upgrade only the equipment.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, body type and colour identity. Legendary upgrade of the equipment only: full plate armour with gold trim and gold filigree, a tall gold-crested helmet with a long red plume, a heater shield with a gold cross and small gems, a red cape with a gold edge, a subtle golden light rim on the armour.
The hero faces RIGHT, in side view, holding the same sword and shield as in the reference, upgraded.
Poses, left to right, same order as the reference sheet: idle (shield raised in front), attack (shield bash forward, same as the reference), hurt (staggered back, shield lowered), victory (sword raised high). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 3. นักธนู ★4 Legendary

Save as: `char_archer_t4_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_archer_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, pointed ears, hair, body type, pose order and facing exactly. Upgrade only the equipment.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, pointed ears, hair and colour identity. Legendary upgrade of the equipment only: a green-and-gold hooded cloak with gold embroidery, a golden feather tucked in the hood, gold-trimmed leather vest and bracers, a golden longbow whose string glows pale gold, a quiver of gold-fletched arrows, a subtle golden light rim on the outfit.
The hero faces RIGHT, in side view, holding the same bow and props as in the reference, upgraded.
Poses, left to right, same order as the reference sheet: idle (bow held low), attack (drawing the bow to the back, same as the reference), hurt (recoiling, bow held up), victory (bow raised high in one arm). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 4. จอมเวท ★4 Legendary

Save as: `char_mage_t4_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_mage_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, long hair, body type, pose order and facing exactly. Upgrade only the equipment.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, long hair and colour identity. Legendary upgrade of the equipment only: a taller witch hat with a gold band, gold stars and gold trim, a purple robe with heavy gold embroidery and a gold sash, a gold-buckled belt, a staff topped with a large golden orb that glows, a subtle golden light rim on the robe.
The hero faces RIGHT, in side view, holding the same staff as in the reference, upgraded.
Poses, left to right, same order as the reference sheet: idle (staff held upright), attack (staff thrust forward to cast, same as the reference), hurt (recoiling, hat tilted), victory (staff raised high). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, robe or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 5. นักบวช ★4 Legendary

Save as: `char_cleric_t4_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_cleric_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, wavy red hair, body type, pose order and facing exactly. Upgrade only the equipment.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, wavy red hair and colour identity. Legendary upgrade of the equipment only: a white robe with heavy gold trim and a gold-edged green cross tabard, a green cape with a gold border, a flat gold halo ring behind the head, a gold-buckled belt, a golden staff topped with a large glowing golden cross, a subtle golden light rim on the robe.
The hero faces RIGHT, in side view, holding the same staff as in the reference, upgraded.
Poses, left to right, same order as the reference sheet: idle (staff held upright), attack (staff raised, same as the reference), hurt (recoiling, eyes closed), victory (staff raised high, cape flared). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 6. นักดาบ ★5 Mythic

Save as: `char_warrior_t5_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_warrior_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, spiky brown hair, body type, pose order and facing exactly. Only the awakened equipment and aura change.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, hair shape, body type and proportions. Mythic awakened form: the armour turns crimson and black with glowing red rune lines, a black horned helm with a crimson crest replaces the plain head, a long tattered crimson cape with sharp black edges, the sword blade glows red with dark flame along its edge, and a red energy aura of hard-edged pixel flame wisps and dark smoke rising around the body. Keep the gold only as small highlights on the rune lines.
The hero faces RIGHT, in side view, holding the same sword and shield as in the reference, awakened.
Poses, left to right, same order as the reference sheet: idle (sword held low, aura flickering), attack (lunge forward with the red blade, same as the reference), hurt (recoiling, the aura flaring), victory (red sword raised high). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
flat cel shading with 2-3 tones per colour, light from the top-left. Palette for this sheet: crimson, black, dark purple, glowing red, with small gold highlights.
NO anti-aliasing, NO soft gradients, NO blur, NO soft glow halo (the aura is drawn as hard pixel flames and smoke only), NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape, flame or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 7. อัศวิน ★5 Mythic

Save as: `char_knight_t5_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_knight_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, body type, proportions, pose order and facing exactly. Only the awakened equipment and aura change.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, body type and proportions. Mythic awakened form: black plate armour with crimson trim and glowing red rune lines, a tall horned great helm with a red visor glow, a crimson tower shield with a black cross and red rune edging, a black-and-crimson cape torn at the edges, and a red energy aura of hard-edged pixel flame and dark smoke around the body. Keep the gold only as small highlights on the rune lines.
The hero faces RIGHT, in side view, holding the same sword and shield as in the reference, awakened.
Poses, left to right, same order as the reference sheet: idle (shield raised, aura flickering), attack (shield bash forward, same as the reference), hurt (staggered back, aura flaring), victory (red sword raised high). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
flat cel shading with 2-3 tones per colour, light from the top-left. Palette for this sheet: crimson, black, dark purple, glowing red, with small gold highlights.
NO anti-aliasing, NO soft gradients, NO blur, NO soft glow halo (the aura is drawn as hard pixel flames and smoke only), NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape, flame or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 8. นักธนู ★5 Mythic

Save as: `char_archer_t5_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_archer_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, pointed ears, hair, body type, pose order and facing exactly. Only the awakened equipment and aura change.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, pointed ears, hair and proportions. Mythic awakened form: a black-and-crimson hooded cloak with tall tattered hood edges and two small horn tips, black leather armour with crimson stitching and glowing red rune lines, a black longbow with a glowing red string, crimson-fletched arrows, and a red energy aura of hard-edged pixel wisps and dark smoke around the body. Keep the gold only as small highlights on the rune lines.
The hero faces RIGHT, in side view, holding the same bow and props as in the reference, awakened.
Poses, left to right, same order as the reference sheet: idle (bow held low, aura flickering), attack (drawing the red-string bow back, same as the reference), hurt (recoiling, aura flaring), victory (bow raised high in one arm). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
flat cel shading with 2-3 tones per colour, light from the top-left. Palette for this sheet: crimson, black, dark purple, glowing red, with small gold highlights.
NO anti-aliasing, NO soft gradients, NO blur, NO soft glow halo (the aura is drawn as hard pixel wisps and smoke only), NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cloak, wisp or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 9. จอมเวท ★5 Mythic

Save as: `char_mage_t5_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_mage_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, long hair, body type, pose order and facing exactly. Only the awakened equipment and aura change.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, long hair and proportions. Mythic awakened form: a crimson-and-black robe with glowing red rune lines and a hard-edged ring of red flame at the hem, a tall black witch hat with a crimson band and two small horns, black-and-crimson sash, a staff of blackened wood topped with a burning red orb, and a red energy aura of hard-edged pixel flame and dark smoke around the body. Keep the gold only as small highlights on the rune lines.
The hero faces RIGHT, in side view, holding the same staff as in the reference, awakened.
Poses, left to right, same order as the reference sheet: idle (staff held upright, aura flickering), attack (staff thrust forward to cast a red blast, same as the reference), hurt (recoiling, hat tilted, aura flaring), victory (staff raised high). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
flat cel shading with 2-3 tones per colour, light from the top-left. Palette for this sheet: crimson, black, dark purple, glowing red, with small gold highlights.
NO anti-aliasing, NO soft gradients, NO blur, NO soft glow halo (the aura is drawn as hard pixel flames and smoke only), NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, robe, flame or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 10. นักบวช ★5 Mythic

Save as: `char_cleric_t5_sheet.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_cleric_t3_sheet.png` as a second reference (this hero's t3 sheet): keep its face, wavy red hair, body type, pose order and facing exactly. Only the awakened equipment and aura change.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet: same face, wavy red hair and proportions. Mythic awakened form: a black robe with a crimson cross tabard and glowing red rune lines, a black cape with crimson edges, the halo turned into a dark crimson thorn crown with two small horns, a staff of black iron topped with a glowing red crystal cross, and a red energy aura of hard-edged pixel flame and dark smoke around the body. Keep the gold only as small highlights on the rune lines.
The hero faces RIGHT, in side view, holding the same staff as in the reference, awakened.
Poses, left to right, same order as the reference sheet: idle (staff held upright, aura flickering), attack (staff raised and crystal flaring, same as the reference), hurt (recoiling, aura flaring), victory (staff raised high, cape flared). Four poses only, all the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
flat cel shading with 2-3 tones per colour, light from the top-left. Palette for this sheet: crimson, black, dark purple, glowing red, with small gold highlights.
NO anti-aliasing, NO soft gradients, NO blur, NO soft glow halo (the aura is drawn as hard pixel flames and smoke only), NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, 4 cells left to right in the order listed, each cell 256x256.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, cape, flame or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

## ลำดับความสำคัญ 2 (เอฟเฟกต์และออร่า)

เอฟเฟกต์ทั้งหมดวาดบนพื้นดำ `#000000` แล้วเกมจะซ้อนด้วย additive blend ดังนั้นดำ = โปร่งใส ข้อยกเว้นของสไตล์: ชุดเอฟเฟกต์ **ไม่ใช้เส้นขอบสีม่วงเข้ม** (จะกลายเป็นดำแล้วหายไป) และแสงเรืองใช้ขั้นสีแข็ง 2–3 ขั้นได้ แต่ห้ามไล่สีนุ่ม

### 11. เอฟเฟกต์เลเวลอัป: ปีกกางออก (6 เฟรม)

Save as: `fx_level_up_wings.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect animation, 6 frames: a pair of original angel-style feathered wings unfolding, from fully folded and closed (frame 1) to fully spread wide (frame 6). The wings are made of individual white feathers with pale gold edges, drawn as crisp pixel shapes. A soft gold light sits behind the feathers, built only from 2-3 hard-edged pixel steps of pale gold (no smooth gradient).
Use ONLY white, cream and pale gold colours, no other hue, because the game may tint it.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour, light from the top-left.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 6 frames, left to right, from folded to spread.
- Each frame is centred in its own equal slice of the canvas (256x256 per frame); nothing may cross into a neighbouring slice. Leave black space between frames.
- Bright, crisp pixel shapes; the wings must stay the same design in every frame, only the spread changes.
```

### 12. เอฟเฟกต์เลเวลอัป: ขนนกลอยละล่อง (4 ชิ้น)

Save as: `fx_level_up_feathers.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect, 4 single feathers drifting down, each feather in its own cell, left to right. Each feather is different in tilt and small curl, original design, white with pale gold edges, drawn as crisp pixel shapes with a 1-pixel pale gold highlight line down the shaft.
Use ONLY white, cream and pale gold colours, no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour, light from the top-left.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), nothing else on the canvas. The game draws this with additive blending.
- One single horizontal row of 4 cells, left to right, each cell the same size (128x128 per feather).
- Every feather is centred in its own cell; no feather may touch or overlap a neighbour.
```

### 13. เอฟเฟกต์ปลุกพลัง: เสาแสงแดง (6 เฟรม)

Save as: `fx_awaken_pillar.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect animation, 6 frames: a pillar of red light bursts up from the ground, reaches its brightest and widest in frames 3–4, then thins out and fades in frame 6. Hard-edged pixel shapes only, with small red sparks rising along the pillar.
Use ONLY deep red, crimson and a pale pink-white core, no other hue, because the game may tint it.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 6 frames, left to right, from burst to fade.
- Each frame is centred in its own equal slice of the canvas (256x256 per frame); nothing may cross into a neighbouring slice. Leave black space between frames.
- The last frame is almost faded out.
```

### 14. เอฟเฟกต์ปลุกพลัง: วงคลื่นแดง (4 เฟรม)

Save as: `fx_awaken_ring.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect animation, 4 frames: a flat red shock ring expands outward across the ground, seen from a slight top angle as a wide ellipse. Frame 1 is a thin ring, frame 3 the widest and brightest with red shards along its edge, frame 4 a faded thin ring.
Use ONLY deep red, crimson and a pale pink-white highlight, no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 4 frames, left to right, from thin ring to widest to fade.
- Each frame is centred in its own equal slice of the canvas (256x256 per frame); nothing may cross into a neighbouring slice. Leave black space between frames.
```

### 15. ออร่าพื้น Uncommon สีเขียว (4 เฟรม วนลูป)

Save as: `fx_aura_green.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art looping ground aura, 4 frames: a flat glowing ellipse on the ground seen from a slight top angle, with small hard-edged pixel light motes rising from it and flickering. Frame 4 must flow seamlessly back into frame 1 so the aura loops.
Colour: emerald green only (a deep green ring, a bright green core, a few pale mint pixels for the motes), no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 4 frames, left to right, in loop order.
- Each frame is centred in its own equal slice of the canvas (256x128 per frame, wider than tall); nothing may cross into a neighbouring slice. Leave black space between frames.
```

### 16. ออร่าพื้น Rare สีน้ำเงิน (4 เฟรม วนลูป)

Save as: `fx_aura_blue.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art looping ground aura, 4 frames: a flat glowing ellipse on the ground seen from a slight top angle, with small hard-edged pixel light motes rising from it and flickering. Frame 4 must flow seamlessly back into frame 1 so the aura loops.
Colour: sapphire blue only (a deep blue ring, a bright blue core, a few pale ice-blue pixels for the motes), no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 4 frames, left to right, in loop order.
- Each frame is centred in its own equal slice of the canvas (256x128 per frame, wider than tall); nothing may cross into a neighbouring slice. Leave black space between frames.
```

### 17. ออร่าพื้น Legendary สีทอง (4 เฟรม วนลูป)

Save as: `fx_aura_gold.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art looping ground aura, 4 frames: a flat glowing ellipse on the ground seen from a slight top angle, with small hard-edged pixel light motes rising from it and flickering. Frame 4 must flow seamlessly back into frame 1 so the aura loops.
Colour: warm gold only (a deep amber ring, a bright gold core, a few cream-white pixels for the motes), no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 4 frames, left to right, in loop order.
- Each frame is centred in its own equal slice of the canvas (256x128 per frame, wider than tall); nothing may cross into a neighbouring slice. Leave black space between frames.
```

### 18. ออร่าพื้น Mythic สีแดง (4 เฟรม วนลูป)

Save as: `fx_aura_red.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art looping ground aura, 4 frames: a flat glowing ellipse on the ground seen from a slight top angle, with small hard-edged pixel flame tongues and embers rising from it and flickering. Frame 4 must flow seamlessly back into frame 1 so the aura loops.
Colour: crimson red only (a deep red ring, a bright red core, a few pale pink-white pixels for the embers), no other hue.

STYLE (must match the attached reference image `00_style_anchor.png` for pixel size and shading):
16-bit era pixel art, chunky clearly visible square pixels, flat cel shading with 2-3 tones per colour.
NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO dark outline, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of 4 frames, left to right, in loop order.
- Each frame is centred in its own equal slice of the canvas (256x128 per frame, wider than tall); nothing may cross into a neighbouring slice. Leave black space between frames.
```

## manifest.csv (บล็อกสำหรับเพิ่มใน `raw/08_rarity/manifest.csv`)

คอลัมน์เหมือนชุด 01 และ 07 ทุกประการ ค่า `final_size` และ `slice` ตั้งตามชนิดชีตเดียวกันของชุดเดิม (ชีตตัวละคร 4 เซลล์ 256 เท่ากับชุด 01, เอฟเฟกต์ดำ 256 ต่อเฟรมเท่ากับชุด 07) คอลัมน์ `prompt_file` ชี้มาที่หัวข้อในเอกสารนี้ เพราะชุดนี้ไม่มีโฟลเดอร์ prompts แยกไฟล์

```csv
pack,prompt_id,title_th,save_as,gen_size,background,slice,final_size,prompt_file
08_rarity,R-warrior-t4,นักดาบ ★4 Legendary — ชีตท่าทาง 4 ท่า,char_warrior_t4_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 1
08_rarity,R-knight-t4,อัศวิน ★4 Legendary — ชีตท่าทาง 4 ท่า,char_knight_t4_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 2
08_rarity,R-archer-t4,นักธนู ★4 Legendary — ชีตท่าทาง 4 ท่า,char_archer_t4_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 3
08_rarity,R-mage-t4,จอมเวท ★4 Legendary — ชีตท่าทาง 4 ท่า,char_mage_t4_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 4
08_rarity,R-cleric-t4,นักบวช ★4 Legendary — ชีตท่าทาง 4 ท่า,char_cleric_t4_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 5
08_rarity,R-warrior-t5,นักดาบ ★5 Mythic — ชีตท่าทาง 4 ท่า,char_warrior_t5_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 6
08_rarity,R-knight-t5,อัศวิน ★5 Mythic — ชีตท่าทาง 4 ท่า,char_knight_t5_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 7
08_rarity,R-archer-t5,นักธนู ★5 Mythic — ชีตท่าทาง 4 ท่า,char_archer_t5_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 8
08_rarity,R-mage-t5,จอมเวท ★5 Mythic — ชีตท่าทาง 4 ท่า,char_mage_t5_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 9
08_rarity,R-cleric-t5,นักบวช ★5 Mythic — ชีตท่าทาง 4 ท่า,char_cleric_t5_sheet.png,1536x1024,alpha,"slice 4 cells left→right: idle, attack, hurt, victory",256x256 per cell,ART_REQUEST_08 ข้อ 10
08_rarity,R-fx-wings,เอฟเฟกต์เลเวลอัป: ปีกกางออก (6 เฟรม),fx_level_up_wings.png,1536x1024,black,slice 6 frames → additive blend,256x256 per frame,ART_REQUEST_08 ข้อ 11
08_rarity,R-fx-feathers,เอฟเฟกต์เลเวลอัป: ขนนกลอยละล่อง (4 ชิ้น),fx_level_up_feathers.png,1536x1024,black,"slice 4 cells, one feather each → additive blend",128x128 each,ART_REQUEST_08 ข้อ 12
08_rarity,R-fx-awaken-pillar,เอฟเฟกต์ปลุกพลัง: เสาแสงแดง (6 เฟรม),fx_awaken_pillar.png,1536x1024,black,slice 6 frames → additive blend,256x256 per frame,ART_REQUEST_08 ข้อ 13
08_rarity,R-fx-awaken-ring,เอฟเฟกต์ปลุกพลัง: วงคลื่นแดง (4 เฟรม),fx_awaken_ring.png,1536x1024,black,slice 4 frames → additive blend,256x256 per frame,ART_REQUEST_08 ข้อ 14
08_rarity,R-fx-aura-green,ออร่าพื้น Uncommon สีเขียว (4 เฟรม วนลูป),fx_aura_green.png,1536x1024,black,slice 4 frames (loop) → additive blend,256x128 per frame,ART_REQUEST_08 ข้อ 15
08_rarity,R-fx-aura-blue,ออร่าพื้น Rare สีน้ำเงิน (4 เฟรม วนลูป),fx_aura_blue.png,1536x1024,black,slice 4 frames (loop) → additive blend,256x128 per frame,ART_REQUEST_08 ข้อ 16
08_rarity,R-fx-aura-gold,ออร่าพื้น Legendary สีทอง (4 เฟรม วนลูป),fx_aura_gold.png,1536x1024,black,slice 4 frames (loop) → additive blend,256x128 per frame,ART_REQUEST_08 ข้อ 17
08_rarity,R-fx-aura-red,ออร่าพื้น Mythic สีแดง (4 เฟรม วนลูป),fx_aura_red.png,1536x1024,black,slice 4 frames (loop) → additive blend,256x128 per frame,ART_REQUEST_08 ข้อ 18
```

## เช็กลิสต์ภาษาไทย

1. **จำนวนภาพทั้งหมด: 18 ภาพ** — ตัวละคร t4 5 ภาพ, ตัวละคร t5 5 ภาพ, เอฟเฟกต์ 8 ภาพ (ปีก 1, ขนนก 1, เสาแสง 1, วงคลื่น 1, ออร่า 4)
2. **ก่อนเริ่ม ตรวจว่าไฟล์อ้างอิงมีครบ:** `raw/00_style_anchor.png` และชีต t3 ทั้ง 5 ตัว (`raw/01_characters/char_<อาชีพ>_t3_sheet.png`) ถ้าขาดไฟล์ใดให้หยุดก่อน
3. **ลำดับการสร้าง:**
   - ทดสอบ 1 ภาพก่อน: นักดาบ t4 (ข้อ 1) แล้วเทียบกับชีต t3 ว่าหน้า ผม และท่าตรงกันหรือไม่ ถ้าไม่ตรงให้สร้างใหม่ก่อนทำต่อ
   - ตัวละคร t4 ที่เหลือ (ข้อ 2–5)
   - ตัวละคร t5 (ข้อ 6–10) โดยเทียบกับ t3 เช่นเดิม เพื่อให้ผู้เล่นเห็นความต่างระหว่างสองระดับ
   - เอฟเฟกต์ (ข้อ 11–18) ไม่ต้องใช้ชีตตัวละคร
4. **วางไฟล์ที่:** `raw/08_rarity/` ตามชื่อไฟล์ในตาราง และคัดลอกบล็อก `manifest.csv` ด้านบนไปไว้ที่ `raw/08_rarity/manifest.csv`
5. **ตรวจด้วยตา:** ทุกชีตต้องมี 4 ท่าเรียงตามลำดับ หันขวา เท้าอยู่แนวเดียวกัน และไม่มีดาว/เส้นฟันดาบติดมา ถ้ามีให้สร้างใหม่ ไม่ต้องแก้ด้วยมือ
6. **ห้ามแก้ไฟล์ใน `raw/`** หลังบันทึกแล้ว ถ้าต้องแก้ให้บันทึกรายการไว้ใน `docs/ASSET_REPORT.md` ก่อน
