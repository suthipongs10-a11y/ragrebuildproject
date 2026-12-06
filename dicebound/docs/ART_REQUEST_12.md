# คำสั่งสร้างภาพชุดที่ 12 — เตาหลอมใต้ธารน้ำแข็ง (Cinderfrost Deeps) (25 ข้อ)

ร่างโดย Forge (งาน D09) จากรายการที่กำหนดไว้

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/12_cinderfrost/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง) · scene = ภาพฉากเต็ม
**ห้ามมีตัวหนังสือ** ในทุกภาพ · **ระวังแสงชมพู:** ชิ้นบนพื้น magenta ต้องไม่มีแสงเรืองสีชมพูรอบชิ้น
**ทิศ:** บอสและมอนสเตอร์ทุกตัวหันซ้าย
**ลำดับที่แนะนำ:** หมวด A (บอสใหญ่) → C → D → F → E → B
**เคล็ดลับ:** เมื่อได้ภาพบอสชีตแรกแล้ว ให้แนบภาพนั้นเป็นภาพอ้างอิงเพิ่มตอนทำชีตถัดไปและภาพหน้าของบอสตัวเดียวกัน หน้าตาจะตรงกัน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | คัลดริธ ร่างน้ำแข็ง (เฟส 1) | `boss_kaldrith_frozen.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: idle, windup, attack, hurt, crack, intro |
| 2 | คัลดริธ ร่างสุริยะ (เฟส 2) | `boss_kaldrith_sun.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: idle, windup, special, attack, hurt, defeated |
| 3 | ภาพพอร์เทรตคัลดริธ | `boss_kaldrith_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 4 | เสาน้ำแข็งแห่งคัลดริธ | `boss_kaldrith_pillars.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: pillar_intact, pillar_cracked, pillar_stump |
| 5 | ลมหายใจน้ำแข็งของคัลดริธ | `fx_kaldrith_frost_breath.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 6 | คัลดริธตื่น เปลือกน้ำแข็งแตก | `fx_kaldrith_awaken.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 7 | การปะทุของลาวาใต้พื้น | `fx_kaldrith_eruption.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 8 | แผ่นเกราะน้ำแข็งของแบรนน็อค | `fx_brannoch_plate.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 9 | เปลวไฟเผาไหม้ต่อเนื่อง | `fx_burn_tick.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 10 | ชีตบอส แบรนน็อค | `boss_brannoch.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: idle, windup, attack, special, hurt, defeated |
| 11 | ภาพพอร์เทรตแบรนน็อค | `boss_brannoch_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 12 | ชีตบอสร่างหลอมเหลว | `boss_brannoch_molten.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle, attack, hurt |
| 13 | มอนสเตอร์ชุดแรก: อิมป์, ด้วง, โกเลม | `monsters_cinderfrost_a.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: frostrivet_imp_idle, frostrivet_imp_attack, frostrivet_imp_hurt, slagback_crawler_idle, slagback_crawler_attack, slagback_crawler_hurt, bellowsmith_golem_idle, bellowsmith_golem_attack, bellowsmith_golem_hurt |
| 14 | มอนสเตอร์ชุดที่สอง: หมาป่า, นกสาลิกา, ถังลาวา | `monsters_cinderfrost_b.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: rime_hound_idle, rime_hound_attack, rime_hound_hurt, frostmote_magpie_idle, frostmote_magpie_attack, frostmote_magpie_hurt, magma_cask_walker_idle, magma_cask_walker_attack, magma_cask_walker_hurt |
| 15 | ภาพเสริม: ด้วงเย็นตัว, ถังระเบิด, แอ่งลาวา | `monsters_cinderfrost_extra.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: slagback_crawler_cooled_idle, magma_cask_walker_death, molten_pool |
| 16 | ทางขึ้นธารน้ำแข็ง | `bg_cinder_act1.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 17 | ห้องโถงเถ้าถ่าน | `bg_cinder_act2.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 18 | เตาหลอมหัวใจ | `bg_cinder_act3.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 19 | ห้องบอสสุดท้าย | `bg_cinder_final.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 20 | โปสการ์ดธารน้ำแข็ง | `bg_cinder_map_card.png` | 1024x1024 | scene | ภาพเดี่ยว |
| 21 | ไทล์ลานหลอมน้ำแข็ง | `tiles_cinderfrost.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: anvil, bellows, slag_vent |
| 22 | โอเวอร์เลย์ทับไทล์ | `tile_overlays_cinderfrost.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: frost_crust, cracked_frost, molten |
| 23 | เอฟเฟกต์ไทล์แตก | `fx_tile_shatter.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: shatter_1, shatter_2, shatter_3, shatter_4, shatter_5, shatter_6 |
| 24 | กรอบกระดาน | `board_frame_cinderfrost.png` | 1536x1536 | magenta | ภาพเดี่ยว |
| 25 | ตราแผนที่ | `ui_cinderfrost_emblem.png` | 1024x1024 | magenta | ภาพเดี่ยว |

