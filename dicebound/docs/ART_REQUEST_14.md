# คำสั่งสร้างภาพชุดที่ 14 — กระดานมีชีวิต (19 ข้อ)

ข้อ 1–15 ร่างโดย Forge (งาน D12) · ข้อ 16–19 (ตัวละครบนกระดาน) เขียนเพิ่ม

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง (ข้อ 16–19 แนบ `raw/00_style_anchor_characters.png` เพิ่มด้วย)
**บันทึกไฟล์ที่:** `raw/14_living_board/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง)
**ห้ามมีตัวหนังสือ** ในทุกภาพ · **ระวังสีชมพู:** ชิ้นบนพื้น magenta ต้องไม่มีสีชมพูหรือแสงชมพูเลย
**ลำดับที่แนะนำ:** 16–19 (ตัวละคร) → 7, 2, 1 (ตอนรอทอย) → 3, 4, 6 → 8–15 → 5
**ยังไม่มีรูปก็เล่นได้:** เกมใช้เอฟเฟกต์เดิมแทนไปก่อน ทยอยส่งมาเป็นชุดได้

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ประกายรอทอย (วนลูป) | `fx_die_idle_motes.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 (วนลูป f6 ต่อ f1) |
| 2 | วงเวทใต้ลูกเต๋า | `ui_board_rune_circle.png` | 1024x1024 | black | ไม่ตัด ใช้ทั้งภาพ |
| 3 | ทอยพุ่งขึ้น | `fx_die_launch.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 4 | ลูกเต๋ากระแทกพื้น | `fx_die_slam.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 5 | ทอยได้ 1 แป้ก | `fx_die_low_fizzle.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 6 | ฝุ่นก้าวกระโดด | `fx_step_puff.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 7 | เสาแสงช่องปลายทาง (วนลูป) | `fx_target_beacon.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 (วนลูป f6 ต่อ f1) |
| 8 | น้ำพุเหรียญทอง | `fx_land_gold.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 9 | เสาแสงเรียกฮีโร่ | `fx_land_recruit.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 10 | เปลวพลังโจมตี | `fx_land_power.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 11 | โดมโล่หกเหลี่ยม | `fx_land_shield.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 12 | ดอกไม้รักษา | `fx_land_heal.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 13 | กับดักเหล็กงับ | `fx_land_trap.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 14 | ไพ่ชะตาคลี่พัด | `fx_land_fate.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 15 | พลุกระดาษผ่านประตู | `fx_lap_confetti.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: f1–f6 |
| 16 | กระเป๋าเงินเร่ร่อน | `bounty_purse.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle_a, idle_b, caught |
| 17 | มอสเบลล์ พ่อค้าเร่ | `wanderer_mossbell.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react |
| 18 | ทอลล์นอว์ หนูขโมยทอง | `wanderer_tollgnaw.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react |
| 19 | กระต่ายกลิมเมอร์ | `wanderer_glimmerhare.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react |

## A. ลูกเต๋าและการเดิน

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

## B. ตอนลงช่อง

### 8. น้ำพุเหรียญทอง
**ไฟล์:** `fx_land_gold.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนเบี้ยลงช่องทอง เหรียญพุ่งขึ้นเป็นน้ำพุแล้วโปรยลงมา ให้รู้สึกว่าได้เงินก้อนโต
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Gold coin geyser effect sheet on pure flat black, light effects only, no characters, no ground, no tile. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. Shiny round gold coins with bright yellow highlights and warm amber edges, mixed with four-point gold sparkles and tiny glints, erupt from the bottom centre of the cell. Frame 1: a bright gold flash and a small burst of sparkles at the bottom centre. Frame 2: a tight column of coins and sparkles shoots upward, coins tilted at different angles. Frame 3: the column reaches the top of the effect and fans open like a fountain, coins spinning edge-on and face-on, a warm golden glow at the base. Frame 4: coins hang at the peak, spinning, with big sparkling glints, the fountain at its widest. Frame 5: coins rain down in a wide arc on both sides, trailing short golden streaks. Frame 6: a few last coins and scattered fading gold specks near the bottom. Bright, rich, juicy and rewarding, like hitting a jackpot. No text, numbers or symbols on the coins, no UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าเหรียญไม่มีตัวเลขหรือตัวอักษร พื้นดำสนิท และน้ำพุไม่ล้นช่อง ถ้าเหรียญมีลวดลายเป็นตัวเลขหรือมีพื้นดิน/ช่องกระดานติดมาให้สร้างใหม่

