# ชุดภาพ Fortune Spirits: DICEBOUND (โฟลเดอร์ `raw/15_fortune/`)

ภูตนำโชค 3 ตนออกแบบใหม่ทั้งหมด ไม่อิงมาสคอตของเกมหรือวัฒนธรรมใด แต่ละตนมีเงาร่างและโทนสีต่างกันชัดเจน

- **ภูตสามใบ (spirit_triple):** ภูตใบโคลเวอร์สามแฉก เงาร่างกลมป้อม กว้าง และเป็นสามแฉก โทนเขียวมรกตและมิ้นต์ ตัดทอง
- **ภูตทางลัด (spirit_straight):** ภูตนกกระสาบันได เงาร่างสูงเพรียว มีผ้าพันคอยาวพลิ้วเป็นเส้นตัว S โทนน้ำเงินแซฟไฟร์และเทอร์ควอยซ์ ตัดเงินและส้มอำพัน
- **ราชาแจ็กพอต (spirit_jackpot):** ราชาแกะเขาวน เงาร่างใหญ่ ไหล่กว้าง มีเขาวนและมงกุฎ โทนทองคำและแดงเลือดนก ตัดกรมท่าเข้ม

แนบภาพอ้างอิงสไตล์ของเกมทุกครั้งที่สั่งสร้าง

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ภาพคัตอิน ภูตสามใบ | `portrait_spirit_triple.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 2 | ภาพคัตอิน ภูตทางลัด | `portrait_spirit_straight.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 3 | ภาพคัตอิน ราชาแจ็กพอต | `portrait_spirit_jackpot.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 4 | ตัวเต็ม ภูตสามใบ | `spirit_triple.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle, cast, bless |
| 5 | ตัวเต็ม ภูตทางลัด | `spirit_straight.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle, cast, bless |
| 6 | ตัวเต็ม ราชาแจ็กพอต | `spirit_jackpot.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle, cast, bless |
| 7 | เอฟเฟกต์อัญเชิญภูต | `fx_spirit_summon.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 8 | ระเบิดแจ็กพอต | `fx_combo_jackpot.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 9 | ฝนพร | `fx_blessing_shower.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 10 | ป้ายริบบิ้นคอมโบ | `ui_combo_plate.png` | 1536x512 | magenta | ภาพเดี่ยว |

---

### 1. ภาพคัตอิน ภูตสามใบ

**ไฟล์:** `portrait_spirit_triple.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** ภาพครึ่งตัวที่สไลด์ขึ้นจากขอบล่างจอตอนทอยได้ TRIPLE (ลูกเต๋าเท่ากันสามลูก) แล้วภูตลงมาให้พร

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Dramatic upper-body cut-in portrait of an original fortune spirit called the Three-Leaf Sprite, facing left, filling about 80% of the frame. A plump, round, cheerful forest spirit with soft mint-green skin and big warm amber eyes, wearing a wide three-lobed hooded cape shaped like a giant three-leaf clover in deep emerald and jade with gold-stitched leaf veins. Three round gold bells hang from the hood tips. Above its head float three small ivory dice arranged in a triangle, each showing three gold pips, linked by a thin golden thread of light. One chubby hand raised toward the left with three fingers spread in a lucky gesture, a tiny golden four-point star sparkling at the fingertips; the other hand holds a little jade lantern with a three-leaf window. Joyful, mischievous grin, rosy-orange cheeks. Strong warm golden rim light on the left edges, cream highlights, rich saturated emerald, mint, gold and cream palette. The figure is cut off cleanly by a straight horizontal line at the bottom edge of the image (it slides up from the bottom of the screen); no shadow below. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere in the figure, no gradients in the background. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** หันซ้ายจริง ตัวเต็มกรอบราว 80% ขอบล่างตัดตรงเรียบ ลูกเต๋ามีสามลูกและแต่ละลูกมีสามจุด ผ้าคลุมอ่านออกว่าเป็นใบโคลเวอร์สามแฉก ต้องไม่มีสีชมพูหรือแสงม่วงชมพูปนในตัว ไม่มีตัวอักษร ไม่หน้าคล้ายมาสคอตที่รู้จัก ถ้าพลาดข้อใดให้สร้างใหม่

---

### 2. ภาพคัตอิน ภูตทางลัด