## A. บอสใหญ่

### 1. คัลดริธ ร่างน้ำแข็ง (เฟส 1)
**ไฟล์:** `boss_kaldrith_frozen.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: idle, windup, attack, hurt, crack, intro
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของบอสเฟสแรกขณะที่ยังถูกขังอยู่ในก้อนน้ำแข็ง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet, exactly 2 rows x 3 columns, six equal 512x512 cells, on flat #FF00FF magenta. Each cell holds one colossal sun-like furnace spirit, Kaldrith, a round molten face with a crown of forge-iron rays, frozen inside a huge jagged block of blue ice, facing LEFT, standing on an implied ground line near the cell bottom. Same scale and outline weight in every cell, subject centred, clear empty space around it, nothing touching a neighbour. Reading order: 1 idle, face dimly glowing through the ice; 2 windup, frost gathering at the mouth; 3 attack, exhaling a freezing breath to the left; 4 hurt, ice chipped and flinching; 5 crack, ice splitting with orange light pouring out; 6 intro, dormant, darker, eyes closed. No pink or magenta in the subject, glow stays inside the subject edges, no shadow on the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเป็น 6 ช่องเท่ากัน ตัวหันซ้ายทุกช่อง และขนาดเท่ากัน ถ้าน้ำแข็งออกโทนม่วงชมพู หรือแสงส้มฟุ้งลงบนพื้นหลัง ให้สร้างใหม่

### 2. คัลดริธ ร่างสุริยะ (เฟส 2)
**ไฟล์:** `boss_kaldrith_sun.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: idle, windup, special, attack, hurt, defeated
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของบอสเฟสสองหลังน้ำแข็งแตก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet, exactly 2 rows x 3 columns, six equal 512x512 cells, on flat #FF00FF magenta. Each cell holds Kaldrith, the Sleeping Sun, now a blazing molten sun spirit with a round glowing face and a crown of forge-iron rays, broken ice chains hanging from it, facing LEFT, standing on an implied ground line near the cell bottom. Same scale and outline weight in every cell, subject centred, clear empty space around it, nothing touching a neighbour. Reading order: 1 idle; 2 windup, swelling brighter with rays drawn in; 3 special, erupting with rays flared wide; 4 attack, hurling a molten glob to the left; 5 hurt, flinching; 6 defeated, cooling into dark cracked slag. Orange, yellow and iron-grey only, no pink or magenta in the subject, glow stays inside the subject edges, no shadow on the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าช่อง special มีรังสีกางกว้างกว่าช่องอื่นชัดเจน และช่อง defeated ดูเป็นตะกรันมืด ถ้าแสงเรืองไหลไปติดพื้นหลังสีม่วงแดง ให้สร้างใหม่

