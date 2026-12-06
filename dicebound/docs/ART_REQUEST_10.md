# คำสั่งสร้างภาพชุดที่ 10 — ผู้ช่วย มังกร ท่าไม้ตายเทพ ไอเท็มใหม่ ภารกิจ ด่านท้าทาย (34 ข้อ)

ร่างโดย Forge (งาน D06) จากรายการที่กำหนดไว้ ตรวจเลขข้อและชื่อไฟล์แล้ว

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/10_summons_arts/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง ใช้ผสมแบบ additive) · scene = ภาพฉากเต็ม
**ทิศที่หัน:** ผู้ช่วยและมังกรฝั่งเราหัน **ขวา** · บอสหัน **ซ้าย**
**มังกรเป็นมังกรบิน:** ข้อ 3–4 ต้องบินอยู่ทุกท่า ไม่ยืนพื้น (ในเกมจะลอยอยู่ครึ่งบนของฉาก เหนือหัวทีม)
**ลำดับที่แนะนำ:** A (ผู้ช่วย/มังกร) → C ข้อ 11–18 (เอฟเฟกต์ท่าไม้ตาย) → B → D → C ข้อ 19–21 → E
**เคล็ดลับ:** มังกรข้อ 5–6 (ภาพเปิดตัว) ให้แนบชีตข้อ 3–4 ที่ได้แล้วเป็นภาพอ้างอิงเพิ่ม หน้าตาจะตรงกัน · บอสข้อ 33 ให้แนบชีตข้อ 32

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ผู้ช่วยตัวเล็ก 5 ตัว (ชีต) | `summon_small_sheet.png` | 1536x1024 | magenta | 10 ชิ้น 2 แถว x 5 |
| 2 | ผู้พิทักษ์ 3 ตน (ชีต) | `summon_guardians_sheet.png` | 1536x1024 | magenta | 9 ชิ้น 3 แถว x 3 |
| 3 | มังกร Ashmaw Drake (ชีต) | `summon_dragon_ashmaw.png` | 1536x1024 | magenta | 4 ชิ้น 1 แถว |
| 4 | มังกร Moonscale Wyrm (ชีต) | `summon_dragon_moonscale.png` | 1536x1024 | magenta | 4 ชิ้น 1 แถว |
| 5 | ภาพบัสต์ Ashmaw Drake | `summon_dragon_ashmaw_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 6 | ภาพบัสต์ Moonscale Wyrm | `summon_dragon_moonscale_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 7 | วงเรียกผู้ช่วยปรากฏ | `fx_summon_portal.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 8 | ไฟพ่นของมังกร | `fx_dragon_fire_breath.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 9 | โล่พระจันทร์ของมังกร | `fx_dragon_moon_shield.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 10 | ผู้ช่วยจากไป | `fx_summon_leave.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 11 | ดาบแห่งรุ่งอรุณผ่าฟ้า (Dawnsplitter) | `fx_divine_dawnsplitter.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 12 | โล่เอจิสทองคำ (Aegis) | `fx_divine_aegis.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 13 | ฝนลูกธนูแห่งสายลม (Gale Rain) | `fx_divine_gale_rain.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 14 | ความขัดแย้งไร้จันทร์ (Moonless Paradox) | `fx_divine_moonless_paradox.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 15 | สัญญาแห่งอรุณ (Sunrise Covenant) | `fx_divine_sunrise_covenant.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 16 | ท่าไม้ตายทีม: ศรเทพสามสาย | `fx_divine_trinity_barrage.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 17 | ท่าไม้ตายทีม: บันไดรุ่งอรุณ | `fx_divine_ladder_of_dawn.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 18 | ท่าไม้ตาย: มงกุฎแห่งโชคชะตา | `fx_divine_crown_of_fate.png` | 1536x1024 | black | 6 เฟรม 2 แถว x 3 |
| 19 | ป้ายชื่อท่าไม้ตาย (อังกฤษ) | `banner_divine_art_en.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 20 | ป้ายชื่อท่าไม้ตาย (ไทย) | `banner_divine_art_th.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 21 | แถบคัตอินฮีโร่ | `ui_divine_cutin.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 22 | อาวุธใหม่ 6 ชิ้น | `item_new_weapons.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 23 | เกราะใหม่ 6 ชิ้น | `item_new_armors.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 24 | เครื่องประดับใหม่ 6 ชิ้น | `item_new_accessories.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |
| 25 | ไอคอนสกิลพิเศษ 5 อัน | `icons_skills_special.png` | 1536x1024 | magenta | 5 ชิ้น 1 แถว |
| 26 | ไอคอนศิลปะศักดิ์สิทธิ์ 8 อัน | `icons_divine_arts.png` | 1536x1024 | magenta | 8 ชิ้น 2 แถว x 4 |
| 27 | ม้วนกระดาษเควสต์เปล่า | `ui_quest_scroll.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 28 | ตราประทับเควสต์และหีบรางวัล | `ui_quest_stamps.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว |
| 29 | กรอบโหนดต้นไม้ชิป | `ui_chip_tree_nodes.png` | 1536x512 | magenta | 4 ชิ้น 1 แถว |
| 30 | ฉากหลังเวิร์กช็อปช่างแกะกระดูก | `bg_chip_tree.png` | 1920x1080 | scene | ภาพฉากเต็ม |
| 31 | เลเยอร์ทับช่องบอร์ดต้องสาป | `tile_cursed_overlay.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 32 | บอส Cinder Confessor สไปรต์ชีต | `boss_cinder_confessor.png` | 1536x1024 | magenta | 4 ชิ้น 1 แถว |
| 33 | พอร์เทรตบอส Cinder Confessor | `boss_cinder_confessor_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 34 | ฉากหลังถนนมหาวิหารไหม้ | `bg_trial_ashen.png` | 1920x1080 | scene | ภาพฉากเต็ม |

## A. ผู้ช่วยและมังกร

### 1. ผู้ช่วยตัวเล็ก 5 ตัว (ชีต)
**ไฟล์:** `summon_small_sheet.png` · **ใช้ทำอะไร:** สไปรต์ผู้ช่วยตัวเล็กฝ่ายเรา ท่ายืนนิ่งและท่าโจมตี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. On flat #FF00FF magenta, no pink or magenta in the subject. 10 sprites in 2 rows by 5 columns, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, each about 60% of cell height, all facing right. Top row idle, bottom row attacking, same column same creature, left to right: Ember Wisp, floating flame spirit, cheerful face; Stone Pup, grey rock puppy, mossy ears; Dew Sprite, water-drop fairy, leaf wings; Gale Hawk, teal storm hawk, wind-trail feathers; Grave Imp, violet-grey imp, bone club. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับให้ครบ 10 ตัวใน 2 แถว 5 คอลัมน์ และแต่ละคอลัมน์ต้องเป็นสัตว์ตัวเดียวกันทั้งท่านิ่งกับท่าโจมตี ถ้าตัวไหนหันซ้าย ติดช่องข้างเคียง หรือมีสีชมพูปนในตัว ให้สร้างใหม่

### 2. ผู้พิทักษ์ 3 ตน (ชีต)
**ไฟล์:** `summon_guardians_sheet.png` · **ใช้ทำอะไร:** สไปรต์ผู้พิทักษ์ผู้แข็งแกร่ง 3 ตน ท่านิ่ง โจมตี และโดนตี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. On flat #FF00FF magenta, no pink or magenta in the subject. 9 sprites in 3 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, all facing right. Columns left to right: idle, attack, hurt. Row 1 Cinder Warden: squat knight of cracked black stone, glowing ember seams, tower shield. Row 2 Moss Sentinel: tree-bark soldier, head a lantern of green fireflies, mossy shoulders. Row 3 Tempest Lancer: pale spirit-knight of swirling wind and feathers, spear of white lightning. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** แต่ละแถวต้องเป็นตัวละครเดียวกันครบ 3 ท่า (นิ่ง โจมตี โดนตี) และดีไซน์ต้องไม่เพี้ยนข้ามช่อง ถ้าหัวโคมหิ่งห้อยของ Moss Sentinel หาย หรือสลับแถว ให้สร้างใหม่

### 3. มังกร Ashmaw Drake (ชีต)
**ไฟล์:** `summon_dragon_ashmaw.png` · **ใช้ทำอะไร:** สไปรต์มังกรบินฝ่ายเรา 4 ท่า (ลอยอยู่ด้านบนของฉากต่อสู้)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. On flat #FF00FF magenta, no pink or magenta in the subject. 4 sprites in 1 row by 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, facing right, each centered in its cell. The Ashmaw Drake, cart-sized charcoal-scaled dragon, ash drifting from its jaws, lava glow between its teeth. ALWAYS FLYING: airborne in every sprite, large wings beating, legs tucked under the body, tail trailing behind, never standing, no ground, no shadow. Seen from the side, body wider than tall. Left to right: swooping in with wings fully spread, hovering idle with wings up, breathing fire forward and slightly downward, recoiling hurt in mid-air. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเป็นมังกรตัวเดียวกันขนาดเท่ากันทั้ง 4 ท่า หันขวา **บินอยู่ทุกท่า ไม่ยืนบนพื้น ไม่มีเงาพื้น** และปีกหรือไฟไม่ล้ำช่อง ถ้าสีเกล็ดหรือสัดส่วนเปลี่ยนระหว่างช่อง ให้สร้างใหม่

### 4. มังกร Moonscale Wyrm (ชีต)
**ไฟล์:** `summon_dragon_moonscale.png` · **ใช้ทำอะไร:** สไปรต์มังกรบินสายเวทฝ่ายเรา 4 ท่า (ลอยอยู่ด้านบนของฉากต่อสู้)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. On flat #FF00FF magenta, no pink or magenta in the subject. 4 sprites in 1 row by 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, facing right, each centered in its cell. The Moonscale Wyrm, long serpentine silver dragon with feathered wing-fins, crescent-moon glinting scales, pale blue eyes. ALWAYS FLYING: airborne in every sprite, body undulating through the air in an S-curve, never touching the ground, no ground, no shadow. Seen from the side, body wider than tall. Left to right: descending in a coil, hovering idle, casting a shield with a glowing crescent held below it, recoiling hurt in mid-air. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ตัวต้องยาวแบบงู **ลอยกลางอากาศทุกท่า ไม่มีพื้นหรือเงา** มีลายเกล็ดพระจันทร์เสี้ยว ตาสีฟ้าอ่อน และไม่ตกขอบช่อง ถ้าเกราะเสี้ยวจันทร์เรืองแสงออกสีชมพูหรือตัวเปลี่ยนหน้าตาข้ามช่อง ให้สร้างใหม่

### 5. ภาพบัสต์ Ashmaw Drake
**ไฟล์:** `summon_dragon_ashmaw_portrait.png` · **ใช้ทำอะไร:** ภาพโปรไฟล์มังกร Ashmaw Drake บนหน้าจออัญเชิญหรือคอลเลกชัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single dramatic bust portrait on flat #FF00FF magenta, no pink or magenta in the subject. The Ashmaw Drake, charcoal-scaled dragon, three-quarter view facing right, head and neck filling the frame. Curved dark horns, scarred scales edged with warm highlights, jaws parted and glowing with molten orange lava light, fiery amber eyes, ash drifting from its teeth. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเป็นภาพเดี่ยว มองเฉียงหันขวา เห็นแสงลาวาในปาก และพื้นหลังเป็นแมเจนตาเรียบ ถ้าหันซ้ายหรือมีกรอบ ให้สร้างใหม่

### 6. ภาพบัสต์ Moonscale Wyrm
**ไฟล์:** `summon_dragon_moonscale_portrait.png` · **ใช้ทำอะไร:** ภาพโปรไฟล์มังกร Moonscale Wyrm บนหน้าจออัญเชิญหรือคอลเลกชัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single dramatic bust portrait on flat #FF00FF magenta, no pink or magenta in the subject. The Moonscale Wyrm, serpentine silver dragon, three-quarter view facing right, head and curving neck filling the frame. Crescent-moon glinting scales, long swept-back antennae fins, calm pale blue eyes, and a large glowing pale-white crescent of light behind its head. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** แสงเสี้ยวจันทร์ต้องอยู่หลังหัวและเป็นสีขาวฟ้า ไม่เจือชมพู มังกรหันขวา ถ้าแสงกลายเป็นพื้นหลังทึบหรือเกล็ดไม่มีลายเสี้ยวจันทร์ ให้สร้างใหม่

## B. เอฟเฟกต์ผู้ช่วย

### 7. วงเรียกผู้ช่วยปรากฏ
**ไฟล์:** `fx_summon_portal.png` · **ใช้ทำอะไร:** เอฟเฟกต์ตอนผู้ช่วยถูกเรียกลงมาในสนาม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect sheet, centered frames, on pure black #000000 background, drawn bright for additive blending, no solid dark shapes: 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: tiny golden-white ring spark on the ground; ring widening into an ellipse with rune dashes; full glowing ring, light starting to rise; tall pillar of white-gold light with sparks; pillar thinning, sparks scattering; faint ring with a few fading specks. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นวงแหวนค่อยๆ เปิด เสาแสงสูงสุดที่ช่อง 4 แล้วจางลง และทุกช่องอยู่กลางช่องโดยไม่ชนกัน ถ้าพื้นหลังไม่ดำสนิทหรือมีขอบตาราง ให้สร้างใหม่

### 8. ไฟพ่นของมังกร
**ไฟล์:** `fx_dragon_fire_breath.png` · **ใช้ทำอะไร:** เอฟเฟกต์มังกรพันธมิตรพ่นไฟกวาดไปทางขวา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect sheet, centered frames, on pure black #000000 background, drawn bright for additive blending, no solid dark shapes: 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: small spark of flame at left edge; short flame jet with embers; long wide orange-red fire stream with yellow core, sweeping right; full-width roaring stream with ash flakes; stream breaking into licks and embers; last embers and pale grey ash fading. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ไฟต้องพุ่งจากซ้ายไปขวาในแนวนอนและค่อยๆ ดับลงในช่อง 5-6 เถ้าต้องเป็นเกล็ดสีเทาอ่อน ไม่ใช่ก้อนดำทึบ ถ้าไฟชี้ไปทางซ้ายหรือหลุดออกนอกช่อง ให้สร้างใหม่

### 9. โล่พระจันทร์ของมังกร
**ไฟล์:** `fx_dragon_moon_shield.png` · **ใช้ทำอะไร:** เอฟเฟกต์โล่โดมพระจันทร์เสี้ยวที่มังกรสร้างปกป้องพันธมิตร
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect sheet, centered frames, on pure black #000000 background, drawn bright for additive blending, no solid dark shapes: 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: single silver-blue spark at center; thin crescent arcs curling around it; half-formed crescent dome; full translucent dome of crescents with shimmering light scales; scales glittering, dome brightest; dome settling into a thin glow. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** โดมต้องก่อตัวรอบจุดกลางและสว่างที่สุดในช่อง 4-5 แล้วเหลือแค่แสงบางๆ ในช่อง 6 สีต้องเป็นเงินอมฟ้า ถ้าโดมเป็นก้อนทึบหรือสีออกม่วงชมพู ให้สร้างใหม่

### 10. ผู้ช่วยจากไป
**ไฟล์:** `fx_summon_leave.png` · **ใช้ทำอะไร:** เอฟเฟกต์ตอนผู้ช่วยหมดเวลาและสลายหายไป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect sheet, centered frames, on pure black #000000 background, drawn bright for additive blending, no solid dark shapes: 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: glowing golden outline of a small helper silhouette facing right; outline fraying at the edges; upper half dissolving into motes; motes and feathers of light drifting upward; sparse feathers rising higher; last few motes fading. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นเงาตัวผู้ช่วยสลายเป็นผงทองและขนแสงลอยขึ้นด้านบน แล้วเหลือน้อยลงจนเกือบหมดในช่อง 6 ถ้าช่องแรกกลายเป็นตัวละครทึบมีรายละเอียดเต็ม หรือผงลอยลงล่าง ให้สร้างใหม่

## C. ท่าไม้ตายเทพ

### 11. ดาบแห่งรุ่งอรุณผ่าฟ้า (Dawnsplitter)
**ไฟล์:** `fx_divine_dawnsplitter.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของนักรบ (Divine Art)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine Art effect sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: 1 tiny gold glint on a diagonal; 2 long thin golden sword-line stretching corner to corner; 3 cut flares white-gold, light bursting outward; 4 peak, enormous radiant diagonal slash with fan rays; 5 scattering light shards; 6 fading embers and faint afterglow line. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เส้นฟันต้องเป็นแนวทแยงชัดเจนและเฟรม 4 ต้องสว่างสุด ถ้าเฟรมแตะกันหรือมีพื้นหลังสีเทาเข้ามา ให้เจนใหม่

