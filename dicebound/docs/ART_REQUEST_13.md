# คำสั่งสร้างภาพชุดที่ 13 — เมืองจมน้ำ (The Ebbing Reach) (26 ข้อ)

ร่างโดย Forge (งาน D09) จากรายการที่กำหนดไว้

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/13_ebbing_reach/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง) · scene = ภาพฉากเต็ม
**ห้ามมีตัวหนังสือ** ในทุกภาพ · **ระวังแสงชมพู:** ชิ้นบนพื้น magenta ต้องไม่มีแสงเรืองสีชมพูรอบชิ้น
**ทิศ:** บอสและมอนสเตอร์ทุกตัวหันซ้าย
**ลำดับที่แนะนำ:** หมวด A (บอสใหญ่) → C → D → F → E → B
**เคล็ดลับ:** เมื่อได้ภาพบอสชีตแรกแล้ว ให้แนบภาพนั้นเป็นภาพอ้างอิงเพิ่มตอนทำชีตถัดไปและภาพหน้าของบอสตัวเดียวกัน หน้าตาจะตรงกัน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | บอสเดอะฮอลโลว์เบลล์ (ชีตหลัก) | `boss_hollow_bell.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: idle, windup, special, attack, hurt, defeated |
| 2 | บอสดำน้ำและโผล่ (ชีตท่าทางพิเศษ) | `boss_hollow_bell_dive.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: intro, dive_start, submerged, resurface, stunned, pull |
| 3 | พอร์เทรตบอส | `boss_hollow_bell_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 4 | ไอคอนระฆังนับถอยหลัง | `ui_toll_pips.png` | 1536x512 | magenta | 4 ชิ้น 1 แถว x 4: unlit, dim, bright, cracked |
| 5 | ระฆังตีประจำรอบ | `fx_bell_toll.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 6 | ระฆังคำรามใหญ่ | `fx_bell_great_toll.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 7 | ระฆังดิ่งน้ำกระเซ็น | `fx_bell_dive_splash.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 8 | กระแสน้ำลากถอยหลัง | `fx_bell_undertow.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 9 | กระสุนปืนใหญ่ของ Brinegrave | `fx_brinegrave_broadside.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |
| 10 | ชีทบอส พลเรือเอกไบรน์เกรฟ | `boss_brinegrave.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: idle, windup, attack, special, hurt, defeated |
| 11 | ภาพพอร์เทรตบอส | `boss_brinegrave_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 12 | ลูกเรือโครงกระดูกปืนใหญ่ | `monster_barnacle_gunner.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle, attack, hurt |
| 13 | มอนสเตอร์ชุดน้ำลง A (ปูเกลือ / ปลาไหลตะเกียง / คีลป์รัดคอ) | `monsters_ebbing_a.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: brine_crab_idle, brine_crab_attack, brine_crab_hurt, lantern_eel_idle, lantern_eel_attack, lantern_eel_hurt, kelp_strangler_idle, kelp_strangler_attack, kelp_strangler_hurt |
| 14 | มอนสเตอร์ชุดน้ำลง B (หอยแมลงภู่ / นักบวชสังข์ / กระเบนน้ำวน) | `monsters_ebbing_b.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: siphon_mussel_idle, siphon_mussel_attack, siphon_mussel_hurt, conch_priest_idle, conch_priest_attack, conch_priest_hurt, riptide_ray_idle, riptide_ray_attack, riptide_ray_hurt |
| 15 | ไอคอนสถานะน้ำลง | `icons_ebbing_status.png` | 1536x512 | magenta | 4 ชิ้น 1 แถว x 4: mark, entangle, surge, shell_guard |
| 16 | ตื้นน้ำกระจก | `bg_ebbing_act1.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 17 | มหาวิหารสาหร่าย | `bg_ebbing_act2.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 18 | ประตูร่องลึก | `bg_ebbing_act3.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 19 | สังเวียนบอส | `bg_ebbing_final.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 20 | การ์ดแผนที่ | `bg_ebbing_map_card.png` | 1024x1024 | scene | ภาพเดี่ยว |
| 21 | ไทล์กระดานแห่งชายน้ำลด | `tiles_ebbing.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: pearl_bed, lantern_buoy, undertow_drain |
| 22 | เลเยอร์ซ้อนทับไทล์ | `tile_overlays_ebbing.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: shoal_glow, submerged, receding |
| 23 | โทเคนพยากรณ์น้ำขึ้นลง | `ui_tide_forecast.png` | 1536x512 | magenta | 4 ชิ้น 1 แถว x 4: ebb, flood, frozen, empty |
| 24 | เอฟเฟกต์คลื่นเปลี่ยนรอบ | `fx_tide_turn.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: frame_1 ถึง frame_6 |
| 25 | กรอบกระดานชายน้ำลด | `board_frame_ebbing.png` | 1536x1536 | magenta | ภาพเดี่ยว |
| 26 | ตราแผนที่ชายน้ำลด | `ui_ebbing_emblem.png` | 1024x1024 | magenta | ภาพเดี่ยว |

