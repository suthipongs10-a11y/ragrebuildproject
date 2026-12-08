# คำสั่งสร้างภาพชุดที่ 16 — สายสกิล นักเวทและนักบวช (10 ข้อ)

ร่างโดย Forge (งาน D15)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` ทุกครั้ง (ข้อ 6 แนบ `char_mage_t1_sheet.png` และข้อ 7 แนบ `char_cleric_t1_sheet.png` เพิ่มด้วย เพื่อให้หน้าตาตรงกับตัวในเกม) · **บันทึกไฟล์ที่:** `raw/16_paths/<ชื่อไฟล์>` ชื่อต้องตรงเป๊ะ

**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ทุกข้อมีเอฟเฟกต์สำรองที่วาดด้วยโค้ด ภาพที่ได้มาจะเข้าไปแทนที่ทีละข้อ

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ท่าไม้ตายสายไฟ: ฝนดาวตกหกแต้ม | `fx_ult_mage_fire.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 2 | ท่าไม้ตายสายน้ำแข็ง: ทอยสุดท้ายแห่งเหมันต์ | `fx_ult_mage_frost.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 3 | ท่าไม้ตายสายสายฟ้า: กลองศึกยักษ์ฟ้า | `fx_ult_mage_storm.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 4 | ท่าไม้ตายนักบวชสายซัพพอร์ต: ราตรีพันโคมไฟ | `fx_ult_cleric_lantern.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 5 | ท่าไม้ตายนักบวชสายโจมตี: หน้าที่เจ็ดของลูกเต๋า | `fx_ult_cleric_sun.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 6 | ภาพคัตอิน นักเวท | `portrait_mage.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 7 | ภาพคัตอิน นักบวช | `portrait_cleric.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 8 | ตราประจำสาย 5 แบบ | `ui_path_emblems.png` | 1536x512 | magenta | 5 ชิ้น 1 แถว x 5: fire, frost, storm, lantern, sun |
| 9 | ไอคอนสถานะใหม่ 5 แบบ | `ui_status_icons_paths.png` | 1536x512 | magenta | 5 ชิ้น 1 แถว x 5: scorch, frozen, brand, vigil, chill |
| 10 | เอฟเฟกต์ปลุกสาย (ตอนเลือกสาย) | `fx_path_awaken.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |

---

### 1. ท่าไม้ตายสายไฟ: ฝนดาวตกหกแต้ม

**ไฟล์:** `fx_ult_mage_fire.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เอฟเฟกต์เต็มจอตอนเมจสายไฟใช้ท่าไม้ตาย "ฝนดาวตกหกแต้ม" เล่นทับแนวศัตรูด้วย additive blend โดยเล่นทีละเฟรมตามลำดับเวลา

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a fire mage's ultimate "Starfall of Six Pips", six burning comets raining down, palette ember orange #E8572A, core highlights #FFC15E, white-hot #FFF3D6. Frame 1: a faint ember-orange sky-glow at the top-left of the cell and two small comets just beginning to streak diagonally down from the top-left, each with a short tail of tiny round pip-shaped embers. Frame 2: four more comets in mid-fall on the same diagonal, tails longer and brighter, pip embers scattering behind them, and a much larger white-hot shape starting to appear at the top-left edge. Frame 3 (peak): the giant sixth comet, three times larger than the others and white-hot with a #FFC15E rim, slams into the dead centre of the cell, releasing a wide ember-orange shockwave ring, with the first five comets' impact sparks around it. Frame 4: explosion bloom, a huge round burst of #FFF3D6 and #FFC15E at the centre with an expanding orange shockwave ring and flying burning shards. Frame 5: the bloom collapses into a glowing scorch ring on the ground, with a dice-face scorch mark of six round glowing pips in two columns of three at the centre, and rising embers around it. Frame 6: the scorch mark and ring fade to dim orange, with drifting ash flakes and a few small pip-shaped embers floating upward, mostly dark and sparse. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) ต้องเป็น 6 ช่องเท่ากันพอดี 2 แถว x 3 คอลัมน์ ไม่มีเอฟเฟกต์ข้ามช่องหรือชนขอบช่อง 2) เฟรม 3 ต้องเห็นดาวหางลูกที่หกใหญ่กว่าลูกอื่นราว 3 เท่า สีขาวร้อน ตกกลางช่อง พร้อมวงช็อกเวฟส้มชัดเจน 3) เฟรม 5 ต้องมีรอยไหม้หน้าลูกเต๋าหกแต้ม (จุดกลม 2 คอลัมน์ x 3) ไม่เพี้ยนเป็นตัวเลขหรือตัวอักษร 4) พื้นหลังต้องดำสนิท ไม่มีไล่เฉด และสีต้องอยู่ในโทนส้มถึงขาวร้อน ถ้าข้อใดไม่ผ่านให้เจนใหม่

