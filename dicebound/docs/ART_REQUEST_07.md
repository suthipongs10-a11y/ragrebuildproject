# คำสั่งสร้างภาพชุดที่ 07 — Spire เพิ่มเติม (41 ภาพ)

ชุดนี้คือภาพที่โหมดหอคอยยังขาด: ไอเทม กรอบช่อง หีบ เอฟเฟกต์ดรอป ไอคอน HUD, แถบโอเวอร์ไดรฟ์, ไอคอนข้อแลกเปลี่ยน/เหตุการณ์, โลโก้ ฉากชนะ/แพ้ ภาพปก itch.io และท่าเดินของฮีโร่/มอน

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางใน ChatGPT image generator แล้วแนบภาพอ้างอิงสไตล์ `raw/00_style_anchor.png` (ทุกข้อ รวมถึงฮีโร่ ตามที่ชุด 06 ทำ) ข้อ 16–41 (ท่าเดิน) ต้องแนบชีตเดิมของตัวนั้นเป็นภาพอ้างอิงที่สองด้วย ระบุไว้ในแต่ละข้อ

**บันทึกไฟล์ที่:** `raw/07_spire_extra/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ (ไม่งั้นสคริปต์ asset จับคู่ไม่เจอ)

**ลำดับความสำคัญ:** 1 = ฟีเจอร์ที่มีในเกมแล้วต้องใช้ · 2 = ทำให้โหมดดูเสร็จสมบูรณ์ · 3 = ไม่จำเป็น ข้ามได้ (ท่าเดินมอน)

## ตารางสรุป

| ข้อ | ลำดับ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง |
|---|---|---|---|---|---|
| 1 | 1 | ไอคอนไอเทมหอคอย — ระดับ Common (8 ชิ้น) | `icons_spire_items_common.png` | 1024x1024 | alpha |
| 2 | 1 | ไอคอนไอเทมหอคอย — ระดับ Rare (8 ชิ้น) | `icons_spire_items_rare.png` | 1024x1024 | alpha |
| 3 | 1 | ไอคอนไอเทมหอคอย — ระดับ Legendary (6 ชิ้น) | `icons_spire_items_legendary.png` | 1024x1024 | alpha |
| 4 | 1 | กรอบช่องไอเทม 4 ระดับ (ว่าง / common / rare / legendary) | `ui_item_frames.png` | 1536x1024 | alpha |
| 5 | 1 | หีบสมบัติ (ปิด / เปิด) | `ui_loot_chest.png` | 1536x1024 | alpha |
| 6 | 1 | เอฟเฟกต์: ไอเทมดรอป (6 เฟรม) | `fx_loot_drop.png` | 1536x1024 | black |
| 7 | 1 | เอฟเฟกต์: สวมใส่ไอเทม (6 เฟรม) | `fx_item_equip.png` | 1536x1024 | black |
| 8 | 1 | ไอคอน HUD โหมดหอคอย (6 ชิ้น) | `icons_spire_hud.png` | 1024x1024 | alpha |
| 9 | 2 | แถบโอเวอร์ไดรฟ์ (กรอบ + แถบเติม) | `ui_overdrive_bar.png` | 1536x1024 | alpha |
| 10 | 2 | ไอคอนข้อแลกเปลี่ยนก่อนบอส (3 ชิ้น) | `icons_spire_bargains.png` | 1536x1024 | alpha |
| 11 | 2 | ไอคอนเหตุการณ์สุ่ม (6 ชิ้น) | `icons_spire_events.png` | 1024x1024 | alpha |
| 12 | 2 | โลโก้โหมดหอคอย (ไม่มีตัวอักษร) | `ui_spire_logo.png` | 1024x1024 | alpha |
| 13 | 2 | ฉากชนะ: ยอดหอคอยรุ่งอรุณ | `ui_spire_victory.png` | 1536x1024 | scene |
| 14 | 2 | ฉากแพ้: ตีนหอคอยมืดมิด | `ui_spire_defeat.png` | 1536x1024 | scene |
| 15 | 2 | ภาพปกหน้าร้าน itch.io | `store_itch_cover.png` | 1536x1024 | scene |
| 16 | 2 | [หอคอย ฮีโร่] นักดาบ — ท่าเดิน 2 เฟรม | `char_warrior_t1_walk.png` | 1536x1024 | alpha |
| 17 | 2 | [หอคอย ฮีโร่] อัศวิน — ท่าเดิน 2 เฟรม | `char_knight_t1_walk.png` | 1536x1024 | alpha |
| 18 | 2 | [หอคอย ฮีโร่] นักธนู — ท่าเดิน 2 เฟรม | `char_archer_t1_walk.png` | 1536x1024 | alpha |
| 19 | 2 | [หอคอย ฮีโร่] จอมเวท — ท่าเดิน 2 เฟรม | `char_mage_t1_walk.png` | 1536x1024 | alpha |
| 20 | 2 | [หอคอย ฮีโร่] นักบวช — ท่าเดิน 2 เฟรม | `char_cleric_t1_walk.png` | 1536x1024 | alpha |
| 21 | 2 | [หอคอย ฮีโร่] จอมเล่ห์ — ท่าเดิน 2 เฟรม | `char_trickster_walk.png` | 1536x1024 | alpha |
| 22 | 2 | [หอคอย ฮีโร่] กวีพเนจร — ท่าเดิน 2 เฟรม | `char_bard_walk.png` | 1536x1024 | alpha |
| 23 | 2 | [หอคอย ฮีโร่] นักเล่นแร่แปรธาตุ — ท่าเดิน 2 เฟรม | `char_alchemist_walk.png` | 1536x1024 | alpha |
| 24 | 3 | [ทางเลือก] หนูสุสาน — ท่าเดิน 2 เฟรม | `mon_tomb_rat_walk.png` | 1536x1024 | alpha |
| 25 | 3 | [ทางเลือก] นักพนันกระดูก — ท่าเดิน 2 เฟรม | `mon_bone_gambler_walk.png` | 1536x1024 | alpha |
| 26 | 3 | [ทางเลือก] มิมิกลูกเต๋า — ท่าเดิน 2 เฟรม | `mon_dice_mimic_walk.png` | 1536x1024 | alpha |
| 27 | 3 | [ทางเลือก] วิญญาณเทียน — ท่าลอยตัว 2 เฟรม (walk) | `mon_candle_wraith_walk.png` | 1536x1024 | alpha |
| 28 | 3 | [ทางเลือก] ยามฟันเฟือง — ท่าเดิน 2 เฟรม | `mon_gear_sentinel_walk.png` | 1536x1024 | alpha |
| 29 | 3 | [ทางเลือก] โกเลมเหรียญ — ท่าเดิน 2 เฟรม | `mon_coin_golem_walk.png` | 1536x1024 | alpha |
| 30 | 3 | [ทางเลือก] แมงมุมนาฬิกา — ท่าเดิน 2 เฟรม | `mon_clock_spider_walk.png` | 1536x1024 | alpha |
| 31 | 3 | [ทางเลือก] ช่างระเบิด — ท่าเดิน 2 เฟรม | `mon_tinker_bomber_walk.png` | 1536x1024 | alpha |
| 32 | 3 | [ทางเลือก] ฮาร์ปี้พายุ — ท่าลอยตัว 2 เฟรม (walk) | `mon_storm_harpy_walk.png` | 1536x1024 | alpha |
| 33 | 3 | [ทางเลือก] ดวงตาพยากรณ์ — ท่าลอยตัว 2 เฟรม (walk) | `mon_oracle_eye_walk.png` | 1536x1024 | alpha |
| 34 | 3 | [ทางเลือก] อัศวินเมฆ — ท่าเดิน 2 เฟรม | `mon_cloud_knight_walk.png` | 1536x1024 | alpha |
| 35 | 3 | [ทางเลือก] ภูตดาว — ท่าลอยตัว 2 เฟรม (walk) | `mon_star_wisp_walk.png` | 1536x1024 | alpha |
| 36 | 3 | [ทางเลือก] เจ้ามือบ่อน — ท่าเดิน 2 เฟรม | `elite_pit_boss_walk.png` | 1536x1024 | alpha |
| 37 | 3 | [ทางเลือก] ผู้คุมฟันเฟือง — ท่าเดิน 2 เฟรม | `elite_cog_warden_walk.png` | 1536x1024 | alpha |
| 38 | 3 | [ทางเลือก] เทวทูตเจ้ามือ — ท่าลอยตัว 2 เฟรม (walk) | `elite_seraph_dealer_walk.png` | 1536x1024 | alpha |
| 39 | 3 | [ทางเลือก] บารอนสเนคอายส์ — ท่าเดิน 2 เฟรม | `boss_baron_snake_eyes_walk.png` | 1536x1024 | alpha |
| 40 | 3 | [ทางเลือก] จักรกลมหึมา — ท่าเดิน 2 เฟรม | `boss_grand_mechanism_walk.png` | 1536x1024 | alpha |
| 41 | 3 | [ทางเลือก] ฟอร์ทูน่า เจ้ามือคนสุดท้าย — ท่าลอยตัว 2 เฟรม (walk) | `boss_fortuna_walk.png` | 1536x1024 | alpha |

## ลำดับความสำคัญ 1 (จำเป็น)

### 1. ไอคอนไอเทมหอคอย — ระดับ Common (8 ชิ้น)

Save as: `icons_spire_items_common.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Eight modest fantasy item icons in a 4x2 grid with wide empty gaps, each a single object, no badges, no letters.
Row 1: (1) a single bone-white die with a tiny grey lead weight plugged into one face, (2) a grey sharpening stone with scratch marks and a few tiny spark pixels, (3) an iron knuckle-duster, (4) a small round oak shield with an iron boss in the centre.
Row 2: (5) a string of wooden prayer beads with a small gold charm, (6) a single jester's bell hanging from a ribbon, (7) a glass jar holding a few gold coins, (8) a small brass sand timer.
Common items look plain and modest: wood, iron and bone, muted colours. Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```

### 2. ไอคอนไอเทมหอคอย — ระดับ Rare (8 ชิ้น)

Save as: `icons_spire_items_rare.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Eight finer fantasy item icons in a 4x2 grid with wide empty gaps, each a single object, no badges, no letters.
Row 1: (1) a coiled green snake amulet with a red gem for an eye, (2) a silver ring engraved with glowing blue runes, (3) a small clay pot of red war paint with a brush, (4) a square steel talisman showing six pips.
Row 2: (5) a conductor's baton with a gold tip and a musical sparkle, (6) a leather holster holding a pair of dice, (7) a golden gauntlet glove, (8) a large gold coin with a four-leaf clover.
Rare items use finer materials (polished steel, silver, gold trim) with blue and silver accents. Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```

### 3. ไอคอนไอเทมหอคอย — ระดับ Legendary (6 ชิ้น)

Save as: `icons_spire_items_legendary.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Six rich legendary fantasy item icons in a 3x2 grid with wide empty gaps, each a single object, no badges, no letters.
Row 1: (1) an ornate golden die wearing a tiny crown, (2) a radiant gold star-shaped seal, (3) a flaming orange-gold feather.
Row 2: (4) a golden crown whose five points are playing cards, (5) a small sunburst lantern, (6) a purple-and-gold heraldic crest with a dealer's chip.
Legendary items are made of gold and jewels, with clearly richer and more elaborate silhouettes than ordinary items. Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```

### 4. กรอบช่องไอเทม 4 ระดับ (ว่าง / common / rare / legendary)

Save as: `ui_item_frames.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Four square item slot frames in a single row, seen straight on, each with a hollow dark centre so an icon can sit inside. NO icons inside, the centre of every frame is empty dark and flat.
Left to right: (1) empty slot: a dark recessed socket with a thin plain rim, (2) common: a bone-grey rim, (3) rare: a blue steel rim with small rivets, (4) legendary: an ornate gold rim with corner jewels.
All four frames are exactly the same size and shape. Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, cells left to right in the order listed.
- Every cell is the SAME size and every object sits centred in its cell on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between cells. No object, sparkle or particle may touch or overlap a neighbour.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 5. หีบสมบัติ (ปิด / เปิด)