### 3. ภาพพอร์เทรตคัลดริธ
**ไฟล์:** `boss_kaldrith_portrait.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพใบหน้าบอสบนหน้าจอเปิดฉากและหน้าสรุปการต่อสู้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single dramatic close portrait of Kaldrith, the Sleeping Sun, a colossal furnace spirit with a round molten face and a crown of forge-iron rays, in three-quarter view turned slightly LEFT, filling most of the square canvas with a small margin of empty space around it. The left half of the face is encased in jagged blue ice with frost crystals and a dim, sleepy eye. The right half is blazing molten orange and yellow with a fierce open eye, cracks of light and a heavy brow. Iron rays run across both halves. Flat #FF00FF magenta background, no pink or magenta in the subject, glow stays inside the subject edges, no shadow on the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าใบหน้าแบ่งครึ่งน้ำแข็ง/หลอมเหลวชัดเจนและไม่ถูกตัดขอบภาพ ถ้ามีสีชมพูหรือม่วงปนในตัวละคร ให้สร้างใหม่

### 4. เสาน้ำแข็งแห่งคัลดริธ
**ไฟล์:** `boss_kaldrith_pillars.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: pillar_intact, pillar_cracked, pillar_stump
**ใช้ทำอะไร:** เสาน้ำแข็งในสนามรบที่แตกทีละขั้นตามความเสียหาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Prop sheet, exactly 1 row x 3 columns, three equal 512x512 cells, on flat #FF00FF magenta. Each cell holds one rime pillar, a tall jagged column of blue ice with dwarven forge-iron bands, standing on an implied ground line near the cell bottom. Same scale and outline weight in every cell, each pillar centred with clear empty space around it, nothing touching a neighbour. Reading order: 1 rime pillar intact, tall, smooth, glittering; 2 cracked, deep fractures with chipped edges and a missing shard; 3 shattered stump, a low broken base with scattered ice shards close to it. Blue, white and iron-grey only, no pink or magenta in the subject, no glow or shadow on the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเสา 3 ต้นสูงลดหลั่นตามความเสียหาย และเศษน้ำแข็งไม่ลอยไปชนช่องข้างเคียง ถ้าไม่ครบ 3 ช่องเท่ากัน ให้สร้างใหม่

## B. เอฟเฟกต์ท่าบอส

### 5. ลมหายใจน้ำแข็งของคัลดริธ
**ไฟล์:** `fx_kaldrith_frost_breath.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนบอสคัลดริธพ่นลมหายใจเยือกแข็งใส่ฝั่งผู้เล่น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effects sheet on pure flat black, 2 rows x 3 columns, six equal cells, one animation in time order, reading order left to right then top to bottom. Each cell shows a cone of freezing mist and jagged ice shards travelling right to left, pale blue-white with white-hot cores. Frame 1: a small cold puff at the right edge of the cell. Frames 2-4: the cone widens and stretches leftward, with shards trailing. Frames 5-6: the cone thins, shards scatter, mist fades. The effect is centred in each cell with clear black space around it, nothing touching a neighbouring cell, same scale in every cell. No characters, no text, no UI.
```
**ตรวจหลังได้ภาพ:** ดูว่ากรวยพุ่งจากขวาไปซ้ายทุกเฟรมและไม่ล้นข้ามช่อง พื้นหลังต้องดำสนิท ถ้ามีเส้นกริดหรือพื้นเทาให้สร้างใหม่

### 6. คัลดริธตื่น เปลือกน้ำแข็งแตก
**ไฟล์:** `fx_kaldrith_awaken.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนคัลดริธทำลายเปลือกน้ำแข็งและตื่นขึ้นเป็นบอสสุดท้าย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effects sheet on pure flat black, 2 rows x 3 columns, six equal cells, one animation in time order, reading order left to right then top to bottom. Each cell shows a round ice shell shattering outward from the cell centre. Frame 1: the shell glows with hairline cracks. Frame 2: the cracks widen and a gold glint leaks out. Frames 3-4: the shell bursts and blue-white shards fly outward, with a burst of orange-gold sunlight behind them. Frames 5-6: the shards spread and fade, the light dims to embers. The effect is centred in each cell with clear black space around it, nothing touching a neighbouring cell, same scale in every cell. No characters, no text, no UI.
```
**ตรวจหลังได้ภาพ:** แสงส้มทองต้องอยู่หลังเศษน้ำแข็งและศูนย์กลางต้องตรงกันทุกเฟรม ถ้าแสงล้นเต็มช่องจนติดกันให้สร้างใหม่

### 7. การปะทุของลาวาใต้พื้น
**ไฟล์:** `fx_kaldrith_eruption.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนคัลดริธทำให้พื้นสนามปะทุเป็นเสาลาวาโจมตีทั้งแถว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effects sheet on pure flat black, 2 rows x 3 columns, six equal cells, one animation in time order, reading order left to right then top to bottom. Each cell shows a ground eruption spanning the cell width, with the ground line near the cell's bottom. Frame 1: glowing red cracks along the ground. Frame 2: small molten spurts break through. Frames 3-4: tall molten pillars and embers burst upward across the whole width, red-gold with white-yellow cores. Frames 5-6: the pillars collapse into falling embers and fading sparks. Clear black space around the effect in each cell, nothing touching a neighbouring cell, same scale in every cell. No characters, no text, no UI.
```
**ตรวจหลังได้ภาพ:** เสาลาวาต้องเริ่มจากเส้นพื้นใกล้ขอบล่างของช่องและสูงสุดที่เฟรม 3-4 ถ้าเสาทะลุขอบช่องหรือคาบเกี่ยวช่องข้างเคียงให้สร้างใหม่