---

### 2. ท่าไม้ตายสายน้ำแข็ง: ทอยสุดท้ายแห่งเหมันต์

**ไฟล์:** `fx_ult_mage_frost.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เอฟเฟกต์อัลติเมทของเมจสายน้ำแข็งที่เรียกหอกน้ำแข็งและแผ่นธารน้ำแข็งถล่มลงมาทับศัตรู เล่นทีละเฟรมบนสนามรบด้วยการผสมสีแบบ additive (พื้นดำจะโปร่งใส)

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Effect: an ice ultimate called "Winter's Last Roll" that calls down ice to crush enemies, in glacier blue #7FD3F0, frost white #E9F8FF and deep ice blue. It is a storm of huge falling icicle spears and a crashing glacier slab, not a giant die. Frame 1: swirling snow gathers into a tight spiral and begins to freeze mid-air, small six-point snowflakes whose arms end in round dice-pip dots drift around a pale blue core. Frame 2: the snow hardens into several long, sharp icicle spears forming overhead, pointing downward, with a large six-point pip-tipped snowflake glowing above them. Frame 3: the spears rain down diagonally from upper right to lower left in a dense volley, bright white tips, streaks of frost trailing behind each spear. Frame 4, the peak: a massive jagged glacier slab smashes down in the centre with a burst of glass-like shards exploding outward, brightest white-blue flash at the impact point, strong bold silhouette. Frame 5: shards and hail sweep outward in a wide ring, leaving faceted ice crystals standing on the ground, a few pip-tipped snowflakes spinning in the air. Frame 6: the glow dims, soft frost mist curls up and sparkling flakes fade away, only a few small crystals and glints remain. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) ต้องเป็นตาราง 2x3 ช่องเท่ากัน แต่ละเฟรมอยู่กลางช่อง ไม่ชนกัน 2) เฟรม 4 ต้องเป็นจุดสูงสุดที่เห็นแผ่นธารน้ำแข็งกับเศษแก้วกระเด็นชัด และต้องไม่มีลูกเต๋ายักษ์ 3) เกล็ดหิมะต้องมี 6 แฉก ปลายแฉกเป็นจุดกลม (pip) และสีต้องเป็นฟ้า-ขาว-น้ำเงินเข้มเท่านั้น 4) พื้นหลังต้องดำสนิท ไม่มีไล่เฉด ไม่มีตัวหนังสือ ถ้าข้อใดไม่ผ่านให้สั่งใหม่

---

### 3. ท่าไม้ตายสายสายฟ้า: กลองศึกยักษ์ฟ้า

**ไฟล์:** `fx_ult_mage_storm.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เอฟเฟกต์อัลติเมทของนักเวทสายพายุ แสดงทับสนามรบตอนใช้ท่า "กลองศึกยักษ์ฟ้า" เล่นเป็นแอนิเมชัน 6 เฟรมจากชีตนี้ แล้วบลอกแบบ additive ให้เนื้อดำหายไป

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Theme: a storm-mage ultimate called the drumroll of the sky giants, in storm gold #F2C230, violet arcs #8A6CFF and white flashes. Frame 1: a churning violet storm-cloud ceiling forms across the top of the cell, swirling and starting to glow from within, with a few faint gold sparks. Frame 2: two enormous cloud-giant hands rise out of the cloud as bold readable silhouettes, each gripping a drumstick made of pure crackling white-gold lightning, violet arcs wrapping the fingers. Frame 3: the first drumbeat, one thick forked golden bolt slams down from a drumstick to the ground, a white impact flash at its tip and small dice-pip sparks (round dots in 1-6 patterns) scattering around it. Frame 4, the peak: both giant hands strike together, several branching golden and white bolts hit at once, a big bright white flash at the centre, bursts of round pip-sparks arranged like dice faces, violet arcs jumping between the bolts. Frame 5: the bolts have vanished and forked golden lightning races outward along the ground in jagged lines, violet arcs crackling, fewer pip-sparks, the cloud ceiling dimming. Frame 6: faint static arcs and small drifting gold and violet sparks fade out, with only a thin dim violet wisp of cloud remaining. Strong silhouettes, high contrast against black, one clear focal point in each frame. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** (1) ต้องมี 6 เฟรมเท่ากันเป๊ะ เรียง 2x3 และไม่มีเอฟเฟกต์ล้ำข้ามช่อง (2) เฟรม 2 ต้องเห็นมือยักษ์สองข้างถือไม้กลองสายฟ้าชัดเจนเป็นเงา ไม่ใช่แค่เมฆมั่ว ๆ (3) เฟรม 4 ต้องสว่างและมีสายฟ้าหลายเส้นที่สุด ส่วนเฟรม 6 ต้องจางที่สุด (4) พื้นหลังต้องดำสนิท ไม่มีไล่เฉด ไม่มีตัวอักษร และโทนต้องเป็นทองกับม่วง ถ้าไม่ผ่านให้เจนใหม่