Save as: `ui_loot_chest.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Two views of the same treasure chest in a single row, same size and same angle (front view, slightly from above).
Left: the chest closed, wooden with iron bands and a gold lock.
Right: the same chest open, bright gold light pouring out of it, a few ivory dice spilling over the front edge onto the floor.
Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, cells left to right in the order listed.
- Every cell is the SAME size and every object sits centred in its cell on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between cells. No object, sparkle or particle may touch or overlap a neighbour.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 6. เอฟเฟกต์: ไอเทมดรอป (6 เฟรม)

Save as: `fx_loot_drop.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect animation, 6 frames: a pillar of light drops down and glows, sparkles rise up along it and the pillar fades away. Use ONLY near-white and very pale gold, no other hue, because the game tints it per rarity.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of frames, left to right, showing the effect from start to finish.
- Each frame is centred in its own equal slice of the canvas; nothing may cross into a neighbouring slice. Leave black space between frames.
- Bright, crisp pixel shapes; the last frame is almost faded out.
```

### 7. เอฟเฟกต์: สวมใส่ไอเทม (6 เฟรม)

Save as: `fx_item_equip.png` · canvas 1536x1024 · background: black
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art visual effect animation, 6 frames: a ring of sparkles closes in towards the centre, then bursts outward in a small flash and fades.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Pure black background (#000000), no other background elements. The game draws this with additive blending, so black = invisible.
- One single horizontal row of frames, left to right, showing the effect from start to finish.
- Each frame is centred in its own equal slice of the canvas; nothing may cross into a neighbouring slice. Leave black space between frames.
- Bright, crisp pixel shapes; the last frame is almost faded out.
```