### 8. แผ่นเกราะน้ำแข็งของแบรนน็อค
**ไฟล์:** `fx_brannoch_plate.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์เกราะของแบรนน็อคกันการโจมตีแล้วแตกกระจาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effects sheet on pure flat black, 2 rows x 3 columns, six equal cells, one animation in time order, reading order left to right then top to bottom. Each cell shows one hexagonal ice plate centred in the cell, pale blue with white facets. Frames 1-3: the plate flashes as it blocks a hit, with a bright white impact flare and a ring of frost sparks that grows each frame. Frame 4: fine cracks spread across the plate. Frame 5: the plate bursts into angular shards. Frame 6: the shards scatter outward and fade. Clear black space around it in each cell, nothing touching a neighbouring cell, same scale in every cell. No characters, no text, no UI.
```
**ตรวจหลังได้ภาพ:** แผ่นต้องเป็นหกเหลี่ยมชัดเจนในเฟรม 1-3 และแตกในเฟรม 4-6 ถ้าลำดับสลับกันหรือแผ่นเปลี่ยนขนาดมากให้สร้างใหม่

### 9. เปลวไฟเผาไหม้ต่อเนื่อง
**ไฟล์:** `fx_burn_tick.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์สถานะเผาไหม้ที่วนซ้ำเหนือหน่วยทุกครั้งที่โดนดาเมจ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effects sheet on pure flat black, 2 rows x 3 columns, six equal cells, one seamless looping animation in time order, reading order left to right then top to bottom. Each cell shows a small lick of orange flame with yellow core, with a few tiny embers rising above it. The flame sways and flickers differently in each frame, the embers drift upward, and frame 6 leads smoothly back into frame 1. The flame base sits near the lower middle of the cell. Clear black space around it in each cell, nothing touching a neighbouring cell, same scale in every cell. No characters, no text, no UI.
```
**ตรวจหลังได้ภาพ:** ฐานเปลวไฟต้องอยู่ตำแหน่งเดียวกันทุกเฟรมเพื่อให้วนลูปเนียน ถ้าเปลวใหญ่เกินไปหรือเฟรม 6 กับเฟรม 1 กระโดดมากให้สร้างใหม่

## C. บอสกลาง

### 10. ชีตบอส แบรนน็อค
**ไฟล์:** `boss_brannoch.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: idle, windup, attack, special, hurt, defeated
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของมิดบอส Brannoch Coldhammer ทุกท่าทาง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Character sheet on flat #FF00FF magenta, a grid of 2 rows x 3 columns, six equal cells, one pose per cell, each centred with clear empty space around it, nothing touching or overlapping a neighbour, same scale and outline weight in every cell. Boss Brannoch Coldhammer, a giant broad dwarf in heavy ice-plate armour, frost-white braided beard, ember-orange eyes, red-hot anvil chained to his back, massive two-handed forge hammer. He FACES LEFT, full body on an implied ground line near each cell's bottom. Reading order: 1 idle, three hexagonal frost plates floating at chest and shoulders; 2 windup, hammer raised overhead; 3 attack, hammer slammed down to the left; 4 special phase 2, plates gone, armour cracked and glowing molten orange, roaring; 5 hurt, recoiling; 6 defeated, kneeling, hammer dropped, glow fading. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่า 6 ช่องขนาดเท่ากัน ทุกท่าหันซ้าย และท่า idle มีแผ่นน้ำแข็งหกเหลี่ยมครบ 3 แผ่น ส่วนท่า special ต้องไม่มีแผ่นเลย ถ้ามีสีชมพูหรือแสงเรืองรั่วลงพื้นหลังให้สร้างใหม่

### 11. ภาพพอร์เทรตแบรนน็อค
**ไฟล์:** `boss_brannoch_portrait.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพใบหน้าบอสสำหรับหน้าจอเปิดฉากต่อสู้และกรอบข้อมูลบอส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single stern close portrait of Brannoch Coldhammer, a giant broad dwarf, head and shoulders, turned in three-quarter view toward the left. Heavy ice-plate armour with frost-rimmed pauldrons, long frost-white braided beard with iron rings, deep scowling brow, ember-orange eyes. Behind his shoulder the red-hot anvil on his back glows as a hard-edged orange and yellow shape, painted inside clean outlines like the rest of the subject. One hexagonal frost plate floats beside his chest. Subject centred on flat #FF00FF magenta with a margin all around. No pink or magenta in the subject, no glow, halo or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าแสงของทั่งเป็นรูปทรงขอบคมและไม่ฟุ้งออกไปบนพื้นหลังสีแมเจนต้า ถ้าฟุ้งหรือมีโทนชมพูปนในตัวละครให้สร้างใหม่

