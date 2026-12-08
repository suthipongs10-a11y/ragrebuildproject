# คำสั่งสร้างภาพชุดที่ 22 — ลูกเต๋า 3 มิติลอยในหน้าเปิดเกม (2 ข้อ)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `00_style_anchor.png` (อยู่ใน zip) ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/22_title_dice/<ชื่อไฟล์>` ชื่อไฟล์ต้องตรงตามตาราง
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

**ใช้ที่ไหน:** ลูกเต๋า 4 ลูกที่ลอยหมุนในหน้าเปิดเกม ตอนนี้เป็นภาพหน้าเต๋าแบนที่โค้ดบีบให้ดูเหมือนพลิก จึงดูเหมือนกระดาษ ภาพชุดนี้เปลี่ยนเป็น**ลูกบาศก์ 3 มิติที่เห็น 3 ด้าน** แล้วเล่นทีละเฟรมให้หมุนจริง
**จุดที่ต้องระวังที่สุด:**
- ทุกเฟรมต้องเป็นลูกเต๋าลูกเดียวกัน ขนาดเท่ากัน และ**จุดกึ่งกลางอยู่ตำแหน่งเดิมในทุกช่อง** ไม่งั้นเล่นแล้วจะกระตุก
- จำนวนจุดบนแต่ละด้านต้องถูก (ด้านตรงข้ามรวมกันได้ 7) ถ้าจุดเพี้ยนให้สร้างใหม่
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ภาพแบนเดิมไปก่อน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ลูกเต๋าหมุน (ลูป 6 เฟรม) | `title_die_tumble.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: tumble_0 … tumble_5 |
| 2 | ลูกเต๋า 6 ท่าทาง (หน้าบนต่างกัน) | `title_die_poses.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: pose_1 … pose_6 |

ข้อ 1 สำคัญที่สุด ข้อ 2 ใช้ทำให้ลูกเต๋าแต่ละลูกดูไม่ซ้ำกัน (สลับท่าตอนหมุนเร็วจนตามองไม่ทัน) ถ้าทำได้แค่ข้อ 1 ก็ใช้ได้แล้ว

---

## 1. ลูกเต๋าหมุนรอบตัวเอง (ลูป)

**ไฟล์:** `raw/22_title_dice/title_die_tumble.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: title_die_tumble_0 … title_die_tumble_5
**แนบภาพอ้างอิง:** `00_style_anchor.png`
**ใช้ทำอะไร:** เล่นวนเฟรม 1→6 ให้ลูกเต๋าหมุนรอบแกนตั้ง ส่วนโค้ดจะเอียงทั้งลูกและพาลอยไปมา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An animation sheet of ONE six-sided gaming die shown as a solid three-dimensional cube, laid out in an exact grid of 3 columns x 2 rows on a 1536x1024 canvas: six equal 512x512 cells, one die per cell, read left to right then top to bottom, generous empty magenta space around each die, nothing crossing a cell edge, no grid lines or borders drawn. The die is the same object in every frame: an old ivory-cream die with softly rounded corners and edges, slightly worn, with deep round dark-plum pips sunk into the faces, and a thin warm gold rim highlight along the top edges. It is seen from slightly above in a three-quarter view, so in every frame the TOP face and two SIDE faces are visible, giving a clear solid volume: the top face is the brightest, the left side face is mid-tone, the right side face is in soft shadow. The cube is the same size and its centre sits at exactly the same spot in the middle of every cell; only its rotation changes. This is a looping turn about the vertical axis, 15 degrees per frame, seen from above the die turns counter-clockwise. The top face always shows ONE pip in the centre. Frame 1: the left side face shows TWO pips and the right side face shows THREE pips, both sides equally visible with a vertical edge pointing straight at the viewer. Frames 2 to 6: the die keeps turning 15 degrees each frame so the THREE face slides toward the front and left, the TWO face narrows away on the left, and in frames 5 and 6 a new face with FIVE pips begins to appear on the right. Frame 6 should lead smoothly back into frame 1. Pip counts must be exact and correct on every visible face, opposite faces of the die add up to seven. Background flat #FF00FF magenta, no pink or magenta on the die, no cast shadow, no ground, no motion lines. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:**
- ทั้ง 6 เฟรมเป็นลูกบาศก์ขนาดเท่ากัน จุดกลางไม่ขยับ
- เห็นด้านบน 1 จุดตลอด ด้านข้างค่อย ๆ หมุน
- ลองเปิดเฟรม 1→6 สลับเร็ว ๆ ดูว่าหมุนต่อเนื่อง ถ้ากระโดดหรือจำนวนจุดผิดให้สร้างใหม่ (เฟรม 6 ต่อเฟรม 1 สะดุดนิดหน่อยได้ ตอนเล่นจริงลูกเต๋าเล็กมองไม่ออก)

---

## 2. ลูกเต๋า 6 ท่าทาง (หน้าบนไม่ซ้ำกัน)

**ไฟล์:** `raw/22_title_dice/title_die_poses.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: title_die_pose_1 … title_die_pose_6
**แนบภาพอ้างอิง:** `00_style_anchor.png` และภาพข้อ 1 ที่ได้แล้ว (ให้ลูกเต๋าหน้าตาเหมือนกัน)
**ใช้ทำอะไร:** ลูกเต๋าแต่ละลูกในหน้าเปิดเกมหงายคนละหน้า และใช้สลับท่าตอนตีลังกา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet of the SAME six-sided gaming die in six different resting orientations, laid out in an exact grid of 3 columns x 2 rows on a 1536x1024 canvas: six equal 512x512 cells, one die per cell, read left to right then top to bottom, generous empty magenta space around each die, nothing crossing a cell edge, no grid lines or borders drawn. The die is identical in every cell: an old ivory-cream die with softly rounded corners and edges, slightly worn, with deep round dark-plum pips sunk into the faces, and a thin warm gold rim highlight along the top edges. Every die is a solid three-dimensional cube seen from slightly above in a three-quarter view with one vertical edge toward the viewer, so the TOP face and two SIDE faces are visible: the top face is the brightest, the left side mid-tone, the right side in soft shadow. Same size, same viewing angle and same centre position in every cell. Cell 1: top ONE, left TWO, right THREE. Cell 2: top TWO, left SIX, right THREE. Cell 3: top THREE, left TWO, right SIX. Cell 4: top FOUR, left FIVE, right SIX. Cell 5: top FIVE, left ONE, right FOUR. Cell 6: top SIX, left FIVE, right THREE. Pip counts must be exact; on the six face the pips form two neat rows of three. Background flat #FF00FF magenta, no pink or magenta on the die, no cast shadow, no ground. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:**
- ทุกลูกขนาดและมุมมองเท่ากัน
- หน้าบนเป็น 1, 2, 3, 4, 5, 6 ตามลำดับ และจำนวนจุดถูกทุกด้าน
- ถ้าด้านข้างจุดผิดเล็กน้อยยังพอใช้ได้ แต่ถ้าหน้าบนผิดให้สร้างใหม่