### 8. ไอคอน HUD โหมดหอคอย (6 ชิ้น)

Save as: `icons_spire_hud.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Six small game HUD icons in a 3x2 grid with wide empty gaps, each a single bold simple object that stays readable when tiny, no badges, no letters.
Row 1: (1) a red heart (lives), (2) a small stack of gold coins, (3) a flame-trailed arrow pointing up and to the right (momentum).
Row 2: (4) a team shield, (5) a lightning bolt inside a die outline (overdrive), (6) a small tower with a flag on top (floor).
Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```


## ลำดับความสำคัญ 2 (ทำให้โหมดดูครบ)

### 9. แถบโอเวอร์ไดรฟ์ (กรอบ + แถบเติม)

Save as: `ui_overdrive_bar.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Two horizontal meter pieces, each very long and thin (about 12 times wider than tall), stacked vertically.
Top: an EMPTY meter frame, ornate brass with small rivets and gold end caps, a dark hollow recessed inside.
Bottom: the matching FILL strip of exactly the same length and thickness, solid bright electric purple with gold highlights, plain and flat so the game can crop it to any percentage.
Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- Two cells stacked vertically: the frame in the top half, the fill strip in the bottom half.
- Both are exactly the SAME length and thickness, left-aligned at the same horizontal position, horizontal and perfectly straight.
- Leave a clear empty gap of at least 120 pixels between the two cells. Nothing may touch or overlap.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 10. ไอคอนข้อแลกเปลี่ยนก่อนบอส (3 ชิ้น)

Save as: `icons_spire_bargains.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Three sinister bargain icons in a single row with wide empty gaps, each a single object, no badges, no letters.
Left to right: (1) iron_hide: a thick scarred beast hide studded with iron plates and rivets, (2) no_mercy: a blood-red parchment contract pierced by a black dagger, (3) cold_dice: a pale die frozen inside a block of cracked blue ice.
Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, cells left to right in the order listed.
- Every cell is the SAME size and every object sits centred in its cell on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between cells. No object, sparkle or particle may touch or overlap a neighbour.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 11. ไอคอนเหตุการณ์สุ่ม (6 ชิ้น)

