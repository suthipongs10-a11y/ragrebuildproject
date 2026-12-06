# คำสั่งสร้างภาพชุดที่ 09 — ไอเท็ม ออร่า VFX เต๋า UI บอสใหม่ (68 ข้อ)

ร่างโดย Forge (งาน D03) ตรวจเลขข้อและชื่อไฟล์แล้ว

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/09_gear_fx/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง ใช้ผสมแบบ additive) · scene = ภาพฉากเต็ม
**ลำดับที่แนะนำ:** E ข้อ 45–46 (แบนเนอร์ LEVEL UP ใหม่) → A (ไอเท็ม) → C (เต๋า) → B → D → F
**หมายเหตุ:** ชุด 08 ข้อ 1–10 (ชีตตัวละคร t4/t5) ไม่ต้องทำแล้ว · ชุด 08 ข้อ 11–18 (ปีก ออร่าพื้น) ยังใช้ได้ ข้อ 42 ของชุดนี้ซ้ำกับปีกของชุด 08 ทำอันใดอันหนึ่งพอ

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | ไอเทมฐาน (สีกลาง) | `item_bases_sheet.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 2 | ชุดไอเทมระดับ Common | `item_set_common.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 3 | ชุดไอเทมระดับ Advanced | `item_set_advanced.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 4 | ชุดไอเทมระดับ Rare | `item_set_rare.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 5 | ชุดไอเทมระดับ Legendary | `item_set_legendary.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 6 | ชุดไอเทมระดับ Mythic | `item_set_mythic.png` | 1536x1024 | magenta | 11 ชิ้น 4x3 (ช่องสุดท้ายว่าง) |
| 7 | ไอคอนช่องสวมใส่ว่าง | `item_slot_icons.png` | 1536x1024 | magenta | 3 ชิ้น 3x1 |
| 8 | หีบสมบัติ 5 ระดับ (ปิด/เปิด) | `item_chests.png` | 1536x1024 | magenta | 10 ชิ้น 5x2 |
| 9 | ออร่าไอเทม สามัญ | `fx_item_aura_common.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 10 | ออร่าไอเทม ก้าวหน้า | `fx_item_aura_advanced.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 11 | ออร่าไอเทม หายาก | `fx_item_aura_rare.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 12 | ออร่าไอเทม ตำนาน | `fx_item_aura_legendary.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 13 | ออร่าไอเทม เทพนิยาย | `fx_item_aura_mythic.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 14 | เสาแสงไอเทมตก | `fx_item_drop_beam.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 15 | ระเบิดดาวตอนเปิดหีบ | `fx_item_burst.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 16 | แสงวาบอาวุธ | `fx_weapon_glow.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 17 | วงแหวนแฟลชตอนสวมใส่ | `fx_equip_flash.png` | 1536x1024 | black | 5 เฟรม 5x1 |
| 18 | เผยโฉมไอเทมเทพนิยาย | `fx_mythic_reveal.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 19 | หน้าลูกเต๋า 1-6 | `dice_faces_sheet.png` | 1536x1024 | magenta | 6 ชิ้น 6x1 |
| 20 | ลูกเต๋าหมุนกลางอากาศ | `dice_tumble_sheet.png` | 1536x1024 | magenta | 8 ชิ้น 4x2 |
| 21 | หางดาวตกลูกเต๋า | `fx_dice_trail.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 22 | ฝุ่นกระแทกตอนเต๋าตก | `fx_dice_land_dust.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 23 | ระเบิดทองทอยได้ 6 (คริ) | `fx_dice_crit_six.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 24 | วงหมุนเวทรีโรล | `fx_dice_reroll_swirl.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 25 | วงรูนบังคับเต๋า | `fx_dice_force_glow.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 26 | ลูกศรดัน +1 / -1 | `fx_dice_nudge_arrow.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 27 | คอมโบคู่ (Pair) | `fx_combo_pair.png` | 1536x1024 | black | 5 เฟรม 5x1 |
| 28 | คอมโบเรียง (Straight) | `fx_combo_straight.png` | 1536x1024 | black | 5 เฟรม 5x1 |
| 29 | คอมโบตอง (Triple) | `fx_combo_triple.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 30 | กรอบเรืองบอกใบ้ผลทอย | `fx_roll_omen_glow.png` | 1536x1024 | black | 5 ชิ้น 5x1 |
| 31 | สายฟ้าลูกโซ่ | `fx_chain_lightning.png` | 1536x1024 | black | 4 เฟรม 1x4 (เรียงแนวตั้ง) |
| 32 | ประกายสายฟ้ากระทบช่อง | `fx_chain_spark.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 33 | แสงรอยเท้าเส้นทาง | `fx_path_light.png` | 1536x1024 | black | 6 เฟรม 6x1 |
| 34 | ดาวประทับช่องอัปเกรด | `fx_tile_upgrade_star.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 35 | ลมส่ง (Tailwind) | `fx_wind_tail.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 36 | ลมต้าน (Headwind) | `fx_wind_head.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 37 | พัลส์ชาร์มทำงาน | `fx_charm_trigger.png` | 1536x1024 | black | 5 เฟรม 5x1 |
| 38 | วงแหวนสกิลชาร์จเต็ม | `fx_skill_charge_full.png` | 1536x1024 | black | 5 เฟรม 5x1 |
| 39 | ออร่าเพลิงม่วงมอนสเตอร์อีลิท | `fx_elite_aura.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 40 | โล่หกเหลี่ยมมอนสเตอร์ | `fx_enemy_shield.png` | 1536x1024 | black | 4 เฟรม 4x1 |
| 41 | คลื่นกระแทกบอสเปลี่ยนเฟส | `fx_boss_phase_shift.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 42 | ปีกเลเวลอัป | `fx_level_up_wings.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 43 | แสงบานฮีล | `fx_heal_bloom.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 44 | ฟันคริติคอลคู่ | `fx_crit_slash.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 45 | แบนเนอร์เลเวลอัป (อังกฤษ) | `ui_banner_level_up_en.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 46 | แบนเนอร์เลเวลอัป (ไทย) | `ui_banner_level_up_th.png` | 1536x512 | magenta | ภาพเดี่ยว |
| 47 | กรอบไอเทมตามระดับความหายาก | `ui_rarity_frames.png` | 1536x1024 | magenta | 5 ชิ้น 5x1 |
| 48 | ริบบิ้นป้ายชื่อตามระดับความหายาก | `ui_rarity_ribbons.png` | 1536x1024 | magenta | 5 ชิ้น 5x1 |
| 49 | ปุ่มกระเป๋า 3 สถานะ | `ui_bag_button.png` | 1536x1024 | magenta | 3 ชิ้น 3x1 |
| 50 | กรอบหน้าต่างช่องเก็บของ | `ui_inventory_panel.png` | 1536x1024 | magenta | ภาพเดี่ยว |
| 51 | กรอบหน้าต่างตัวละคร | `ui_character_sheet_panel.png` | 1536x1024 | magenta | ภาพเดี่ยว |
| 52 | ไอคอนค่าสถานะ | `ui_stat_icons.png` | 1536x1024 | magenta | 6 ชิ้น 6x1 |
| 53 | การ์ดชาร์มตามระดับความหายาก | `ui_charm_card.png` | 1536x1024 | magenta | 5 ชิ้น 5x1 |
| 54 | ตราระดับความยาก | `ui_difficulty_emblems.png` | 1536x1024 | magenta | 3 ชิ้น 3x1 |
| 55 | เหรียญเศษกระดูก (Bone Chip) | `ui_bone_chip.png` | 1536x1024 | magenta | 3 ชิ้น 3x1 |
| 56 | ป้ายบอกทิศลม | `ui_wind_indicator.png` | 1536x1024 | magenta | 2 ชิ้น 2x1 |
| 57 | ปุ่มกลมขนาดเล็ก | `ui_buttons_small.png` | 1536x1024 | magenta | 6 ชิ้น 6x1 |
| 58 | ไทล์กังหันบอกลม | `tile_wind_vane.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 59 | บอส Storm Tyrant ร่าง 1 (นิ่ง/โจมตี/โดนตี/เตรียมท่า) | `boss_storm_tyrant_a.png` | 1536x1024 | magenta | 4 เฟรม 4x1 |
| 60 | บอส Storm Tyrant (ร่าง 1 ร่ายสกิล + ร่าง 2 นิ่ง/โจมตี/ไม้ตาย) | `boss_storm_tyrant_b.png` | 1536x1024 | magenta | 4 เฟรม 4x1 |
| 61 | ภาพบอสตอนเปิดตัว | `boss_storm_tyrant_portrait.png` | 1024x1024 | magenta | ภาพเดี่ยว |
| 62 | เอฟเฟกต์พายุสกิลเด่นของบอส | `fx_storm_tyrant_special.png` | 1536x1024 | black | 6 เฟรม 3x2 |
| 63 | มินเนียนพายุ 2 ตัว (นิ่ง+โจมตี) | `monster_gale_minions.png` | 1536x1024 | magenta | 4 ชิ้น 4x1 |
| 64 | ฉากหลัง Gale Road ช่วง 1 (กลางวัน) | `bg_gale_act1.png` | 1920x1080 | scene | ภาพเดี่ยว |
| 65 | ฉากหลัง Gale Road ช่วง 2 (พลบค่ำ) | `bg_gale_act2.png` | 1920x1080 | scene | ภาพเดี่ยว |
| 66 | ฉากหลัง Gale Road ช่วง 3 (กลางคืน) | `bg_gale_act3.png` | 1920x1080 | scene | ภาพเดี่ยว |
| 67 | ฉากหลังบอส ตาพายุ | `bg_gale_final.png` | 1920x1080 | scene | ภาพเดี่ยว |
| 68 | กรอบกระดานด่าน Gale Road | `board_frame_gale.png` | 1024x1024 | scene | ภาพเดี่ยว |