**ไฟล์:** `portrait_spirit_straight.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** ภาพครึ่งตัวคัตอินตอนทอยได้ STRAIGHT (ลูกเต๋าเรียงกันสามลูก)

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Dramatic upper-body cut-in portrait of an original fortune spirit called the Ladder Heron, facing left, filling about 80% of the frame. A tall, elegant, slender heron-like sky spirit with a long graceful neck, sapphire-blue and turquoise feathers, a silver-white face mask of feathers, wise calm golden eyes and a long polished amber beak. A very long flowing turquoise silk scarf sweeps from its neck in a big S-curve across the frame like a winding road, with a row of small square stepping-stone patterns stitched along it in silver, rising like stairs. Its raised wing-hand points forward to the left, holding a slim staff that is a tiny golden ladder of three rungs, each rung set with one ivory die showing one, two and three pips in order. Soft trails of silver wind lines follow the scarf. Strong cool-gold rim light on the left edges, rich saturated sapphire, turquoise, silver and warm amber-orange palette, no pink. The figure is cut off cleanly by a straight horizontal line at the bottom edge of the image; no shadow below. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere in the figure. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** ต้องดูสูงเพรียวต่างจากภูตสามใบชัดเจน ผ้าพันคอเป็นเส้นตัว S ต่อเนื่อง บันไดมีสามขั้นและลูกเต๋าเรียง 1-2-3 ปากและส่วนส้มต้องไม่ออกชมพู หันซ้าย ขอบล่างตัดตรง ไม่มีตัวอักษร ถ้าพลาดให้สร้างใหม่

---

### 3. ภาพคัตอิน ราชาแจ็กพอต

**ไฟล์:** `portrait_spirit_jackpot.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** ภาพคัตอินที่หายากและอลังการที่สุด ขึ้นตอนทอยได้ 6-6-6

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Dramatic upper-body cut-in portrait of an original fortune spirit called the Golden Ram King, facing left, filling about 80% of the frame, grand and royal. A broad-shouldered, majestic ram spirit with shining golden fleece, huge spiral horns of polished gold wrapped in rings of tiny ruby gems, and a long braided beard woven with gold coins. He wears a tall crown with six points, each tipped with a small ivory die showing six gold pips, and a heavy crimson velvet royal mantle with a thick cream fur collar and gold embroidery of dice and stars, fastened by a big round gold medallion. Behind his shoulders floats a hexagonal golden halo of light set with six dice. One gauntleted hand thrusts a golden sceptre topped with a gleaming gold die toward the left; the other hand opens a palm spilling bright gold coins. Proud, warm, generous smile, glowing amber eyes. Brilliant golden rim light on the left edges, rich saturated gold, crimson, cream and deep navy-blue accents, the most lavish and spectacular of all. The figure is cut off cleanly by a straight horizontal line at the bottom edge of the image; no shadow below. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere in the figure. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** เงาร่างต้องใหญ่และกว้าง ต่างจากอีกสองตน มงกุฎมีหกยอดและลูกเต๋าทุกลูกแสดงหกจุด แดงเลือดนกต้องไม่เพี้ยนเป็นชมพูหรือม่วง ไม่ควรดูเหมือนตราหรือมาสคอตแกะที่มีอยู่จริง หันซ้าย ขอบล่างตัดตรง ถ้าพลาดให้สร้างใหม่

---

### 4. ตัวเต็ม ภูตสามใบ

**ไฟล์:** `spirit_triple.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle, cast, bless

**ใช้ทำอะไร:** ตัวภูตเต็มตัวขนาดเล็ก ลอยเหนือกลางกระดานขณะให้พร

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of 3 frames in exactly 1 row x 3 columns, three equal 512x512 cells, same scale in every cell, each figure centred with clear empty space, nothing touching a neighbour. The full-body Three-Leaf Sprite floating, facing left, small enough to hover over a game board (figure about 60% of cell height): a plump round mint-green forest spirit in a wide three-lobed emerald clover hooded cape with three gold bells, three small ivory dice with three pips floating in a triangle above its head, tiny feet tucked, a jade lantern in one hand. Cell 1 idle: calm hover, gentle smile, dice orbiting softly. Cell 2 cast: leaning forward to the left, arm raised with three fingers spread, cape flaring open, dice spinning brighter, small gold sparkles. Cell 3 bless: both arms wide open, eyes closed in a happy smile, cape fully spread like a big clover, three dice glowing gold overhead. Rich emerald, mint, gold and cream palette. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** ต้องมี 3 ช่องเท่ากันในแถวเดียว ขนาดตัวเท่ากันทุกช่อง หน้าตาตรงกับภาพข้อ 1 หันซ้ายทุกช่อง ไม่มีส่วนใดล้นข้ามช่อง และท่าทั้งสามต้องแยกกันออกชัด ถ้าพลาดให้สร้างใหม่

---

### 5. ตัวเต็ม ภูตทางลัด

**ไฟล์:** `spirit_straight.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle, cast, bless

