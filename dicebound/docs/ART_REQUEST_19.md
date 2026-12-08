# คำสั่งสร้างภาพชุดที่ 19 — หน้าเปิดเกม: แผนที่โลก (4 ข้อ)

ร่างโดย Forge (งาน D19)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/19_title/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง) · scene = ภาพเต็ม
**ห้ามมีตัวหนังสือ** ในทุกภาพ (แผนที่ต้องไม่มีชื่อเมือง/ป้ายใด ๆ เกมจะใส่ชื่อเอง)

**ใช้ที่ไหน:** ฉากหลังหน้าเปิดเกม — กล้องเลื่อนผ่านแผนที่ทีละแดน บอสแต่ละแดนโผล่ขึ้นมา · **ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ฉากสำรองไปก่อน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | แผนที่โลกห้าดินแดน | `title_world_map.png` | 1536x1024 | scene | ภาพเดี่ยว |
| 2 | เมฆลอยผ่านแผนที่ | `title_clouds.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: cloud_a, cloud_b, cloud_c |
| 3 | หมุดแดนบนแผนที่ | `title_realm_markers.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: marker_open, marker_locked, marker_abyss |
| 4 | เอฟเฟกต์บอสปรากฏตัว | `fx_title_boss_reveal.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |

---

### 1. แผนที่โลกห้าดินแดน
**ไฟล์:** `title_world_map.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ใช้เป็นพื้นหลังหน้าจอไตเติล เกมจะค่อย ๆ แพนและซูมกล้องไปทั่วแผนที่ (ซูมราว 1.6 เท่า) เพื่อไล่แสดงห้าดินแดน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A full painted fantasy world map seen from a high top-down three-quarter angle, like an illuminated storybook map come to life. It is not flat parchment: it has rich painted terrain with real depth, raised mountains, tiny hand-placed details everywhere, and soft white clouds casting gentle shadows on the land. The whole 1536x1024 canvas is filled edge to edge with interesting terrain. There are no empty or dead areas, no blank sea, and no vignette border, because the image will be viewed cropped at about 1.6x zoom while panning, so every region must hold up as its own detailed close-up.

Five distinct, readable realms flow naturally into each other. Each realm keeps a calm, slightly open area around its centre where a boss portrait will later appear over it.

LOWER-LEFT, The Old Road: green patchwork farmland, hedgerows, a winding cobbled road, little thatched villages with smoking chimneys, and a giant weathered stone die monument with carved pips standing at a crossroads.

UPPER-LEFT to CENTRE-LEFT, Gale Road: windswept golden grass plains and tall cliffs, spinning windmills, colourful kites tugging on strings, and pale curling streaks of wind sweeping across the land.

TOP, CENTRE-RIGHT, Cinderfrost Deeps: snowy glacier mountains and blue-white ice fields, with glowing orange forge vents puffing steam and molten lava cracks shining under translucent ice.

RIGHT SIDE, The Ebbing Reach: a drowned coastal city of half-sunken stone towers and arches, turquoise shallows, tide pools, rocky shoals, and a giant bronze bell rising from the sea.

BOTTOM-RIGHT CORNER, Ashen Abyss: a vast dark chasm of ember and coal-black rock, a deep orange glow rising from below, drifting ash, and faint teal soulfire flickering in the depths. It feels ominous and mysterious, clearly darker than the other realms, but it is still richly painted with visible rock detail, never solid black.

A faint path of softly glowing stepping stones, each shaped like a die face with pips, winds between all five realms and links them in a journey. The mood is warm, inviting and a little epic. Full painted image, no characters, no creatures, no text, no letters, no labels, no compass rose letters, no numbers, no UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าห้าดินแดนอยู่ตรงตำแหน่งที่กำหนดและแยกจากกันได้ชัด แต่ละแดนต้องมีพื้นที่โล่งตรงกลางพอให้วางภาพบอส ลองครอปภาพทีละส่วนที่ขนาดราว 960x640 (เทียบเท่าการซูม 1.6 เท่า) แล้วดูว่าทุกส่วนมีรายละเอียดและไม่มีจุดว่างเปล่า Ashen Abyss ต้องมืดกว่าส่วนอื่นแต่ยังเห็นรายละเอียด ไม่ดำสนิท ทางหินรูปลูกเต๋าต้องเชื่อมครบทั้งห้าแดน ให้สร้างใหม่ถ้ามีตัวอักษร ป้ายชื่อ เข็มทิศมีตัวอักษร ตัวละคร กรอบขอบ หรือภาพดูแบนเป็นกระดาษแผนที่