## A. บอสใหญ่

### 1. บอสเดอะฮอลโลว์เบลล์ (ชีตหลัก)
**ไฟล์:** `boss_hollow_bell.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: idle, windup, special, attack, hurt, defeated
**ใช้ทำอะไร:** สปริงต์ต่อสู้หลักของบอสตัวสุดท้ายในฉากแพ็ก Ebbing Reach
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of THE HOLLOW BELL, a vast sea leviathan with an eel-whale body, barnacled blue-grey hide, pale lantern eyes, a rusted cathedral bell grown into the top of its skull, trailing kelp and broken chains. Only the front half rises from a small opaque mass of dark water at the bottom of each cell. The boss FACES LEFT. Grid exactly 2 rows x 3 columns on flat #FF00FF magenta, every cell the same size, boss centred with clear empty space around it, nothing touching a neighbour, same scale and outline weight in every cell. Reading order: 1 idle, 2 windup (head reared back, bell glowing teal), 3 special (head thrown forward, bell ringing with solid teal shock rings), 4 attack (jaws snapping to the left), 5 hurt, 6 defeated (slumped, bell cracked in two). No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ดูว่าบอสหันซ้ายทุกช่อง ขนาดเท่ากัน และไม่มีวงคลื่นหรือแสงเขียวล้นออกนอกช่อง ถ้ามีสีชมพู/ม่วงติดตัวบอสหรือมีน้ำล้นออกนอกช่อง ให้สั่งใหม่

### 2. บอสดำน้ำและโผล่ (ชีตท่าทางพิเศษ)
**ไฟล์:** `boss_hollow_bell_dive.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: intro, dive_start, submerged, resurface, stunned, pull
**ใช้ทำอะไร:** ท่าเข้าฉาก ดำน้ำ โผล่ มึนงง และดึงผู้เล่น ของบอส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of THE HOLLOW BELL, a vast sea leviathan with an eel-whale body, barnacled blue-grey hide, pale lantern eyes, a rusted cathedral bell grown into its skull, trailing kelp and broken chains. The boss FACES LEFT. Grid exactly 2 rows x 3 columns on flat #FF00FF magenta, every cell the same size, subject centred with clear empty space, nothing touching a neighbour, same scale and outline weight throughout. Reading order: 1 intro (rising from the water), 2 dive start (arching down), 3 submerged (only a dark fin and the bell's rim above a water line), 4 resurface (bursting up, solid water drops), 5 stunned (dazed, head lolling, small stars of bubbles), 6 pull (a long kelp tendril lashing left). Water is a small opaque painted mass inside each cell. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ช่อง submerged ต้องเห็นแค่ครีบกับขอบระฆังเหนือผิวน้ำ และเถาสาหร่ายในช่อง pull ต้องไม่ข้ามไปช่องข้างเคียง ถ้าตัวบอสใหญ่ไม่เท่ากันหรือชนขอบช่อง ให้สั่งใหม่

