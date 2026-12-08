# ชุดภาพ 14: กระดานมีชีวิต (Living Board)

**โฟลเดอร์บันทึก:** `raw/14_living_board/`

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ประกายรอทอย (วนลูป) | `fx_die_idle_motes.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 (วนลูป f6 ต่อ f1) |
| 2 | วงเวทใต้ลูกเต๋า | `ui_board_rune_circle.png` | 1024x1024 | black | ไม่ตัด ใช้ทั้งภาพ |
| 3 | ทอยพุ่งขึ้น | `fx_die_launch.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 4 | ลูกเต๋ากระแทกพื้น | `fx_die_slam.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 5 | ทอยได้ 1 แป้ก | `fx_die_low_fizzle.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 6 | ฝุ่นก้าวกระโดด | `fx_step_puff.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 7 | เสาแสงช่องปลายทาง (วนลูป) | `fx_target_beacon.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 (วนลูป f6 ต่อ f1) |

---

### 1. ประกายรอทอย (วนลูป)
**ไฟล์:** `fx_die_idle_motes.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 (วนลูป)
**ใช้ทำอะไร:** ประกายระยิบสีทองและเขียวอมฟ้าลอยวนรอบลูกเต๋าตอนรอผู้เล่นทอย เพื่อชวนให้อยากกดทอย ตัวลูกเต๋าวาดแยกโดยโค้ด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Idle sparkle-mote effect sheet on pure flat black, light effects only, no characters, no die, no objects. A grid of exactly 2 rows x 3 columns, six equal cells, one seamless looping animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. In every frame, twelve small glowing motes sit evenly spaced on one circle around a completely empty dark centre, alternating warm gold and bright teal, each a chunky pixel sparkle with a tiny four-point star glint and a soft additive glow. The circle fills about two thirds of the cell width and stays exactly the same size in every frame. The whole ring turns slowly clockwise by the same small step each frame, so after frame 6 the next step lands exactly on frame 1. Between the motes, faint thin trails of tiny pixel dust follow each mote along the circle. Twinkle cycle: frame 1 the gold motes are brightest; frames 2 and 3 the brightness passes to the teal motes; frame 4 the teal motes are brightest; frames 5 and 6 the brightness passes back to gold, flowing smoothly into frame 1. A few extra tiny white specks blink on and off near the ring. The centre always stays empty and dark. Inviting, magical, eager shimmer. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าตรงกลางว่างดำจริง วงขนาดเท่ากันทุกช่อง และเฟรม 6 ต่อเฟรม 1 ได้ลื่น ถ้ามีลูกเต๋าโผล่มา วงเล็กใหญ่ไม่เท่ากัน หรือเฟรมกระตุกตอนวนลูป ให้สร้างใหม่

---

### 2. วงเวทใต้ลูกเต๋า
**ไฟล์:** `ui_board_rune_circle.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** black · **ตัด:** ไม่ตัด ใช้ทั้งภาพ
**ใช้ทำอะไร:** วงเวทวางกลางกระดานใต้ลูกเต๋า โค้ดจะหมุนช้าๆ และเต้นจังหวะความสว่าง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single ornate rune seal on pure flat black, glowing light lines only, drawn to be blended additively, no characters, no objects. One perfectly circular seal seen exactly flat from directly above, with no perspective and no tilt, centred in the image with a generous empty margin of about one tenth of the width on every side. Thin, crisp, glowing warm gold pixel lines: an outer double ring, a middle ring of small abstract geometric glyphs (dots, arcs, chevrons, little diamonds, never letters or numbers), an inner ring, and a delicate eight-pointed star pattern woven between the rings. Eight small faceted teal gems sit at equal spacing around the middle ring, at the top, bottom, left, right and the four diagonals, each with a tiny bright highlight. The design has perfect eight-fold symmetry, so it looks right at any rotation. The centre of the seal is a plain open circle with a faint gold inner glow, left empty for the die. Fine and elegant rather than heavy, with lines that stay thin and even. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าวงกลมกลมจริงไม่เป็นวงรี สมมาตร 8 ทิศ อัญมณีครบ 8 เม็ด และไม่มีตัวอักษร ถ้าเอียงเป็นมุมมอง 3 มิติ ชิดขอบภาพ หรือมีลายคล้ายตัวหนังสือ ให้สร้างใหม่