## A. ไอเท็มสวมใส่

**ลำดับวัตถุในทุกชีท (ข้อ 1-6) เหมือนกันหมด:** แถว 1 = ดาบ, ธนู, คทา, มีดสั้น · แถว 2 = เกราะเหล็ก, เสื้อคลุมนักเวท, เกราะหนัง, แหวน · แถว 3 = สร้อยคอ, เครื่องรางนำโชค, นาฬิกาทราย, (ช่องว่าง)

### 1. ไอเทมฐาน (สีกลาง)
**ไฟล์:** `item_bases_sheet.png` · **ใช้ทำอะไร:** เป็นไอคอนไอเทมพื้นฐาน 11 แบบสีกลางๆ ที่ใช้เป็นต้นแบบรูปทรงและให้โค้ดย้อมสีตามระดับความหายาก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in a grid of 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell left empty. Each icon drawn at 3/4 angle, centered, bold readable silhouette, neutral steel, brown leather and grey cloth colours. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับว่ามี 11 ชิ้นครบตามลำดับ ช่องสุดท้ายว่าง และไม่มีชิ้นไหนชนกันหรือล้ำเข้าช่องอื่น ถ้าไม่ผ่านให้สั่งใหม่

### 2. ชุดไอเทมระดับ Common
**ไฟล์:** `item_set_common.png` · **ใช้ทำอะไร:** ไอคอนไอเทมระดับธรรมดา (ขาว/เงิน) ใส่ในกรอบสีขาว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell empty. 3/4 angle, centered, bold silhouettes. Common tier: plain dull iron, rough wooden grips, patched coarse cloth, worn leather, white-silver highlights, no gems. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าดูเรียบ ไม่มีอัญมณีหรือสีเด่น และลำดับวัตถุตรงกับชีทอื่น ถ้ามีสีชมพู/ม่วงติดที่ตัววัตถุให้สั่งใหม่

### 3. ชุดไอเทมระดับ Advanced
**ไฟล์:** `item_set_advanced.png` · **ใช้ทำอะไร:** ไอคอนไอเทมระดับก้าวหน้า (เขียว) ใส่ในกรอบสีเขียว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell empty. 3/4 angle, centered, bold silhouettes. Advanced tier: polished bright steel, clean sturdy leather, neat cloth with green trim, each item with a small glowing green gem accent. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ทุกชิ้นต้องมีอัญมณีหรือแต้มสีเขียวชัดเจน และดูเงางามกว่าชุด Common ถ้าสีเขียวไม่เด่นให้สั่งใหม่

### 4. ชุดไอเทมระดับ Rare
**ไฟล์:** `item_set_rare.png` · **ใช้ทำอะไร:** ไอคอนไอเทมระดับหายาก (น้ำเงิน) ใส่ในกรอบสีน้ำเงิน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell empty. 3/4 angle, centered, bold silhouettes. Rare tier: ornate silver-blue metal, deep blue enamel inlays, small glowing blue runes, sapphire gems, fine engraved patterns. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นเคลือบสีน้ำเงินและลายรูนเรืองแสง และลวดลายต้องไม่กลายเป็นตัวอักษรอ่านได้ ถ้ามีตัวอักษรให้สั่งใหม่

### 5. ชุดไอเทมระดับ Legendary
**ไฟล์:** `item_set_legendary.png` · **ใช้ทำอะไร:** ไอคอนไอเทมระดับตำนาน (ทอง) ใส่ในกรอบสีทอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell empty. 3/4 angle, centered, bold silhouettes. Legendary tier: shining golden metal, feathered wing shapes and sunburst motifs, white-gold highlights, radiant warm glow kept close to each item. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นสีทองและลวดลายปีก/ลำแสงชัดเจน และแสงเรืองต้องไม่ลามไปแตะชิ้นข้างเคียง ถ้าลามให้สั่งใหม่

### 6. ชุดไอเทมระดับ Mythic
**ไฟล์:** `item_set_mythic.png` · **ใช้ทำอะไร:** ไอคอนไอเทมระดับเทพนิยาย (แดงเข้ม) ใส่ในกรอบสีแดง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Equipment icon sheet on a plain flat #FF00FF magenta background. Exactly 11 icons in 4 columns and 3 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, bottom-right cell empty. 3/4 angle, centered, bold silhouettes. Mythic tier: crimson-and-black jagged metal, sharp spikes and thorns, a burning orange ember core glowing in each item, deep blood-red tones. Order: row 1 sword, bow, staff, dagger; row 2 plate armor, robe, leather armor, ring; row 3 amulet, lucky charm trinket, hourglass, empty. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเป็นแดงเข้ม-ดำ มีแกนถ่านเรืองส้ม และไม่มีโทนชมพูที่จะกลืนกับพื้นหลัง ถ้าสีแดงออกชมพูให้สั่งใหม่

### 7. ไอคอนช่องสวมใส่ว่าง
**ไฟล์:** `item_slot_icons.png` · **ใช้ทำอะไร:** ภาพเงาจางๆ แสดงในช่องอุปกรณ์ที่ยังว่าง (อาวุธ/เกราะ/เครื่องประดับ)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Slot icon sheet on a plain flat #FF00FF magenta background. Exactly 3 simple silhouette icons in one row of 3 columns, evenly spaced, vertically centered, each fully inside its own cell, not touching, same scale, same baseline. Flat pale grey fill with minimal shading, bold readable shapes: first a sword for the weapon slot, second a chestplate for the armor slot, third a ring with a gem for the accessory slot. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเป็นสีเทาอ่อนเรียบๆ อ่านรูปทรงออกแม้ย่อเล็ก ถ้ามีสีอื่นหรือรายละเอียดมากเกินไปให้สั่งใหม่

### 8. หีบสมบัติ 5 ระดับ (ปิด/เปิด)
**ไฟล์:** `item_chests.png` · **ใช้ทำอะไร:** หีบรางวัลตามระดับความหายาก ใช้ตอนปิดและตอนเปิดเรืองแสง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Treasure chest sheet on a plain flat #FF00FF magenta background. Exactly 10 chests in 5 columns and 2 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, 3/4 angle. Columns by rarity: white-silver, green, blue, gold, deep crimson red, each a wooden chest with metal trim in that colour. Top row all closed. Bottom row the same five chests open, light and a few sparkles in the rarity colour spilling from inside, glow kept close to the chest. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องมี 5 สี เรียงตามระดับ แถวบนปิดแถวล่างเปิดและหน้าตาหีบตรงกันทั้งสองแถว ถ้าแสงสีแดงดูออกชมพูหรือสีหีบซ้ำกันให้สั่งใหม่

## B. ออร่าไอเท็มและเอฟเฟกต์ของดรอป

### 9. ออร่าไอเทม สามัญ
**ไฟล์:** `fx_item_aura_common.png` · **ใช้ทำอะไร:** ออร่าวนซ้ำที่วางอยู่หลังไอคอนไอเทมระดับสามัญ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Looping item aura animation on a pure #000000 black background, drawn bright for additive blending. 4 frames in one row (4 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Common rarity: a faint, soft white and silver shimmer ring with tiny drifting twinkles, sparkle positions changing slightly each frame. Empty dark hollow centre so an icon placed on top stays readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่ามี 4 เฟรมแยกกัน กลางโล่งมืด และเอฟเฟกต์ไม่ล้นเข้าเซลล์ข้างเคียง ถ้าสว่างจนบังไอคอนหรือพื้นหลังไม่ดำสนิทให้สร้างใหม่