---

### 9. เสาแสงเรียกฮีโร่
**ไฟล์:** `fx_land_recruit.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องรับสมัครฮีโร่ เสาแสงฟ้ากระแทกลงพร้อมดาวสี่แฉกสีขาว เหมือนมีฮีโร่ตอบรับคำเรียก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Summoning light pillar effect sheet on pure flat black, light effects only, no characters, no silhouettes. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A sky-blue pillar of light with a brilliant white core slams down onto the bottom centre of the cell. Frame 1: a thin bright sky-blue line appears at the top of the effect, pointing down. Frame 2: the pillar slams down full height, white-hot core, a flat oval of blue light splashing out at its base. Frame 3: the pillar is at its brightest and widest, a big white four-point star flares at its top with long sharp rays, small blue sparkles flying out sideways. Frame 4: the star twinkles larger, the pillar glows steady, a ring of light ripples outward at the base. Frame 5: the pillar narrows and fades from the bottom up, the star shrinks, blue motes drift upward. Frame 6: a small fading white star and a few rising sky-blue specks. Heroic, bright, hopeful, exciting. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าไม่มีเงาคนหรือตัวละครโผล่ในเสาแสง และดาวเป็นสี่แฉกสีขาวชัด ถ้ามีรูปคน ดาวห้าแฉก หรือแสงเป็นสีม่วงให้สร้างใหม่

---

### 10. เปลวพลังโจมตี
**ไฟล์:** `fx_land_power.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องบัฟพลังโจมตีทีม เปลวไฟส้มแดงพุ่งขึ้นจากพื้นพร้อมลูกไฟเกลียววน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Power-up flame burst effect sheet on pure flat black, light effects only, no characters, no weapons, no ground. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A burst of stylised pixel flame in deep red, orange and a yellow-white core rises from the bottom centre, with glowing embers spiralling around it. Frame 1: a small bright orange flare and a flat ring of embers at the bottom centre. Frame 2: tongues of flame leap upward, a few embers begin to spiral. Frame 3: a tall roaring flame column with a yellow-white heart, embers spiralling up around it in a clear helix. Frame 4: the flame peaks and splits into three upward-pointing tongues like a crown of fire, embers flung outward. Frame 5: the flame breaks apart into rising wisps, embers keep spiralling higher. Frame 6: a few last orange embers and fading red wisps near the top. Fierce, energetic, powerful, makes the team feel stronger. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าลูกไฟวนเป็นเกลียวชัดและไฟไม่เป็นก้อนทึบเลอะ ถ้ามีอาวุธ รูปคน หรือควันเทาหนาบังไฟให้สร้างใหม่

---

### 11. โดมโล่หกเหลี่ยม
**ไฟล์:** `fx_land_shield.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องโล่ โดมแสงลายรังผึ้งสีฟ้าผุดขึ้น ส่องประกาย แล้วแตกเป็นเศษคริสตัลฟ้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Protective dome effect sheet on pure flat black, light effects only, no characters, no ground. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A half-dome of bright blue light made of a clean hexagon honeycomb pattern rises from a flat ring at the bottom centre. Frame 1: a thin bright blue ring flashes on the ground line. Frame 2: the dome surges upward, half formed, hexagon cells lighting up from the bottom. Frame 3: the full dome flashes, edges brilliant cyan-white, every hexagon outlined in light. Frame 4: the dome shimmers, a white highlight sweeps across it from top-left, a few hexagons glinting brighter. Frame 5: the dome cracks along the hexagon lines and breaks into floating blue hexagon shards. Frame 6: scattered small blue shards and sparkles drifting outward and fading. Solid, safe, satisfying, a crisp glassy feel. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าลายเป็นหกเหลี่ยมจริงทุกช่องและโดมอยู่ในกรอบช่อง ถ้าลายเป็นสี่เหลี่ยม/เบี้ยว หรือโดมเต็มวงกลมจนชนขอบช่องให้สร้างใหม่

---

### 12. ดอกไม้รักษา
**ไฟล์:** `fx_land_heal.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องรักษา วงแสงเขียวที่พื้น ใบไม้และกากบาทแสงเล็กๆ ลอยวนขึ้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Healing bloom effect sheet on pure flat black, light effects only, no characters, no ground. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A glowing spring-green ring lies flat at the bottom centre; soft glowing leaves and small plus-shaped crosses of pale green-white light swirl upward from it. Frame 1: a small green ring of light glows on the ground line. Frame 2: the ring brightens and widens, the first leaves and tiny crosses lift off. Frame 3: a swirling column of leaves and crosses rises in a gentle spiral, the ring blooming with soft petals of light. Frame 4: the swirl is at its fullest, crosses twinkling white, leaves catching the light. Frame 5: the swirl loosens and drifts higher, the ring fades. Frame 6: a few last floating leaves and tiny crosses fading near the top. Gentle, soothing but bright and lively, a warm relief. The crosses are simple plus shapes, not letters. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่ากากบาทเป็นรูปบวกเรียบง่ายสีเขียวขาว (ไม่ใช่กากบาทแดงแบบโรงพยาบาล) ถ้ามีกากบาทแดงหรือใบไม้กลายเป็นสีเหลืองทองทั้งหมดให้สร้างใหม่

