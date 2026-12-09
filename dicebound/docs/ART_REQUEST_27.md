# คำสั่งสร้างภาพชุดที่ 27 — อาวุธและโล่เปลี่ยนตามของที่ใส่ (นักดาบ นักธนู จอมเวท นักบวช + โล่อัศวิน) 17 ข้อ

**ใช้ทำอะไร:** ให้ฮีโร่ทุกตัว**ถืออาวุธตามของที่ใส่จริง** (ธรรมดา / ชั้นดี / ตำนาน / มีดสั้น) และนักดาบกับอัศวิน**ถือโล่ตามเกราะที่ใส่**
**วิธี:** ใช้**ภาพตัวละครเดิม** แค่ลบอาวุธกับโล่ออก (ให้แก้จากภาพเดิม ไม่ใช่วาดใหม่) แล้ววาดอาวุธแยกเป็นชิ้น โค้ดเอาอาวุธไปวางในมือเอง หน้าตาเดิมอยู่ครบ ชุดยังเปลี่ยนตามดาว ★1 ★2 ★3 เหมือนเดิม
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ภาพเดิมที่อาวุธติดตัวไปก่อน

**แนะนำให้ลองนักดาบก่อน (ข้อ 1–4)** ส่งมาทดสอบในเกม ถ้าผ่านค่อยทำที่เหลือ

