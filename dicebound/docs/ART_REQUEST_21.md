# คำสั่งสร้างภาพชุดที่ 21 — มังกรผู้ช่วยเคลื่อนไหว: ท่าบิน + ท่าโจมตี (4 ข้อ)

ร่างโดย Forge (งาน D21)

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` **และชีตมังกรตัวเดิม** (`raw/10_summons_arts/summon_dragon_ashmaw.png` หรือ `summon_dragon_moonscale.png`) ทุกครั้ง — ภาพอ้างอิงตัวเดิมสำคัญมาก ไม่งั้นมังกรจะหน้าตาเปลี่ยน
**บันทึกไฟล์ที่:** `raw/21_dragon_motion/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้)
**ห้ามมีตัวหนังสือ** ในทุกภาพ

**ใช้ที่ไหน:** มังกรผู้ช่วยในฉากต่อสู้ — ท่าบินเล่นวนตลอดเวลา (Ashmaw กระพือปีก, Moonscale พลิ้วตัว) · ท่าโจมตี/ร่ายเวทเล่นทีละเฟรมตอนลงมือ
**จุดที่ต้องระวังที่สุด:** ทุกเฟรมต้องเป็นมังกรตัวเดิม ขนาดเท่าเดิม และ **ลำตัวอยู่ตำแหน่งเดิมในแต่ละช่อง** ไม่งั้นเล่นแล้วจะกระตุก
**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ใช้ภาพนิ่งเดิมไปก่อน

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | Ashmaw ท่าบินกระพือปีก | `summon_dragon_ashmaw_fly.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: fly_0 … fly_5 |
| 2 | Ashmaw ท่าโจมตี | `summon_dragon_ashmaw_strike.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: windup, inhale, breath_0, breath_1, bite, recover |
| 3 | Moonscale ท่าบินพลิ้วตัว | `summon_dragon_moonscale_fly.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: fly_0 … fly_5 |
| 4 | Moonscale ท่าร่ายเวท | `summon_dragon_moonscale_cast.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: coil, rise, cast_0, cast_1, cast_2, recover |

---

## 1. Ashmaw บินกระพือปีกอยู่กับที่