### 3. พอร์เทรตบอส
**ไฟล์:** `boss_hollow_bell_portrait.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพใบหน้าบอสสำหรับหน้าจอเปิดตัวและกรอบข้อมูลบอส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Close portrait of THE HOLLOW BELL, a sea leviathan seen from just beneath its great rusted cathedral bell, which is grown into the top of its skull. Show the barnacled blue-grey brow, two pale lantern eyes glowing a soft cold white-teal, dripping kelp, and a few broken chain links hanging from the bell's rim. The face is turned slightly to the left, centred in the canvas with clear empty space around it. Single image on flat #FF00FF magenta. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตาต้องเป็นโคมสีซีดและเห็นระฆังชัดเจนเหนือหัว ถ้ามีแสงเรืองฟุ้งเข้าไปในพื้นหลังหรือมีสีชมพูปนในตัวบอส ให้สั่งใหม่

### 4. ไอคอนระฆังนับถอยหลัง
**ไฟล์:** `ui_toll_pips.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 4 ชิ้น 1 แถว x 4: unlit, dim, bright, cracked
**ใช้ทำอะไร:** ตัวนับ 4 ขั้นของเสียงระฆัง (toll) บน UI ของบอส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Icon sheet of one small rusted cathedral bell, grid exactly 1 row x 4 columns on flat #FF00FF magenta, every cell the same size, bell centred with clear empty space, nothing touching a neighbour, same scale and outline weight in every cell. Reading order: 1 unlit (dull dark rusty bronze), 2 lit dim (faint teal glow inside the bell mouth), 3 lit bright (strong teal glow with a clean bright rim), 4 cracked (dull bell split by a jagged crack). Glow stays inside the bell shape. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text or numbers.
```
**ตรวจหลังได้ภาพ:** 4 ช่องต้องเป็นระฆังรูปทรงเดียวกันและเห็นความต่างของแสงชัดเจน ถ้ารอยแตกไม่ชัดหรือแสงเขียวล้นออกนอกตัวระฆัง ให้สั่งใหม่

## B. เอฟเฟกต์ท่าบอส

### 5. ระฆังตีประจำรอบ
**ไฟล์:** `fx_bell_toll.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์วงคลื่นเสียงเล็กๆ ตอนระฆังของ The Hollow Bell ตีทุกรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sound-ring effect sheet on pure flat black, light effects only, no characters. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. One small teal ring of sound pulses outward from the cell centre. Frame 1: a tiny bright teal spark. Frame 2: a small thick ring appears. Frame 3: the ring grows, with a faint pale inner echo ring. Frame 4: the ring widens and thins. Frame 5: the ring is broken into fading pixel arcs. Frame 6: a few last teal specks. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าพื้นหลังดำสนิทและวงแหวนไม่ล้นออกนอกช่อง ถ้าวงใหญ่เกินช่องหรือมีสีทองปนให้สร้างใหม่

### 6. ระฆังคำรามใหญ่
**ไฟล์:** `fx_bell_great_toll.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์คลื่นกระแทกขนาดยักษ์ตอนท่าไม้ตายของ The Hollow Bell
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Huge bell shockwave effect sheet on pure flat black, light effects only, no characters. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space at the cell edges; nothing touches a neighbouring cell; same line weight in every cell. Concentric teal-gold rings fill each cell more and more. Frame 1: a blinding gold core. Frame 2: two tight teal-gold rings. Frame 3: four concentric rings with thin cracks of light radiating outward. Frame 4: rings fill the cell, cracks at their widest, water droplets begin to fall. Frame 5: rings fray and fade, droplets falling. Frame 6: faint ring remnants and a few drops. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่ามีวงแหวนซ้อนกันชัดเจนและวงที่ขยายสุดไม่ชนขอบช่อง ถ้าภาพเป็นรูปเดียวไม่แยกช่องให้สร้างใหม่

### 7. ระฆังดิ่งน้ำกระเซ็น
**ไฟล์:** `fx_bell_dive_splash.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์น้ำพุ่งเป็นเสาแล้วถล่มลงตอนยักษ์ดำดิ่ง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Water splash effect sheet on pure flat black, no characters. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each splash is centred in its cell, rising from an implied waterline near the cell bottom, with clear empty space around it; nothing touches a neighbouring cell; same scale and outline weight in every cell. Teal and white water. Frame 1: a ring ripple and a small bulge. Frame 2: a narrow column shoots up. Frame 3: a tall column at full height, spray flung wide. Frame 4: the column tops out and thins, droplets arcing. Frame 5: the column collapses, spray falling. Frame 6: low foam ring and scattered drops. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเสาน้ำสูงสุดในช่อง 3 ไม่ชนขอบบน และฐานอยู่แนวเดียวกันทุกช่อง ถ้าไม่มีลำดับยุบตัวให้สร้างใหม่