Save as: `icons_spire_events.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Six event icons in a 3x2 grid with wide empty gaps, each a single clear object, no badges, no letters.
Row 1: (1) lost_purse: a small drawstring coin purse spilling two coins, (2) quiet_alcove: a lit candle on a small stone ledge, (3) old_master: an old open book with a ribbon bookmark.
Row 2: (4) loose_floor: a cracked floor tile breaking apart over a dark hole, (5) card_sharp: a playing card ace with a second card hidden behind it, (6) devils_gift: a black gift box with a red ribbon and a tiny pair of horns on the bow.
Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```

### 12. โลโก้โหมดหอคอย (ไม่มีตัวอักษร)

Save as: `ui_spire_logo.png` · canvas 1024x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art title emblem: a tall crooked casino tower with a lopsided spire, glowing arched windows and a wheel of fortune near the top, several giant dice stuck into and floating around the tower, gold and deep purple. Centred, compact, symmetrical enough to work as a logo. NO letters and NO text anywhere (the game draws the words). Use the SAME crisp chunky-pixel style as the other sheets, not a smooth painting.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Fully transparent background (real alpha).
```

### 13. ฉากชนะ: ยอดหอคอยรุ่งอรุณ

Save as: `ui_spire_victory.png` · canvas 1536x1024 · background: scene
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art victory scene, wide landscape: sunrise above a sea of clouds at the very top of the tower, warm gold and orange light, an empty ornate dealer's throne on a stone platform in the centre, golden dice scattered across the floor. No characters, no creatures, no text. Leave the lower fifth calm and uncluttered.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Full scene, no transparency, no text.
```