### 12. โล่เอจิสทองคำ (Aegis)
**ไฟล์:** `fx_divine_aegis.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของอัศวิน (Divine Art)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine Art effect sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: 1 faint golden light descending from above; 2 translucent golden tower shield appearing high; 3 shield dropping, light rings spreading; 4 peak, shield fully formed with wide concentric rings; 5 shield cracking, glowing lines; 6 glowing golden shards fading. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** โล่ต้องโปร่งแสงสีทองและเฟรม 5-6 ต้องเห็นการแตกเป็นเศษเรืองแสง ถ้าโล่ทึบหรือเป็นสีเทาโลหะ ให้เจนใหม่

### 13. ฝนลูกธนูแห่งสายลม (Gale Rain)
**ไฟล์:** `fx_divine_gale_rain.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของนักธนู (Divine Art)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine Art effect sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: 1 one small green wind-ring swirling at top; 2 several wind-rings opening across the sky; 3 first glowing arrows streaming down with ribbon trails; 4 peak, dense curtain of arrows, long green ribbon trails; 5 thinning arrows, trailing ribbons; 6 fading green wisps and sparks. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ลูกธนูต้องมีแถบริบบิ้นสีเขียวตามหลังทุกดอกและเฟรม 4 ต้องหนาแน่นที่สุด ถ้ามีธนูสีน้ำตาลทึบหรือวงลมไม่ชัด ให้เจนใหม่