### 8. กระแสน้ำลากถอยหลัง
**ไฟล์:** `fx_bell_undertow.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์กระแสน้ำวนไหลจากขวาไปซ้ายที่ลากตัวละครผู้เล่น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Undertow current effect sheet on pure flat black, no characters. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and outline weight in every cell. A swirling horizontal current of deep teal water drags from right to left, with curling spiral eddies and white foam streaks trailing leftward. Frame 1: thin streaks gather on the right. Frame 2: a curling band forms. Frame 3: the current at full strength, tight whirl on the left end. Frame 4: the band stretches, foam streaks lengthen. Frame 5: the current thins and breaks into ribbons. Frame 6: a few foam flecks drifting left. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าทิศการไหลเป็นขวาไปซ้ายจริงและแต่ละช่องไม่เชื่อมกัน ถ้าไหลกลับทิศให้สร้างใหม่

### 9. กระสุนปืนใหญ่ของ Brinegrave
**ไฟล์:** `fx_brinegrave_broadside.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ยิงปืนใหญ่สามนัดของ Admiral Brinegrave พุ่งไปทางซ้าย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Cannon broadside effect sheet on pure flat black, no characters, no ship. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and outline weight in every cell. Everything fires toward the left. Frame 1: three small orange-white muzzle flashes stacked on the right. Frame 2: flashes at peak, sparks, first grey smoke puffs. Frame 3: smoke billows, three iron cannonballs leave to the left. Frame 4: cannonballs arc across the cell, thin smoke trails. Frame 5: cannonballs drop into the left side, three teal water splashes burst. Frame 6: splashes collapse into foam and drifting smoke wisps. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่ากระสุนมีสามลูกและโค้งไปทางซ้ายทุกช่อง ถ้ามีเรือหรือตัวละครโผล่มา หรือควันเป็นสีชมพู/ม่วง ให้สร้างใหม่

## C. บอสกลาง

### 10. ชีทบอส พลเรือเอกไบรน์เกรฟ
**ไฟล์:** `boss_brinegrave.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: idle, windup, attack, special, hurt, defeated
**ใช้ทำอะไร:** สไปรต์ต่อสู้ของมินิบอสทุกท่าทาง ใช้ในฉากรบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Character sheet on flat #FF00FF magenta, a grid of exactly 2 rows x 3 columns, six equal cells, one subject per cell, centred with clear empty space around it, nothing touching or overlapping a neighbour. Same character scale and outline weight in every cell. Admiral Brinegrave, a drowned captain whose lower body is fused into the broken prow of his flagship, coral-crusted greatcoat, tricorn hat, glowing sea-green eyes, one barnacle-covered arm ending in a ship's cannon, the other hand holding a rusted cutlass. He FACES LEFT, full body, hull resting on an implied ground line near each cell's bottom. Reading order: 1 idle, standing menacing; 2 windup, cannon arm levelled, fuse lit with a small yellow spark; 3 attack, cannon firing to the left with a small yellow-orange muzzle flash; 4 special, cutlass raised, calling his crew, teal water surging around the hull; 5 hurt, recoiling; 6 defeated, hat fallen, hull splitting apart. No pink or magenta in the subject, no glow or shadow on the background. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 6 ช่องเท่ากัน บอสหันซ้ายทุกช่อง และเอฟเฟกต์น้ำหรือแสงปืนไม่ล้นข้ามช่องหรือติดสีชมพู ถ้าช่องไหนชนกันหรือมีตัวหนังสือให้เจนใหม่

### 11. ภาพพอร์เทรตบอส
**ไฟล์:** `boss_brinegrave_portrait.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพใบหน้าบอสสำหรับหน้าจอเปิดตัวและกรอบข้อมูลบอส
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single close portrait of Admiral Brinegrave, a drowned sea captain, head and shoulders, three-quarter view turned toward the left, centred with clear empty space around him. Weathered grey-green face, a deep shadow from the tricorn hat brim falling over his brow, glowing sea-green eyes shining from the shadow, coral and barnacles crusting the hat, collar and shoulders of his greatcoat, strands of wet seaweed hair, tarnished brass buttons, faint tattered braid. Brooding, commanding expression. Flat #FF00FF magenta background, no pink or magenta in the subject, no glow or shadow bleeding onto the background. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าดวงตาเรืองสีเขียวทะเลชัดภายใต้เงาปีกหมวก และขอบตัวละครสะอาด ไม่มีแสงเรืองรั่วลงพื้นหลัง ถ้าเห็นสีชมพูในตัวละครให้เจนใหม่

