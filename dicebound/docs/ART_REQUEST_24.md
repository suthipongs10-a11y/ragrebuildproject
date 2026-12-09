# คำสั่งสร้างภาพชุดที่ 24 — ชิ้นส่วนอัศวินสำหรับระบบขยับ + เปลี่ยนของ (3 ข้อ)

**ใช้ทำอะไร:** นำร่องวิธีใหม่ — วาดอัศวิน**เป็นชิ้น ๆ** (หัว ตัว แขน ขา ผ้าคลุม โล่ อาวุธ) ครั้งเดียว แล้วโค้ดประกอบและขยับเอง (วิ่ง ฟัน โดน ล้ม) + **เปลี่ยนอาวุธ/โล่/หมวกตามของที่ใส่ได้** โดยหน้าตาเหมือนอัศวินเดิมมากที่สุด
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** อัศวินใช้ภาพเดิมไปก่อน

**ลำดับการทำ (สำคัญ):**
1. ทำ**ข้อ 1 ก่อน** แนบ `00_old_knight.png` (อัศวินเดิม อยู่ใน zip) + `00_style_anchor_characters.png`
2. ข้อ 2 และ 3 **แนบภาพที่ได้จากข้อ 1** ไปด้วยทุกครั้ง (+ `00_old_knight.png`) เพื่อให้ชิ้นส่วนสเกลและสีตรงกับตัวเต็ม

**บันทึกไฟล์ที่:** `raw/24_knight_rig/<ชื่อไฟล์>` ชื่อไฟล์ต้องตรงตามตาราง
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | อัศวินตัวเต็ม ท่ายืนตรง (แบบให้ประกอบ) | `knight_rig_ref.png` | 1024x1024 | magenta | ภาพเดียว |
| 2 | ชิ้นส่วนร่างกาย 8 ชิ้น | `knight_rig_body.png` | 1536x1024 | magenta | 8 ชิ้น 2 แถว x 4 |
| 3 | ของสวมใส่ 6 ชิ้น | `knight_rig_gear.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3 |

**จุดที่ต้องระวังที่สุด:**
- **ทุกชิ้นต้องแยกจากกันชัด** มีช่องว่างชมพูกว้างรอบทุกชิ้น ห้ามชิ้นไหนแตะกัน
- **นับชิ้นให้ครบและเรียงตามตาราง** (ซ้าย→ขวา บน→ล่าง) ถ้าเกิน/ขาด/สลับที่ ให้สร้างใหม่
- **ชิ้นส่วนสเกลเดียวกับตัวเต็มในข้อ 1** (หัวในข้อ 2 ต้องขนาดเท่าหัวในข้อ 1)
- แขน ขา อาวุธ วาด**ตั้งตรงแนวดิ่ง** (ไม่เอียง)

---

## 1. อัศวินตัวเต็ม ท่ายืนตรง

**ไฟล์:** `raw/24_knight_rig/knight_rig_ref.png` · **ผืนผ้าใบ:** 1024x1024 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว
**แนบภาพอ้างอิง:** `00_old_knight.png` + `00_style_anchor_characters.png`
**ใช้ทำอะไร:** แบบให้โค้ดรู้ว่าชิ้นไหนต่อกับชิ้นไหนตรงไหน และเป็นตัวกำหนดหน้าตา/สี/สเกลของข้อ 2–3
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. The exact same knight as the attached old knight image (same silver-lilac plate armour, closed helmet with visor slits and a big curly red plume, red cape, brown leather belt with gold buckle and leather tassets, red kite shield with a gold cross and gold rim, steel longsword with a gold cross-guard), drawn as a full-body character reference in a calm neutral standing pose: body in three-quarter side view facing right, standing straight with feet a little apart, both arms hanging down and held slightly away from the body so every joint (shoulder, elbow, hip, knee) is clearly visible, the front hand holding the sword pointing straight down along the leg, the shield strapped to the back arm hanging at the side, cape hanging straight down behind. Chunky pixels of the same size as the old knight. The knight is about 820 pixels tall, centred, feet near the bottom with empty space on every side, nothing touching the canvas edge. Flat #FF00FF magenta background, no magenta or pink inside the character, no shadow on the ground. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:**
- หน้าตา สี และชุดเหมือนอัศวินเดิม (หมวกพู่แดง ผ้าคลุมแดง โล่แดงกากบาททอง)
- ยืนตรง แขนห่างตัวนิดหน่อย มองเห็นข้อศอกและหัวเข่า
- ตัวไม่ชนขอบภาพ

---

## 2. ชิ้นส่วนร่างกาย 8 ชิ้น

**ไฟล์:** `raw/24_knight_rig/knight_rig_body.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 8 ชิ้น 2 แถว x 4
**แนบภาพอ้างอิง:** ภาพจากข้อ 1 + `00_old_knight.png`
**ลำดับชิ้น:** แถวบน: หัว+หมวก · ลำตัว · ผ้าคลุม · มือกำ — แถวล่าง: ต้นแขน · แขนท่อนล่าง · ต้นขา · หน้าแข้ง+รองเท้า
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A cut-out puppet parts sheet of the exact knight in the attached reference image: the same armour, colours, outline and chunky pixel size, every part at exactly the same scale as in the reference. Eight separate body parts laid out in a neat grid of 2 rows and 4 columns, each part centred in its own equal cell with wide empty magenta gaps around it, no part touching another. Top row, left to right: 1) the head in the closed silver-lilac helmet with visor slits and the big curly red plume, facing right, no neck armour below the gorget; 2) the torso only: breastplate, brown leather belt with gold buckle and the leather tassets skirt, no head, no arms, no legs, facing right; 3) the red cape alone, hanging straight down, slightly flared at the bottom; 4) one armoured gauntlet hand closed in a fist with a round empty grip hole, seen from the side. Bottom row, left to right: 5) one upper arm with the round shoulder pauldron on top, standing straight up and down; 6) one forearm with the armoured gauntlet cuff, straight up and down, ending at the wrist; 7) one armoured thigh, straight up and down; 8) one lower leg with the knee guard and the armoured boot, straight up and down, the toe pointing right. Every limb part has rounded ends at its joints so it can overlap the next part without a gap. No weapon, no shield. Flat #FF00FF magenta background, no magenta or pink inside the parts, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:**
- มี **8 ชิ้นพอดี** เรียงตามลำดับข้างบน ไม่มีชิ้นแตะกัน
- ชิ้นส่วนสเกลเท่าตัวเต็มในข้อ 1 (ลองเทียบขนาดหัว)
- แขนและขาตั้งตรง ไม่มีโล่หรือดาบติดมา