### 14. ความขัดแย้งไร้จันทร์ (Moonless Paradox)
**ไฟล์:** `fx_divine_moonless_paradox.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของจอมเวท (Divine Art)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine Art effect sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. Only violet and indigo, no pink, no magenta. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: 1 small violet spell circle igniting; 2 first ghost-copy circle splitting off; 3 three ghost circles layered; 4 peak, glowing runes stamping down; 5 runes bursting into violet and indigo sparks; 6 fading sparks. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นวงเวทเงาสามวงในเฟรม 3-4 และสีทั้งหมดเป็นม่วงกับน้ำเงินคราม ถ้ามีสีชมพูหรือแมเจนตาปนอยู่ หรือรูนอ่านเป็นตัวอักษรจริง ให้เจนใหม่

### 15. สัญญาแห่งอรุณ (Sunrise Covenant)
**ไฟล์:** `fx_divine_sunrise_covenant.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของนักบวช (Divine Art)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine Art effect sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cells in order: 1 faint dawn-gold glow at the bottom; 2 golden sun rim rising; 3 half sun with first tall warm beams; 4 peak, full dawn-gold sunrise, tall beams, feathers and motes floating up; 5 beams softening, feathers drifting; 6 fading motes. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดวงอาทิตย์ต้องขึ้นจากขอบล่างของแต่ละช่อง และเห็นขนนกกับประกายลอยขึ้น ถ้าแสงถูกตัดชิดขอบช่องหรือเฟรมไม่มีลำดับเพิ่มความสว่าง ให้เจนใหม่