---

### 13. กับดักเหล็กงับ
**ไฟล์:** `fx_land_trap.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องกับดัก (เสีย HP 24%) ปากเหล็กงับปิด สั่น ฝุ่นฟุ้ง แล้วจมหายลงพื้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Iron trap jaws animation sheet on pure flat #FF00FF background, solid objects only, no glow, no light effects, no transparency, no pink or magenta anywhere in the objects. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. A sturdy round iron trap seen at a three-quarter top view: dark grey-blue iron jaws with chunky blunt teeth, rivets, a worn brass hinge, a small round base plate; no ground drawn. Frame 1: the jaws lie wide open, flat, teeth pointing up. Frame 2: the jaws snap shut with short dark motion lines, teeth meeting in the middle. Frame 3: the closed jaws rattle, tilted slightly, with small dark shake lines, a puff of solid tan-grey dust bursts from both sides, two small solid bright red-orange spark shapes pop out above. Frame 4: the jaws rattle the other way, the dust puff spreads wider, sparks falling. Frame 5: the jaws start to sink, the lower half hidden behind a flat ring of dust, dust thinning. Frame 6: only the top of the closed jaws and a few small dust clumps remain. Hard-edged pixels, solid colours, punchy and alarming but storybook, not gory. No blood, no text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ดูว่าพื้นหลังเป็น #FF00FF ล้วนและขอบวัตถุคมไม่มีฮาโลชมพู ประกายแดงไม่ออกโทนชมพู ถ้ามีแสงเรือง เลือด หรือขอบเบลอปนม่วงชมพูให้สร้างใหม่

---

### 14. ไพ่ชะตาคลี่พัด
**ไฟล์:** `fx_land_fate.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนลงช่องไพ่ชะตา ไพ่ม่วงห้าใบคลี่เป็นพัด หันหน้าออก เรืองแสง แล้วสลายเป็นประกายม่วง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Mystic card fan effect sheet on pure flat black, glowing light effects only, no characters, no hands, no table. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. Five tall mystic cards with deep violet backs, thin glowing gold-lavender borders and a simple abstract swirl-and-dot pattern; card backs only, no symbols that read as letters or numbers. Frame 1: a single bright violet spark at the lower centre with the edge of a stacked deck. Frame 2: the five cards spread from that point into a small fan, overlapping. Frame 3: the fan opens to a full wide arc, the cards evenly spaced, violet sparkles flicking off their tips. Frame 4: the cards turn to face the viewer flat, all five glowing with a bright lavender-white rim light. Frame 5: the cards dissolve from their edges into swirling violet and lavender sparkles. Frame 6: a loose ring of fading violet sparkles where the fan was. Magical, mysterious, tempting, a sense of fortune about to change. No text, numbers, letters or UI.
```
**ตรวจหลังได้ภาพ:** นับว่าไพ่มีห้าใบพอดีและบนไพ่ไม่มีอะไรอ่านเป็นตัวอักษร ตัวเลข หรือสัญลักษณ์ไพ่สากล ถ้าจำนวนผิด มีมือ หรือมีลาย ♠♥ ให้สร้างใหม่

---

### 15. พลุกระดาษผ่านประตู
**ไฟล์:** `fx_lap_confetti.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** เอฟเฟกต์ตอนเบี้ยผ่านประตูเข้ารอบใหม่ กระดาษสีกับริบบิ้นพุ่งขึ้นแล้วปลิวลงมาแบบงานเฉลิมฉลอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Festive confetti burst animation sheet on pure flat #FF00FF background, solid objects only, no glow, no light effects, no transparency. Only these colours in the pieces: gold, teal, sky blue, orange and green; absolutely no pink, magenta, purple or red pieces. A grid of exactly 2 rows x 3 columns, six equal cells, one animation in time order, reading left to right, top to bottom. Each frame is centred in its cell with clear empty space around it; nothing touches a neighbouring cell; same scale and line weight in every cell. Small rectangular paper confetti pieces with lighter and darker sides, and curling streamer ribbons, burst up from the bottom centre. Frame 1: a tight cluster of confetti and coiled ribbons just launching from the bottom centre. Frame 2: a narrow fountain of confetti shooting upward, ribbons uncurling. Frame 3: the burst opens wide at the top, pieces tumbling at many angles, ribbons in loose curls. Frame 4: the confetti hangs at its peak, spread in a wide cheerful cloud, pieces flipping to show their darker sides. Frame 5: confetti flutters down on both sides, ribbons trailing in lazy S-curves. Frame 6: a sparse scatter of the last few pieces and one curling ribbon near the bottom. Joyful, celebratory, bright and bouncy. Hard-edged pixels, no soft edges. No text, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ไล่ดูทุกชิ้นว่าไม่มีชิ้นชมพู ม่วง แดง และขอบไม่มีฮาโลชมพู ถ้ามีแม้แต่ชิ้นเดียวที่สีใกล้ #FF00FF หรือพื้นหลังไม่ใช่สีเดียวล้วน ให้สร้างใหม่