### 10. ออร่าไอเทม ก้าวหน้า
**ไฟล์:** `fx_item_aura_advanced.png` · **ใช้ทำอะไร:** ออร่าวนซ้ำสีเขียวหลังไอคอนไอเทมระดับก้าวหน้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Looping item aura animation on a pure #000000 black background, drawn bright and saturated for additive blending. 4 frames in one row (4 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Advanced rarity: a soft green glow with small leaf-shaped green sparkles orbiting around the centre, shifting position by a quarter turn each frame. Empty dark hollow centre so an icon on top stays readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าเป็นสีเขียวชัดเจน ประกายหมุนต่างตำแหน่งกันในแต่ละเฟรม และกลางโล่ง ถ้าเฟรมเหมือนกันหมดหรือมีสีอื่นปนให้สร้างใหม่

### 11. ออร่าไอเทม หายาก
**ไฟล์:** `fx_item_aura_rare.png` · **ใช้ทำอะไร:** ออร่าวนซ้ำสีน้ำเงินหลังไอคอนไอเทมระดับหายาก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Looping item aura animation on a pure #000000 black background, drawn bright and saturated for additive blending. 4 frames in one row (4 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Rare rarity: a cool blue glow with sharp crystalline rays pointing outward and a thin ring of glowing blue runes, the ring rotating slightly each frame. Empty dark hollow centre so an icon on top stays readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าตัวรูนเป็นลวดลายนามธรรมไม่ใช่ตัวอักษรอ่านได้ และวงหมุนต่างกันเล็กน้อยในแต่ละเฟรม ถ้ามีตัวหนังสือโผล่มาให้สร้างใหม่

### 12. ออร่าไอเทม ตำนาน
**ไฟล์:** `fx_item_aura_legendary.png` · **ใช้ทำอะไร:** ออร่าวนซ้ำสีทองหลังไอคอนไอเทมระดับตำนาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Looping item aura animation on a pure #000000 black background, drawn bright and saturated for additive blending. 4 frames in one row (4 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Legendary rarity: a golden sunburst with long rotating rays, plus small floating feathers of golden light drifting upward, rays turning a little each frame. Empty dark hollow centre so an icon on top stays readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าลำแสงเป็นสีทองและหมุนต่อเนื่องกันได้ ขนแสงลอยอยู่ในเซลล์ตัวเอง ถ้าลำแสงยาวทะลุเซลล์ข้างๆ ให้สร้างใหม่

### 13. ออร่าไอเทม เทพนิยาย
**ไฟล์:** `fx_item_aura_mythic.png` · **ใช้ทำอะไร:** ออร่าวนซ้ำสีแดงเลือดหลังไอคอนไอเทมระดับเทพนิยาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Looping item aura animation on a pure #000000 black background, drawn bright and saturated for additive blending. 4 frames in one row (4 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Mythic rarity: crimson red flames licking around the centre, forking black-red lightning bolts, and small orange-red ember sparks, flames and lightning changing shape each frame. Empty dark hollow centre so an icon on top stays readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าโทนเป็นแดงเลือดไม่ใช่ส้มหรือชมพู ไฟและสายฟ้าต่างกันในแต่ละเฟรม และกลางโล่ง ถ้ากลางถูกไฟบังให้สร้างใหม่

### 14. เสาแสงไอเทมตก
**ไฟล์:** `fx_item_drop_beam.png` · **ใช้ทำอะไร:** เสาแสงแนวตั้งตอนไอเทมตก สีขาวเพื่อให้เกมย้อมสีตามระดับความหายาก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Vertical light pillar animation on a pure #000000 black background, pure bright white so it can be tinted. 6 frames in a grid of 3 columns by 2 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline at the bottom. Sequence: thin beam appears, widens, holds full and bright, flickers, thins, vanishes into a few sparkles. Soft glowing core with fine pixel sparkles rising along the edges. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าเป็น 6 เฟรมเรียงตามลำดับ ฐานเสาอยู่ระดับเดียวกัน และเป็นสีขาวล้วน ถ้ามีสีอื่นหรือเสาทะลุเซลล์ให้สร้างใหม่

### 15. ระเบิดดาวตอนเปิดหีบ
**ไฟล์:** `fx_item_burst.png` · **ใช้ทำอะไร:** เอฟเฟกต์ดาวระเบิดตอนเปิดหีบสมบัติ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Star-burst pop animation on a pure #000000 black background, bright white-gold colours for additive blending. 6 frames in a grid of 3 columns by 2 rows, evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Sequence: a small bright flash, a sharp multi-pointed star bursting outward, sparkles flying away, then fading into scattered glitter. Empty dark centre in the later frames. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าเฟรมแรกเล็กและค่อยๆ ขยายจนจางหายตามลำดับ และอยู่กลางเซลล์เสมอ ถ้าเฟรมใหญ่จนล้นเซลล์ให้สร้างใหม่

### 16. แสงวาบอาวุธ
**ไฟล์:** `fx_weapon_glow.png` · **ใช้ทำอะไร:** เอฟเฟกต์รอยแสงและประกายวาบทับอาวุธของฮีโร่ที่สวมใส่ไอเทม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Weapon trail and glint overlay animation on a pure #000000 black background, pure bright white so it can be tinted. 6 frames in a grid of 3 columns by 2 rows, evenly spaced, each fully inside its own cell, not touching, same scale, same position in every cell. A curved sparkle arc sweeping across the cell, with a bright four-point glint travelling along it from start to end, the arc fading by the last frame. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าส่วนโค้งอยู่ตำแหน่งเดียวกันทุกเฟรม ประกายวิ่งจากต้นไปปลายอย่างชัดเจน และเป็นสีขาว ถ้าไม่มีการเคลื่อนที่ให้สร้างใหม่

### 17. วงแหวนแฟลชตอนสวมใส่
**ไฟล์:** `fx_equip_flash.png` · **ใช้ทำอะไร:** วงแหวนแสงวาบสั้นๆ ตอนสวมใส่ไอเทมให้ฮีโร่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Quick ring flash animation on a pure #000000 black background, pure bright white so it can be tinted. 5 frames in one row (5 columns by 1 row), evenly spaced, each fully inside its own cell, not touching, same scale limits, all centred on the same point. Sequence: a small bright dot, a thin ring expanding outward, the ring growing larger with tiny sparkles on it, then thinning and fading to nothing. Hollow dark centre. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่ามี 5 เฟรม วงแหวนขยายขึ้นเรื่อยๆ และวงใหญ่สุดไม่ทะลุเซลล์ ถ้าจำนวนเฟรมผิดให้สร้างใหม่

### 18. เผยโฉมไอเทมเทพนิยาย
**ไฟล์:** `fx_mythic_reveal.png` · **ใช้ทำอะไร:** เอฟเฟกต์เผยโฉมแบบจัดเต็มตอนได้ไอเทมระดับเทพนิยาย
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Dramatic mythic reveal animation on a pure #000000 black background, bright saturated crimson red for additive blending. 6 frames in a grid of 3 columns by 2 rows, evenly spaced, each fully inside its own cell, not touching, same scale, all centred on the same point. Sequence: a crimson shockwave ring expands, jagged cracks of red light spread outward from the centre, then glowing embers fall downward as the cracks fade. Dark empty centre for the item. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่ามีลำดับวงคลื่นกระแทก รอยร้าวแสง แล้วประกายไฟร่วง ทั้งหมดเป็นสีแดงเลือด และกลางโล่ง ถ้าเฟรมซ้ำกันหมดหรือสีเพี้ยนไปทางชมพูให้สร้างใหม่

## C. VFX การทอยเต๋า

### 19. หน้าลูกเต๋า 1-6
**ไฟล์:** `dice_faces_sheet.png` · **ใช้ทำอะไร:** ใช้แสดงลูกเต๋าที่ทอยได้แต้ม 1 ถึง 6 บนกระดานและใน UI
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Plain flat #FF00FF magenta background, canvas 1536x1024. A sprite sheet of one chunky ivory six-sided die with rounded corners and dark brown pips, seen from a slight top-down 3/4 view. Six dice in one row, 6 columns by 1 row, showing the top face with 1, 2, 3, 4, 5, 6 pips in order left to right. Pips are plain dots. Identical size, lighting and baseline, evenly spaced, each fully inside its own cell, not touching. No magenta on the dice. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** นับว่ามี 6 ลูกพอดี จุดบนหน้าเต๋าตรงกับ 1-6 ตามลำดับ ขนาดเท่ากัน และไม่มีสีชมพูติดตัวเต๋า ถ้าไม่ตรงให้สั่งใหม่

### 20. ลูกเต๋าหมุนกลางอากาศ
**ไฟล์:** `dice_tumble_sheet.png` · **ใช้ทำอะไร:** ใช้เป็นเฟรมลูกเต๋าหมุนตอนถูกโยนก่อนตกลงบนกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Plain flat #FF00FF magenta background, canvas 1536x1024. A sprite sheet of one chunky ivory six-sided die with dark brown dot pips, shown mid-air in 8 different tumbling rotations, arranged 4 columns by 2 rows. Each pose is a distinct angle and tilt. The last two dice are slightly squashed, wider and shorter, as if about to land. Same scale, evenly spaced, each fully inside its own cell, not touching. No magenta on the dice. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องได้ 8 ท่าที่มุมหมุนต่างกันชัดเจน สองตัวสุดท้ายแบนลงเล็กน้อย และไม่มีตัวไหนชนขอบช่อง ถ้าท่าซ้ำกันหรือขนาดไม่เท่ากันให้สั่งใหม่