### 16. ท่าไม้ตายทีม: ศรเทพสามสาย
**ไฟล์:** `fx_divine_trinity_barrage.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของทีมเมื่อทอยได้สามตัวเหมือนกัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect animation sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Divine trinity barrage, left to right, top to bottom: three golden sparks gather high in the sky; three golden arrow-lines of light begin falling side by side; the arrows streak down with white-hot tips; three white-gold impact flashes burst; the flashes widen into starbursts with embers; three small dice-shaped sparks glow and fade. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็น 6 ช่องแยกกันชัดเจน และลูกศรแสงต้องเป็น 3 สายเสมอ พื้นหลังต้องดำสนิท ถ้ามีกรอบหรือเงาทึบให้สร้างใหม่

### 17. ท่าไม้ตายทีม: บันไดรุ่งอรุณ
**ไฟล์:** `fx_divine_ladder_of_dawn.png` · **ใช้ทำอะไร:** เอฟเฟกต์ท่าไม้ตายของทีมเมื่อทอยได้เลขเรียงกัน พร้อมแสงฟื้นฟู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect animation sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Divine ladder of dawn, left to right, top to bottom: one faint glowing stone step of light appears; three cream-white steps rise one by one; a stairway of five golden steps glows; a small round sun rests on the lowest step; the sun climbs the steps trailing rays; it bursts at the top into a soft green-gold healing glow with drifting sparkles. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าขั้นบันไดค่อยๆ เพิ่มขึ้นและพระอาทิตย์ไต่ขึ้นตามลำดับ ช่องสุดท้ายควรมีแสงเขียวทอง ถ้าลำดับสลับกันหรือบันไดทึบสีเข้มให้สร้างใหม่

### 18. ท่าไม้ตาย: มงกุฎแห่งโชคชะตา
**ไฟล์:** `fx_divine_crown_of_fate.png` · **ใช้ทำอะไร:** เอฟเฟกต์มงกุฎทองร้าวที่ตกลงมาแตกและปล่อยคลื่นกระแทกวงกลม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Effect animation sheet on pure black #000000 background, drawn bright for additive blending, no solid dark shapes. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Crown of fate, left to right, top to bottom: a small cracked golden crown glows high above; it descends, a jagged crack showing; it grows larger, the crack blazing white; it shatters into sharp golden shards; the shards scatter as a ring begins; a wide circular golden shockwave ring expands and fades with sparks. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** มงกุฎต้องมีรอยร้าวเห็นชัดและมีการแตกเป็นเสี้ยวในช่องกลางๆ ช่องสุดท้ายต้องเป็นวงคลื่นทอง ถ้าภาพไม่มีมงกุฎหรือวงคลื่นให้สร้างใหม่

### 19. ป้ายชื่อท่าไม้ตาย (อังกฤษ)
**ไฟล์:** `banner_divine_art_en.png` · **ใช้ทำอะไร:** ป้ายแบนเนอร์ข้อความ DIVINE ART ที่แสดงตอนใช้ท่าไม้ตายเทพ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single wide banner plate on flat #FF00FF magenta, no pink or magenta in the subject. An ornate symmetrical banner plate in gold and white-blue: feathered angelic wings spread left and right, a gold filigree frame, a pale blue-white enamel center panel, and a soft glowing golden edge. Centered on the panel, the words "DIVINE ART" in bold fantasy capitals, cream-gold letters with a dark outline, large and easy to read. Only the words stated, spelled exactly, no other text, no watermark.
```
**ตรวจหลังได้ภาพ:** อ่านคำว่า DIVINE ART ให้ตรงตัวอักษรทุกตัว และต้องไม่มีข้อความอื่น ถ้าสะกดผิดหรือพื้นหลังไม่ใช่แมเจนต้าเรียบให้สร้างใหม่