---

### 3. ทอยพุ่งขึ้น
**ไฟล์:** `fx_die_launch.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** จังหวะกดทอย แสงระเบิดจากด้านล่างพุ่งเป็นเส้นความเร็วขึ้นข้างบน ให้รู้สึกว่าโยนลูกเต๋าแรงและสะใจ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Launch burst effect sheet on pure flat black, light effects only, no characters, no die. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. The effect starts at the bottom centre of each cell and shoots straight upward. Frame 1: a tiny intense white-gold point of light low in the cell, with a small four-point star flare. Frame 2: the point bursts into a bright white-gold flash with short rays and a ring of gold and teal sparkles. Frame 3: long vertical speed streaks of white, gold and teal shoot upward from the flash, with star sparkles flying up among them, and the flash at the base starts to shrink. Frame 4: the streaks are at their tallest, reaching about three quarters of the cell height but never the top edge, with bright heads and tapering tails, and a few sky-blue sparks peel off to the sides. Frame 5: the streaks thin into fine lines and break into separate dashes, and the sparkles slow and twinkle. Frame 6: only a few fading gold and teal specks and one thin last streak remain. Energetic, punchy and celebratory. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าแสงเริ่มจากล่างกลางและพุ่งขึ้นตรง ไม่ทะลุขอบบนของช่อง ถ้าทิศเอียง มีลูกเต๋าวาดมา หรือเส้นยาวล้นเข้าช่องข้างเคียง ให้สร้างใหม่

---

### 4. ลูกเต๋ากระแทกพื้น
**ไฟล์:** `fx_die_slam.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** ตอนลูกเต๋าตกลงกลางกระดาน มีวงคลื่นกระแทกและฝุ่นสีกระเด็น เล่นคู่กับการเขย่ากระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Landing shockwave effect sheet on pure flat black, light effects only, no characters, no die. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A ground-level impact seen slightly from above, so every ring is a flat wide ellipse about three times wider than it is tall, centred in the cell. Frame 1: a bright white-gold impact flash with a small flat ellipse and short star rays. Frame 2: a thick gold elliptical shockwave ring with a glowing teal outer rim bursts outward, with chunky four-point star sparks of gold, teal and sky blue flying out sideways. Frame 3: the ring widens, colourful pixel dust in warm amber, teal and soft violet sprays left and right along the ground, and a faint inner echo ring appears. Frame 4: the ring reaches its widest, about four fifths of the cell width, and thins, while the sparks arc down and twinkle. Frame 5: the ring breaks into glowing arc fragments and the dust settles into drifting specks. Frame 6: a few last gold and teal specks and a faint flat ellipse glow remain. Heavy, satisfying and juicy. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าวงเป็นวงรีแบนมองจากด้านบนเฉียงเล็กน้อย และกว้างไม่เกินช่อง ถ้ากลายเป็นวงกลมตรงหน้า ไม่มีขอบสีเขียวอมฟ้า หรือฝุ่นล้นเข้าช่องข้างเคียง ให้สร้างใหม่

---