### 12. ลูกเรือโครงกระดูกปืนใหญ่
**ไฟล์:** `monster_barnacle_gunner.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle, attack, hurt
**ใช้ทำอะไร:** สไปรต์มอนสเตอร์ลูกน้องของบอสในฉากรบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sheet on flat #FF00FF magenta, a grid of exactly 1 row x 3 columns, three equal square cells, each subject centred with clear empty space around it, nothing touching or overlapping a neighbour. Same character scale and outline weight in every cell. A small barnacle-covered sailor skeleton, bleached bones crusted with barnacles and green weed, a tattered striped sailor shirt, a tiny dim sea-green glint in its eye sockets, holding a stubby hand cannon. It FACES LEFT, full body standing on an implied ground line near each cell's bottom. Reading order: 1 idle, hunched and ready; 2 attack, hand cannon aimed left with a small yellow-orange muzzle flash; 3 hurt, recoiling with bones jolted. No pink or magenta in the subject, no glow or shadow on the background. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 3 ช่องเท่ากัน ตัวเล็กกว่าบอสอย่างชัดเจน และหันซ้ายทุกช่อง ถ้าแสงปืนข้ามช่องหรือมีสีชมพูติดตัวให้เจนใหม่

## D. มอนสเตอร์

### 13. มอนสเตอร์ชุดน้ำลง A (ปูเกลือ / ปลาไหลตะเกียง / คีลป์รัดคอ)
**ไฟล์:** `monsters_ebbing_a.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: brine_crab_idle, brine_crab_attack, brine_crab_hurt, lantern_eel_idle, lantern_eel_attack, lantern_eel_hurt, kelp_strangler_idle, kelp_strangler_attack, kelp_strangler_hurt
**ใช้ทำอะไร:** สปรีตการต่อสู้ของมอนสเตอร์ธรรมดา 3 ตัวแรกของด่านน้ำลง ตัวละ 3 ท่า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster battle sprite sheet on flat #FF00FF magenta, a grid of exactly 3 rows x 3 columns, every cell the same size, each monster centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same character scale and outline weight in every cell. One monster per row, columns left to right: idle, attack, hurt. All monsters FACE LEFT, full body standing on an implied ground line near the cell bottom. Row 1: BRINE CRAB, armoured rust-orange crab with a barnacle-crusted shell; attack raises a big claw, hurt recoils with eyes squeezed shut. Row 2: LANTERN EEL, long dark teal eel with a glowing yellow lure on a stalk; attack lunges with open jaws, hurt curls back. Row 3: KELP STRANGLER, a tangle of green kelp shaped like a hunched humanoid; attack reaches out with long ropy arms, hurt shrinks and sags. No pink or magenta in any subject, no glow or shadow bleeding onto the background, no text, no letters, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทุกตัวหันซ้าย มี 9 ช่องเท่ากันและไม่มีตัวไหนชนขอบช่อง แสงของตะเกียงปลาไหลต้องไม่เรืองออกไปบนพื้นหลังสีม่วงแดง ถ้าเกิดให้สร้างใหม่