### 14. ฉากแพ้: ตีนหอคอยมืดมิด

Save as: `ui_spire_defeat.png` · canvas 1536x1024 · background: scene
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art defeat scene, wide landscape: the dark foot of the tower, cold dark-purple stone, a single cracked ivory die lying on the floor in the centre lit by one spotlight from above, everything else sunk in shadow. No characters, no creatures, no text. Leave the lower fifth calm and uncluttered.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Full scene, no transparency, no text.
```

### 15. ภาพปกหน้าร้าน itch.io

Save as: `store_itch_cover.png` · canvas 1536x1024 · background: scene
Attach `raw/00_style_anchor.png` as the style reference.

```
Pixel art promotional cover illustration: a tall crooked casino tower in the centre rising into the sky, three small heroes seen from behind in the foreground looking up at it, giant dice floating in the sky, dramatic dusk colours. Leave the upper third of the image mostly empty sky for a title. Keep every important element inside the central 80 percent of the width, because the sides will be cropped. NO text, NO letters, NO logo.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.
Full scene, no transparency, no text.
```

### 16. [หอคอย ฮีโร่] นักดาบ — ท่าเดิน 2 เฟรม

Save as: `char_warrior_t1_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_warrior_t1_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a young swordsman with spiky brown hair, a red scarf and a short red cape, a light steel pauldron on one shoulder, brown leather armour with a gold-buckled belt, silver knee guards, brown boots, a short steel sword with a gold crossguard and a round wooden shield with an iron boss.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 17. [หอคอย ฮีโร่] อัศวิน — ท่าเดิน 2 เฟรม

