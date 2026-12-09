# คำสั่งสร้างภาพชุดที่ 25 — เอฟเฟกต์ท่าประจำตัวบอส (10 ข้อ)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `00_style_anchor.png` (อยู่ใน zip) ทุกครั้ง · ข้อที่บอกให้แนบภาพบอส ให้แนบภาพบอสตัวนั้นที่อยู่ใน zip ด้วย
**บันทึกไฟล์ที่:** `raw/25_boss_skills/<ชื่อไฟล์>` ชื่อไฟล์ต้องตรงตามตาราง
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (ของแข็ง เช่น หิน หม้อ เหรียญ) · black = พื้นดำสนิท (แสง/ไฟ/สายฟ้า เกมเล่นแบบเรืองแสงทับ ห้ามมีพื้นสีอื่น)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

**ใช้ที่ไหน:** ท่าประจำตัวใหม่ของบอส 7 ตัว (บอสแต่ละตัวมีท่าและหน้าตาของตัวเอง ไม่ซ้ำกันอีกต่อไป) · ปีศาจลูกเต๋าใช้ภาพลูกเต๋าชุด 22 ที่มีอยู่แล้ว ไม่ต้องทำใหม่
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ท่าใหม่ใช้เอฟเฟกต์เดิมแทนไปก่อน พอใส่ภาพชุดนี้จะเปลี่ยนเป็นภาพใหม่เอง
**ชีตหลายเฟรม:** ของในทุกช่อง**ต้องอยู่ตำแหน่งเดียวกันและขนาดเท่ากัน** เปลี่ยนแค่ท่าทาง/แสง ไม่งั้นเล่นแล้วจะกระตุก

## ตารางสรุป

| ข้อ | บอส | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|---|
| 1 | โกเลมหิน | ก้อนหินตก 3 แบบ | `boss_rockfall_boulders.png` | 1536x1024 | magenta | 3 ชิ้น 1 แถว x 3 |
| 2 | โกเลมหิน | ฝุ่นหินกระจาย 4 เฟรม | `fx_rockfall_dust.png` | 1536x1024 | magenta | 4 ชิ้น 2 แถว x 2 |
| 3 | แม่มดหนองน้ำ | หม้อสาปเดือด 2 เฟรม | `boss_hex_cauldron.png` | 1536x1024 | magenta | 2 ชิ้น 1 แถว x 2 |
| 4 | แม่มดหนองน้ำ | วิญญาณกะโหลกเขียว 4 เฟรม | `fx_hex_skulls.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 5 | มังกรไฟ | ลำไฟพ่นยาว 4 เฟรม | `fx_inferno_stream.png` | 1536x1024 | black | 4 ชิ้น 4 แถว x 1 |
| 6 | Baron Snake Eyes | เหรียญหมุน 6 เฟรม | `boss_coin_toss.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 7 | Grand Mechanism | ใบเฟืองเลื่อย | `boss_grinder_gear.png` | 1024x1024 | magenta | ภาพเดียว |
| 8 | Grand Mechanism | ประกายไฟเฟืองบด 4 เฟรม | `fx_grinder_sparks.png` | 1536x1024 | black | 4 ชิ้น 2 แถว x 2 |
| 9 | Fortuna | วงล้อโชคชะตา + เข็มชี้ | `boss_fate_wheel.png` | 1536x1024 | magenta | 2 ชิ้น 1 แถว x 2 |
| 10 | Storm Tyrant | เสาสายฟ้า 4 เฟรม | `fx_lightning_column.png` | 1536x1024 | black | 4 ชิ้น 1 แถว x 4 |

ถ้าทำไม่ครบ ทำข้อ 1–5 ก่อน (บอสของแมพแรก)

---

## 1. ก้อนหินตก 3 แบบ (โกเลมหิน — ท่า "หินถล่ม")

**ไฟล์:** `raw/25_boss_skills/boss_rockfall_boulders.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_stone_golem.png`
**ใช้ทำอะไร:** หินที่โกเลมเรียกลงมาจากฟ้าตกใส่ฮีโร่ที่ถูกเล็ง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Three separate falling desert boulders made of the same warm sandstone as the attached stone golem, each a chunky rounded rock with cracks, a few small pebbles chipping off and a short motion streak above it showing it falls downward. Three different shapes (one round, one wide and flat, one tall and jagged), similar size, laid out in one row of three equal cells, each centred in its own cell with wide empty magenta gaps, no rock touching another. Flat #FF00FF magenta background, no magenta or pink inside the rocks, no ground, no shadow. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** มี 3 ก้อนพอดี แยกกันชัด สีหินเข้ากับโกเลม

## 2. ฝุ่นหินกระจาย 4 เฟรม (โกเลมหิน)