### 14. มอนสเตอร์ชุดน้ำลง B (หอยแมลงภู่ / นักบวชสังข์ / กระเบนน้ำวน)
**ไฟล์:** `monsters_ebbing_b.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: siphon_mussel_idle, siphon_mussel_attack, siphon_mussel_hurt, conch_priest_idle, conch_priest_attack, conch_priest_hurt, riptide_ray_idle, riptide_ray_attack, riptide_ray_hurt
**ใช้ทำอะไร:** สปรีตการต่อสู้ของมอนสเตอร์ธรรมดาอีก 3 ตัวของด่านน้ำลง ตัวละ 3 ท่า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster battle sprite sheet on flat #FF00FF magenta, a grid of exactly 3 rows x 3 columns, every cell the same size, each monster centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same character scale and outline weight in every cell. One monster per row, columns left to right: idle, attack, hurt. All monsters FACE LEFT, full body on an implied ground line near the cell bottom. Row 1: SIPHON MUSSEL, large blue-black mussel with a single pearl eye and small tube feet; attack gapes its shell wide, hurt snaps half shut. Row 2: CONCH PRIEST, hermit crab in a tattered sand-coloured robe, blowing a horn-shaped cream shell; attack blows the horn forward, hurt stumbles back. Row 3: RIPTIDE RAY, flat slate-blue ray hovering just above the ground line with a swirl pattern on its back; attack dives forward with wings spread, hurt tilts sideways. No pink or magenta in any subject, no glow or drop shadow on the background, no text, no letters, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ากระเบนลอยเหนือเส้นพื้นจริงและไม่มีเงาตกบนพื้นหลัง หอยสังข์ของนักบวชต้องไม่เป็นสีชมพู ถ้ามีสีชมพูปนในตัวมอนสเตอร์ให้สร้างใหม่

### 15. ไอคอนสถานะน้ำลง
**ไฟล์:** `icons_ebbing_status.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 4 ชิ้น 1 แถว x 4: mark, entangle, surge, shell_guard
**ใช้ทำอะไร:** ไอคอนสถานะกลมเล็กๆ 4 อัน แสดงเหนือตัวละครเมื่อโดนเอฟเฟกต์ของด่านนี้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Status icon sheet on flat #FF00FF magenta, a grid of exactly 1 row x 4 columns, every cell the same size, each small round icon centred in its cell with clear empty space around it, nothing touching or overlapping a neighbour, same icon scale and outline weight in every cell. Each icon is a round badge with a thick dark rim and a simple bold symbol. Cells left to right: 1) mark, a yellow lure-light target ring with a bright centre dot on a deep teal badge; 2) entangle, a tight green kelp knot on a dark green badge; 3) surge, a rising blue wave topped by an upward arrow shape on a navy badge; 4) shell guard, a ridged orange crab shell seen from the front on a sandy badge. No pink or magenta in any icon, no glow or shadow bleeding onto the background, no text, no letters, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 4 ไอคอนกลมขนาดเท่ากันเรียงแถวเดียว และอ่านออกแม้ย่อเล็ก ถ้ามีตัวอักษรหรือตัวเลขโผล่มาให้สร้างใหม่

## E. ฉากหลัง

### 16. ตื้นน้ำกระจก
**ไฟล์:** `bg_ebbing_act1.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่าน 1 ที่ดูสวยสงบแต่แฝงอันตราย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full side-view battle backdrop, no characters, no text. Sunlit turquoise tidal flats under a pale gold sky with a few soft clouds. A clear, flat, wet-sand ground strip runs across the lower third, with shallow glassy water and small ripples at its edges, empty so fighters can stand on it. Bleached coral arches and half-buried weathered stone statues sit in the mid-distance, kept small and low. The upper half is calm and open: gentle sky, distant sandbars and a faint horizon, with plenty of empty space for a flying ally. Deceptively pretty mood, warm light, clean readable shapes.
```
**ตรวจหลังได้ภาพ:** ดูว่าแถบพื้นด้านล่างเรียบและโล่งพอให้ตัวละครยืน และไม่มีตัวละครหรือตัวอักษรโผล่มา ถ้าครึ่งบนรกเกินไปให้สร้างใหม่

### 17. มหาวิหารสาหร่าย
**ไฟล์:** `bg_ebbing_act2.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่าน 2 ในโบสถ์จมน้ำที่เงียบสงบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full side-view battle backdrop, no characters, no text. The inside of a sunken cathedral nave in green-gold water. A clear, flat, mossy flagstone floor strip runs across the lower third, empty for fighters, with drowned wooden pews lining the far edges. Tall arched windows and stone pillars recede into the distance. Hanging kelp curtains frame the left and right sides. Soft golden shafts of light fall diagonally through the water, with a few drifting motes. The upper half is calm and uncluttered, with open watery space for a hovering flying ally. Hushed, serene mood with a green and gold palette.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าพื้นเป็นแถบเรียบชัดเจนและม่านสาหร่ายไม่บังกลางจอ ถ้าแสงสว่างจ้าจนกลืนตัวละครให้สร้างใหม่

### 18. ประตูร่องลึก
**ไฟล์:** `bg_ebbing_act3.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากต่อสู้ของด่าน 3 ที่มืด เย็น และกดดัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full side-view battle backdrop, no characters, no text. Deep indigo underwater darkness. A clear, flat, dark rocky ledge runs across the lower third, empty for fighters, lit faintly by small bioluminescent lamps in teal and soft amber set along its edges. Far in the distance hangs a giant cracked bronze bell, small and dim, framed by silhouetted rock walls. The upper half is calm and sparse, with drifting specks and faint glowing jellyfish far away, leaving open space for a flying ally. Cold, oppressive mood, but the ground strip stays readable.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าแถบพื้นยังมองเห็นขอบชัดแม้ฉากมืด และระฆังอยู่ไกลไม่แย่งความสนใจ ถ้ามืดสนิทจนแยกพื้นไม่ออกให้สร้างใหม่