**ไฟล์:** `raw/21_dragon_motion/summon_dragon_ashmaw_fly.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: fly_0, fly_1, fly_2, fly_3, fly_4, fly_5
**แนบภาพอ้างอิง:** `raw/00_style_anchor.png` และ `raw/10_summons_arts/summon_dragon_ashmaw.png`
**ใช้ทำอะไร:** อนิเมชันลูปตอนมังกร Ashmaw ลอยกระพือปีกอยู่กับที่บนกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. This is an animation sheet of the SAME creature as the attached character reference sheet, the Ashmaw Drake: identical design, colours, markings, proportions and size in every frame; only the pose changes. Layout: 3 columns x 2 rows, six equal 512x512 cells, one full pose per cell, read left to right then top to bottom, generous empty magenta space between cells, nothing crossing a cell edge, no grid lines or borders drawn. The dragon faces RIGHT in every frame in side view, hovering in place. Its body and torso stay at the same position and same size in the centre of every cell; only the wings, neck, head, tail and legs move. Keep the same camera distance in every frame. This is a looping wing-flap cycle. In every frame the legs are tucked, the mouth is closed with a faint ember glow, and the tail sways gently in an S shape that follows the wingbeat. Frame 1 (top left): wings raised fully up, tips high. Frame 2 (top middle): wings sweeping down past horizontal. Frame 3 (top right): wings fully down in a downstroke, membranes cupping the air, body lifted very slightly. Frame 4 (bottom left): wings starting to fold up, elbows leading. Frame 5 (bottom middle): wings rising, half up. Frame 6 (bottom right): wings nearly fully up again, leading back into frame 1. Background flat #FF00FF magenta, no pink or magenta in the creature, no cast shadow, no ground, lava glow kept inside the creature outline. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทั้ง 6 เฟรมเป็นมังกรตัวเดียวกัน ขนาดเท่ากัน และลำตัวอยู่ตำแหน่งเดิมในแต่ละช่อง ถ้าลำตัวกระโดดหรือดีไซน์เปลี่ยนให้เจนใหม่ แล้วลองเล่นเฟรม 1→6 ว่าวนเป็นลูปเนียนโดยเฟรม 6 ต่อเข้าเฟรม 1 ได้ ถ้ากระตุกให้เจนใหม่

---

## 2. Ashmaw ท่าโจมตี พ่นไฟและกัด

**ไฟล์:** `raw/21_dragon_motion/summon_dragon_ashmaw_strike.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: windup, inhale, breath_0, breath_1, bite, recover
**แนบภาพอ้างอิง:** `raw/00_style_anchor.png` และ `raw/10_summons_arts/summon_dragon_ashmaw.png`
**ใช้ทำอะไร:** อนิเมชันตอน Ashmaw โจมตีศัตรู ตั้งแต่เตรียมท่า พ่นไฟ ไปจนถึงโฉบกัด
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. This is an animation sheet of the SAME creature as the attached character reference sheet, the Ashmaw Drake: identical design, colours, markings, proportions and size in every frame; only the pose changes. Layout: 3 columns x 2 rows, six equal 512x512 cells, one full pose per cell, read left to right then top to bottom, generous empty magenta space between cells, nothing crossing a cell edge, no grid lines or borders drawn. The dragon faces RIGHT in every frame; its body and torso stay at the same position and same size in the centre of every cell, and only the wings, neck, head, tail and legs move. Keep the same camera distance in every frame. This is an attack sequence. Frame 1 (top left): wind-up, head rearing back and up, wings raised high and spread wide, chest lava cracks glowing brighter. Frame 2 (top middle): inhale, neck coiled back, cheeks and throat glowing orange, wings starting to beat forward. Frame 3 (top right): head thrust forward, jaw open wide, a short bright jet of orange-yellow fire bursting from the mouth to the right, wings pushed forward. Frame 4 (bottom left): same as frame 3 but the fire jet longer and swirling, embers flying. Frame 5 (bottom middle): a diving swoop, torso tilted down-right but still centred, front claws extended, jaws open to bite, wings swept back. Frame 6 (bottom right): pulling back up, wings mid-beat, smoke curling from the nostrils. Background flat #FF00FF magenta, no pink or magenta in the creature, no cast shadow, no ground; glow kept inside the creature outline except the flames in frames 3 and 4. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทั้ง 6 เฟรมเป็นมังกรตัวเดียวกัน ขนาดเท่ากัน และลำตัวอยู่ตำแหน่งเดิมในแต่ละช่อง ถ้าลำตัวกระโดดหรือดีไซน์เปลี่ยนให้เจนใหม่ ตรวจด้วยว่าไฟในเฟรม breath_0 และ breath_1 ไม่ล้นข้ามขอบช่อง และเฟรม bite ลำตัวยังอยู่กลางช่อง ถ้าไฟหรือหัวล้นช่องให้เจนใหม่

---

## 3. Moonscale ว่ายลอยอยู่กับที่