### 21. หางดาวตกลูกเต๋า
**ไฟล์:** `fx_dice_trail.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์หางแสงตามหลังลูกเต๋าตอนถูกโยน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of a comet-like motion trail for a thrown die, drawn bright white-gold for additive blending. Each frame shows a glowing head at the right and a tapering tail streaming left with small sparkles. Frames go from short, to long, to fading. Do not draw a die. Same scale, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** พื้นหลังต้องดำสนิท หางต้องชี้ไปทางซ้ายทุกเฟรม และไม่มีเต๋าหลุดมาในภาพ ถ้าเอฟเฟกต์ล้นออกนอกช่องให้สั่งใหม่

### 22. ฝุ่นกระแทกตอนเต๋าตก
**ไฟล์:** `fx_dice_land_dust.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์ฝุ่นและประกายตอนลูกเต๋ากระทบกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of a dice impact effect in warm white. A flat elliptical dust ring puffs outward, with tiny sparks flying up and out. It starts as a small bright flash, expands to a wide ring, then thins and fades by the last frame. Drawn bright for additive blending. Same scale, same baseline, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าวงฝุ่นขยายขึ้นเรื่อย ๆ จากเฟรม 1 ถึง 6 และจางลงในเฟรมสุดท้าย และอยู่ในช่องของตัวเอง ถ้าวงใหญ่เกินช่องให้สั่งใหม่

### 23. ระเบิดทองทอยได้ 6 (คริ)
**ไฟล์:** `fx_dice_crit_six.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์ระเบิดสีทองตอนทอยได้ 6 หรือคริติคอล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of an explosive golden critical burst, drawn bright for additive blending. Radiating light rays, small four-point stars and a round shock ring, centred in each cell. Frames grow from a tight bright core, to a full burst with a wide ring, then break into drifting sparkles. Same scale, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** จุดศูนย์กลางของแต่ละเฟรมต้องตรงกัน สีหลักเป็นทอง และเฟรมที่ 3-4 ต้องใหญ่ที่สุดโดยไม่ชนช่องข้างเคียง ถ้าไม่ได้ให้สั่งใหม่

### 24. วงหมุนเวทรีโรล
**ไฟล์:** `fx_dice_reroll_swirl.png` · **ใช้ทำอะไร:** ใช้เป็นเวทหมุนวนสีน้ำเงินม่วงห่อลูกเต๋าตอนรีโรล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of a blue-violet magic swirl, drawn bright for additive blending. Spiralling ribbons of light with small sparkles wrap around an empty centre where a die will sit later. Each frame rotates the spiral further. It tightens in the middle frames and dissolves into sparkles in the last. Same scale, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** กลางวงต้องว่างพอวางเต๋าทับได้ สีต้องเป็นน้ำเงินม่วง และการหมุนต้องต่อเนื่องระหว่างเฟรม ถ้ามีเต๋าอยู่กลางวงให้สั่งใหม่

### 25. วงรูนบังคับเต๋า
**ไฟล์:** `fx_dice_force_glow.png` · **ใช้ทำอะไร:** ใช้เป็นวงรูนสีส้มแดงใต้ลูกเต๋าที่ถูกบังคับแต้ม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of a commanding orange-red rune circle seen in a slight top-down view, drawn bright for additive blending. Double ring with abstract rune-like marks (not readable letters) and small embers rising. Frames go from the circle drawing itself in, to full bright, to a pulse, then fading. Empty centre. Same scale, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** สัญลักษณ์รูนต้องไม่อ่านเป็นตัวอักษรจริง สีส้มแดง และกลางวงว่าง ถ้ามีตัวหนังสือโผล่มาให้สั่งใหม่

### 26. ลูกศรดัน +1 / -1
**ไฟล์:** `fx_dice_nudge_arrow.png` · **ใช้ทำอะไร:** ใช้เป็นลูกศรเรืองแสงตอนดันแต้มเต๋าขึ้นหรือลง 1
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 4 frames in 4 columns by 1 row, each cell 384 pixels wide, with each sprite kept small and centred in its cell. Each frame shows a pair of glowing cyan chevron arrows, one pointing left and one pointing right, drawn bright for additive blending. Frame 1 they sit close together, then they slide apart, and by frame 4 they fade. Same scale, same baseline, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องมีลูกศรซ้ายและขวาครบคู่ในทุกเฟรม สีฟ้าไซแอน และระยะห่างกว้างขึ้นตามลำดับ ถ้าลูกศรชนขอบช่องให้สั่งใหม่

### 27. คอมโบคู่ (Pair)
**ไฟล์:** `fx_combo_pair.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์ห่วงสองวงเกี่ยวกันตอนทอยได้เลขคู่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 5 frames in 5 columns by 1 row of two linked glowing rings in green-white, drawn bright for additive blending. Frame 1 the rings are far apart, frame 2 they approach, frame 3 they snap together with a bright flash, frame 4 they sit interlocked with a soft glow, frame 5 they fade into sparkles. Same scale, same baseline, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เฟรม 3 ต้องมีแฟลชตอนห่วงชนกัน ห่วงต้องเป็นสองวงชัดเจน และโทนเขียวขาว ถ้ารวมเป็นวงเดียวให้สั่งใหม่