**ใช้ทำอะไร:** ตัวภูตเต็มตัวลอยเหนือกระดานตอนได้ STRAIGHT

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of 3 frames in exactly 1 row x 3 columns, three equal 512x512 cells, same scale in every cell, each figure centred with clear empty space, nothing touching a neighbour. The full-body Ladder Heron floating, facing left, small enough to hover over a game board (figure about 70% of cell height, tall and slender): a sapphire and turquoise heron sky spirit with a silver feather mask, long amber beak, thin legs trailing, holding a small golden three-rung ladder staff set with dice showing one, two and three pips, and a long turquoise scarf with silver stepping-stone pattern. Keep the scarf inside its own cell. Cell 1 idle: upright, wings folded, scarf drifting in a gentle S-curve. Cell 2 cast: wings half open, ladder staff pointed forward to the left, scarf whipping into a rising zigzag like stairs, silver wind lines. Cell 3 bless: wings fully spread upward, head raised, scarf curling into a big flowing loop, soft gold sparkles along it. Rich sapphire, turquoise, silver and amber-orange palette, no pink. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** ผ้าพันคอต้องไม่ล้นข้ามช่อง ขนาดตัวเท่ากันทั้งสามช่อง ตรงกับภาพข้อ 2 หันซ้ายทุกช่อง และเงาร่างต้องสูงเพรียวต่างจากข้อ 4 ถ้าพลาดให้สร้างใหม่

---

### 6. ตัวเต็ม ราชาแจ็กพอต

**ไฟล์:** `spirit_jackpot.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle, cast, bless

**ใช้ทำอะไร:** ตัวราชาเต็มตัวลอยเหนือกระดานตอนได้ 6-6-6

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of 3 frames in exactly 1 row x 3 columns, three equal 512x512 cells, same scale in every cell, each figure centred with clear empty space, nothing touching a neighbour. The full-body Golden Ram King floating, facing left, small enough to hover over a game board (figure about 70% of cell height, broad and heavy): golden-fleeced ram spirit with huge ruby-ringed spiral gold horns, coin-braided beard, six-point crown tipped with dice showing six pips, long crimson velvet mantle with cream fur collar falling below his feet, small hexagonal halo of six dice behind him, gold sceptre topped with a gold die. Cell 1 idle: regal upright hover, sceptre held at rest, mantle hanging, halo turning slowly. Cell 2 cast: sceptre thrust forward to the left, mantle billowing, halo blazing, gold coins bursting from his open palm. Cell 3 bless: both arms raised high, sceptre aloft, mantle spread wide like wings, a shower of gold coins and four-point stars around him. Rich gold, crimson, cream and deep navy palette, lavish and brilliant. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** เหรียญและดาวต้องไม่ล้นข้ามช่อง ขนาดตัวเท่ากันทั้งสามช่อง ตรงกับภาพข้อ 3 สีแดงต้องไม่ออกชมพู หันซ้ายทุกช่อง ถ้าพลาดให้สร้างใหม่

---

### 7. เอฟเฟกต์อัญเชิญภูต

**ไฟล์:** `fx_spirit_summon.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6

**ใช้ทำอะไร:** แสงตอนภูตปรากฏกลางกระดาน วาดแบบบวกแสง (additive) ทับตัวภูต

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. A magical summoning: frame 1 a single tiny brilliant point of white-gold light with a few sparks; frame 2 the point bursts into a flat spinning ring of round dice-pip sparks (small glowing dots) in rainbow-gold colours, gold, warm orange, emerald, turquoise and sapphire; frame 3 the ring widens and a tall vertical column of glowing rainbow-gold light shoots upward from it, four-point stars flashing; frame 4 peak: the column is full height and blazing bright, the pip ring spinning wide around its base, rays and sparkles everywhere; frame 5 the column narrows and softens, pips drifting upward; frame 6 settling: a faint golden glow at the base with a few lingering pip sparks and stars. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** พื้นหลังต้องดำสนิทเรียบทั้งผืน ต้องครบ 6 ช่องเท่ากัน และลำดับเวลาอ่านจากจุดแสง เป็นวงแหวน เป็นเสาแสง แล้วจางลงได้ชัด เสาแสงต้องไม่ล้นข้ามช่อง จุดประกายควรอ่านออกว่าเป็นจุดบนหน้าลูกเต๋า ถ้าพลาดให้สร้างใหม่