### 19. สังเวียนบอส
**ไฟล์:** `bg_ebbing_final.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** พื้นหลังฉากบอสสุดท้าย พื้นหินทางซ้าย น้ำดำทางขวาที่บอสจะผุดขึ้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full side-view boss battle backdrop, no characters, no text. A ruined stone causeway forms the flat ground strip across the lower third of the left two thirds of the image, with cracked slabs and broken railings, empty for fighters. The right third is deep black water, calm and open, with the causeway ending in a crumbled edge. A large pale moon hangs in the upper half over a dark navy sky with thin clouds, casting a soft silver path on the water. The upper area stays calm and open for a flying ally. Tense, solemn mood.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทางหินกินพื้นที่ซ้ายสองในสามและน้ำดำอยู่ขวาหนึ่งในสามอย่างชัดเจน ถ้าสัดส่วนผิดหรือมีรูปร่างบอสโผล่มาให้สร้างใหม่

### 20. การ์ดแผนที่
**ไฟล์:** `bg_ebbing_map_card.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ภาพโปสการ์ดสำหรับการ์ดเลือกด่านบนแผนที่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square postcard composition, no characters, no text. Several slender ruined stone spires and a broken tower break through the sea surface, rising from calm dark teal water with gentle ripples and foam at their bases. A huge pale moon fills the upper centre of the sky, ringed by a soft halo and a few small stars. Silver moonlight lays a shimmering path across the water toward the viewer. Spires are balanced left and right, with a strong readable silhouette and a clear focal point. Quiet, mysterious, inviting mood with a deep blue and silver palette.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเห็นยอดหอคอยโผล่พ้นผิวน้ำและพระจันทร์ใหญ่ชัด ไม่มีตัวอักษรหรือกรอบปนมา ถ้าองค์ประกอบแน่นหรือถูกตัดขอบให้สร้างใหม่

## F. กระดาน

### 21. ไทล์กระดานแห่งชายน้ำลด
**ไฟล์:** `tiles_ebbing.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: pearl_bed, lantern_buoy, undertow_drain
**ใช้ทำอะไร:** ไทล์พื้นของกระดานวนรอบ 3 แบบ ได้แก่ ไทล์โบนัส ไทล์แสงนำทาง และไทล์เสี่ยง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 3 columns, every cell the same 512x512 size, each square tile centred with clear empty magenta space around it, nothing touching, same scale and outline weight, seen flat from directly above, each with a bevelled stone frame. Cells in reading order: 1) pearl bed, an open oyster on pale sand with a softly glowing white-blue pearl; 2) lantern buoy, a round red-and-cream buoy with a warm yellow lantern on teal water; 3) undertow drain, a dark spiralling whirlpool in deep navy water with a menacing look. Flat #FF00FF magenta background, no pink or magenta in the tiles, no glow or shadow on the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 3 ไทล์ขนาดเท่ากัน มองจากด้านบน และไม่มีสีชมพูในไข่มุก ถ้ากรอบเยื้องหรือมีแสงเลอะพื้นหลังให้เจนใหม่

### 22. เลเยอร์ซ้อนทับไทล์
**ไฟล์:** `tile_overlays_ebbing.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: shoal_glow, submerged, receding
**ใช้ทำอะไร:** เลเยอร์สถานะที่วางทับไทล์ใดก็ได้ตามระดับน้ำ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 3 columns, every cell the same 512x512 size, each square overlay centred with clear empty magenta space around it, nothing touching, same scale and outline weight, seen flat from above, each filling a square tile shape. Cells in reading order: 1) shoal glow, a pearly shimmering rim of white, aqua and gold sparkles with a fully clear centre; 2) submerged, a translucent deep-blue water sheet with pale ripple rings covering the whole tile; 3) receding, a thin white foam line along the edges with small wet shine highlights and a clear centre. Flat #FF00FF magenta background, no pink or magenta in the overlays, no glow bleeding onto the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าช่อง 1 และ 3 กลางโล่งจริง และช่อง 2 ไม่กลืนกับพื้นหลัง ถ้ามีสีชมพูปนในประกายให้เจนใหม่