### 12. ชีตบอสร่างหลอมเหลว
**ไฟล์:** `boss_brannoch_molten.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle, attack, hurt
**ใช้ทำอะไร:** สไปรต์บอสเฟส 2 ร่างหลอมเหลวที่ใช้แทนชีตหลักหลังเปลี่ยนเฟส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Character sheet on flat #FF00FF magenta, one row x 3 columns, three equal cells, each pose centred with clear empty space around it, nothing touching a neighbour, same scale and outline weight in every cell. Brannoch Coldhammer in phase 2 molten form: giant broad dwarf, frost plates gone, ice armour cracked open with glowing molten orange seams, frost-white braided beard singed at the tips, ember-orange eyes blazing, red-hot anvil chained to his back, massive two-handed forge hammer now glowing at the head. He FACES LEFT, full body on an implied ground line near each cell's bottom. Reading order: 1 idle, braced and breathing heavily; 2 attack, hammer slammed down to the left; 3 hurt, recoiling with a pained roar. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ารอยแตกเรืองสีส้มอยู่ในเส้นขอบ ไม่มีแผ่นน้ำแข็งลอยอยู่ และขนาดตัวละครเท่ากับชีตหลัก ถ้าตัวละครชิดขอบช่องหรือแสงรั่วลงพื้นหลังให้สร้างใหม่

## D. มอนสเตอร์

### 13. มอนสเตอร์ชุดแรก: อิมป์, ด้วง, โกเลม
**ไฟล์:** `monsters_cinderfrost_a.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: frostrivet_imp_idle, frostrivet_imp_attack, frostrivet_imp_hurt, slagback_crawler_idle, slagback_crawler_attack, slagback_crawler_hurt, bellowsmith_golem_idle, bellowsmith_golem_attack, bellowsmith_golem_hurt
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของมอนสเตอร์ธรรมดาสามตัวแรกในด่าน Cinderfrost Deeps แถวละตัว สามท่า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sprite sheet on flat #FF00FF magenta, no pink or magenta in the subjects, no glow or shadow bleeding onto the background. Grid of exactly 3 rows x 3 columns, every cell the same size, each monster centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same scale and outline weight in every cell. All monsters FACE LEFT, full body standing on an implied ground line near the cell bottom. Columns are idle, attack, hurt. Reading order: Row 1 FROSTRIVET IMP, a tiny blue imp with an icy riveting hammer: idle, hammer swung back, recoiling in pain. Row 2 SLAGBACK CRAWLER, a beetle with a glowing red-hot shell: idle, lunging forward, flipped back stunned. Row 3 BELLOWSMITH GOLEM, a brass golem with leather bellows for lungs, puffing embers: idle, big ember puff, dented and staggering. No text, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าทุกตัวหันซ้าย ขนาดเท่ากันทุกช่อง และแสงเรืองของเปลือกด้วงกับประกายไฟไม่ล้นไปบนพื้นสีแมเจนต้า ถ้ามีสีชมพูปนในตัวมอนสเตอร์หรือตัวไหนติดขอบช่อง ให้สร้างใหม่