## C. ตัวละครบนกระดาน

### 16. กระเป๋าเงินเร่ร่อน
**ไฟล์:** `bounty_purse.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle_a, idle_b, caught
**ใช้ทำอะไร:** รางวัลที่วางอยู่บนช่องหนึ่งของกระดาน ตกช่องนั้นพอดีได้ทอง แล้วมันจะวิ่งไปช่องใหม่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on pure flat #FF00FF background, one character only, no glow, no light effects, no pink or magenta anywhere on the character. Exactly 3 equal cells in one row, each cell one pose of the same character at the same scale, feet on the same baseline near the cell bottom, centred, clear empty space around it; nothing touches a neighbouring cell. The character faces left. Bold dark outline, chunky readable silhouette that still reads clearly when shrunk to 80 px. A small soft dark ground shadow under the feet in every cell. No text, numbers or UI. The character is a fat little leather coin-purse with two stubby legs and tiny boots, a gold clasp on top like a grin, gold coins peeking out, two small bright eyes, cheeky and lively. Cell 1 (idle_a): standing proud, chest out. Cell 2 (idle_b): mid-hop with both feet off the ground, coins jingling up out of the top. Cell 3 (caught): bursting open with a spray of gold coins and sparkles flying up, eyes squeezed shut happily.
```
**ตรวจหลังได้ภาพ:** ดูว่าทั้ง 3 ช่องเป็นกระเป๋าใบเดียวกัน ขนาดเท่ากัน หันซ้าย ถ้าหน้าตาเปลี่ยนไปหรือมีขอบชมพู ให้สร้างใหม่

