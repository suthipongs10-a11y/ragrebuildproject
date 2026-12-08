### 1. ไทล์กระดานแห่งชายน้ำลด
**ไฟล์:** `tiles_ebbing.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: pearl_bed, lantern_buoy, undertow_drain
**ใช้ทำอะไร:** ไทล์พื้นของกระดานวนรอบ 3 แบบ ได้แก่ ไทล์โบนัส ไทล์แสงนำทาง และไทล์เสี่ยง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 3 columns, every cell the same 512x512 size, each square tile centred with clear empty magenta space around it, nothing touching, same scale and outline weight, seen flat from directly above, each with a bevelled stone frame. Cells in reading order: 1) pearl bed, an open oyster on pale sand with a softly glowing white-blue pearl; 2) lantern buoy, a round red-and-cream buoy with a warm yellow lantern on teal water; 3) undertow drain, a dark spiralling whirlpool in deep navy water with a menacing look. Flat #FF00FF magenta background, no pink or magenta in the tiles, no glow or shadow on the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามี 3 ไทล์ขนาดเท่ากัน มองจากด้านบน และไม่มีสีชมพูในไข่มุก ถ้ากรอบเยื้องหรือมีแสงเลอะพื้นหลังให้เจนใหม่

### 2. เลเยอร์ซ้อนทับไทล์
**ไฟล์:** `tile_overlays_ebbing.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: shoal_glow, submerged, receding
**ใช้ทำอะไร:** เลเยอร์สถานะที่วางทับไทล์ใดก็ได้ตามระดับน้ำ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 3 columns, every cell the same 512x512 size, each square overlay centred with clear empty magenta space around it, nothing touching, same scale and outline weight, seen flat from above, each filling a square tile shape. Cells in reading order: 1) shoal glow, a pearly shimmering rim of white, aqua and gold sparkles with a fully clear centre; 2) submerged, a translucent deep-blue water sheet with pale ripple rings covering the whole tile; 3) receding, a thin white foam line along the edges with small wet shine highlights and a clear centre. Flat #FF00FF magenta background, no pink or magenta in the overlays, no glow bleeding onto the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าช่อง 1 และ 3 กลางโล่งจริง และช่อง 2 ไม่กลืนกับพื้นหลัง ถ้ามีสีชมพูปนในประกายให้เจนใหม่

### 3. โทเคนพยากรณ์น้ำขึ้นลง
**ไฟล์:** `ui_tide_forecast.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 4 ชิ้น 1 แถว x 4: ebb, flood, frozen, empty
**ใช้ทำอะไร:** ไอคอนกลมบอกสถานะน้ำของรอบถัดไปและช่องว่างสำหรับใส่โทเคน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 1 row x 4 columns, every cell the same 384x512 size, each round token centred with clear empty magenta space around it, nothing touching, same scale and outline weight. Cells in reading order: 1) ebb, a low water line with sand and a small shell showing; 2) flood, a tall curling blue wave with white foam; 3) frozen tide, a wave held still in pale ice-blue beside a small glowing lantern; 4) empty token socket, a hollow round brass-and-stone ring with a dark recessed centre. All tokens share the same bevelled round rim. Flat #FF00FF magenta background, no pink or magenta in the tokens, no glow or shadow on the background. No text, no numbers.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าโทเคนกลมครบ 4 ใบ ขอบเหมือนกัน และอ่านออกว่าลดต่างจากขึ้น ถ้าช่องว่างมีของอยู่ข้างในให้เจนใหม่

### 4. เอฟเฟกต์คลื่นเปลี่ยนรอบ
**ไฟล์:** `fx_tide_turn.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: frame_1 ถึง frame_6
**ใช้ทำอะไร:** อนิเมชันคลื่นซัดผ่านกระดานเมื่อน้ำเปลี่ยนรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of 2 rows x 3 columns, every cell the same 512x512 size, six frames of one animation in time order, reading order left to right, top row then bottom row. A wave of blue-white water with bright foam crests sweeps across the frame from right to left: frame 1 a small swell enters at the right edge, frames 2 to 4 the wave grows and crosses the centre, frame 5 it reaches the left edge and breaks into spray, frame 6 it settles into faint ripples and fading foam. Same scale in every cell, effect centred with empty space around it, nothing crossing cell borders. Pure flat black background, light effect only, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าคลื่นเคลื่อนจากขวาไปซ้ายตามลำดับ และไม่ล้นข้ามช่อง ถ้าพื้นหลังไม่ดำสนิทหรือลำดับสลับให้เจนใหม่

### 5. กรอบกระดานชายน้ำลด
**ไฟล์:** `board_frame_ebbing.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** กรอบตกแต่งล้อมกระดานวนรอบทั้งใบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square ornamental board frame seen flat from above, centred and filling most of the canvas, made of weathered grey stone blocks and branching coral in teal and orange, with small shells and barnacles along the edges and a small brass bell hanging at the centre of the top edge. The frame is thick and symmetrical, with rounded corner pieces. The whole centre inside the frame is empty flat #FF00FF magenta, and the outside background is the same flat magenta. No pink or magenta in the frame itself, no glow or shadow on the background. No text, no characters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าตรงกลางโล่งเป็นสีม่วงแดงล้วน กรอบสี่ด้านสมมาตร และระฆังอยู่กลางขอบบน ถ้ากรอบมีสีชมพูหรือมีของล้ำเข้ากลางให้เจนใหม่

### 6. ตราแผนที่ชายน้ำลด
**ไฟล์:** `ui_ebbing_emblem.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดี่ยว
**ใช้ทำอะไร:** ตราประจำด่านบนแผนที่เลือกด่าน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single map emblem centred on the canvas with generous empty space around it: a brass bell with a small clapper hanging above a crescent-shaped curling wave of deep blue water with white foam tips. The crescent cups beneath the bell like a bowl, forming a compact badge shape with a thick dark outline and a subtle bevelled highlight. Teal and gold accents, simple readable silhouette at small size. Flat #FF00FF magenta background, no pink or magenta in the emblem, no glow or shadow on the background. No text, no letters.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเห็นระฆังเหนือคลื่นเสี้ยวชัดเจน ขอบคมและอ่านออกเมื่อย่อเล็ก ถ้ามีตัวอักษรหรือสีชมพูปนให้เจนใหม่