### 14. มอนสเตอร์ชุดที่สอง: หมาป่า, นกสาลิกา, ถังลาวา
**ไฟล์:** `monsters_cinderfrost_b.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: rime_hound_idle, rime_hound_attack, rime_hound_hurt, frostmote_magpie_idle, frostmote_magpie_attack, frostmote_magpie_hurt, magma_cask_walker_idle, magma_cask_walker_attack, magma_cask_walker_hurt
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของมอนสเตอร์ธรรมดาอีกสามตัวในด่านเดียวกัน แถวละตัว สามท่า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sprite sheet on flat #FF00FF magenta, no pink or magenta in the subjects, no glow or shadow bleeding onto the background. Grid of exactly 3 rows x 3 columns, every cell the same size, each monster centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same scale and outline weight in every cell. All monsters FACE LEFT, full body standing on an implied ground line near the cell bottom. Columns are idle, attack, hurt. Reading order: Row 1 RIME HOUND, a pale wolf with icicle fangs and a frost mane: idle, snarling pounce, yelping recoil. Row 2 FROSTMOTE MAGPIE, a glittering ice-feathered bird clutching a small pouch: idle, swooping peck, tumbling feathers. Row 3 MAGMA CASK WALKER, a banded barrel on stubby legs with lava bubbling at the lid: idle, lid-splash lunge, cracked and wobbling. No text, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่านกสาลิกายังถือถุงเล็กในทั้งสามท่า และลาวาที่ฝาถังไม่เรืองออกนอกตัว ถ้าแถวไหนขนาดไม่เท่ากันหรือมีตัวหันขวา ให้สร้างใหม่

### 15. ภาพเสริม: ด้วงเย็นตัว, ถังระเบิด, แอ่งลาวา
**ไฟล์:** `monsters_cinderfrost_extra.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: slagback_crawler_cooled_idle, magma_cask_walker_death, molten_pool
**ใช้ทำอะไร:** ภาพประกอบพิเศษ ได้แก่ ด้วงที่เปลือกเย็นลง เฟรมตายของถังลาวา และแอ่งลาวาบนพื้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Special sprite sheet on flat #FF00FF magenta, no pink or magenta in the subjects, no glow or shadow bleeding onto the background. Grid of exactly 1 row x 3 columns, every cell the same size, each subject centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same scale and outline weight in every cell. Reading order, left to right: first, the SLAGBACK CRAWLER beetle with a cooled, dark charcoal shell and only faint ember cracks, idle pose, FACING LEFT, standing on an implied ground line near the cell bottom. Second, the MAGMA CASK WALKER bursting apart, a death frame with banded barrel staves and iron hoops flying outward and lava splashing, all debris kept inside the cell. Third, a low molten pool on the ground seen from the side, a bubbling glowing puddle with a dark crusted rim. No text, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเศษถังไม่ล้นหรือชนขอบช่อง และแอ่งลาวาเป็นภาพเดี่ยวที่มองจากด้านข้างจริง ๆ ไม่ใช่มุมบน ถ้าด้วงยังแดงร้อนเกินไปหรือมีเงา/แสงเรืองซึมลงพื้นหลัง ให้สร้างใหม่

## E. ฉากหลัง

### 16. ทางขึ้นธารน้ำแข็ง
**ไฟล์:** `bg_cinder_act1.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่านที่ 1 บรรยากาศเงียบและหนาวเย็น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. Blue-white glacier cliffs rise behind a wind-scoured wooden mine scaffold, with frozen mine carts on stiff rails and icicles hanging from the beams. Faint orange glow leaks from deep cracks in the ice. The upper half is calm and open, with pale sky, soft drifting snow and distant ice ridges, leaving room for a flying ally. The lower third is a clear, flat, packed-snow and stone ground strip running edge to edge, where fighters stand, with only small pebbles and frost patches. Quiet, cold, cool blue palette with tiny warm accents.
```
**ตรวจหลังได้ภาพ:** ดูว่าแถบพื้นด้านล่างเรียบและเป็นแนวนอนจริง ครึ่งบนไม่รก และไม่มีตัวละครหรือข้อความ ถ้ามีให้สร้างใหม่