**ไฟล์:** `raw/21_dragon_motion/summon_dragon_moonscale_fly.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: fly_0, fly_1, fly_2, fly_3, fly_4, fly_5
**แนบภาพอ้างอิง:** `raw/00_style_anchor.png` และ `raw/10_summons_arts/summon_dragon_moonscale.png`
**ใช้ทำอะไร:** อนิเมชันลูปตอนมังกร Moonscale ลอยพลิ้วเป็นคลื่นอยู่กับที่บนกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. This is an animation sheet of the SAME creature as the attached character reference sheet, the Moonscale Wyrm: identical design, colours, markings, proportions and size in every frame; only the pose changes. Layout: 3 columns x 2 rows, six equal 512x512 cells, one full pose per cell, read left to right then top to bottom, generous empty magenta space between cells, nothing crossing a cell edge, no grid lines or borders drawn. The wyrm faces RIGHT in every frame, hovering in place with its wingless serpentine body in a smooth S-curve. The middle of the body stays at the same position and same size in the centre of every cell, and the head stays level and steady at the same spot. Keep the same camera distance in every frame. This is a seamless looping undulating swim cycle: from frame to frame the wave travels from head to tail by exactly one sixth of a wavelength, so each crest and trough of the S-curve sits a little further toward the tail than in the previous frame. The cream mane and the frond-like feathery fins ripple in the same travelling wave, and the tail-tip frond flicks. Frame 1 (top left): wave phase 0. Frame 2 (top middle): phase one sixth. Frame 3 (top right): phase two sixths. Frame 4 (bottom left): phase three sixths. Frame 5 (bottom middle): phase four sixths. Frame 6 (bottom right): phase five sixths, leading seamlessly back into frame 1. Background flat #FF00FF magenta, no pink or magenta in the creature, no cast shadow, no ground. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทั้ง 6 เฟรมเป็นมังกรตัวเดียวกัน ขนาดเท่ากัน และลำตัวอยู่ตำแหน่งเดิมในแต่ละช่อง โดยหัวต้องนิ่งอยู่ที่เดิม ถ้าตัวหรือหัวกระโดดหรือดีไซน์เปลี่ยนให้เจนใหม่ แล้วลองเล่นเฟรม 1→6 ว่าคลื่นไหลจากหัวไปหางต่อเนื่องเป็นลูปเนียน ถ้าคลื่นสะดุดหรือย้อนทางให้เจนใหม่

---

## 4. Moonscale ร่ายเวทพระจันทร์

**ไฟล์:** `raw/21_dragon_motion/summon_dragon_moonscale_cast.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: coil, rise, cast_0, cast_1, cast_2, recover
**แนบภาพอ้างอิง:** `raw/00_style_anchor.png` และ `raw/10_summons_arts/summon_dragon_moonscale.png`
**ใช้ทำอะไร:** อนิเมชันตอน Moonscale ร่ายเวทพระจันทร์เสี้ยวสีทองใส่เป้าหมายหรือพวกพ้อง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. This is an animation sheet of the SAME creature as the attached character reference sheet, the Moonscale Wyrm: identical design, colours, markings, proportions and size in every frame; only the pose changes. Layout: 3 columns x 2 rows, six equal 512x512 cells, one full pose per cell, read left to right then top to bottom, generous empty magenta space between cells, nothing crossing a cell edge, no grid lines or borders drawn. The wyrm faces RIGHT in every frame; the centre of its body stays at the same position and same size in the middle of every cell, and only the head, neck, mane, fins and the looser body curves move. Keep the same camera distance in every frame. This is a moon-magic casting sequence. Frame 1 (top left): body tightening into a compact spiral, head lowered, eyes glowing pale blue. Frame 2 (top middle): body uncoiling upward, head lifted, a small golden light forming in front of its chest. Frame 3 (top right): head thrown back with mouth open, a golden crescent moon appearing below its body with a few sparkles. Frame 4 (bottom left): the crescent at full size and brightest, a ring of gold sparkles circling the body. Frame 5 (bottom middle): the crescent fading into scattered sparkles, mane flowing. Frame 6 (bottom right): body relaxing back into a gentle hovering S-curve, a few sparkles left. Background flat #FF00FF magenta, no pink or magenta in the creature, no cast shadow, no ground; glow kept inside the creature outline except the golden crescent and sparkles, which stay inside their cell. No text, letters, numbers or UI.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าทั้ง 6 เฟรมเป็นมังกรตัวเดียวกัน ขนาดเท่ากัน และลำตัวอยู่ตำแหน่งเดิมในแต่ละช่อง ถ้าลำตัวกระโดดหรือดีไซน์เปลี่ยนให้เจนใหม่ ตรวจด้วยว่าพระจันทร์เสี้ยวและประกายทองไม่ล้นข้ามขอบช่อง และไม่มีสีชมพูหรือม่วงแดงติดตัวมังกร ถ้าเอฟเฟกต์ล้นช่องให้เจนใหม่
