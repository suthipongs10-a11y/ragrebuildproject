### 1. ไทล์ลานหลอมน้ำแข็ง
**ไฟล์:** `tiles_cinderfrost.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: anvil, bellows, slag_vent
**ใช้ทำอะไร:** ไอคอนช่องบนกระดานวงรอบ 3 แบบ มองจากด้านบน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 1 row x 3 columns, every cell the same 512x512 size, on flat #FF00FF magenta, with no pink or magenta in the subjects. Each cell holds one square board tile seen flat from above, with a bevelled dwarven iron frame, centred with clear empty space around it, not touching its neighbours, same scale and outline weight in all three. Cell order, left to right: 1) ANVIL: a glowing anvil with a hammer resting on it, on a dark stone floor. 2) BELLOWS: a leather bellows with brass nozzle blowing bright embers. 3) SLAG VENT: a cracked stone vent leaking a risky red glow, ominous danger tile. All glow stays inside the tile frame and never spills onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าแบ่ง 3 ช่องเท่ากัน ไทล์ไม่ชนกัน และไม่มีสีชมพูหรือแสงเรืองรั่วออกนอกกรอบ ถ้า Slag Vent ดูไม่อันตรายพอให้สร้างใหม่

### 2. โอเวอร์เลย์ทับไทล์
**ไฟล์:** `tile_overlays_cinderfrost.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: frost_crust, cracked_frost, molten
**ใช้ทำอะไร:** เลเยอร์สถานะที่วางทับไทล์ใดก็ได้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 1 row x 3 columns, every cell the same 512x512 size, on flat #FF00FF magenta, with no pink or magenta in the subjects. Each cell holds one square overlay seen flat from above, centred with clear empty space around it, not touching its neighbours, same scale and outline weight. The centre of each overlay is left empty, flat magenta, so a tile shows through. Cell order, left to right: 1) FROST CRUST: a pale blue ice sheet with thick frost crystals along the edges, mostly clear centre. 2) CRACKED FROST: the same ice sheet split by jagged cracks, with chips breaking off. 3) MOLTEN: an orange glowing rim with dark heat cracks running inward, clear centre. Draw the ice as solid pale colours, not see-through. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ากลางภาพเป็นสีแมเจนต้าโล่งจริงและน้ำแข็งไม่โปร่งใสจนเจาะสีหาย ถ้าตรงกลางมีน้ำแข็งหนาเกินไปให้สร้างใหม่

### 3. เอฟเฟกต์ไทล์แตก
**ไฟล์:** `fx_tile_shatter.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: shatter_1, shatter_2, shatter_3, shatter_4, shatter_5, shatter_6
**ใช้ทำอะไร:** แอนิเมชันน้ำแข็งบนไทล์แตกแล้วความร้อนลอยขึ้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An effects sheet of one animation in 6 frames, 2 rows x 3 columns, every cell the same 512x512 size, on pure flat black, light effects only. Each frame is centred with empty black around it, nothing touching a neighbour, same scale in every frame, in reading order over a square tile footprint seen from above. Frame 1: a pale blue ice sheet, cracks appearing. Frame 2: cracks spread wide and shards lift. Frame 3: the ice bursts outward in sharp shards. Frame 4: shards scatter and fade, and orange glow shows beneath. Frame 5: orange heat shimmer and sparks rise. Frame 6: faint embers and warm haze fade out. No tile base, no text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่า 6 เฟรมเรียงเวลาถูก ขนาดเท่ากัน และพื้นหลังดำสนิท ถ้าเศษน้ำแข็งชนขอบช่องให้สร้างใหม่

### 4. กรอบกระดาน
**ไฟล์:** `board_frame_cinderfrost.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** กรอบประดับล้อมกระดานวงรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square ornamental board frame seen flat from above, centred in the canvas, on flat #FF00FF magenta, with no pink or magenta in the frame. The centre is a large empty area of flat magenta. The frame is dwarven riveted iron with carved rune corners and sturdy corner brackets. The top half is covered in pale blue ice, frost crystals and small icicles. The bottom half has glowing orange forge-metal, with molten seams and hot rivets. The two halves blend at the middle of the sides. Glow stays inside the frame and never bleeds onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** เช็กว่ากรอบสมมาตร ช่องกลางเป็นสีแมเจนต้าเรียบ และครึ่งบนน้ำแข็ง ครึ่งล่างโลหะเรืองไฟชัดเจน ถ้าแสงรั่วออกนอกกรอบให้สร้างใหม่

### 5. ตราแผนที่
**ไฟล์:** `ui_cinderfrost_emblem.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ตราโหนดของด่านบนแผนที่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single map emblem centred on flat #FF00FF magenta, with no pink or magenta in the subject and clear empty space around it. A radiant golden-orange sun sits at the heart of a large six-armed icy snowflake, with a bevelled, crystalline pale blue silhouette. Behind them, two crossed dwarven smith hammers with iron heads and wooden handles form an X. Bold symmetrical composition, readable at small size, thick dark outline. The warm glow stays inside the emblem outline and never bleeds onto the magenta. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเห็นสามองค์ประกอบซ้อนกันชัด (ค้อนไขว้ เกล็ดหิมะ ดวงอาทิตย์) และอ่านออกเมื่อย่อเล็ก ถ้ามีสีชมพูปนหรือเงารั่วให้สร้างใหม่