### 17. ห้องโถงเถ้าถ่าน
**ไฟล์:** `bg_cinder_act2.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่านที่ 2 ห้องโถงคนแคระที่จมอยู่ใต้น้ำแข็ง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. A dwarven stone hall entombed in clear blue ice, with carved pillars and arches visible inside the walls. Half-melted anvils and dripping tools sit in the background. Glowing orange slag rivers show through the translucent ice walls, casting warm light against cold teal shadows. The upper half is calm, with high vaulted ice ceiling and soft glow, leaving space for a hovering dragon. The lower third is a clear, flat, dark stone-tile floor strip with a thin wet-ice sheen, where fighters stand. Eerie mix of warm and cold light.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าแสงส้มจากน้ำแข็งไม่ฉูดฉาดจนกลบพื้น และพื้นด้านล่างยังอ่านง่าย ถ้าพื้นเป็นลายรกให้สร้างใหม่

### 18. เตาหลอมหัวใจ
**ไฟล์:** `bg_cinder_act3.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่านที่ 3 เตาหลอมขนาดมหึมาในปล่องภูเขาไฟ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. A cathedral-sized iron furnace with a great glowing mouth sits inside a lava caldera. Enormous ice chains hang from the dark rock to hold up the roof. Molten lava falls and glows in the far background, with embers floating in the red-gold haze. The upper half stays calm and softly lit, leaving room for a flying ally. The lower third is a clear, flat, scorched basalt platform strip with a few cracks lit orange, where fighters stand. Oppressive red-gold palette, deep shadows, heavy and dramatic.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าโซ่และเตามีขนาดใหญ่ตระการตาแต่ไม่บังกลางจอ และพื้นแบนชัดเจน ถ้าภาพมืดหรือแดงจนมองไม่เห็นรายละเอียดให้สร้างใหม่

### 19. ห้องบอสสุดท้าย
**ไฟล์:** `bg_cinder_final.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้กับบอสสุดท้าย มีแท่นน้ำแข็งทางขวาให้บอสนั่ง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. A vast round vault of dark stone. At the right stands a tall empty frozen pedestal of blue ice, ready for a boss to sit upon. Concentric rings of abstract geometric rune patterns, with no letters, are carved into the flat floor. Thick ice formations hang from the ceiling above, while orange magma light glows from cracks below and lights the ice from underneath. The upper half is calm and open for a flying dragon. The lower third is a clear, flat floor strip where fighters stand. Epic, cold above and fiery below.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าแท่นอยู่ด้านขวาและว่างเปล่า วงรูนต้องเป็นลวดลายล้วน ไม่ใช่ตัวอักษร ถ้ามีตัวอักษรหรือตัวละครให้สร้างใหม่

### 20. โปสการ์ดธารน้ำแข็ง
**ไฟล์:** `bg_cinder_map_card.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพบนการ์ดเลือกด่านในแผนที่ แสดงธารน้ำแข็งที่มีแสงเตาหลอมอยู่ข้างใต้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square postcard view, full painted scene, no characters, no text. A towering blue-white glacier with jagged ice peaks under a pale twilight sky. A cutaway of the ice below reveals a glowing forge with orange and gold light, small arched dwarven windows and molten rivers running beneath the glacier. Snow drifts and frozen pines frame the foreground. The composition is centred and readable at small size, with strong contrast between the cold blue top and warm glowing bottom. Cosy yet mysterious mood.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าองค์ประกอบอยู่กลางภาพและอ่านออกแม้ย่อเล็ก ไม่มีตัวอักษร ถ้าแสงเตาข้างล่างไม่เด่นให้สร้างใหม่

## F. กระดาน