### 23. โทเคนพยากรณ์น้ำขึ้นลง
**ไฟล์:** `ui_tide_forecast.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 4 ชิ้น 1 แถว x 4: ebb, flood, frozen, empty
**ใช้ทำอะไร:** ไอคอนกลมบอกสถานะน้ำของรอบถัดไปและช่องว่างสำหรับใส่โทเคน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 4 columns, every cell the same 384x512 size, each round token centred with clear empty magenta space around it, nothing touching, same scale and outline weight. Cells in reading order: 1) ebb, a low water line with sand and a small shell showing; 2) flood, a tall curling blue wave with white foam; 3) frozen tide, a wave held still in pale ice-blue beside a small glowing lantern; 4) empty token socket, a hollow round brass-and-stone ring with a dark recessed centre. All tokens share the same bevelled round rim. Flat #FF00FF magenta background, no pink or magenta in the tokens, no glow or shadow on the background. No text, no numbers.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าโทเคนกลมครบ 4 ใบ ขอบเหมือนกัน และอ่านออกว่าลดต่างจากขึ้น ถ้าช่องว่างมีของอยู่ข้างในให้เจนใหม่

### 24. เอฟเฟกต์คลื่นเปลี่ยนรอบ
**ไฟล์:** `fx_tide_turn.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: frame_1 ถึง frame_6
**ใช้ทำอะไร:** อนิเมชันคลื่นซัดผ่านกระดานเมื่อน้ำเปลี่ยนรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 2 rows x 3 columns, every cell the same 512x512 size, six frames of one animation in time order, reading order left to right, top row then bottom row. A wave of blue-white water with bright foam crests sweeps across the frame from right to left: frame 1 a small swell enters at the right edge, frames 2 to 4 the wave grows and crosses the centre, frame 5 it reaches the left edge and breaks into spray, frame 6 it settles into faint ripples and fading foam. Same scale in every cell, effect centred with empty space around it, nothing crossing cell borders. Pure flat black background, light effect only, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าคลื่นเคลื่อนจากขวาไปซ้ายตามลำดับ และไม่ล้นข้ามช่อง ถ้าพื้นหลังไม่ดำสนิทหรือลำดับสลับให้เจนใหม่

### 25. กรอบกระดานชายน้ำลด
**ไฟล์:** `board_frame_ebbing.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** กรอบตกแต่งล้อมกระดานวนรอบทั้งใบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square ornamental board frame seen flat from above, centred and filling most of the canvas, made of weathered grey stone blocks and branching coral in teal and orange, with small shells and barnacles along the edges and a small brass bell hanging at the centre of the top edge. The frame is thick and symmetrical, with rounded corner pieces. The whole centre inside the frame is empty flat #FF00FF magenta, and the outside background is the same flat magenta. No pink or magenta in the frame itself, no glow or shadow on the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าตรงกลางโล่งเป็นสีม่วงแดงล้วน กรอบสี่ด้านสมมาตร และระฆังอยู่กลางขอบบน ถ้ากรอบมีสีชมพูหรือมีของล้ำเข้ากลางให้เจนใหม่

### 26. ตราแผนที่ชายน้ำลด
**ไฟล์:** `ui_ebbing_emblem.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ตราประจำด่านบนแผนที่เลือกด่าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single map emblem centred on the canvas with generous empty space around it: a brass bell with a small clapper hanging above a crescent-shaped curling wave of deep blue water with white foam tips. The crescent cups beneath the bell like a bowl, forming a compact badge shape with a thick dark outline and a subtle bevelled highlight. Teal and gold accents, simple readable silhouette at small size. Flat #FF00FF magenta background, no pink or magenta in the emblem, no glow or shadow on the background. No text, no letters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเห็นระฆังเหนือคลื่นเสี้ยวชัดเจน ขอบคมและอ่านออกเมื่อย่อเล็ก ถ้ามีตัวอักษรหรือสีชมพูปนให้เจนใหม่