Save as: `char_knight_t1_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_knight_t1_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a stocky knight in full lilac-silver plate armour, a closed visor helmet with a long red plume, a flowing red cape, a red heater shield with a gold cross, a steel sword with a gold crossguard.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 18. [หอคอย ฮีโร่] นักธนู — ท่าเดิน 2 เฟรม

Save as: `char_archer_t1_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_archer_t1_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a young elf archer with pointed ears and a brown ponytail, a green hood with a gold stripe, a green cloak, a small silver shoulder guard, a brown leather vest, belt and boots, a wooden longbow and a quiver of white-fletched arrows on the back.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 19. [หอคอย ฮีโร่] จอมเวท — ท่าเดิน 2 เฟรม

Save as: `char_mage_t1_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_mage_t1_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a young mage with long wavy purple hair, a large purple witch hat with a brown band, a silver buckle and a gold-trimmed brim, a purple robe with gold trim, a small brown satchel on the belt, brown boots, a gnarled wooden staff topped with a glowing magenta orb.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 20. [หอคอย ฮีโร่] นักบวช — ท่าเดิน 2 เฟรม

Save as: `char_cleric_t1_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/01_characters/char_cleric_t1_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a young cleric with wavy red hair, a white hood with a green cross and green-gold trim, a white-and-green robe with a green cross tabard, a green cape with a gold edge, a brown satchel, brown gloves and boots, a golden staff topped with a cross.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 21. [หอคอย ฮีโร่] จอมเล่ห์ — ท่าเดิน 2 เฟรม

Save as: `char_trickster_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/char_trickster_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a nimble young rogue in a patched teal hooded cloak and fingerless gloves, a pair of daggers, a loaded die on a cord around the neck, cocky smirk.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 22. [หอคอย ฮีโร่] กวีพเนจร — ท่าเดิน 2 เฟรม

Save as: `char_bard_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/char_bard_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a cheerful travelling bard in a plumed purple hat and gold-trimmed coat, playing a lute, a string of small bells on the belt.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 23. [หอคอย ฮีโร่] นักเล่นแร่แปรธาตุ — ท่าเดิน 2 เฟรม