### 28. คอมโบเรียง (Straight)
**ไฟล์:** `fx_combo_straight.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์ขั้นบันไดแสงตอนทอยได้เลขเรียงกัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 5 frames in 5 columns by 1 row of three ascending steps of light in blue-white, drawn bright for additive blending. Frame 1 shows the first step, frame 2 two steps, frame 3 all three steps, frame 4 a bright streak running diagonally across all of them, frame 5 fading into sparkles. Same scale, same baseline, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นจำนวนขั้นบันไดเพิ่มจาก 1 เป็น 3 แล้วมีแสงพาดในเฟรม 4 และสีฟ้าขาว ถ้าขั้นไม่ครบ 3 ให้สั่งใหม่

### 29. คอมโบตอง (Triple)
**ไฟล์:** `fx_combo_triple.png` · **ใช้ทำอะไร:** ใช้เป็นเอฟเฟกต์มงกุฎดาวสามดวงและเหรียญแสงตอนทอยได้ตอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 6 frames in 3 columns by 2 rows of a golden triple crown burst, drawn bright for additive blending. Three stars form a crown shape, then explode outward with round coins of light and tiny sparkles. Frames go from three small stars appearing, to the full explosion, to drifting coins fading out. Same scale, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เฟรมแรกต้องเห็นดาวสามดวงเรียงเป็นมงกุฎ เฟรมหลังต้องกระจายออกพร้อมเหรียญแสง โทนทอง ถ้าเอฟเฟกต์ล้นช่องให้สั่งใหม่

### 30. กรอบเรืองบอกใบ้ผลทอย
**ไฟล์:** `fx_roll_omen_glow.png` · **ใช้ทำอะไร:** ใช้เป็นกรอบเรืองรอบช่องบนกระดาน แยกสีตามระดับความหายาก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure #000000 black background, canvas 1536x1024. A sprite sheet of 5 small tile-highlight glows in one row, 5 columns by 1 row, left to right in white, green, blue, gold and crimson red. Each is a soft rounded-square frame of glowing light with an empty black centre, drawn bright for additive blending. Identical size and shape, evenly spaced, each fully inside its own cell, not touching. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเรียงสีขาว เขียว น้ำเงิน ทอง แดงเข้มตามลำดับ ตรงกลางต้องดำว่าง และทั้ง 5 กรอบต้องขนาดเท่ากัน ถ้าสีสลับหรือกรอบมีเส้นขอบแข็ง ๆ ให้สั่งใหม่

## D. เอฟเฟกต์กระดานและการต่อสู้

### 31. สายฟ้าลูกโซ่
**ไฟล์:** `fx_chain_lightning.png` · **ใช้ทำอะไร:** เอฟเฟกต์สายฟ้าที่ยืดเชื่อมระหว่างสองช่องบนกระดานเมื่อสายฟ้ากระโดดต่อกัน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 4 frames of one horizontal chain-lightning bolt, arranged in 1 column and 4 rows, evenly spaced with empty black gap between rows, each bolt fully inside its own row, not touching the others. Each bolt runs straight left to right across the full width of the canvas, edge to edge, with a bright white-blue core, a soft electric blue glow and a few small forked branches, drawn bright for additive blending. The zigzag shape changes slightly each frame to flicker; same thickness and same vertical centre line in every row. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าสายฟ้าทั้ง 4 เส้นพาดเต็มความกว้างและอยู่กลางแถวของตัวเอง ไม่ซ้อนกันหรือเฉียงขึ้นลงมาก ถ้าไม่ครบ 4 แถวให้เจนใหม่

### 32. ประกายสายฟ้ากระทบช่อง
**ไฟล์:** `fx_chain_spark.png` · **ใช้ทำอะไร:** ประกายไฟฟ้าระเบิดตรงจุดที่สายฟ้ากระทบช่องบนกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of an electric spark burst, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre point. The burst starts as a tiny white flash, grows into a star of jagged blue-white lightning forks with flying sparks and a pale blue glow, then thins out into scattered fading specks. Drawn bright for additive blending, no solid background shapes. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าจุดศูนย์กลางของทุกเฟรมอยู่ตำแหน่งเดียวกันและการขยายต่อเนื่องจากเล็กไปใหญ่แล้วจาง ถ้าเฟรมชนกันให้เจนใหม่

### 33. แสงรอยเท้าเส้นทาง
**ไฟล์:** `fx_path_light.png` · **ใช้ทำอะไร:** จุดแสงรอยเท้าที่สว่างขึ้นทีละจุดเพื่อโชว์เส้นทางที่ตัวละครเดิน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames in 6 columns and 1 row, evenly spaced, each frame fully inside its own tall cell, not touching, same scale, centred vertically on the same baseline. Each frame shows a short curved trail of 3 small footstep-shaped dots in warm gold glow; in each frame a different dot is brightest so the light seems to travel along the path, the others dim and soft. Drawn bright for additive blending, tiny gold sparkles around the lit dot. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่ามี 6 เฟรมเรียงแถวเดียว และจุดที่สว่างที่สุดเลื่อนไปตามลำดับ ถ้าจุดสว่างไม่เปลี่ยนตำแหน่งให้เจนใหม่

### 34. ดาวประทับช่องอัปเกรด
**ไฟล์:** `fx_tile_upgrade_star.png` · **ใช้ทำอะไร:** ดาวทองที่ประทับลงบนช่องเมื่ออัปเกรดช่องนั้น
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a golden star stamping down onto a tile, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre. Frame by frame: a large faint star appears above, shrinks and slams down, a bright flash ring bursts out, then small gold sparkles scatter and fade, leaving a soft glowing star imprint. Warm gold and pale yellow, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าเห็นลำดับ ดาวลง → แฟลช → ประกายจาง และสีเป็นทอง ไม่มีชมพูหรือส้มจัด ถ้าลำดับไม่ชัดให้เจนใหม่

### 35. ลมส่ง (Tailwind)
**ไฟล์:** `fx_wind_tail.png` · **ใช้ทำอะไร:** ลมส่งที่พัดไปทางขวาเมื่อช่องมีผลลมเป็นใจ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a stylised wind gust blowing to the right, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale. Each frame has 3 to 4 curling teal-white streaks with small spiral swirls and a few drifting leaf-like specks, the streaks sliding rightward and stretching a little each frame. Teal and white glow, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าลมพัดไปทางขวาชัดเจนและสีเป็นเขียวน้ำเงินอมขาว ถ้าทิศผิดหรือเฟรมล้ำกันให้เจนใหม่

### 36. ลมต้าน (Headwind)
**ไฟล์:** `fx_wind_head.png` · **ใช้ทำอะไร:** ลมต้านที่พัดไปทางซ้ายเมื่อช่องมีผลลมเป็นลบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a stylised wind gust blowing to the left, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale. Each frame has 3 to 4 sharper, heavier grey-violet streaks with small spiral swirls and a few drifting dust specks, the streaks sliding leftward and stretching a little each frame. Grey-violet and pale lavender glow, ominous mood, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าลมพัดไปทางซ้ายและสีเทาม่วง ไม่ออกชมพู ถ้าทิศผิดให้เจนใหม่ (หรือพลิกภาพจากข้อ 35 ไม่ได้เพราะสีต่างกัน)

### 37. พัลส์ชาร์มทำงาน
**ไฟล์:** `fx_charm_trigger.png` · **ใช้ทำอะไร:** ประกายเล็กรูปเครื่องรางเมื่อชาร์มทำงาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 5 animation frames in 5 columns and 1 row, evenly spaced, each frame fully inside its own tall cell, not touching, same scale, centred on the same baseline. A small trinket-shaped sparkle, like a tiny four-point charm gem, pulses: it appears small, swells with a soft amber glow ring, flashes bright, then shrinks into a few floating sparkles. Warm amber and golden yellow only, no pink, no magenta, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ตรวจว่ามีแต่สีเหลืองอำพัน ห้ามมีชมพูหรือม่วงแดงเลย และมี 5 เฟรมแถวเดียว ถ้ามีสีชมพูปนให้เจนใหม่

### 38. วงแหวนสกิลชาร์จเต็ม
**ไฟล์:** `fx_skill_charge_full.png` · **ใช้ทำอะไร:** วงแหวนที่เติมเต็มแล้วแฟลชเมื่อมิเตอร์สกิลเต็ม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 5 animation frames in 5 columns and 1 row, evenly spaced, each frame fully inside its own tall cell, not touching, same scale, same centre on one baseline. A glowing ring fills clockwise: frame 1 a quarter arc, frame 2 three quarters, frame 3 a complete ring, frame 4 a bright white flash with radiating sparks, frame 5 an expanding fading ring. Cyan and white glow, hollow centre, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าวงแหวนเติมเป็นลำดับและตรงกลางโล่ง (ไม่มีตัวเลขหรือไอคอนใส่มา) ถ้าวงไม่ครบรอบในเฟรม 3 ให้เจนใหม่

### 39. ออร่าเพลิงม่วงมอนสเตอร์อีลิท
**ไฟล์:** `fx_elite_aura.png` · **ใช้ทำอะไร:** ออร่าไฟม่วงดำวนลูปรอบมอนสเตอร์อีลิท
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 4 seamless loop frames in 4 columns and 1 row, evenly spaced, each frame fully inside its own tall cell, not touching, same scale, same baseline. Each frame is a tall menacing ring of flickering purple-black flames with bright violet edges and a few rising embers, hollow in the middle so a monster can stand inside it. The flame tongues shift shape each frame so the animation loops smoothly. Drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าตรงกลางโล่งและเฟรมที่ 4 ต่อเนื่องกับเฟรมที่ 1 ได้ ถ้าเปลวไฟตันเป็นก้อนหรือมีตัวละครโผล่มาให้เจนใหม่

### 40. โล่หกเหลี่ยมมอนสเตอร์
**ไฟล์:** `fx_enemy_shield.png` · **ใช้ทำอะไร:** ฟองโล่หกเหลี่ยมของมอนสเตอร์ที่มีเกราะ พร้อมเฟรมรอยแตกเมื่อโดนตี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 4 frames in 4 columns and 1 row, evenly spaced, each frame fully inside its own tall cell, not touching, same scale, same baseline. A hexagon-patterned barrier bubble in translucent steel blue with bright rim light and hollow centre. Frames 1 and 2 are the calm shimmering bubble with a slight glint shift; frame 3 shows a bright impact flash with the first crack lines; frame 4 shows a heavily cracked bubble with small flying shards. Drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่า 2 เฟรมแรกปกติ เฟรม 3-4 มีรอยแตกเพิ่มขึ้น และตรงกลางโล่ง ถ้ารอยแตกไม่ชัดให้เจนใหม่

### 41. คลื่นกระแทกบอสเปลี่ยนเฟส
**ไฟล์:** `fx_boss_phase_shift.png` · **ใช้ทำอะไร:** คลื่นกระแทกสีแดงเข้มตอนบอสเข้าเฟสสอง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a violent shockwave, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre. Dark crimson red energy: it begins as a tight bright core, bursts into a thick expanding ring with jagged edges and sharp flying shards, then the ring widens, thins and breaks into fading red fragments and embers. Hollow centre in later frames, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าวงขยายออกจากจุดเดียวกันทุกเฟรมและสีแดงเข้ม ไม่ใช่ส้มหรือชมพู ถ้าเฟรมใหญ่ล้นช่องให้เจนใหม่

### 42. ปีกเลเวลอัป
**ไฟล์:** `fx_level_up_wings.png` · **ใช้ทำอะไร:** ปีกขนนกขาวทองกางออกแล้วสลายเป็นขนนกเมื่อเลเวลอัป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre. A symmetrical pair of white-gold feathered wings seen from the front: frame 1 folded and small, frames 2 to 3 unfolding wide, frame 4 fully spread with a bright golden glow, frames 5 to 6 dissolving into drifting loose feathers and sparkles. Drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าปีกสองข้างสมมาตรและเห็นลำดับ หุบ → กาง → สลาย ถ้าปีกข้างเดียวหรือเฟรมชนกันให้เจนใหม่

### 43. แสงบานฮีล
**ไฟล์:** `fx_heal_bloom.png` · **ใช้ทำอะไร:** แสงเขียวทองบานออกพร้อมประกายลอยขึ้นตอนฮีล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a healing bloom, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre. A soft green-gold glow opens like a flower from a small bud into a round blooming burst of petal-shaped light, while small glowing motes and tiny plus-shaped sparkles rise upward; the last frames fade gently. Green and warm gold, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่าแสงบานออกและมีประกายลอยขึ้นด้านบน สีเขียวทอง ถ้ามีกากบาทแบบตัวอักษรหรือ UI ให้เจนใหม่

### 44. ฟันคริติคอลคู่
**ไฟล์:** `fx_crit_slash.png` · **ใช้ทำอะไร:** รอยฟันคู่พร้อมดาวกระแทกเมื่อตีคริติคอล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Pure black #000000 background. A sheet of 6 animation frames of a heavy critical double slash, in 3 columns and 2 rows, evenly spaced, each frame fully inside its own cell, not touching, same scale, same centre. Two thick crossing diagonal slash arcs sweep in one after the other, meet in a bright impact star with sharp rays, then the slashes thin out and break into fading white-yellow sparks. White core with yellow glow, drawn bright for additive blending. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ดูว่ารอยฟันสองเส้นไขว้กันและมีดาวกระแทกตรงกลางในเฟรมกลาง ถ้ามีเส้นเดียวหรือสีเพี้ยนไปทางส้มแดงให้เจนใหม่

## E. UI

### 45. แบนเนอร์เลเวลอัป (อังกฤษ)
**ไฟล์:** `ui_banner_level_up_en.png` · **ใช้ทำอะไร:** ข้อความใหญ่ที่เด้งขึ้นกลางจอเมื่อผู้เล่นเลเวลอัป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Wide banner on a plain flat #FF00FF magenta background. The words "LEVEL UP!" in bold chunky cream-gold pixel lettering with a thick dark brown outline, a light top-left highlight and a warm shade on the lower edge of each letter, centered and filling about 70% of the width. A few small gold four-point stars float around the letters without touching them. Absolutely nothing behind the letters: no beam, no plaque, no glow, no shape. No magenta or pink in the lettering. No watermark, no border.
```
**ตรวจหลังได้ภาพ:** ตัวอักษรต้องสะกดว่า LEVEL UP! ถูกต้องและไม่มีอะไรอยู่หลังตัวหนังสือ ถ้าสะกดเพี้ยนหรือมีแสงหรือแผ่นรองให้สร้างใหม่