---

### 8. ระเบิดแจ็กพอต

**ไฟล์:** `fx_combo_jackpot.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6

**ใช้ทำอะไร:** ระเบิดแสงทองแบบตู้สล็อตแตก ตอนคอมโบเข้าเส้น

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. A jackpot explosion: frame 1 a small hot white-gold flash with a sharp four-point star; frame 2 a fast expanding golden starburst with long straight radiating light beams and the first gold coins flying outward; frame 3 peak: a huge blazing gold and white starburst filling most of the cell, dozens of radiating beams, spinning gold coins, ruby and emerald sparkles, four-point stars; frame 4 the burst ring breaks apart, coins arcing outward and starting to fall, beams fading; frame 5 a shower of falling gold coins and twinkling stars with a soft glow in the centre; frame 6 a few last coins and sparkles drifting down, faint warm glow. Light effects only, bright saturated gold, amber, white, with small ruby, emerald and sapphire glints, designed for additive blending. Background pure flat black, no gradient. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** เฟรม 3 ต้องใหญ่ที่สุดและเกือบเต็มช่องแต่ไม่ล้นออก พื้นหลังต้องดำสนิท เหรียญต้องไม่มีตัวเลขหรือสัญลักษณ์ตัวอักษร และต้องครบ 6 ช่องเท่ากัน ถ้าพลาดให้สร้างใหม่

---

### 9. ฝนพร

**ไฟล์:** `fx_blessing_shower.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6

**ใช้ทำอะไร:** แสงพรโปรยลงบนทีมฮีโร่ฝั่งต่อสู้ ตอนรับพรหรือของขวัญ

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. A blessing shower pouring down onto a group: frame 1 a few soft rainbow-gold light motes appearing at the top of the cell in a wide horizontal band; frame 2 many motes and small four-point stars falling in a wide band, gold, warm orange, emerald, turquoise and sapphire; frame 3 dense gentle rain of motes and twinkling stars filling the band, first glow touching the bottom; frame 4 peak: the shower is full and a wide warm golden glow pools along the bottom of the cell with small upward sparkles; frame 5 the rain thins, the bottom glow is bright and soft; frame 6 last few stars drifting down, a faint golden pool at the bottom. Light effects only, soft and magical, designed for additive blending. Background pure flat black, no gradient, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** แถบฝนต้องกว้างพอคลุมฮีโร่หลายตัว แสงต้องรวมเป็นแอ่งที่ด้านล่างจริง ไม่มีตัวละครในภาพ พื้นหลังดำสนิท ครบ 6 ช่อง ไม่ล้นข้ามช่อง ถ้าพลาดให้สร้างใหม่

---

### 10. ป้ายริบบิ้นคอมโบ

**ไฟล์:** `ui_combo_plate.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** ป้ายที่กระแทกขึ้นกลางจอ โค้ดจะเขียนคำอย่าง TRIPLE!, STRAIGHT! หรือ JACKPOT! ลงบนช่องกลาง (ข้อความมีทั้งภาษาอังกฤษและไทย)

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single wide ornate banner plate, flat straight-on front view, centred, filling about 90% of the width. A rich polished gold frame shaped like a royal ribbon banner with curled ribbon tails folding back at both ends in crimson velvet with gold trim, decorated with small gold dice ornaments and four-point stars at the corners, studded with round and square cut gems in ruby, emerald and sapphire along the border, bright highlights on the gold. The centre is a large smooth dark navy-blue field with a subtle inner gold bevel, completely EMPTY and plain, wide and tall enough for big words to be written on it later by code. Symmetrical left to right. Bright, colourful and festive. Background pure flat #FF00FF magenta, no pink or magenta glow, light or pieces anywhere in the object. No text, letters, numbers or symbols in the centre field.
```

**ตรวจหลังได้ภาพ:** ช่องกลางต้องว่างเปล่าจริง ไม่มีตัวอักษร ลวดลาย หรือเงาตัวหนังสือ ป้ายต้องสมมาตรซ้ายขวาและเป็นมุมหน้าตรง ไม่เอียง ริบบิ้นแดงต้องไม่ออกชมพู ช่องกลางต้องกว้างพอสำหรับคำยาวอย่าง STRAIGHT! และคำภาษาไทย ถ้าพลาดให้สร้างใหม่