### 2. เมฆลอยผ่านแผนที่
**ไฟล์:** `title_clouds.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: cloud_a, cloud_b, cloud_c
**ใช้ทำอะไร:** ใช้เป็นก้อนเมฆที่ลอยผ่านเหนือแผนที่โลกแบบพารัลแลกซ์ โดยเกมเป็นผู้ปรับความโปร่งใสเอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet of three soft painted cloud puffs seen from directly above, laid out in an exact grid of 1 row x 3 columns on a 1536x512 canvas. Every cell is exactly 512x512 and the same size. The background is flat #FF00FF magenta. Each cloud is centred in its cell with generous clear space around it, and nothing touches the cell edges or the neighbouring clouds. The clouds are white with pale cool grey-blue and soft lavender-grey shading. They are fully solid, opaque pixels with no transparency or alpha effects, and they use a softer, lighter outline than usual.
Cell 1, cloud_a: a long, flat, stretched cloud bank, wide and low.
Cell 2, cloud_b: a round, plump, cauliflower-shaped cloud puff.
Cell 3, cloud_c: a thin, wispy, broken cloud with trailing curls.
The three clouds have clearly different shapes and sizes. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 3 ช่องขนาด 512x512 เท่ากันพอดี และพื้นหลังเป็น #FF00FF เรียบทั้งหมด เมฆต้องทึบ ไม่มีขอบฟุ้งหรือขอบกึ่งโปร่งใสที่ผสมกับสีแมเจนต้า เงาสีม่วงอ่อนต้องไม่อมชมพู (ถ้าอมชมพูจะถูกตัดหายตอนลบพื้นหลัง) ทั้งสามก้อนต้องต่างกันชัดเจน คือแบนยาว กลม และบางเป็นริ้ว ให้สร้างใหม่ถ้าเมฆแตะขอบช่อง มีเงาตกบนพื้นหลัง หรือรูปทรงซ้ำกัน

### 3. หมุดแดนบนแผนที่
**ไฟล์:** `title_realm_markers.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: marker_open, marker_locked, marker_abyss
**ใช้ทำอะไร:** ใช้เป็นหมุดหรือธงประจำแดนบนแผนที่ไตเติล เพื่อบอกสถานะว่าแดนนั้นเปิดแล้ว ยังล็อกอยู่ หรือเป็นแดนอเวจี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet of three map marker standards, laid out in an exact grid of 1 row x 3 columns on a 1536x512 canvas. Every cell is exactly 512x512 and the same size. The background is flat #FF00FF magenta. Each marker stands upright, centred in its cell with clear space all around, its pole base sitting at the same height in every cell. Nothing touches the cell edges or the neighbouring markers. All three share the same silhouette and proportions: a chunky die-shaped standard with visible pips mounted on top of a short pole, with a small pennant flying from it.
Cell 1, marker_open: a polished golden die standard with warm highlights, a wooden pole with gold fittings, and a small cream-and-gold pennant.
Cell 2, marker_locked: the same marker made of dull grey weathered stone with a limp grey pennant, and a sturdy iron padlock hanging on the front of the die.
Cell 3, marker_abyss: a cracked obsidian die standard with glowing orange ember seams in the cracks, small embers curling around it, a tattered dark pennant, and a single teal soulfire glint in one pip.
No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 3 ช่องขนาด 512x512 เท่ากันพอดี และพื้นหลังเป็นแมเจนต้าเรียบ หมุดทั้งสามต้องมีทรงเดียวกันและฐานเสาอยู่ระดับเดียวกัน ลูกเต๋าต้องมีจุดเห็นชัด แม่กุญแจต้องอ่านออกที่ขนาดเล็ก ประกายไฟของหมุด abyss ต้องเป็นพิกเซลทึบ ไม่มีแสงฟุ้งออกไปบนพื้นหลัง ให้สร้างใหม่ถ้ามีตัวเลขแทนจุดลูกเต๋า มีตัวอักษรบนธง มีสีชมพูปน หรือชิ้นใดแตะขอบช่อง

### 4. เอฟเฟกต์บอสปรากฏตัว
**ไฟล์:** `fx_title_boss_reveal.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** ใช้เป็นแสงวาบเปิดตัวที่เล่นอยู่ด้านหลังภาพบอส ตอนกล้องเคลื่อนมาถึงแดนของบอสนั้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A 6-frame visual effect animation sheet laid out in an exact grid of 2 rows x 3 columns on a 1536x1024 canvas. Every cell is exactly 512x512, and the background is pure black. Frames read left to right, top to bottom, f1 to f6. The effect uses one fixed anchor at the exact centre of every cell and fits inside its cell with no part crossing into neighbouring cells. Colours are warm gold and amber with bright near-white cores, designed for additive blending, with no dark outlines on the light shapes.
f1: a thin, bright vertical rift of light splitting the darkness at the centre.
f2: the rift tears open and bends outward into a ring of light.
f3: a burst of radiating light shards and small sparks shaped like dice pips, flying outward.
f4: peak frame, a big glowing golden ring at full size with a white-hot inner edge and scattered pip sparks.
f5: the ring breaks apart into arcs and drifting embers.
f6: a few fading gold sparks and faint embers scattered around the centre, nearly gone.
No text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 6 ช่องขนาด 512x512 เท่ากันพอดี จัดเรียงเป็น 2 แถว x 3 คอลัมน์ พื้นหลังต้องดำสนิท (#000000) ไม่มีหมอกเทา ทุกเฟรมต้องมีจุดศูนย์กลางตรงกัน และลำดับต้องไล่ถูกต้อง คือรอยแยก เปิดเป็นวง ระเบิด วงใหญ่สุด แตกเป็นถ่านไฟ แล้วจางหาย ใจกลางควรขาวแต่ต้องไม่ขาวโพลนเต็มช่อง ให้สร้างใหม่ถ้าแสงล้นข้ามช่อง จุดศูนย์กลางเลื่อนไปมา มีเส้นขอบดำบนแสง หรือมีตัวอักษรหรือตัวเลข