**บันทึกไฟล์ที่:** `raw/27_hand_gear/<ชื่อไฟล์>` ชื่อต้องตรงเป๊ะตามตาราง
**พื้นหลัง:** magenta = ชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | แนบภาพ | ผืนผ้าใบ | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | นักดาบ ★1 มือเปล่า | `char_warrior_t1_bare.png` | `char_warrior_t1_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 2 | นักดาบ ★2 มือเปล่า | `char_warrior_t2_bare.png` | `char_warrior_t2_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 3 | นักดาบ ★3 มือเปล่า | `char_warrior_t3_bare.png` | `char_warrior_t3_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 4 | อาวุธและโล่นักดาบ 7 ชิ้น | `gear_warrior.png` | `char_warrior_t1_sheet.png` | 1536x1024 | 7 ชิ้น 2 แถว x 4 (ช่องขวาล่างว่าง) |
| 5 | นักธนู ★1 มือเปล่า | `char_archer_t1_bare.png` | `char_archer_t1_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 6 | นักธนู ★2 มือเปล่า | `char_archer_t2_bare.png` | `char_archer_t2_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 7 | นักธนู ★3 มือเปล่า | `char_archer_t3_bare.png` | `char_archer_t3_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 8 | ธนู 6 แบบ + มีดสั้น + ลูกธนู | `gear_archer.png` | `char_archer_t1_sheet.png` | 1536x1024 | 8 ชิ้น 2 แถว x 4 |
| 9 | จอมเวท ★1 มือเปล่า | `char_mage_t1_bare.png` | `char_mage_t1_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 10 | จอมเวท ★2 มือเปล่า | `char_mage_t2_bare.png` | `char_mage_t2_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 11 | จอมเวท ★3 มือเปล่า | `char_mage_t3_bare.png` | `char_mage_t3_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 12 | คทาจอมเวท 3 แบบ + มีดสั้น | `gear_mage.png` | `char_mage_t1_sheet.png` | 1536x1024 | 4 ชิ้น 1 แถว x 4 |
| 13 | นักบวช ★1 มือเปล่า | `char_cleric_t1_bare.png` | `char_cleric_t1_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 14 | นักบวช ★2 มือเปล่า | `char_cleric_t2_bare.png` | `char_cleric_t2_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 15 | นักบวช ★3 มือเปล่า | `char_cleric_t3_bare.png` | `char_cleric_t3_sheet.png` | 1536x1024 | 4 ท่าเหมือนภาพเดิม |
| 16 | คทานักบวช 3 แบบ + มีดสั้น | `gear_cleric.png` | `char_cleric_t1_sheet.png` | 1536x1024 | 4 ชิ้น 1 แถว x 4 |
| 17 | โล่อัศวินชั้นดี + ตำนาน | `knight_rig_shields.png` | `knight_rig_ref.png` + `knight_rig_gear.png` | 1536x1024 | 2 ชิ้น 1 แถว x 2 |

**จุดที่ต้องระวังที่สุด (ข้อมือเปล่า):**
- ใช้โหมด**แก้ภาพ** (อัปโหลดภาพเดิมแล้วสั่งแก้) ไม่ใช่สร้างใหม่ ถ้าหน้า ผม สี หรือท่าเปลี่ยนไปจากเดิม ให้สร้างใหม่
- **4 ท่าต้องอยู่ตำแหน่งเดิม ขนาดเดิม** (ยืน, โจมตี, โดนตี, ชนะ) โค้ดจะเทียบกับภาพเดิมเพื่อหาว่ามืออยู่ตรงไหน
- มือที่เคยถืออาวุธ**ยังอยู่ที่เดิม** กำเป็นกำปั้นมีรูว่างตรงกลาง (เหมือนกำด้ามที่มองไม่เห็น)
- ลบ**แสง ประกาย รอยฟัน** ออกด้วย (โค้ดใส่เอง)

**จุดที่ต้องระวังที่สุด (ข้อชิ้นอาวุธ):**
- อาวุธทุกชิ้น**ตั้งตรง ด้ามอยู่ล่าง ปลายชี้ขึ้น** ไม่เอียง
- **สเกลเท่าอาวุธในภาพเดิม** (ดาบยาวเท่าดาบที่นักดาบถือในภาพเดิม)
- แยกชิ้นชัด มีช่องว่างชมพูรอบทุกชิ้น ไม่มีแสงฟุ้งรอบอาวุธตำนาน (โค้ดใส่แสงตามความหายากเอง)

---

## ข้อ 1–3, 5–7, 9–11, 13–15: ตัวละครมือเปล่า (12 ภาพ ใช้คำสั่งแบบเดียวกัน)

แต่ละข้อ: **อัปโหลดภาพเดิมของตัวนั้น ดาวนั้น** (เช่นข้อ 2 ใช้ `char_warrior_t2_sheet.png`) + `00_style_anchor_characters.png` แล้ววางคำสั่งของอาชีพนั้น บันทึกเป็นชื่อในตาราง

### นักดาบ (ข้อ 1–3)
```
Edit the attached sprite sheet only, do not redraw it. Keep everything exactly the same: the same four poses (idle, attack, hurt, victory) in the same positions and at the same size, the same young swordsman with messy brown hair, the same armour, scarf, cape and colours, the same chunky pixel size and dark outline, the same canvas. Change only this: remove the sword and the round shield completely from every pose. The hand that held the sword stays exactly where it was, closed in a fist with a small empty round grip hole through it, as if holding an invisible handle. Where the shield covered the arm or the body, draw the forearm, hand and clothing that were hidden behind it, matching the rest of the character, with the back hand also closed in a fist. Also remove every slash trail, sparkle, glow, motion line and impact star. Flat #FF00FF magenta background instead of the transparent one, no magenta or pink inside the character, no shadow. No text, letters, numbers or UI.
```

### นักธนู (ข้อ 5–7)
```
Edit the attached sprite sheet only, do not redraw it. Keep everything exactly the same: the same four poses (idle, attack, hurt, victory) in the same positions and at the same size, the same elf archer with the brown ponytail, the same hood, cape, leather outfit, quiver of arrows on the back and colours, the same chunky pixel size and dark outline, the same canvas. Change only this: remove the bow, its string and any arrow held in the hands completely from every pose (keep the quiver and the arrows inside the quiver). Each hand stays exactly where it was: the hand that held the bow closed in a fist with a small empty round grip hole through it, the hand that pulled the string pinched as if still holding an invisible string. Also remove every sparkle, glow, motion line and impact star. Flat #FF00FF magenta background instead of the transparent one, no magenta or pink inside the character, no shadow. No text, letters, numbers or UI.
```

### จอมเวท (ข้อ 9–11)
```
Edit the attached sprite sheet only, do not redraw it. Keep everything exactly the same: the same four poses (idle, attack, hurt, victory) in the same positions and at the same size, the same mage girl with long purple hair, the same pointed purple hat, robe, belt and colours, the same chunky pixel size and dark outline, the same canvas. Change only this: remove the staff and its glowing orb completely from every pose. The hand that held the staff stays exactly where it was, closed in a fist with a small empty round grip hole through it, as if holding an invisible staff. Also remove every magic swirl, sparkle, glow, motion line and impact star. Flat #FF00FF magenta background instead of the transparent one, no magenta or pink inside the character (the purple hair and robe stay purple, not pink), no shadow. No text, letters, numbers or UI.
```

### นักบวช (ข้อ 13–15)
```
Edit the attached sprite sheet only, do not redraw it. Keep everything exactly the same: the same four poses (idle, attack, hurt, victory) in the same positions and at the same size, the same red-haired cleric girl, the same white and green hood with the green cross, robe, boots and colours, the same chunky pixel size and dark outline, the same canvas. Change only this: remove the golden cross staff completely from every pose. The hand that held the staff stays exactly where it was, closed in a fist with a small empty round grip hole through it, as if holding an invisible staff. Also remove every holy halo, ring, sparkle, glow, motion line and impact star. Flat #FF00FF magenta background instead of the transparent one, no magenta or pink inside the character, no shadow. No text, letters, numbers or UI.
```

**ตรวจหลังได้ภาพ (ทุกข้อมือเปล่า):**
- เอาภาพใหม่วางทับภาพเดิม: ตัว หน้า ผม สี ท่า ตรงกันเกือบเป๊ะ ต่างแค่ไม่มีอาวุธ/โล่
- ครบ 4 ท่า ไม่มีอาวุธ ไม่มีแสง มือยังอยู่ที่เดิมเป็นกำปั้น
- นักธนูยังมีกระบอกลูกธนูที่หลัง

---

## 4. อาวุธและโล่นักดาบ 7 ชิ้น

**ไฟล์:** `gear_warrior.png` · **ผืนผ้าใบ:** 1536x1024 · **ตัด:** 7 ชิ้น 2 แถว x 4 (ช่องขวาล่างว่าง)
**แนบภาพอ้างอิง:** `char_warrior_t1_sheet.png` + `00_style_anchor_characters.png`
**ลำดับชิ้น:** แถวบน: ดาบธรรมดา · ดาบชั้นดี · ดาบตำนาน · มีดสั้น — แถวล่าง: โล่ธรรมดา · โล่ชั้นดี · โล่ตำนาน · (ว่าง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An equipment parts sheet for the swordsman in the attached sprite sheet, the same chunky pixel size, outline and colours, every item at exactly the same scale as the sword and shield he holds in that sheet. A grid of 2 rows x 4 columns of equal cells, exactly 7 items and the last cell (bottom right) left completely empty, each item centred in its own cell with wide empty magenta gaps, no item touching another. Every weapon stands straight up and down with the blade pointing up and the handle at the bottom. Top row: 1) the plain steel short sword exactly like the one in the sheet; 2) a fine sword with a polished blue-steel blade, an ornate silver cross-guard and a small blue gem in the pommel; 3) a legendary sword with a white-gold blade engraved with warm golden rune lines and a winged gold cross-guard with a red gem (no glow, no light rays, just the solid sword); 4) a short steel dagger with a brown grip. Bottom row, each round shield seen from the front: 5) the plain round wooden shield with the silver rim exactly like the one in the sheet; 6) a fine round shield of polished blue steel with a silver rim and a small silver boss; 7) a legendary round shield of gold with a red sunburst emblem and engraved rim (no glow); 8) empty. Flat #FF00FF magenta background, no magenta or pink inside the items, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** มี 7 ชิ้นพอดี ช่องขวาล่างว่างจริง · ดาบตั้งตรงใบชี้ขึ้น · ดาบกับโล่ขนาดเท่าในภาพเดิม

## 8. ธนู 6 แบบ + มีดสั้น + ลูกธนู

**ไฟล์:** `gear_archer.png` · **ผืนผ้าใบ:** 1536x1024 · **ตัด:** 8 ชิ้น 2 แถว x 4
**แนบภาพอ้างอิง:** `char_archer_t1_sheet.png` + `00_style_anchor_characters.png`
**ลำดับชิ้น:** แถวบน: ธนูธรรมดา · ธนูชั้นดี · ธนูตำนาน · มีดสั้น — แถวล่าง: ธนูธรรมดาง้าง · ธนูชั้นดีง้าง · ธนูตำนานง้าง · ลูกธนู
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An equipment parts sheet for the elf archer in the attached sprite sheet, the same chunky pixel size, outline and colours, every item at exactly the same scale as the bow she holds in that sheet. A grid of 2 rows x 4 columns of equal cells, exactly 8 items, each centred in its own cell with wide empty magenta gaps, no item touching another. Every bow stands upright, seen from the side, its grip at the middle, the curved limbs up and down, the string on the left side. Top row (relaxed bows, straight string): 1) the plain wooden longbow exactly like the one in the sheet; 2) a fine bow of dark polished wood with silver tips and green leaf carvings; 3) a legendary bow of white-gold with emerald gems and engraved leaf-shaped limbs (no glow); 4) a short steel dagger with a brown grip, standing straight, blade up. Bottom row (the same three bows fully drawn: the string pulled far back to the left into a sharp V, the limbs bent more, no hand, no arrow): 5) the plain bow drawn; 6) the fine bow drawn; 7) the legendary bow drawn; 8) one arrow lying horizontal pointing right, wooden shaft, steel head, green feathers. Flat #FF00FF magenta background, no magenta or pink inside the items, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ครบ 8 ชิ้นตามลำดับ · แถวล่างเป็นธนูตัวเดียวกับแถวบนแต่ง้างสาย · ไม่มีมือติดมา

## 12. คทาจอมเวท 3 แบบ + มีดสั้น

**ไฟล์:** `gear_mage.png` · **ผืนผ้าใบ:** 1536x1024 · **ตัด:** 4 ชิ้น 1 แถว x 4
**แนบภาพอ้างอิง:** `char_mage_t1_sheet.png` + `00_style_anchor_characters.png`
**ลำดับชิ้น:** คทาธรรมดา · คทาชั้นดี · คทาตำนาน · มีดสั้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An equipment parts sheet for the mage girl in the attached sprite sheet, the same chunky pixel size, outline and colours, every item at exactly the same scale as the staff she holds in that sheet. One row of 4 equal cells, exactly 4 items, each centred in its own cell with wide empty magenta gaps, no item touching another, every item standing straight up and down with the top up. 1) the plain wooden staff with the round deep pink-red orb on top exactly like the one in the sheet; 2) a fine staff of dark wood wrapped in silver with a violet crystal held in silver claws; 3) a legendary staff of white-gold with a crescent moon head cradling a large amethyst crystal and small gold stars (no glow, no light rays); 4) a short steel dagger with a brown grip, blade up. Flat #FF00FF magenta background, no magenta or pink in the items except the orb of item 1, which is a deep pink-red clearly darker than the background. No shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ครบ 4 ชิ้น ตั้งตรง · ลูกแก้วข้อ 1 สีเข้มกว่าพื้นชมพูชัดเจน (ไม่งั้นสคริปต์จะลบทิ้ง)

## 16. คทานักบวช 3 แบบ + มีดสั้น

**ไฟล์:** `gear_cleric.png` · **ผืนผ้าใบ:** 1536x1024 · **ตัด:** 4 ชิ้น 1 แถว x 4
**แนบภาพอ้างอิง:** `char_cleric_t1_sheet.png` + `00_style_anchor_characters.png`
**ลำดับชิ้น:** คทาธรรมดา · คทาชั้นดี · คทาตำนาน · มีดสั้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An equipment parts sheet for the cleric girl in the attached sprite sheet, the same chunky pixel size, outline and colours, every item at exactly the same scale as the cross staff she holds in that sheet. One row of 4 equal cells, exactly 4 items, each centred in its own cell with wide empty magenta gaps, no item touching another, every item standing straight up and down with the top up. 1) a plain wooden staff topped with a simple brass cross; 2) a fine silver staff topped with an ornate silver cross set with a green gem; 3) a legendary gold staff topped with the big ornate golden cross exactly like the one in the sheet, with small wings and a green emerald at its centre (no glow, no halo, no light rays); 4) a short steel dagger with a brown grip, blade up. Flat #FF00FF magenta background, no magenta or pink inside the items, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ครบ 4 ชิ้น ตั้งตรง · ข้อ 3 คือไม้กางเขนทองแบบในภาพเดิม

## 17. โล่อัศวินชั้นดี + ตำนาน

**ไฟล์:** `knight_rig_shields.png` · **ผืนผ้าใบ:** 1536x1024 · **ตัด:** 2 ชิ้น 1 แถว x 2
**แนบภาพอ้างอิง:** `knight_rig_ref.png` + `knight_rig_gear.png` (อยู่ใน zip)
**ลำดับชิ้น:** โล่ชั้นดี · โล่ตำนาน (โล่ธรรมดามีอยู่แล้วในชุด 24)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Two kite shields for the knight in the attached reference images, the same chunky pixel size, outline and colours, each exactly the same size and shape as the red kite shield in the attached gear sheet, seen from the front, upright. One row of 2 equal cells, each shield centred in its own cell with wide empty magenta gaps. 1) a fine kite shield of polished blue steel with a silver rim and a silver cross; 2) a legendary kite shield of white-gold with a red lion emblem, an engraved gold rim and a small red gem at the top (no glow, no light rays). Flat #FF00FF magenta background, no magenta or pink inside the shields, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** 2 โล่ ขนาดและทรงเท่าโล่แดงของชุด 24