---

## 3. ของสวมใส่ 6 ชิ้น

**ไฟล์:** `raw/24_knight_rig/knight_rig_gear.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3
**แนบภาพอ้างอิง:** ภาพจากข้อ 1 + `00_old_knight.png`
**ลำดับชิ้น:** แถวบน: โล่ · ดาบธรรมดา · ดาบชั้นดี — แถวล่าง: ดาบตำนาน · มีดสั้น · หมวกทอง (แทนหัวในข้อ 2)
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. An equipment parts sheet for the knight in the attached reference image, same chunky pixel size, outline and colours, every item at exactly the same scale as it would be in the knight's hand in the reference. Six separate items laid out in a neat grid of 2 rows and 3 columns, each item centred in its own equal cell with wide empty magenta gaps, no item touching another. Every weapon stands straight up and down with the blade pointing up and the handle at the bottom. Top row, left to right: 1) the red kite shield with the gold cross and gold rim, seen from the front; 2) a plain steel longsword with a simple gold cross-guard and brown leather grip; 3) a fine longsword with a polished blue-steel blade, an ornate gold cross-guard and a small blue gem in the pommel. Bottom row, left to right: 4) a legendary longsword with a white-gold blade engraved with warm golden rune lines and a winged gold cross-guard with a red gem (no glow, no light rays, just the solid sword); 5) a short steel dagger with a brown grip; 6) a different head for the same knight: a gold-trimmed great helm with a small crown-like crest and a royal blue plume, facing right, the same size as the knight's head. Flat #FF00FF magenta background, no magenta or pink inside the items, no shadows. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:**
- มี **6 ชิ้นพอดี** เรียงตามลำดับข้างบน
- อาวุธทุกเล่มตั้งตรง ใบชี้ขึ้น ด้ามอยู่ล่าง ไม่มีแสงฟุ้งรอบดาบตำนาน (แสงโค้ดใส่ให้เอง)
- หมวกทองหันขวา ขนาดเท่าหัวในข้อ 2