### 46. แบนเนอร์เลเวลอัป (ไทย)
**ไฟล์:** `ui_banner_level_up_th.png` · **ใช้ทำอะไร:** ข้อความเลเวลอัปภาษาไทยแบบเดียวกับฉบับอังกฤษ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Wide banner on a plain flat #FF00FF magenta background. The Thai word "เลเวลอัป!" spelled exactly like that, with every vowel and the mark above each letter clearly legible, in bold chunky cream-gold pixel lettering with a thick dark brown outline, a light top-left highlight and a warm lower shade, centered and filling about 65% of the width. A few small gold four-point stars float around the letters without touching them. Absolutely nothing behind the letters: no beam, no plaque, no glow, no shape. No magenta or pink in the lettering. No watermark, no border.
```
**ตรวจหลังได้ภาพ:** อ่านว่า เลเวลอัป! ครบทุกสระและวรรณยุกต์ ถ้าอักษรไทยเพี้ยนหรือสระหายให้สร้างใหม่ หรือเอาไปแก้ในโปรแกรมแต่งภาพ

### 47. กรอบไอเทมตามระดับความหายาก
**ไฟล์:** `ui_rarity_frames.png` · **ใช้ทำอะไร:** กรอบรอบไอคอนไอเทม แยกสีตามความหายาก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 5 square item frames in one row (5 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Carved dark wood frames with trim in rarity colours, left to right: silver, green, blue, gold, crimson red. Corner ornaments grow fancier with rarity: plain studs, leaves, crystals, crown-like flourishes, spikes with small flames. Each frame has a flat, empty, dark navy centre and plain straight edges, ready for 9-slice. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องมี 5 กรอบ เว้นระยะห่างกัน สีเรียงเงิน เขียว ฟ้า ทอง แดงเข้ม และตรงกลางเรียบไม่มีลวดลาย ถ้าติดกันหรือจำนวนไม่ครบให้สร้างใหม่

### 48. ริบบิ้นป้ายชื่อตามระดับความหายาก
**ไฟล์:** `ui_rarity_ribbons.png` · **ใช้ทำอะไร:** แผ่นป้ายรองชื่อไอเทมใต้การ์ดหรือกรอบ
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 5 small empty name ribbons in one row (5 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each ribbon is a wide plate with small folded swallowtail ends and a thin gold edge, with a flat, empty, lighter centre for a name. Colours left to right: silver-white, green, blue, gold, crimson red. Higher rarities get slightly richer gold edge details. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ริบบิ้นต้องว่างเปล่าไม่มีตัวอักษร ตรงกลางเรียบ และสีครบ 5 ระดับ ถ้ามีตัวอักษรโผล่มาให้สร้างใหม่

### 49. ปุ่มกระเป๋า 3 สถานะ
**ไฟล์:** `ui_bag_button.png` · **ใช้ทำอะไร:** ปุ่มเปิดกระเป๋าเก็บของบนจอเกม มีสถานะปกติ กดอยู่ และมีของใหม่
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 3 round buttons in one row (3 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each button is a round dark wood base with an aged gold rim, holding a bright tan leather backpack with a gold clasp. Left: normal. Middle: pressed, slightly darker and sunk down by a few pixels. Right: glowing new item, warm golden rim glow and tiny golden sparkles. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** 3 ปุ่มต้องขนาดเท่ากัน ปุ่มกดดูจมลงชัด ปุ่มเรืองแสงเป็นสีทองไม่ออกชมพู ถ้าแสงกลืนกับพื้นชมพูให้สร้างใหม่

### 50. กรอบหน้าต่างช่องเก็บของ
**ไฟล์:** `ui_inventory_panel.png` · **ใช้ทำอะไร:** พื้นหลังหน้าต่างกระเป๋า ใช้แบบ 9-slice
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. One single large empty inventory window frame, filling about 90% of the canvas, on a plain flat #FF00FF magenta background. Carved dark wood border with aged gold trim, decoration only on the four corners and a few spots along the edges, straight plain edges between them. The centre is a flat, empty, evenly coloured parchment inset with no pattern. At the top centre sits an empty gold-edged title plate, slightly overlapping the top border. No magenta or pink in the object. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ตรงกลางต้องเรียบ ไม่มีลาย และขอบระหว่างมุมต้องตรงเพื่อตัด 9-slice ได้ ถ้ามีช่องหรือลายในกระดาษให้สร้างใหม่

### 51. กรอบหน้าต่างตัวละคร
**ไฟล์:** `ui_character_sheet_panel.png` · **ใช้ทำอะไร:** หน้าต่างแสดงตัวละคร มีช่องสวมใส่ด้านซ้ายและพื้นที่ค่าสถานะด้านขวา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. One single large empty character-sheet window frame, filling about 90% of the canvas, on a plain flat #FF00FF magenta background. Carved dark wood border with aged gold trim, decoration only on corners and edges. On the left, three empty round equipment sockets stacked vertically, each with a gold rim and a dark empty inset. On the right, a large flat, empty parchment inset for stats. Everything inside is empty and unpatterned. No magenta or pink in the object. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องมีช่องกลม 3 ช่องฝั่งซ้ายและกระดาษเปล่าฝั่งขวา ถ้าจำนวนช่องไม่ใช่ 3 หรือมีตัวหนังสือให้สร้างใหม่

### 52. ไอคอนค่าสถานะ
**ไฟล์:** `ui_stat_icons.png` · **ใช้ทำอะไร:** ไอคอนเล็กแสดงค่าพลังโจมตี เลือด ป้องกัน ความเร็ว เวทมนตร์ และคริติคอล
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 6 small icons in one row (6 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Left to right: a steel sword, a deep red heart, a blue-and-gold shield, a brown winged boot, a purple orb with a bright star inside, and two crossed yellow-white sparks. Bold simple silhouettes with thick outlines, readable at small phone size. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** 6 ไอคอนต้องอ่านออกทันทีเมื่อย่อเล็ก และหัวใจต้องเป็นแดงเข้มไม่ใช่ชมพู ถ้าไอคอนซ้ำกันหรือดูไม่ออกให้สร้างใหม่

### 53. การ์ดชาร์มตามระดับความหายาก
**ไฟล์:** `ui_charm_card.png` · **ใช้ทำอะไร:** กรอบการ์ดแนวตั้งสำหรับเสนอชาร์มให้ผู้เล่นเลือก
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 5 empty vertical card frames in one row (5 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each card is dark wood with trim in a rarity colour, left to right: silver, green, blue, gold, crimson red. Each has an empty dark art window in the upper half and an empty parchment plate in the lower half, with richer corner ornaments at higher rarity. Flat empty centres. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** การ์ด 5 ใบต้องแนวตั้งเท่ากัน สีเรียงตามระดับ และช่องภาพกับช่องข้อความว่างเปล่า ถ้าการ์ดติดกันหรือมีข้อความให้สร้างใหม่

### 54. ตราระดับความยาก
**ไฟล์:** `ui_difficulty_emblems.png` · **ใช้ทำอะไร:** สัญลักษณ์ประจำระดับความยาก Normal, Hard, Hell
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 3 emblems in one row (3 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each emblem is a six-sided die shown at a slight angle. Left: a warm bronze die with simple pips. Middle: a polished steel die with two curved horns on top. Right: a burning crimson die with a grinning skull on its face and small flames rising from it. Threat grows left to right. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ลูกเต๋าต้องเห็นความต่างชัดทั้ง 3 ระดับ (ทองแดง เหล็กมีเขา กะโหลกแดงมีไฟ) ถ้าหน้าตาคล้ายกันเกินไปให้สร้างใหม่

### 55. เหรียญเศษกระดูก (Bone Chip)
**ไฟล์:** `ui_bone_chip.png` · **ใช้ทำอะไร:** ไอคอนสกุลเงิน Bone Chip ในสามขนาด ใช้ตามจำนวนที่มี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 3 sprites in one row (3 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale rules, same baseline. Each sprite shows carved ivory bone die-fragment tokens with small carved pips and chipped edges. Left: a single token. Middle: a small pile of about five tokens. Right: a big heaped pile of about fifteen tokens. Warm cream ivory with soft brown shading. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเห็นขนาดเพิ่มจากชิ้นเดียว กองเล็ก กองใหญ่ชัดเจน และเป็นสีงาช้างไม่ออกชมพู ถ้ากองไม่ต่างกันให้สร้างใหม่

### 56. ป้ายบอกทิศลม
**ไฟล์:** `ui_wind_indicator.png` · **ใช้ทำอะไร:** ป้ายบอกทิศลมบนสนาม สองสถานะ ขวาสีเขียวน้ำเงิน ซ้ายสีม่วง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 2 round badges in one row (2 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each badge is a brass weather-vane medallion with a dark wood centre and a bold arrow. Left badge: the arrow points right, glowing teal. Right badge: the arrow points left, glowing violet. Simple, readable at small phone size. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ลูกศรซ้ายต้องชี้ขวาสีเขียวน้ำเงิน และอันขวาชี้ซ้ายสีม่วง ถ้าทิศหรือสีสลับกันให้สร้างใหม่ และสีม่วงต้องไม่เป็นชมพู

### 57. ปุ่มกลมขนาดเล็ก
**ไฟล์:** `ui_buttons_small.png` · **ใช้ทำอะไร:** ปุ่มไอคอนกลมสำหรับสุ่มใหม่ บังคับเต๋า ขยับซ้าย ขยับขวา เร่งความเร็ว และปิด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A sheet of exactly 6 round icon buttons in one row (6 columns, 1 row) on a plain flat #FF00FF magenta background, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline. Each button is a dark wood disc with an aged gold rim and a parchment-cream symbol. Left to right: two circular reroll arrows, a clenched fist over a small die, a left arrow, a right arrow, a double forward chevron for speed up, and a close mark drawn as two crossed bars. No magenta or pink in the objects. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** สัญลักษณ์ต้องเป็นรูปล้วน ไม่มีตัวเลข x2 หรือตัวหนังสือ และปุ่มปิดต้องเป็นไม้กากบาทสองแท่ง ถ้ามีตัวอักษรให้สร้างใหม่

### 58. ไทล์กังหันบอกลม
**ไฟล์:** `tile_wind_vane.png` · **ใช้ทำอะไร:** ไทล์พิเศษบนกระดานที่เป็นจุดลมของสนาม
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A single square board tile icon in a top-down view with a slight bevel, filling about 85% of a square canvas, on a plain flat #FF00FF magenta background. A round grey stone base sits on the tile, with a brass weather vane rising from it, its arrow crossbar and a small teal pennant fluttering, and a soft cast shadow toward the bottom right. Warm storybook stone tile style with mossy details. No magenta or pink in the object. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** ต้องเป็นภาพเดี่ยวเห็นกังหันทองเหลืองกับธงสีเขียวน้ำเงินบนฐานหินชัดเจน และสไตล์เข้ากับไทล์อื่น ถ้ามีหลายชิ้นหรือมีตัวอักษรให้สร้างใหม่

## F. บอสใหม่และแมพถนนสายลมกรรโชก

## หมายเหตุออกแบบ: บอสใหญ่ด่านที่ 2 (Gale Road)

- **บอส `storm_tyrant`:** **Storm Tyrant / จอมทรราชพายุ** เป็นแม่ทัพเกราะยักษ์สูงตระหง่านที่หลอมรวมกับพายุหมุนมีชีวิต ท่อนล่างเป็นลำพายุหมุนแทนขา
- **ภาพลักษณ์:** เกราะเหล็กน้ำเงินกรมท่าหมุดทองเหลือง หมวกมีเขาโค้ง ตาสีฟ้าเรืองแสง ผ้าคลุมขาดวิ่นเป็นเมฆ และถือ "Gale Cleaver" ดาบใหญ่หยักรูปสายฟ้า ซิลูเอตต์จึงเป็นเขาสองข้างกับดาบสายฟ้าเหนือพายุหมุน มีสีเหลืองสายฟ้าเป็นจุดเด่น
- **ร่าง 1:** แม่ทัพเกราะเต็มยศ นิ่งและกดดัน โจมตีด้วยดาบเป็นหลัก
- **ร่าง 2 (HP ต่ำกว่า 50%):** เกราะร้าวมีแสงขาว-ฟ้าทะลัก หมวกแยกออกเผยใบหน้าเป็นตาพายุหมุน มีแขนลมเพิ่มอีก 2 ข้าง และมีเศษหินกับลูกเต๋าลอยวนรอบตัว ตัวใหญ่และดุกว่าเดิม
- **สกิล 1 (ท่าเตรียมตัวที่เห็นล่วงหน้า):** **Thunder Cleave / ฟาดอัสนี** ชูดาบเตรียมพลัง 1 เทิร์น มีเส้นเล็งขึ้นที่ฮีโร่เป้าหมาย เทิร์นถัดไปฟาดแรง x3 ป้องกันหรือหลบได้ด้วยเต๋าแต้มสูงเท่านั้น
- **สกิล 2 (ธีมลม/ลูกเต๋า):** **Gambler's Gust / ลมพลิกเต๋า** หลังฮีโร่ทอยเต๋า บอสเป่าลมให้ทุกลูกเปลี่ยนแต้ม +1 หรือ -1 แบบสุ่ม ทุกแต้มที่ถูกลดจะถูกเก็บไว้เป็นโบนัสดาเมจของการโจมตีครั้งถัดไปของบอส
- **สกิล 3 (ท่าไม้ตายร่าง 2):** **Eye of the Storm / ดวงตาพายุ** ปล่อยพายุหมุนยักษ์ใส่ฮีโร่ทั้งทีม ทุกคนโดนดาเมจ และเต๋าที่แต้มต่ำสุดของแต่ละคนถูกกดเหลือ 1 ใช้ได้ทุก 3 เทิร์น พร้อมเรียกมินเนียนพายุ 2 ตัว


### 59. บอส Storm Tyrant ร่าง 1 (ชีต A)
**ไฟล์:** `boss_storm_tyrant_a.png` · **ใช้ทำอะไร:** สไปรต์บอสร่างแรกครบ 4 ท่า (นิ่ง โจมตี โดนตี เตรียมท่าฟาดอัสนี)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sprite sheet on flat #FF00FF magenta: the Storm Tyrant, towering armoured warlord in slate-blue plate, brass rivets, horned helm, glowing cyan eyes, tattered cloak, hurricane funnel for legs, huge jagged lightning-bolt greatsword. 4 sprites in 1 row, 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, facing LEFT: idle, attack with forward slash, hurt recoiling, wind-up with sword raised overhead crackling yellow lightning. Fills most of cell height. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าบอสหันซ้ายทั้ง 4 ท่า ขนาดเท่ากัน ปลายพายุหมุนอยู่เส้นฐานเดียวกัน ดาบไม่ล้ำช่องข้างเคียง และไม่มีสีชมพู/ม่วงติดตัว ถ้าไม่ผ่านให้สร้างใหม่

### 60. บอส Storm Tyrant (ชีต B)
**ไฟล์:** `boss_storm_tyrant_b.png` · **ใช้ทำอะไร:** ท่าร่ายสกิลของร่าง 1 และสไปรต์ร่าง 2 (นิ่ง โจมตี ไม้ตาย)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sprite sheet on flat #FF00FF magenta: the Storm Tyrant, towering armoured warlord, horned helm, glowing cyan eyes, lightning-bolt greatsword, hurricane funnel for legs. 4 sprites in 1 row, 4 columns, evenly spaced, each fully inside its own cell, not touching, same scale, same baseline, facing LEFT. Sprite 1: phase 1 slate-blue armour, casting, ring of wind and floating dice debris. Sprites 2-4: phase 2, larger, armour cracked with white-blue light, helm split open on a hurricane-eye face, extra wind arms: idle, attack, ultimate with arms spread. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าช่อง 1 ยังเป็นร่าง 1 และช่อง 2-4 ดูต่างชัดเจนว่าเป็นร่าง 2 ที่ใหญ่และดุกว่า ถ้าหน้าตาหรือสีเกราะไม่ตรงกับชีต A ให้สร้างใหม่

### 61. ภาพบอสตอนเปิดตัว
**ไฟล์:** `boss_storm_tyrant_portrait.png` · **ใช้ทำอะไร:** ภาพครึ่งตัวบอสสำหรับ splash ตอนบอสปรากฏตัว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Menacing bust portrait on flat #FF00FF magenta, square 1024x1024: the Storm Tyrant, final boss, three-quarter view facing left, horned slate-blue helm with brass rivets, glowing cyan eyes in a dark visor, scarred armoured shoulders, tattered storm cloak, a spiralling grey hurricane where the chest ends, crackling yellow lightning, the jagged lightning-bolt greatsword blade rising at the edge. Fierce, dramatic, readable silhouette, centered with margin, no pink in the figure. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าหน้า/หมวกอ่านออกชัด ตาเรืองเด่น และตัวละครอยู่กลางภาพไม่ชนขอบ ถ้าตัดขอบหรือพื้นหลังไม่ใช่ magenta เรียบให้สร้างใหม่

### 62. เอฟเฟกต์พายุสกิลเด่น
**ไฟล์:** `fx_storm_tyrant_special.png` · **ใช้ทำอะไร:** แอนิเมชันสกิลพายุของบอส (เล่นบนตัวฮีโร่เป้าหมายแบบ additive)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Special attack effect sheet on pure black #000000 background, drawn bright for additive blending: a tempest strike. 6 frames in 2 rows by 3 columns, evenly spaced, each fully inside its own cell, not touching, same scale, centered. Frame 1 gathering wind swirl, 2 small funnel forms, 3 growing cyan-white tornado laced with yellow lightning, 4 full-size tornado with forked bolts and flying debris, 5 funnel tearing apart, 6 fading wisps and sparks. No solid dark shapes, no pink. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าพื้นหลังดำสนิท 6 เฟรมแยกกันชัด และเห็นลำดับการขยายแล้วสลายต่อเนื่อง ถ้ามีเงาทึบหรือเฟรมซ้อนกันให้สร้างใหม่

### 63. มินเนียนพายุ
**ไฟล์:** `monster_gale_minions.png` · **ใช้ทำอะไร:** สไปรต์ลูกกระจ๊อกที่สู้ข้างบอส (ก้อนพายุกับสไปรต์สายฟ้า) ตัวละ 2 ท่า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Monster sprite sheet on flat #FF00FF magenta: two small storm minions. 4 sprites in 1 row, 4 columns, evenly spaced, each fully inside its own cell, not touching, same baseline, all facing LEFT. Sprite 1: living squall, a round grey-blue storm cloud with angry eyes and curling wind tails, idle. Sprite 2: the squall attacking, lunging forward with a gust burst. Sprite 3: lightning sprite, a tiny yellow-white spark imp with jagged limbs, idle. Sprite 4: the lightning sprite attacking, bolt thrown ahead. Each fills about 60% of cell height. No pink. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าได้ 2 ตัวละ 2 ท่า หันซ้ายทั้งหมด ตัวเล็กกว่าบอสชัดเจน และท่านิ่งกับท่าโจมตีของตัวเดียวกันหน้าตาตรงกัน

### 64. ฉากหลัง Gale Road ช่วง 1
**ไฟล์:** `bg_gale_act1.png` · **ใช้ทำอะไร:** ฉากต่อสู้ช่วงแรก กลางวันแดดสดใสบนถนนหน้าผา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full painted battle background, 1920x1080, no characters: a sunny windswept cliffside trade road, bright blue sky with streaky clouds, distant misty mountains, rope bridges spanning chasms, rows of colourful prayer flags fluttering, tufts of golden grass, weathered wooden signposts. A flat, level, uncluttered walkable ground band of packed earth and flagstones runs across the whole lower third, clearly separated from the scenery. Warm, inviting mood. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าแถบพื้นล่างเรียบต่อเนื่องเต็มความกว้างและไม่มีตัวละครหรือของกีดขวาง ถ้าพื้นขรุขระหรือมีของรกให้สร้างใหม่

### 65. ฉากหลัง Gale Road ช่วง 2
**ไฟล์:** `bg_gale_act2.png` · **ใช้ทำอะไร:** ฉากต่อสู้ช่วงกลาง พลบค่ำและเมฆพายุกำลังเคลื่อนเข้ามา
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full painted battle background, 1920x1080, no characters: the same windswept cliffside trade road at dusk, orange and violet sky, huge dark storm clouds rolling in from the right, faint lightning on the horizon, rope bridges swaying, prayer flags whipping hard in the wind, dry grass bent flat. A flat, level, uncluttered walkable ground band of packed earth and flagstones runs across the whole lower third. Tense, ominous mood. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าอารมณ์ภาพเป็นพลบค่ำมีพายุกำลังมา ต่างจากภาพช่วง 1 ชัด และแถบพื้นล่างยังเรียบพอให้วางตัวละคร

### 66. ฉากหลัง Gale Road ช่วง 3
**ไฟล์:** `bg_gale_act3.png` · **ใช้ทำอะไร:** ฉากต่อสู้ช่วงท้าย กลางคืน ฝนตก มีหอสังเกตการณ์พัง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full painted battle background, 1920x1080, no characters: the cliffside trade road at night in heavy rain, a ruined stone watchtower on a distant cliff, warm orange paper lanterns swaying on posts, torn prayer flags, dark blue-black sky with slanting rain streaks and a faint lightning flash. A flat, level, uncluttered walkable ground band of wet flagstones with subtle puddle reflections runs across the whole lower third. Moody but readable. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่ามืดแต่ยังเห็นพื้นและตัวละครชัด โคมไฟเป็นจุดสว่างอบอุ่น และพื้นล่างเรียบไม่มีน้ำขังก้อนใหญ่ที่รบกวนการวางตัวละคร

### 67. ฉากหลังบอส ตาพายุ
**ไฟล์:** `bg_gale_final.png` · **ใช้ทำอะไร:** ฉากสู้กับ Storm Tyrant กลางตาพายุเหนือลานหิน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Full painted boss battle background, 1920x1080, no characters: the eye of a giant storm above a cliff arena, towering walls of dark swirling clouds forming a circle around a calm opening, a shaft of pale golden light falling from above, lightning flickering inside the cloud walls, broken stone pillars and floating rock fragments at the sides. A flat, level, cracked stone arena floor spans the whole lower third. Epic, dramatic mood. No text, no letters, no numbers, no watermark, no border, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าเห็นรูปตาพายุเป็นวงกลมกลางภาพ ดูยิ่งใหญ่กว่า 3 ฉากแรก และพื้นลานเรียบเต็มแถบล่าง ถ้าเสาหินรกจนบังพื้นให้สร้างใหม่

### 68. กรอบกระดาน Gale Road
**ไฟล์:** `board_frame_gale.png` · **ใช้ทำอะไร:** กรอบรอบกระดานเกมของด่าน Gale Road (วางกระดานซ้อนตรงกลางที่ว่าง)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Square board frame seen top-down, 1024x1024: a rope-and-plank border about 120 px thick on all four sides, weathered wooden planks bound with thick twisted rope, carved wind-swirl motifs, brass corner caps shaped like wind vanes, small tied cloth tassels. The centre is a perfectly empty, flat, dark slate-blue square with no pattern or objects. Symmetrical, even thickness on every side. No text, no letters, no numbers, no watermark, no border outside the frame, no UI frame.
```
**ตรวจหลังได้ภาพ:** เช็กว่าขอบหนาประมาณ 120 px เท่ากันทั้งสี่ด้าน ตรงกลางโล่งและมืดสนิทไม่มีลาย ถ้าขอบเบี้ยวหรือกลางภาพมีของให้สร้างใหม่