---

### 4. ท่าไม้ตายนักบวชสายซัพพอร์ต: ราตรีพันโคมไฟ

**ไฟล์:** `fx_ult_cleric_lantern.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เล่นทับฝั่งฮีโร่ทั้งทีมตอนใช้อัลติเมตฮีล+โล่+บัฟโจมตี วาดแบบ additive blend ทีละเฟรมตามลำดับเวลา โดยเฟรม 4 เป็นจุดพีก

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. A gentle night-festival blessing, calm and warm, not a battle attack, in amber #FFC857 and cream #FFF4D6 with soft green heal sparkles. Frame 1: a single small candle flame glows in the centre of the cell, cream-white core and amber halo, with two or three tiny green sparkles beside it. Frame 2: a few small paper lanterns, each a soft glowing amber square with a tiny painted dice pip (a round dot pattern), begin to rise from the lower middle of the cell, the candle flame still faintly visible at the bottom. Frame 3: dozens of paper lanterns of varied sizes drift upward like a slow tide, the glowing squares spreading across the cell, each with a tiny pip, small green sparkles scattered between them. Frame 4 (peak): the lanterns fill the whole frame in a bright warm cloud, and from them thin threads of cream light fall straight downward, ending in large soft translucent amber shell-shaped glows in the lower part of the cell like gentle shields, with green heal sparkles around them. Frame 5: the lanterns burst softly into gently falling ember sparks in amber and cream, the shell-glows fading, a few green sparkles drifting down. Frame 6: only a sparse scatter of soft warm motes and faint embers remain, small and dim, fading out. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** (1) ต้องมี 6 ช่องเท่ากัน 2x3 ไม่มีเฟรมไหนล้ำเข้าช่องข้างเคียง (2) เฟรม 4 ต้องสว่างและแน่นที่สุด มีเส้นแสงทิ้งลงและโล่เรืองสีอำพันด้านล่างชัดเจน ส่วนเฟรม 1 และ 6 ต้องเล็กและจางที่สุด (3) พื้นหลังดำสนิท ไม่มีพื้น ตัวละคร หรือตัวอักษร และโคมแต่ละดวงมีแค่จุดเต๋าเล็กๆ ไม่เป็นตัวเลข (4) อารมณ์ต้องเป็นงานเทศกาลยามค่ำคืน ไม่มีเปลวไฟรุนแรงหรือสะเก็ดระเบิดแบบสงคราม ถ้าไม่ผ่านข้อใดให้สั่งสร้างใหม่

---

### 5. ท่าไม้ตายนักบวชสายโจมตี: หน้าที่เจ็ดของลูกเต๋า

**ไฟล์:** `fx_ult_cleric_sun.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เอฟเฟกต์อัลติเมตของสายโจมตีนักบวช "ผู้ประทับตราตะวัน" ที่ฟาดศัตรูทุกตัวด้วยตราตะวันและแผดเผา พร้อมฮีลพวกเดียวกัน แสดงเต็มสนามรบแบบ additive blend เล่นทีละเฟรมตามลำดับ

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. A decree from fate itself, drawn in noon gold #FFB31A, verdict crimson #D94A38 and white-hot gold. Frame 1: the sky splits, a single jagged gold crack tears open at the top centre with thin bright light leaking out and a few tiny gold sparks. Frame 2: a colossal golden die descends from the crack, tilted and turning, its visible faces showing round dice pips (1-6 patterns) in glowing gold, with faint light streaks trailing above it. Frame 3: the die has turned to reveal a seventh face, a blazing sun-sigil made of a round sun with straight radiating rays (no other symbol), white-hot gold at its core, the die edges bright and a halo of gold light around it. Frame 4, the peak: the die stamps down with a heavy wax-seal impact at the bottom centre, a huge sun-seal shockwave ring with sun-ray notches blasts outward, crimson-gold cracks spread across the ground, with the brightest white-hot gold flash at the point of impact. Frame 5: glowing gold sun seals are left stamped on the ground in a spread-out pattern, ember-red crimson burn flames flicker above them, the shockwave ring thinning and fading. Frame 6: the seals dim to faint outlines, small gold motes stream upward and fade out, a few last crimson embers drift, mostly empty space. Strong silhouettes, high contrast against black, a clear focal point in every frame. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) ต้องมี 6 เฟรมเท่ากัน 2x3 ไม่มีเส้นหรือแสงข้ามช่อง และพื้นหลังดำสนิทไม่ไล่เฉด 2) เฟรม 3 ต้องเห็นหน้าที่เจ็ดเป็นดวงอาทิตย์กลมมีรังสีเท่านั้น ไม่มีสัญลักษณ์อื่น หรือตัวอักษร 3) จุดพีคอยู่เฟรม 3-4 (แรงกระแทกผนึกขี้ผึ้งและรอยแตกแดง-ทองสว่างที่สุด) แล้วค่อยจางลงถึงเฟรม 6 4) ลูกเต๋าต้องมีแต้มเป็นจุดกลม และสีหลักต้องเป็นทอง/แดงเข้ม ถ้าไม่ตรงให้สร้างใหม่