**ไฟล์:** `raw/25_boss_skills/fx_rockfall_dust.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ตอนหินกระแทกพื้น เล่นเรียงเฟรม 1→4
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A 4-frame animation sheet of a dust and rock-chip impact burst on sandy ground, seen from the side, laid out in a grid of 2 rows and 2 columns of equal cells, read left to right then top to bottom. The burst is centred at the bottom-middle of every cell at the same spot. Frame 1: a small tight puff of sand-coloured dust with a few rock chips flying up. Frame 2: a big wide puff spreading sideways with rock chips higher. Frame 3: the dust cloud at its widest, getting thinner, chips falling. Frame 4: a few faint wisps of dust settling. Warm tan and ochre dust with darker outline. Flat #FF00FF magenta background, no magenta or pink inside the dust. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 4 เฟรม ฝุ่นอยู่จุดเดียวกันทุกช่อง (ชิดล่างกลาง) ค่อย ๆ ใหญ่แล้วจาง

## 3. หม้อสาปเดือด 2 เฟรม (แม่มดหนองน้ำ — ท่า "หม้อสาป")

**ไฟล์:** `raw/25_boss_skills/boss_hex_cauldron.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 2 ชิ้น 1 แถว x 2
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_swamp_witch.png`
**ใช้ทำอะไร:** หม้อที่แม่มดเรียกขึ้นมากลางสนาม เล่นสลับ 2 เฟรมให้เหมือนเดือด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Two animation frames of the same witch's cauldron, side view, laid out in one row of two equal cells, the cauldron at exactly the same position and size in both cells. A round black-iron cauldron on three short legs, with moss, a few hanging swamp weeds and small carved rune marks on its side, filled to the brim with glowing poison-green brew. Frame 1: big green bubbles rising and a few drops splashing up. Frame 2: the bubbles popped, a thick green-and-purple steam curl rising. Colours matching the attached swamp witch. Flat #FF00FF magenta background, no magenta or pink inside the cauldron. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 2 เฟรม หม้อตำแหน่งเดียวกัน ต่างกันแค่ฟองและไอ

## 4. วิญญาณกะโหลกเขียว 4 เฟรม (แม่มดหนองน้ำ)

**ไฟล์:** `raw/25_boss_skills/fx_hex_skulls.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** วิญญาณกะโหลกพุ่งจากหม้อไปหาฮีโร่แล้วติดพิษ (เล่นแบบเรืองแสง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame animation sheet of a glowing ghostly poison skull flying to the right, laid out in a grid of 2 rows and 2 columns of equal cells, read left to right then top to bottom, the skull centred at the same spot in every cell. A small spectral skull made of bright poison-green light with hollow eyes and a long wispy flame-like tail trailing to the left, with a few tiny green sparks. Frame 1 to 4: the skull's jaw opens and closes and its tail flickers and waves, a looping flight. Only glowing green and pale yellow-green light, on a pure solid black background, nothing else. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** พื้นดำสนิท กะโหลกอยู่ตำแหน่งเดียวกันทุกช่อง หันไปทางขวา

## 5. ลำไฟพ่นยาว 4 เฟรม (มังกรไฟ — ท่า "ลมหายใจไฟ")

**ไฟล์:** `raw/25_boss_skills/fx_inferno_stream.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 4 แถว x 1
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_fire_dragon.png`
**ใช้ทำอะไร:** ไฟที่มังกรพ่นกวาดจากแถวหน้าไปแถวหลังของทีม (เล่นวนแบบเรืองแสง ยืดยาวด้วยโค้ด)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame looping animation sheet of a long horizontal stream of dragon fire breath flowing from right to left, laid out as four wide horizontal strips stacked in 4 rows, one frame per row, each strip the same length and at the same height in its row. The stream is narrow at the right end (the mouth side) and widens into a roaring billowing flame at the left end, with a white-yellow hot core, orange and red outer flames and small flying embers. The four frames differ only in the flicker of the flame shapes so they loop smoothly. Only fire light, on a pure solid black background, nothing else. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 4 แถว ลำไฟยาวเท่ากันทุกแถว ปลายแคบอยู่ขวา ปลายบานอยู่ซ้าย พื้นดำสนิท

## 6. เหรียญหมุน 6 เฟรม (Baron Snake Eyes — ท่า "โยนเหรียญ")

**ไฟล์:** `raw/25_boss_skills/boss_coin_toss.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_baron_snake_eyes.png`
**ใช้ทำอะไร:** เหรียญยักษ์ที่ Baron โยน หมุนกลางอากาศ แล้วออกหัว (ตีแรง) หรือก้อย (ขโมยทอง)
**ลำดับช่อง:** แถวบน: หมุน 1 · หมุน 2 · หมุน 3 (สันเหรียญ) — แถวล่าง: หมุน 4 · หน้าหัว · หน้าก้อย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A 6-cell sheet of one big gold coin, laid out in a grid of 2 rows and 3 columns of equal cells, the coin's centre at the same spot and the same size in every cell. Top row, left to right: the coin spinning, seen almost face-on and slightly squashed; the coin turned further, a narrow oval; the coin seen exactly edge-on as a thin gold bar with a ridged edge. Bottom row, left to right: the coin turning back, a narrow oval showing the other side; the HEADS side face-on: a gold coin with a raised emblem of a snake coiled around two dice showing one pip each; the TAILS side face-on: the same gold coin with a raised emblem of a coin purse with gold coins spilling out. Rich gold with warm highlights and a dark outline, small glints. Flat #FF00FF magenta background, no magenta or pink inside the coin. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 6 ช่อง เหรียญจุดเดียวกัน หน้าหัว = งูพันลูกเต๋า, หน้าก้อย = ถุงเงิน · ห้ามมีตัวเลขหรือตัวหนังสือบนเหรียญ

## 7. ใบเฟืองเลื่อย (Grand Mechanism — ท่า "เฟืองบด")

**ไฟล์:** `raw/25_boss_skills/boss_grinder_gear.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_grand_mechanism.png`
**ใช้ทำอะไร:** ใบเฟืองที่กลิ้งกวาดแถวหน้า (โค้ดหมุนให้เอง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. One big round brass-and-iron saw gear seen exactly face-on, perfectly circular and symmetric so it can spin: sharp iron saw teeth around the rim, a brass gear ring inside with round holes, rivets, and a dark iron hub with a glowing orange core at the centre, matching the attached clockwork boss's metals. Centred on the canvas, about 800 pixels across, nothing touching the edge. Flat #FF00FF magenta background, no magenta or pink inside the gear, no motion blur. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** กลมสมมาตร มองตรงหน้า ไม่เบลอ (ถ้าเอียงหรือไม่กลม หมุนแล้วจะโยก)

## 8. ประกายไฟเฟืองบด 4 เฟรม (Grand Mechanism)

**ไฟล์:** `raw/25_boss_skills/fx_grinder_sparks.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 2 แถว x 2
**ใช้ทำอะไร:** ประกายไฟตอนเฟืองบดโดนฮีโร่ (เล่นแบบเรืองแสง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame animation sheet of a metal grinding spark spray, laid out in a grid of 2 rows and 2 columns of equal cells, read left to right then top to bottom, the spray starting from the same point at the bottom-centre of every cell. Bright white-yellow and orange sparks fanning up and outward like a grinder hitting armour. Frame 1: a tight bright flash with short sparks. Frame 2: a wide fan of long spark streaks. Frame 3: sparks flying further, thinner. Frame 4: a few last falling sparks fading. Only spark light, on a pure solid black background, nothing else. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** จุดกำเนิดประกายอยู่ตำแหน่งเดียวกันทุกช่อง พื้นดำสนิท

## 9. วงล้อโชคชะตา + เข็มชี้ (Fortuna — ท่า "วงล้อโชคชะตา")

**ไฟล์:** `raw/25_boss_skills/boss_fate_wheel.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 2 ชิ้น 1 แถว x 2
**แนบภาพอ้างอิง:** `00_style_anchor.png` + `00_boss_fortuna.png`
**ใช้ทำอะไร:** วงล้อยักษ์ลอยหลัง Fortuna หมุนแล้วหยุดที่ช่องพร (บอสแรงขึ้น) หรือช่องสาป (ทีมเราอ่อนลง) · โค้ดหมุนวงล้อเอง เข็มอยู่กับที่
**ลำดับช่อง:** ซ้าย: วงล้อ · ขวา: เข็มชี้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Two separate pieces laid out in one row of two cells, with a wide empty magenta gap between them. Left, large: an ornate wheel of fortune seen exactly face-on, perfectly circular, with a gold rim studded with small gems and eight equal wedge segments alternating between warm gold segments each showing a small radiant sun symbol and deep violet segments each showing a small grinning skull symbol, a round gold hub in the centre; matching the colours of the attached fortune goddess boss. Right, small: a gold arrow-shaped pointer with a small gem, pointing straight down. Flat #FF00FF magenta background, no magenta or pink inside the pieces. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** วงล้อกลม มองตรงหน้า 8 ช่องเท่ากัน สลับดวงอาทิตย์/กะโหลก · เข็มแยกเป็นชิ้นต่างหาก

## 10. เสาสายฟ้า 4 เฟรม (Storm Tyrant — ท่า "เสาสายฟ้า")

**ไฟล์:** `raw/25_boss_skills/fx_lightning_column.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 4 ชิ้น 1 แถว x 4
**ใช้ทำอะไร:** สายฟ้าผ่าลงฮีโร่แถวหลังทีละเส้น (เล่นแบบเรืองแสง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, soft glow, matching the attached style reference. A 4-frame animation sheet of a vertical lightning strike column, laid out in one row of four tall equal cells, read left to right, the bolt at the same horizontal position in every cell, running from the very top of the cell to a ground impact at the bottom. Frame 1: a thin bright white-blue pilot bolt zig-zagging down. Frame 2: a thick blinding main bolt with branching forks and a bright splash of light where it hits the ground. Frame 3: the bolt flickering thinner with electric sparks around the impact. Frame 4: only faint crackling sparks and a fading glow at the impact point. Only electric blue, white and pale violet light, on a pure solid black background, nothing else. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 4 ช่องสูง สายฟ้าแนวตั้งตำแหน่งเดียวกัน จุดกระทบอยู่ล่างสุด พื้นดำสนิท