### 17. มอสเบลล์ พ่อค้าเร่
**ไฟล์:** `wanderer_mossbell.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react
**ใช้ทำอะไร:** พ่อค้าเร่เต่าที่เดินบนกระดาน ตกช่องเดียวกับเขา = เปิดแผงขายของลดราคา เดินผ่าน = ได้ทิป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on pure flat #FF00FF background, one character only, no glow, no light effects, no pink or magenta anywhere on the character. Exactly 3 equal cells in one row, each cell one pose of the same character at the same scale, feet on the same baseline near the cell bottom, centred, clear empty space around it; nothing touches a neighbouring cell. The character faces left. Bold dark outline, chunky readable silhouette that still reads clearly when shrunk to 80 px. A small soft dark ground shadow under the feet in every cell. No text, numbers or UI. The character is Mossbell, a short squat tortoise-folk pedlar with a moss-green shell and skin, a red scarf, walking stick, bent under a towering wicker pack piled with bundles, with a big brass bell hanging from the top of the pack. Friendly old face. Cell 1 (idle_a): standing, leaning on the stick. Cell 2 (idle_b): the pack bobs up a little, the bell tilted mid-swing. Cell 3 (react): one arm raised in a cheerful wave, mouth open calling out, bell swinging wide.
```
**ตรวจหลังได้ภาพ:** ดูว่ากระดิ่งทองเหลืองกับห่อของสูงเห็นชัด และหันซ้ายทุกช่อง ถ้าห่อของหายหรือตัวหันขวา ให้สร้างใหม่

### 18. ทอลล์นอว์ หนูขโมยทอง
**ไฟล์:** `wanderer_tollgnaw.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react
**ใช้ทำอะไร:** หนูขโมยที่ไล่ตามเบี้ย ถ้ามันมาถึงตัวจะขโมยทอง ถ้าเราตกช่องมันพอดี = ตีมันได้ถุงทองคืน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on pure flat #FF00FF background, one character only, no glow, no light effects, no pink or magenta anywhere on the character. Exactly 3 equal cells in one row, each cell one pose of the same character at the same scale, feet on the same baseline near the cell bottom, centred, clear empty space around it; nothing touches a neighbouring cell. The character faces left. Bold dark outline, chunky readable silhouette that still reads clearly when shrunk to 80 px. A small soft dark ground shadow under the feet in every cell. No text, numbers or UI. The character is Tollgnaw, a plum-purple rat with a long grey tail, wearing an oversized dented tin helmet that slips over one eye, hugging a bulging patched brown coin sack with gold coins glinting out of the top. Sneaky grin. Cell 1 (idle_a): crouched low, clutching the sack. Cell 2 (idle_b): whiskers twitching, nose up sniffing, helmet tilted. Cell 3 (react): a startled leap, helmet popping up off its head, coins flying out of the sack.
```
**ตรวจหลังได้ภาพ:** ดูว่าตัวเป็นสีม่วงพลัมไม่ใช่ชมพู (สีชมพูจะถูกลบออกตอนตัดพื้นหลัง) หางและหูไม่มีสีชมพู ถ้ามีให้สร้างใหม่

### 19. กระต่ายกลิมเมอร์
**ไฟล์:** `wanderer_glimmerhare.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: idle_a, idle_b, react
**ใช้ทำอะไร:** กระต่ายนำโชคขี้อายที่วิ่งหนีเบี้ย จับได้ (ตกช่องเดียวกัน) = เลือกของขวัญ 1 อย่าง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sprite sheet on pure flat #FF00FF background, one character only, no glow, no light effects, no pink or magenta anywhere on the character. Exactly 3 equal cells in one row, each cell one pose of the same character at the same scale, feet on the same baseline near the cell bottom, centred, clear empty space around it; nothing touches a neighbouring cell. The character faces left. Bold dark outline, chunky readable silhouette that still reads clearly when shrunk to 80 px. A small soft dark ground shadow under the feet in every cell. No text, numbers or UI. The character is Glimmerhare, a tiny snow-white hare with oversized long ears and a round fluffy tail shaped like a glowing four-leaf clover in mint green and gold. Big shy dark eyes. Inner ears pale cream, not pink. Cell 1 (idle_a): sitting upright, ears straight up. Cell 2 (idle_b): one ear flicked down, nose twitching, clover tail a little brighter. Cell 3 (react): mid-leap to the left, ears streaming back, a short trail of mint-gold sparkles from the tail.
```
**ตรวจหลังได้ภาพ:** ดูว่าหูด้านในเป็นสีครีมไม่ใช่ชมพู และกระต่ายตัวเล็กอ่านออกชัด ถ้าหูชมพูหรือหางไม่เป็นรูปใบโคลเวอร์ ให้สร้างใหม่