Save as: `char_alchemist_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/char_alchemist_sheet.png` as a second reference (this hero's existing sheet): copy its costume, colours and proportions exactly.

```
Pixel art sprite sheet of the SAME chibi hero (about 2.5 heads tall) as in the second attached reference sheet, with exactly the same size, costume, colours and proportions: a small bespectacled alchemist in a long mustard-yellow coat with many pockets, round brass goggles pushed up on the forehead, holding a bubbling teal flask, a bandolier of tiny potion vials, a pair of dice-shaped charms on the belt.
The hero faces RIGHT, in side view, holding the same weapon and props as in the reference.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```


## ลำดับความสำคัญ 3 (ข้ามได้)

### 24. [ทางเลือก] หนูสุสาน — ท่าเดิน 2 เฟรม

Save as: `mon_tomb_rat_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_tomb_rat_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a scrawny grey rat with a bone-white skull mask and a chipped poker chip strapped to its back like a shield, small and fast.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-hop or scurry: the front feet reach forward, the back feet push off), walk_b (the opposite step: the back feet forward, the body slightly lower). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 25. [ทางเลือก] นักพนันกระดูก — ท่าเดิน 2 เฟรม

Save as: `mon_bone_gambler_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_bone_gambler_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a hunched skeleton card-sharp in a tattered velvet waistcoat and a crooked top hat, shaking a wooden dice cup, two bone dice orbiting its hand, sly grin.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 26. [ทางเลือก] มิมิกลูกเต๋า — ท่าเดิน 2 เฟรม

Save as: `mon_dice_mimic_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_dice_mimic_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a giant ivory six-sided die that has split open into a toothy mouth with a long purple tongue, its pips are glowing red eyes, four stubby clawed feet.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-hop or scurry: the front feet reach forward, the back feet push off), walk_b (the opposite step: the back feet forward, the body slightly lower). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 27. [ทางเลือก] วิญญาณเทียน — ท่าลอยตัว 2 เฟรม (walk)

Save as: `mon_candle_wraith_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_candle_wraith_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a floating ghost made of melting wax with a burning candle wick for a head, hollow eyes, dripping arms, pale teal flame.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 28. [ทางเลือก] ยามฟันเฟือง — ท่าเดิน 2 เฟรม

Save as: `mon_gear_sentinel_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_gear_sentinel_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a squat brass automaton knight built from cogs and rivets, a round shield shaped like a gear, one glowing amber eye slit, heavy and armoured.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 29. [ทางเลือก] โกเลมเหรียญ — ท่าเดิน 2 เฟรม

Save as: `mon_coin_golem_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_coin_golem_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a hulking golem made entirely of stacked gold coins and treasure, coin-stack arms, a small crown sunk into its head, coins spilling as it moves.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 30. [ทางเลือก] แมงมุมนาฬิกา — ท่าเดิน 2 เฟรม

Save as: `mon_clock_spider_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_clock_spider_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a mechanical spider whose body is a pocket watch with a cracked glass face and spinning hands, eight thin brass legs, a wind-up key on its back.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (skittering step: legs 1, 3, 5, 7 forward and legs 2, 4, 6, 8 back), walk_b (the opposite leg group forward). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 31. [ทางเลือก] ช่างระเบิด — ท่าเดิน 2 เฟรม

Save as: `mon_tinker_bomber_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_tinker_bomber_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a small goblin engineer in oversized goggles and a leather apron, carrying a round bomb with a clock dial and a lit fuse, manic grin.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 32. [ทางเลือก] ฮาร์ปี้พายุ — ท่าลอยตัว 2 เฟรม (walk)

Save as: `mon_storm_harpy_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_storm_harpy_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a fierce harpy with storm-cloud grey wings crackling with small lightning, golden talons, a feathered crest, hovering in the air.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 33. [ทางเลือก] ดวงตาพยากรณ์ — ท่าลอยตัว 2 เฟรม (walk)

Save as: `mon_oracle_eye_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_oracle_eye_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a large floating eyeball inside a golden astrolabe ring with star charts engraved on it, three small orbiting moons, a violet iris.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 34. [ทางเลือก] อัศวินเมฆ — ท่าเดิน 2 เฟรม

Save as: `mon_cloud_knight_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_cloud_knight_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a tall knight in polished white-and-gold plate armour with a cloak made of drifting cloud, a tower shield with a sun emblem, a halberd.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 35. [ทางเลือก] ภูตดาว — ท่าลอยตัว 2 เฟรม (walk)

Save as: `mon_star_wisp_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/mon_star_wisp_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a small glowing star-shaped spirit with a calm face, trailing ribbons of light, cupped hands holding a tiny healing spark.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 36. [ทางเลือก] เจ้ามือบ่อน — ท่าเดิน 2 เฟรม

Save as: `elite_pit_boss_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/elite_pit_boss_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a broad-shouldered ogre casino enforcer in a pinstripe vest and bow tie, brass knuckles shaped like dice, a gold tooth, a scar across one eye.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 37. [ทางเลือก] ผู้คุมฟันเฟือง — ท่าเดิน 2 เฟรม

Save as: `elite_cog_warden_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/elite_cog_warden_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: a tall clockwork jailer made of dark iron and brass, a ring of oversized keys, a lantern chest with a burning gear inside, chains for arms.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 38. [ทางเลือก] เทวทูตเจ้ามือ — ท่าลอยตัว 2 เฟรม (walk)

Save as: `elite_seraph_dealer_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/elite_seraph_dealer_sheet.png` as a second reference (this creature's existing sheet): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME game monster as in the second attached reference sheet, with exactly the same size, colours and details: an elegant six-winged angel dealer in a white-and-gold croupier uniform, a fan of glowing cards in one hand, a halo shaped like a roulette wheel.
The monster faces LEFT, in side view.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 39. [ทางเลือก] บารอนสเนคอายส์ — ท่าเดิน 2 เฟรม

Save as: `boss_baron_snake_eyes_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/boss_baron_snake_eyes_a.png` as a second reference (this boss's sheet A): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME boss as sheet A (second attached reference), with exactly the same size, colours and details: a towering skeletal nobleman with two snake heads rising from his collar instead of one skull, a long crimson coat, a cane topped with a pair of dice both showing one pip, coins and bones piled at his feet.
The boss faces LEFT, in side view, and fills most of the height of the canvas.
Poses, left to right: walk_a (mid-stride, left leg forward and right leg back, arms swinging opposite to the legs), walk_b (mid-stride, right leg forward and left leg back, arms swinging opposite). Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 40. [ทางเลือก] จักรกลมหึมา — ท่าเดิน 2 เฟรม

Save as: `boss_grand_mechanism_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/boss_grand_mechanism_a.png` as a second reference (this boss's sheet A): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME boss as sheet A (second attached reference), with exactly the same size, colours and details: a colossal clockwork machine-beast: a brass furnace torso with a giant slot-machine reel in its chest, four piston arms, a crown of spinning gears, steam vents.
The boss faces LEFT, in side view, and fills most of the height of the canvas.
Poses, left to right: walk_a (a heavy lumbering step: the hull tilts forward, the lower pistons and one side of the machine push forward), walk_b (the opposite heavy step: the hull tilts back, the other side pushes forward, steam venting). Keep the exact body, the pose change is only a weight shift. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```

### 41. [ทางเลือก] ฟอร์ทูน่า เจ้ามือคนสุดท้าย — ท่าลอยตัว 2 เฟรม (walk)

Save as: `boss_fortuna_walk.png` · canvas 1536x1024 · background: alpha
Attach `raw/00_style_anchor.png` as the style reference.
Also attach `raw/06_spire/boss_fortuna_a.png` as a second reference (this boss's sheet A): copy its colours, details and proportions exactly.

```
Pixel art sprite sheet of the SAME boss as sheet A (second attached reference), with exactly the same size, colours and details: a majestic blindfolded goddess of luck seated on a floating golden wheel of fortune, flowing white-and-violet robes, one hand holding a huge glowing die, the other a set of scales, stars around her.
The boss faces LEFT, in side view, and fills most of the height of the canvas.
Poses, left to right: walk_a (hover pose: the creature floats slightly higher, wings, ribbons, limbs or orbiting parts raised or spread), walk_b (hover pose: the creature floats slightly lower, wings, ribbons, limbs or orbiting parts lowered or folded). It floats, it has no walking legs, do not invent legs. Two poses only, both the same size.

STYLE (must match the attached reference image `00_style_anchor.png` exactly):
16-bit era pixel art, chunky clearly visible square pixels, bold dark-purple outline (#2a1535) 2-3 pixels thick,
warm saturated palette (deep purple, gold, orange, teal, cream, bone grey), flat cel shading with 2-3 tones per colour,
light from the top-left. NO anti-aliasing, NO soft gradients, NO blur, NO glow halo, NO drop shadow, NO text, NO watermark, NO border.

LAYOUT RULES (important — the sheet is cut automatically):
- One single horizontal row, poses left to right in the order listed.
- Every pose is the SAME character at the SAME size, feet on the SAME baseline.
- Leave a clear empty gap of at least 80 pixels between poses. No pose, weapon, tail, wing or particle may touch or overlap a neighbour.
- Do NOT draw impact stars, slash arcs, motion lines, sparkles, dust or speech marks: the game adds effects itself.
- Fully transparent background (real alpha), nothing else on the canvas.
```