### 5. ทอยได้ 1 แป้ก
**ไฟล์:** `fx_die_low_fizzle.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** มุกขำๆ ตอนทอยได้ 1 มีควันฟู่เล็กๆ กับประกายที่ห้อยแล้วดับ ให้รู้สึกน่ารักและชวนลองทอยอีกครั้ง ไม่ใช่รู้สึกโดนลงโทษ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Comic dud fizzle effect sheet on pure flat black, light effects only, no characters, no die, no faces. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. Small and modest, taking up only about a third of the cell. Frame 1: a small round grey-blue puff of smoke pops up with one little pale yellow spark on top. Frame 2: the puff swells slightly, and the spark rises on a short wobbly arc and sputters, giving off two tiny flickers. Frame 3: the spark droops over and starts to fall in a sad curve, and its glow dims to dull orange. Frame 4: the spark sputters once more with a tiny weak flash, and the puff sags and flattens. Frame 5: the spark goes out into a thin curl of grey smoke, and the puff thins into soft wisps. Frame 6: only a few sad grey and dusty blue specks drift slowly downward. Playful, cartoonish and slightly disappointed, never dark or scary. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเล็ก ดูน่ารักขำๆ และโทนเทาฟ้าหม่น ถ้าใหญ่เกินไป สีสดเหมือนเอฟเฟกต์ดี ดูน่ากลัว หรือมีหน้าตาตัวการ์ตูนโผล่มา ให้สร้างใหม่

---

### 6. ฝุ่นก้าวกระโดด
**ไฟล์:** `fx_step_puff.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เล่นทุกครั้งที่ตัวเดินกระโดดลงแต่ละช่อง ต้องเล็กและเร็ว เพราะเล่นซ้ำหลายครั้งต่อตา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Tiny footstep puff effect sheet on pure flat black, light effects only, no characters, no pawn. A grid of exactly 2 rows x 3 columns, six equal cells, one very quick animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A very small effect sitting low near the centre of each cell, no wider than about two fifths of the cell. Frame 1: a small flat warm-amber dust ellipse at ground level with a tiny bright gold flash. Frame 2: the dust spreads into a low flat ring, and four tiny chunky sparkles pop outward in gold, teal, sky blue and gold. Frame 3: the dust ring widens and softens, and the sparkles hop slightly up and out with small star glints. Frame 4: the ring thins into soft warm wisps, and the sparkles twinkle at their furthest point. Frame 5: the dust fades to a faint ring, and the sparkles shrink to single bright pixels. Frame 6: only two or three tiny coloured specks remain. Light, bouncy and cheerful. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเล็กจริงและอยู่ระดับพื้น มีประกาย 3–4 สีครบ ถ้าใหญ่เกินสองในห้าของช่อง ฝุ่นพุ่งสูงเหมือนระเบิด หรือมีตัวเดินวาดมา ให้สร้างใหม่

---

### 7. เสาแสงช่องปลายทาง (วนลูป)
**ไฟล์:** `fx_target_beacon.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 (วนลูป)
**ใช้ทำอะไร:** เสาแสงสีทองบนช่องที่ตัวเดินจะไปหยุด ให้ผู้เล่นเห็นปลายทางก่อนเดินและอยากลุ้น วางบนช่องโดยโค้ด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Target beacon effect sheet on pure flat black, light effects only, no characters, no tile artwork. A grid of exactly 2 rows x 3 columns, six equal cells, one seamless looping animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. In every frame, a glowing square base outline in warm gold, seen slightly from above, sits in the lower middle of the cell at about half the cell width, with bright corner glints and a soft gold inner fill. A soft translucent golden pillar of light rises from the base, fading to nothing before the top of the cell, with brighter edges and a pale white-gold core. Small gold, white and a few teal sparkles drift upward inside the pillar. Every frame, each sparkle rises by the same small step, and new sparkles appear at the base as old ones fade near the top, so frame 6 flows seamlessly back into frame 1. The pillar's brightness breathes gently: it brightens over frames 1 to 3, is brightest at frame 3, dims over frames 4 to 6, and returns smoothly to frame 1. The base corners glint in turn, one corner per frame. The pillar and base stay the same size and position in every frame. Warm, inviting and full of promise. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าฐานสี่เหลี่ยมและเสาอยู่ตำแหน่งและขนาดเดียวกันทุกช่อง และวนเฟรม 6 กลับเฟรม 1 ได้ลื่น ถ้าเสาทะลุขอบบน ฐานกลายเป็นวงกลม หรือขนาดเปลี่ยนไปมาระหว่างเฟรม ให้สร้างใหม่

---