---

### 6. ภาพคัตอิน นักเวท

**ไฟล์:** `portrait_mage.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** แสดงเป็นภาพครึ่งตัวสไลด์เข้ามาตอนใช้อัลติเมตของทุกเส้นทางนักเวท โดยโค้ดจะใส่สีประจำเส้นทางทับเพิ่มเอง ภาพนี้จึงต้องเป็นแสงโทนอุ่นกลางๆ

**แนบรูปอ้างอิง:** `char_mage_t1_sheet.png` (สไปรต์ฮีโร่ Hexweaver) พร้อมรูปสไตล์เกม เพื่อให้หน้าตาและชุดตรงกับในเกม

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Cut-in bust portrait of the game's mage hero "Hexweaver", matching the attached character sprite sheet exactly in face, hair and outfit: a young witch with a wide purple pointed hat with a gold band studded with tiny round dice-pip dots, long flowing purple hair, a purple-and-gold robe with a high collar and a billowing cape, holding a wooden staff topped with a glowing blue-violet orb that has a warm white-gold core. Dynamic three-quarter view, waist-up, casting pose: one hand thrust forward toward the viewer with the palm open and fingers spread, the other hand gripping the staff, a determined confident smile, bright eyes. Warm white-gold magic light rises from below and softly lights her chin, cheeks and the underside of the hat brim, balanced by the soft top-left key light. The lighting is neutral-warm and not tinted toward any single element. Her cape, hair and hat tip are blown sideways by a magical wind, with a few small gold sparkles and tiny dice-pip dots drifting around the open hand. Strong readable silhouette, expressive face, bold dark outline, rich shading, the whole figure fully inside the frame with a little empty space around it. Keep the subject's colours to purples, violets, golds, warm skin tones and browns, with no pink. Background pure flat magenta #FF00FF, no gradient, no shadow on the background, no magenta anywhere in the subject. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** (1) เทียบหน้า ทรงผม สีผม และหมวกกับสไปรต์ในเกมว่าเป็นคนเดียวกัน ถ้าต่างมากให้สร้างใหม่โดยย้ำการแนบ `char_mage_t1_sheet.png` (2) ลูกแก้วบนไม้เท้าต้องเป็นม่วงน้ำเงินกับแกนทองขาว ไม่เอนไปทางชมพู และต้องไม่มีสีชมพูหรือม่วงแดงในตัวละคร ไม่งั้นตอนลบพื้นหลังจะกินเนื้อภาพ (3) แสงต้องเป็นโทนอุ่นกลางๆ ไม่ติดสีธาตุใดธาตุหนึ่ง (4) มือที่ยื่น ไม้เท้า และปลายหมวกต้องอยู่ในกรอบครบ และพื้นหลังต้องเป็นสีเรียบสีเดียว ไม่มีเงาหรือไล่เฉด ถ้าไม่ผ่านให้สร้างใหม่

---

### 7. ภาพคัตอิน นักบวช

**ไฟล์:** `portrait_cleric.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว

**ใช้ทำอะไร:** ใช้เป็นภาพครึ่งตัวสไลด์เข้ามาตอนใช้อัลติเมทของคลีริกทั้งสองสาย โดยโค้ดจะเติมสีประจำสายทับทีหลัง ภาพนี้จึงใช้แสงอุ่นกลางๆ

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single cut-in bust portrait of the game's cleric hero, matching the attached character sheet exactly in outfit, colours and proportions: a kind young healer with long flowing hair, wearing white-and-green hooded vestments with gold trim, the hood resting down behind the head, and a small round gold clasp on the chest studded with tiny dice-pip dots. Dynamic three-quarter view, waist-up, body turned slightly while the face looks toward the viewer. One hand is raised open at chest height, holding a small floating orb of soft warm golden light. The other hand grips a tall golden staff topped with a glowing warm-white orb, with a simple rounded ornamental frame around the orb and no cross-shaped or symbolic motifs. The expression is serene but resolute, with gentle eyes and a faint determined smile. Neutral warm golden lighting only, with no coloured tint, and a few small warm sparkles drifting near the raised hand. Strong readable silhouette, with the staff, hand and hair fully inside the canvas and a small margin around the figure. Skin in warm tan-peach tones, with no pink or magenta anywhere on the character. Background pure flat magenta #FF00FF, no gradient, no shadow on the background, no magenta anywhere in the subject. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) เทียบสีชุดกับสไปรต์ `char_cleric_t1_sheet.png`: ขาว เขียว และขอบทองต้องตรงกัน ทรงผมและสีผมก็ต้องเป็นคนเดียวกัน 2) ผมและผิวต้องไม่มีสีชมพู/ม่วงแดงปนกับพื้นหลัง และไม่มีแสงสีอื่นนอกจากทองอุ่น 3) ไม้เท้าและลูกแก้วต้องไม่มีรูปกากบาทหรือสัญลักษณ์ทางศาสนา และมือ ไม้เท้า กับผมต้องไม่ถูกตัดขอบภาพ 4) พื้นหลังต้องเป็นสีมาเจนต้าเรียบ ไม่มีตัวอักษร ถ้าข้อใดไม่ผ่านให้เจนใหม่