### 20. ป้ายชื่อท่าไม้ตาย (ไทย)
**ไฟล์:** `banner_divine_art_th.png` · **ใช้ทำอะไร:** ป้ายแบนเนอร์ภาษาไทยดีไซน์เดียวกับฉบับอังกฤษ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Single wide banner plate on flat #FF00FF magenta, no pink or magenta in the subject. The same ornate symmetrical banner plate in gold and white-blue: feathered angelic wings spread left and right, a gold filigree frame, a pale blue-white enamel center panel, and a soft glowing golden edge. Centered on the panel, the Thai words "ท่าไม้ตายเทพ" in bold, clear Thai lettering, cream-gold with a dark outline, with every vowel and tone mark present and legible. Only the words stated, spelled exactly, no other text, no watermark.
```
**ตรวจหลังได้ภาพ:** ตรวจสระ วรรณยุกต์ และตัวสะกดของ "ท่าไม้ตายเทพ" ทีละตัว ถ้าตัวอักษรเพี้ยนให้สร้างใหม่หรือไปพิมพ์ข้อความทับด้วยโปรแกรมตกแต่งภาพ ควรเทียบดีไซน์ป้ายกับฉบับอังกฤษด้วย

### 21. แถบคัตอินฮีโร่
**ไฟล์:** `ui_divine_cutin.png` · **ใช้ทำอะไร:** แถบกรอบเปล่าแนวนอนสำหรับวางภาพใกล้ตัวฮีโร่ตอนใช้ท่าไม้ตาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An empty wide horizontal cut-in band on flat #FF00FF magenta, no pink or magenta in the subject. The band has a dark indigo center with pale blue and white speed lines streaking inward from both sides, and ornate gold trim along the top and bottom edges with small filigree scrolls and gem studs. The band fills the width and is cleanly edged. The center is empty, with no characters. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ตรงกลางต้องว่างเปล่า ไม่มีตัวละครหรือตัวอักษร และขอบทองต้องอยู่บนกับล่างครบ ถ้ามีสีชมพูหรือแมเจนต้าปนในตัวแถบให้สร้างใหม่

## D. ไอเท็มและไอคอน

### 22. อาวุธใหม่ 6 ชิ้น
**ไฟล์:** `item_new_weapons.png` · **ใช้ทำอะไร:** ไอคอนอาวุธชุดใหม่ในช่องอุปกรณ์และร้านค้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Weapons on flat #FF00FF magenta, no pink or magenta in the subject. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale, centered with margin, readable at 64 pixels. Left to right: wooden rod with caged glowing wisp lantern; curved saber, tally marks on bone hilt; bow with string through small golden rings; dark glaive, crimson-edged blade, small offering bowl at neck; brass incense burner on chain, violet-blue smoke; slim wand with glowing hourglass head. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับว่าได้ 6 ชิ้นเรียง 2 แถว 3 คอลัมน์ และไม่มีชิ้นไหนชนขอบช่องหรือชนกัน ถ้าธนูไม่เห็นห่วงทองบนสาย หรือมีสีชมพูติดวัตถุ ให้สร้างใหม่

### 23. เกราะใหม่ 6 ชิ้น
**ไฟล์:** `item_new_armors.png` · **ใช้ทำอะไร:** ไอคอนเกราะชุดใหม่ในช่องอุปกรณ์และร้านค้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Armors on flat #FF00FF magenta, no pink or magenta in the subject. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale, centered with margin, readable at 64 pixels. Left to right: black stone breastplate with ember-glow cracks; studded jacket, rivets like dice pips; light leather vest, reversible two-colour lining; chain shirt, few links glowing blue lightning; regal plate, empty crown-shaped collar; dark grey plate, black veil, silver tear emblem. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าเกราะแต่ละชิ้นแยกกันออกที่ขนาดเล็ก และจุดเด่นเห็นชัด เช่น รอยร้าวเรืองไฟ หมุดลายแต้มลูกเต๋า ผ้าคลุมดำ ถ้าชิ้นไหนเป็นแค่เสื้อเกราะธรรมดาไม่มีจุดเด่น หรือมีสีชมพูติดวัตถุ ให้สร้างใหม่

### 24. เครื่องประดับใหม่ 6 ชิ้น
**ไฟล์:** `item_new_accessories.png` · **ใช้ทำอะไร:** ไอคอนเครื่องประดับชุดใหม่ในช่องอุปกรณ์และร้านค้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Accessories on flat #FF00FF magenta, no pink or magenta in the subject. 6 sprites in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale, centered with margin, readable at 64 pixels. Left to right: small iron lantern with pale spirit flame; weighted bone die on a cord; brass compass with glowing needle; broken wax-and-gold seal medallion; single white pip bead in gold setting; grey locket with orange phoenix feather inside. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 6 ชิ้นครบและขนาดใกล้เคียงกัน ไม่มีเข็มทิศหรือตราที่มีตัวอักษรหรือตัวเลขบนหน้าปัด ถ้ามีตัวหนังสือหรือสีชมพูติดวัตถุให้สร้างใหม่

### 25. ไอคอนสกิลพิเศษ 5 อัน
**ไฟล์:** `icons_skills_special.png` · **ใช้ทำอะไร:** ไอคอนกลมของสกิลพิเศษที่ใช้ในหน้าจอต่อสู้และหน้าเลือกสกิล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Skill icons on flat #FF00FF magenta, no pink or magenta in the subject. 5 sprites in 1 row by 5 columns, evenly spaced, each fully inside its own cell, not touching, same scale, each a dark round badge with a bright symbol, centered with margin, readable at 64 pixels. Left to right: three small light spirits; shield planted in ground before a stone wall; arrow with a die as its head; ominous violet rune inside a countdown ring; sword crossed over a red drop. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าป้ายกลมทั้ง 5 อันเรียงเป็นแถวเดียวและสัญลักษณ์สว่างอ่านออกที่ 64 พิกเซล ถ้าวงนับถอยหลังของ Doomsigil มีตัวเลข หรือป้ายกลมแตะกัน ให้สร้างใหม่

### 26. ไอคอนศิลปะศักดิ์สิทธิ์ 8 อัน
**ไฟล์:** `icons_divine_arts.png` · **ใช้ทำอะไร:** ไอคอนทักษะศักดิ์สิทธิ์ระดับสูงในหน้าเลือกและหน้าอธิบายสกิล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Divine art icons on flat #FF00FF magenta, no pink or magenta in the subject. 8 sprites in 2 rows by 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, each ornate with a gold rim, centered with margin, readable at 64 pixels. Row one: golden sword-line splitting a sun; tower shield with hourglass; rain of arrows under wind rings; violet triple rune circle. Row two: rising sun with wings; three falling golden arrows; glowing staircase to a sun; cracked crown with shockwave. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับให้ครบ 8 อัน (2 แถว 4 คอลัมน์) เรียงตามลำดับที่สั่ง และขอบทองของแต่ละอันครบวง ถ้ามีไอคอนหายหรือซ้ำ หรือสัญลักษณ์เล็กเกินจนอ่านไม่ออกที่ 64 พิกเซล ให้สร้างใหม่

## E. หน้าจอและด่านท้าทาย

### 27. ม้วนกระดาษเควสต์เปล่า
**ไฟล์:** `ui_quest_scroll.png` · **ใช้ทำอะไร:** พื้นหลังแผงภารกิจที่ใช้วางข้อความเควสต์ในเกม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single wide empty unrolled parchment quest scroll panel on flat #FF00FF magenta, centered in a 1536x512 canvas. Aged cream parchment with slightly curled, frayed edges and faint tan stains, a wide plain smooth writing area with no markings. Carved dark-oak wooden rollers cap the top and bottom edges, with brass end knobs. On the left side sits a small round red wax seal stamped with a tiny six-sided dice emblem. Gentle drop shadow beneath the scroll. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าพื้นที่เขียนตรงกลางโล่งจริงและไม่มีตัวอักษร ตราผนึกอยู่ซ้าย ถ้ามีสีชมพู/ม่วงติดกระดาษหรือมีลายเขียนให้สร้างใหม่

### 28. ตราประทับเควสต์และหีบรางวัล
**ไฟล์:** `ui_quest_stamps.png` · **ใช้ทำอะไร:** ไอคอนสถานะเควสต์สำเร็จ/ล้มเหลว และรางวัล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on flat #FF00FF magenta, 3 objects in 1 row by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cell 1: a round green-and-gold wax stamp with a bold gold check mark, glossy rim. Cell 2: a round grey faded wax stamp, cracked and dull, with a worn dark cross mark. Cell 3: a small open wooden treasure chest with brass bands, lid raised, golden coins and a soft glow inside. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับให้ได้ 3 ชิ้นเรียงแถวเดียว ไม่ชนกันและขนาดใกล้เคียงกัน ถ้าตราเขียวไม่ใช่เครื่องหมายถูก หรือหีบปิดอยู่ ให้สร้างใหม่

### 29. กรอบโหนดต้นไม้ชิป
**ไฟล์:** `ui_chip_tree_nodes.png` · **ใช้ทำอะไร:** กรอบโหนดสี่สถานะสำหรับหน้าต้นไม้อัปเกรดชิป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on flat #FF00FF magenta, 4 objects in 1 row by 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale. Cell 1: a round bone-carved node frame in dull grey stone-bone with a small iron padlock in the center, locked. Cell 2: a round bone-white carved frame with an empty center and a soft gold glow around it, available. Cell 3: a round bone frame inlaid with bright gold lines, lit warmly, owned. Cell 4: a larger hexagonal bone keystone frame with ornate gold inlay and a faint glow. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าสี่สถานะแยกกันชัดเจน ตรงกลางโหนดว่างไว้ใส่ไอคอน (ยกเว้นแม่กุญแจ) และโหนดสุดท้ายเป็นหกเหลี่ยมใหญ่กว่า ถ้าสถานะดูซ้ำกันให้สร้างใหม่

### 30. ฉากหลังเวิร์กช็อปช่างแกะกระดูก
**ไฟล์:** `bg_chip_tree.png` · **ใช้ทำอะไร:** พื้นหลังหน้าจอต้นไม้อัปเกรดชิป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted scene, 1920x1080, with no characters: a dim cosy bone-carver's workshop wall seen straight on. Dark wood planks and hanging indigo cloth fill the wall, with faint constellation-like carved lines and tiny dots etched into the surface. Lit candles in brass holders sit at the left and right edges, casting a warm amber glow, with small carving tools and bone fragments tucked at the corners. The middle is calm, dark and mostly empty for interface nodes. Low contrast, soft vignette. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่ากลางภาพโล่ง คอนทราสต์ต่ำ และเทียนอยู่ขอบ ไม่มีตัวละคร ถ้ามีวัตถุหรือลายหนาแน่นตรงกลางให้สร้างใหม่

### 31. เลเยอร์ทับช่องบอร์ดต้องสาป
**ไฟล์:** `tile_cursed_overlay.png` · **ใช้ทำอะไร:** วางทับช่องบอร์ดเพื่อแสดงว่าช่องนั้นถูกสาป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square board-tile overlay, centered on flat #FF00FF magenta in a 1024x1024 canvas. A layer of grey ash and dark soot with scattered cinders, a few thin glowing orange ember cracks running through it, and one sooty footprint in the exact middle. The edges fade out softly into thin, scattered ash flecks. Top-down view. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่ารอยเท้าอยู่กลาง ขอบจางลงและรอยแตกส่องแสงมีไม่มาก ถ้าสี่เหลี่ยมมีขอบแข็งหรือมีชมพูปน ให้สร้างใหม่

### 32. บอส Cinder Confessor สไปรต์ชีต
**ไฟล์:** `boss_cinder_confessor.png` · **ใช้ทำอะไร:** สไปรต์บอสสี่ท่าทางในด่านทดสอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on flat #FF00FF magenta: 4 sprites in 1 row by 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. The Cinder Confessor, an enemy boss facing LEFT: a tall hooded priest of grey ash and charred black robes, cracked skin, glowing ember eyes under the hood, a smouldering censer on a chain. Cell 1: idle, censer hanging. Cell 2: attack, swinging the censer forward with sparks. Cell 3: hurt, recoiling with ash bursting off. Cell 4: channeling, arms raised, soot swirling. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าบอสหันซ้ายทุกช่อง เท้าอยู่เส้นฐานเดียวกันและขนาดเท่ากัน ถ้าหันขวา หรือท่าทางไม่ตรงลำดับ ให้สร้างใหม่

### 33. พอร์เทรตบอส Cinder Confessor
**ไฟล์:** `boss_cinder_confessor_portrait.png` · **ใช้ทำอะไร:** ภาพครึ่งตัวของบอสตอนเปิดด่านหรือหน้าข้อมูล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single menacing bust portrait of the Cinder Confessor on flat #FF00FF magenta, 1024x1024, three-quarter view facing left. A tall hooded priest of grey ash, with a deep charred black hood fraying into drifting embers, a cracked ashen face, glowing orange ember eyes, a sinister narrow grin, and scorched robe collar with a tarnished chain. The smouldering censer hangs at the lower edge, trailing smoke. Dramatic warm glow from below. No pink or magenta in the subject. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าหน้าหันซ้ายแบบสามส่วนสี่ ดวงตาเรืองแสงชัด และออกแบบตรงกับสไปรต์บอส ถ้าฉากหลังไม่ใช่แมเจนตาเรียบหรือหันขวา ให้สร้างใหม่

### 34. ฉากหลังถนนมหาวิหารไหม้
**ไฟล์:** `bg_trial_ashen.png` · **ใช้ทำอะไร:** พื้นหลังด่านบอส Cinder Confessor
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted scene, 1920x1080, with no characters: a burnt cathedral road at dusk. A smoky orange-and-violet sky, grey ash drifting through the air, charred broken pillars and collapsed arches in the distance, with glowing embers scattered among the ruins. Across the whole lower third runs a flat, level, uncluttered walkable band of grey flagstones with only subtle cracks and a little soot, no props on it. Muted, moody colours. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าแถบพื้นหินด้านล่างหนึ่งในสามเรียบ ราบ และโล่ง ไม่มีเศษซากหรือตัวละคร ถ้าพื้นขรุขระ มีของวางเกะกะ หรือเอียง ให้สร้างใหม่