### 21. ไทล์ลานหลอมน้ำแข็ง
**ไฟล์:** `tiles_cinderfrost.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: anvil, bellows, slag_vent
**ใช้ทำอะไร:** ไอคอนช่องบนกระดานวงรอบ 3 แบบ มองจากด้านบน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 1 row x 3 columns, every cell the same 512x512 size, on flat #FF00FF magenta, with no pink or magenta in the subjects. Each cell holds one square board tile seen flat from above, with a bevelled dwarven iron frame, centred with clear empty space around it, not touching its neighbours, same scale and outline weight in all three. Cell order, left to right: 1) ANVIL: a glowing anvil with a hammer resting on it, on a dark stone floor. 2) BELLOWS: a leather bellows with brass nozzle blowing bright embers. 3) SLAG VENT: a cracked stone vent leaking a risky red glow, ominous danger tile. All glow stays inside the tile frame and never spills onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าแบ่ง 3 ช่องเท่ากัน ไทล์ไม่ชนกัน และไม่มีสีชมพูหรือแสงเรืองรั่วออกนอกกรอบ ถ้า Slag Vent ดูไม่อันตรายพอให้สร้างใหม่

### 22. โอเวอร์เลย์ทับไทล์
**ไฟล์:** `tile_overlays_cinderfrost.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: frost_crust, cracked_frost, molten
**ใช้ทำอะไร:** เลเยอร์สถานะที่วางทับไทล์ใดก็ได้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 1 row x 3 columns, every cell the same 512x512 size, on flat #FF00FF magenta, with no pink or magenta in the subjects. Each cell holds one square overlay seen flat from above, centred with clear empty space around it, not touching its neighbours, same scale and outline weight. The centre of each overlay is left empty, flat magenta, so a tile shows through. Cell order, left to right: 1) FROST CRUST: a pale blue ice sheet with thick frost crystals along the edges, mostly clear centre. 2) CRACKED FROST: the same ice sheet split by jagged cracks, with chips breaking off. 3) MOLTEN: an orange glowing rim with dark heat cracks running inward, clear centre. Draw the ice as solid pale colours, not see-through. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ากลางภาพเป็นสีแมเจนต้าโล่งจริงและน้ำแข็งไม่โปร่งใสจนเจาะสีหาย ถ้าตรงกลางมีน้ำแข็งหนาเกินไปให้สร้างใหม่

### 23. เอฟเฟกต์ไทล์แตก
**ไฟล์:** `fx_tile_shatter.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: shatter_1, shatter_2, shatter_3, shatter_4, shatter_5, shatter_6
**ใช้ทำอะไร:** แอนิเมชันน้ำแข็งบนไทล์แตกแล้วความร้อนลอยขึ้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An effects sheet of one animation in 6 frames, 2 rows x 3 columns, every cell the same 512x512 size, on pure flat black, light effects only. Each frame is centred with empty black around it, nothing touching a neighbour, same scale in every frame, in reading order over a square tile footprint seen from above. Frame 1: a pale blue ice sheet, cracks appearing. Frame 2: cracks spread wide and shards lift. Frame 3: the ice bursts outward in sharp shards. Frame 4: shards scatter and fade, and orange glow shows beneath. Frame 5: orange heat shimmer and sparks rise. Frame 6: faint embers and warm haze fade out. No tile base, no text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่า 6 เฟรมเรียงเวลาถูก ขนาดเท่ากัน และพื้นหลังดำสนิท ถ้าเศษน้ำแข็งชนขอบช่องให้สร้างใหม่

### 24. กรอบกระดาน
**ไฟล์:** `board_frame_cinderfrost.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** กรอบประดับล้อมกระดานวงรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square ornamental board frame seen flat from above, centred in the canvas, on flat #FF00FF magenta, with no pink or magenta in the frame. The centre is a large empty area of flat magenta. The frame is dwarven riveted iron with carved rune corners and sturdy corner brackets. The top half is covered in pale blue ice, frost crystals and small icicles. The bottom half has glowing orange forge-metal, with molten seams and hot rivets. The two halves blend at the middle of the sides. Glow stays inside the frame and never bleeds onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** เช็กว่ากรอบสมมาตร ช่องกลางเป็นสีแมเจนต้าเรียบ และครึ่งบนน้ำแข็ง ครึ่งล่างโลหะเรืองไฟชัดเจน ถ้าแสงรั่วออกนอกกรอบให้สร้างใหม่

### 25. ตราแผนที่
**ไฟล์:** `ui_cinderfrost_emblem.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ตราโหนดของด่านบนแผนที่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single map emblem centred on flat #FF00FF magenta, with no pink or magenta in the subject and clear empty space around it. A radiant golden-orange sun sits at the heart of a large six-armed icy snowflake, with a bevelled, crystalline pale blue silhouette. Behind them, two crossed dwarven smith hammers with iron heads and wooden handles form an X. Bold symmetrical composition, readable at small size, thick dark outline. The warm glow stays inside the emblem outline and never bleeds onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเห็นสามองค์ประกอบซ้อนกันชัด (ค้อนไขว้ เกล็ดหิมะ ดวงอาทิตย์) และอ่านออกเมื่อย่อเล็ก ถ้ามีสีชมพูปนหรือเงารั่วให้สร้างใหม่