---

### 8. ตราประจำสาย 5 แบบ

**ไฟล์:** `ui_path_emblems.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 5 ชิ้น 1 แถว x 5: fire, frost, storm, lantern, sun

**ใช้ทำอะไร:** แสดงข้างแถบ HP ของฮีโร่และบนการ์ดเลือกเส้นทาง โดยย่อเหลือเล็กสุดราว 32 px จึงวาดเป็นตราวงกลมขอบทองที่มีสัญลักษณ์เรียบ หนา และอ่านง่าย

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Icon sheet of exactly 5 path emblems in one row, 1536x512, equal cells, same size and outline weight, each centred, clear gaps between them. Each emblem is a round badge with a gold rim and a thick dark outline, a bold simple silhouette that stays readable when shrunk to 32 pixels, minimal fine detail, strong contrast between symbol and badge face. Emblem 1, fire: a single bold flame whose tongues each hold a round dice-pip dot, ember orange and warm yellow on a deep brown-red badge face. Emblem 2, frost: a six-arm snowflake with a round pip dot at the tip of every arm, glacier blue and pale ice-white on a deep navy badge face. Emblem 3, storm: a bold forked lightning bolt with small spark dots around it, storm gold bolt on a deep indigo-violet badge face (a blue-leaning violet, not pink). Emblem 4, lantern: a small paper lantern with a lit candle glow inside and a few pip-dot sparks of light, amber and cream on a dark warm brown badge face. Emblem 5, sun: a sun-sigil seal with a round centre and short bold triangular rays, noon gold on the face with a crimson (red, not pink) outer rim. Background pure flat magenta #FF00FF, no gradient, no shadow on the background, no magenta anywhere in the subject. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** นับตราให้ครบ 5 วงเรียงแถวเดียว ขนาดเท่ากัน ห่างกันชัดเจน เพราะต้องตัดเป็น 5 ช่องเท่าๆ กัน (ช่องละประมาณ 307 px) ย่อภาพเหลือ 32 px แล้วยังต้องแยกไฟ น้ำแข็ง สายฟ้า โคมไฟ และดวงอาทิตย์ออกจากกันได้ทันที ตรวจว่าไม่มีสีชมพูหรือ magenta ในตัวตรา โดยเฉพาะม่วงของพายุและขอบแดงของตราดวงอาทิตย์ ถ้าไม่ผ่านข้อใดให้สร้างใหม่

---

### 9. ไอคอนสถานะใหม่ 5 แบบ

**ไฟล์:** `ui_status_icons_paths.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 5 ชิ้น 1 แถว x 5: scorch, frozen, brand, vigil, chill

**ใช้ทำอะไร:** ไอคอนสถานะดวงเล็กที่ลอยอยู่เหนือศัตรูหรือพันธมิตร แสดงเล็กสุดประมาณ 28 px จึงต้องเป็นรูปทรงหนา ตัดเส้นขอบชัด และอ่านออกในพริบตา

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 5 status icons in one row, equal cells, same size and outline weight, each centred, clear gaps between them, each icon bold and chunky with a thick dark outline and a simple strong silhouette that stays readable when shrunk to 28 pixels. From left to right: 1) scorch, a bright orange flame with a yellow core and a small glowing smouldering ember at its base, with two tiny ember dots drifting up beside it; 2) frozen, a faceted block of pale cyan ice crystal with clear bright highlight facets and a white glint on its top-left edge, with a faint pattern of three round dice pips frozen inside; 3) brand, a round wax seal in deep crimson red with a gold rim, stamped with a simple golden sun of short rays at its centre, small molten wax edges at the bottom; 4) vigil, a small lit candle of cream wax in a tiny brass dish, with a warm yellow flame and a soft round golden halo of light around it; 5) chill, a pale icy blue snowflake with six sturdy arms and a small downward arrow of frost beneath it, in white and light blue. Keep the five icons clearly different in colour and shape: orange, cyan, crimson and gold, warm yellow, pale blue. Background pure flat magenta #FF00FF, no gradient, no shadow on the background, no magenta anywhere in the subject. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) ต้องมีไอคอนครบ 5 ดวงเรียงแถวเดียว ขนาดเท่ากัน มีช่องว่างพอให้ตัดแบบ 5x1 โดยไม่ล้ำเซลล์ข้างเคียง 2) ย่อลงเหลือ 28 px แล้วยังแยกออกว่าเป็นไฟ น้ำแข็ง ตราผนึก เทียน และเกล็ดหิมะ ถ้าเล็กแล้วเบลอหรือรายละเอียดเยอะเกินให้สร้างใหม่ 3) ตราผนึกต้องเป็นสีแดงเข้มกับทอง ไม่ออกชมพู และในตัวไอคอนไม่มีสีม่วงแดงหรือชมพูที่จะกลืนกับพื้น 4) ห้ามมีตัวอักษรหรือตัวเลข จุดบนก้อนน้ำแข็งต้องเป็นแต้มลูกเต๋าเท่านั้น

---

### 10. เอฟเฟกต์ปลุกสาย (ตอนเลือกสาย)

**ไฟล์:** `fx_path_awaken.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1–f6

**ใช้ทำอะไร:** เล่นทับตัวฮีโร่ตอนผู้เล่นเลือกเส้นทางสกิลหรือปลดล็อกเทียร์ใหม่ โดยวาดเป็นสีขาว/เทาอ่อนล้วนแล้วย้อมสีตามเส้นทางด้วยโค้ด และบวกแสงแบบ additive

```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Light-effect sprite sheet of 6 frames, 1536x1024, exactly 2 rows x 3 columns, six equal cells, frames in time order left to right, top to bottom, each frame centred with clear empty space, nothing touching a neighbour, same scale in every cell. Drawn entirely in white and pale grey luminance only, no hue, no colour tint, so it can be tinted in code. Frame 1: a small, bright white point of light at the bottom centre of the cell, where a hero's feet would be, with a tiny soft glint and two or three faint specks. Frame 2: a flat ring of round dice-pip dots in 1-to-6 pip patterns spins outward on the ground as a wide ellipse around the bright point, with short motion trails behind the dots. Frame 3: a tall, narrow pillar of white light rises from the centre of the ground ring, with rising sparks and small pixel stars climbing along it, the ring still visible at its base. Frame 4, the peak: a radiant burst at its largest and brightest, a bold circular halo ring around a blazing white core, six-point star flares radiating outward in a clean symmetrical shape, a few pip dots scattered on the halo, a strong clear silhouette. Frame 5: the burst has collapsed into a thinner pillar, and small glowing motes spiral upward in a loose helix, with a faint remaining halo ring below. Frame 6: only a soft, dim, fading glow with a few last drifting motes and a barely visible ring, mostly empty space. Light effects only, glowing pixel shapes designed for additive blending. Background pure flat black, no gradient, no objects, no characters. No text, letters or numbers.
```

**ตรวจหลังได้ภาพ:** 1) ภาพต้องเป็นขาว/เทาล้วน ไม่มีสีอื่นปน ถ้ามีเฉดสีให้สร้างใหม่ 2) เฟรม 4 ต้องสว่างและใหญ่ที่สุด เห็นวงแหวน halo กับแฉกดาว 6 แฉกชัด และเฟรม 6 ต้องจางที่สุด 3) แต่ละเฟรมอยู่กลางช่อง ไม่ชนหรือข้ามเส้นแบ่งช่อง และพื้นหลังดำสนิทไม่มีไล่เฉด 4) ต้องเห็นจุดเต๋าในวงแหวนเฟรม 2 ถ้าไม่ครบตามนี้ให้สร้างใหม่
