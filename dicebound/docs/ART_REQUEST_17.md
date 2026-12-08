# คำสั่งสร้างภาพชุดที่ 17 — หุบเถ้าอเวจี ชุด A: เล่นได้ (10 ข้อ)

ร่างโดย Forge (งาน D17) จากรายการใน `docs/ASHEN_ABYSS.md`

**วิธีใช้:** คัดลอกข้อความในกรอบโค้ดของแต่ละข้อไปวางในตัวสร้างภาพ แนบ `raw/00_style_anchor.png` เป็นภาพอ้างอิงสไตล์ทุกครั้ง
**บันทึกไฟล์ที่:** `raw/17_ashen_abyss/<ชื่อไฟล์>` — ชื่อไฟล์ต้องตรงตามตารางเป๊ะ
**พื้นหลัง:** magenta = พื้นชมพู #FF00FF ล้วน (สคริปต์ตัดออกให้) · black = พื้นดำล้วน (เอฟเฟกต์แสง) · scene = ภาพฉากเต็ม
**ห้ามมีตัวหนังสือ** ในทุกภาพ · **ระวังแสงชมพู:** ชิ้นบนพื้น magenta ต้องไม่มีแสงเรืองสีชมพูรอบชิ้น

**ถ้ายังไม่ได้ทำภาพ เกมก็เล่นได้:** ทุกข้อมีภาพสำรองไว้ก่อน ภาพที่ได้มาจะเข้าไปแทนทีละข้อ · ชุด B (บอสและประตู) และชุด C (หน้าเลือกแมพ) จะตามมาทีหลัง

## ตารางสรุป

| ข้อ | ชื่อ | ไฟล์ | ผืนผ้าใบ | พื้นหลัง | ตัดยังไง |
|---|---|---|---|---|---|
| 1 | มอนสเตอร์หุบเถ้า ชุด A: เทียนเดิน, ผู้คุมโซ่, ฝุ่นเถ้า | `monsters_ashen_a.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: cinderwick_idle, cinderwick_attack, cinderwick_hurt, chainwarden_idle, chainwarden_attack, chainwarden_hurt, ashmote_idle, ashmote_attack, ashmote_hurt |
| 2 | มอนสเตอร์หุบเถ้า ชุด B: ผู้เฝ้าระฆัง, พ่อค้าวิญญาณ, เสมียนนับแต้ม | `monsters_ashen_b.png` | 1536x1536 | magenta | 9 ชิ้น 3 แถว x 3: knellkeeper_idle, knellkeeper_attack, knellkeeper_hurt, soulmonger_idle, soulmonger_attack, soulmonger_hurt, tallyclerk_idle, tallyclerk_attack, tallyclerk_hurt |
| 3 | มอนสเตอร์หุบเถ้า ชุด C: กิ้งก่าถ่าน, ลูกเต๋ากลวง | `monsters_ashen_c.png` | 1536x1024 | magenta | 6 ชิ้น 2 แถว x 3: brimlurcher_idle, brimlurcher_attack, brimlurcher_hurt, hollowdie_idle, hollowdie_attack, hollowdie_hurt |
| 4 | ไทล์หุบเถ้า | `tiles_ashen.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: pyre_shrine, brimstone_vent, captive_ember |
| 5 | โอเวอร์เลย์ไทล์หุบเถ้า | `tile_overlays_ashen.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: vent_ready, vent_erupt, ashen |
| 6 | ฉากต่อสู้: ระเบียงถ่านหิน | `bg_ashen_act1.png` | 1536x1024 | scene | ภาพเดียว ไม่ต้องตัด |
| 7 | ฉากต่อสู้: ลานบัญชีเถ้า | `bg_ashen_act2.png` | 1536x1024 | scene | ภาพเดียว ไม่ต้องตัด |
| 8 | กรอบกระดานหุบเถ้า | `board_frame_ashen.png` | 1536x1536 | magenta | ภาพเดียว ไม่ต้องตัด (คีย์สีแมเจนตาตรงกลางออก) |
| 9 | ไอคอนหนี้ถ่าน | `ui_ember_debt.png` | 1536x512 | magenta | 3 ชิ้น 1 แถว x 3: coal_empty, coal_lit, collectors_due |
| 10 | เอฟเฟกต์ปล่องกำมะถันปะทุ | `fx_brimstone_erupt.png` | 1536x1024 | black | 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6 |

---

### 1. มอนสเตอร์หุบเถ้า ชุด A: เทียนเดิน, ผู้คุมโซ่, ฝุ่นเถ้า
**ไฟล์:** `monsters_ashen_a.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: cinderwick_idle, cinderwick_attack, cinderwick_hurt, chainwarden_idle, chainwarden_attack, chainwarden_hurt, ashmote_idle, ashmote_attack, ashmote_hurt
**ใช้ทำอะไร:** ชีตสไปรต์มอนสเตอร์ชุดแรกของแมพหุบเถ้าอเวจี มีท่ายืน ท่าโจมตี และท่าโดนตีของมอนสเตอร์สามตัว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of three original underworld monsters for the ASHEN ABYSS map, palette of ember orange, coal black, ash grey and bone white. Grid exactly 3 rows x 3 columns on flat #FF00FF magenta, every cell the same size (512x512). Each subject is centred in its cell with clear empty space around it, and nothing touches a neighbouring cell. Scale and outline weight are the same in every cell. Reading order is left to right, top to bottom: cinderwick_idle, cinderwick_attack, cinderwick_hurt, chainwarden_idle, chainwarden_attack, chainwarden_hurt, ashmote_idle, ashmote_attack, ashmote_hurt.
Row 1 CINDERWICK: a knee-high living candle stub with stubby arms and a wobbly orange flame for a head, cream wax with soft drips, soot-black dot eyes, a round waddling teardrop silhouette; small and cute-menacing. Idle: a gentle sway, flame leaning. Attack: flicks one bright spark forward to the left from a stubby hand, flame flaring. Hurt: recoils backwards, flame squashed flat and flickering, wax wobbling, eyes squeezed shut.
Row 2 CHAINWARDEN: a hulking jailer in rust-iron plate shaped like a walking padlock, a big rounded shackle arch over its head, keyhole face glowing dull red, heavy chains coiled round both arms; tanky, wide silhouette that still fits fully inside its cell with margin. Idle: planted stance, chains hanging. Attack: swings a chain forward to the left in a strong arc, the chain kept inside the cell. Hurt: staggers back, plate dented with a small spark, keyhole glow dimmed, no gore.
Row 3 ASHMOTE: a drifting grey puff of ash with two ember-dot eyes and a short curling smoke trail, soft-edged like a dandelion seed made of soot, floating above the ground. Idle: hovering with a light bob. Attack: puffs a small burst of hot ash and orange flecks forward to the left. Hurt: puff knocked apart into loose flakes that stay close to the body, eyes blinking.
All monsters FACE LEFT. Storybook dark, no blood, no gore. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าตารางเป็น 3x3 พอดี ทุกช่องขนาดเท่ากัน และมอนสเตอร์ทุกตัวหันหน้าไปทางซ้าย ตรวจว่าโซ่ของผู้คุมโซ่ไม่ล้นออกนอกช่อง และขนาดตัวกับความหนาเส้นขอบเท่ากันทุกช่อง ตรวจว่าเปลวไฟและควันไม่มีแสงฟุ้งเป็นเฉดชมพูบนพื้นม่วงแดง ให้สร้างใหม่ถ้ามีช่องไหนชนกัน มีตัวไหนหันขวา มีสีชมพูหรือม่วงแดงอยู่ในตัวมอนสเตอร์ หรือมีตัวอักษรโผล่มา

### 2. มอนสเตอร์หุบเถ้า ชุด B: ผู้เฝ้าระฆัง, พ่อค้าวิญญาณ, เสมียนนับแต้ม
**ไฟล์:** `monsters_ashen_b.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** 9 ชิ้น 3 แถว x 3: knellkeeper_idle, knellkeeper_attack, knellkeeper_hurt, soulmonger_idle, soulmonger_attack, soulmonger_hurt, tallyclerk_idle, tallyclerk_attack, tallyclerk_hurt
**ใช้ทำอะไร:** ชีตสไปรต์มอนสเตอร์ชุดที่สองของหุบเถ้าอเวจี มีท่ายืน ท่าโจมตี และท่าโดนตีของมอนสเตอร์สามตัว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of three original underworld monsters for the ASHEN ABYSS map, palette of ember orange, coal black, ash grey and bone white, with soulfire teal as the readable danger accent. Grid exactly 3 rows x 3 columns on flat #FF00FF magenta, every cell the same size (512x512). Each subject is centred in its cell with clear empty space around it, and nothing touches a neighbouring cell. Scale and outline weight are the same in every cell. Reading order is left to right, top to bottom: knellkeeper_idle, knellkeeper_attack, knellkeeper_hurt, soulmonger_idle, soulmonger_attack, soulmonger_hurt, tallyclerk_idle, tallyclerk_attack, tallyclerk_hurt.
Row 1 KNELLKEEPER: a hunched figure hidden under a weathered bronze bell worn like a cloak, giving a clear bell silhouette. Only a single glowing lantern-eye and two clawed bone-white feet show beneath the rim. Idle: still and heavy, the eye glowing softly. Attack: rings itself, the bell tilted, with two or three solid, hard-edged soulfire-teal sound rings expanding to the left, kept inside the cell. Hurt: the bell rocks backwards with a dull dent and the eye squints, no gore.
Row 2 SOULMONGER: a thin peddler-wraith in a patched deep blue-violet coat (cool indigo-violet, clearly not pink or magenta) under a tall battered top hat, giving a top-hat silhouette. Long pale fingers, ash-grey shadowy face with two ember eyes, and small glass jars of tiny pale-blue wisps hanging on its belt. Idle: a sly lean, fingers steepled. Attack: uncorks a jar and a pale-blue wisp darts out to the left. Hurt: flinches back clutching its hat, jars rattling, no gore.
Row 3 TALLYCLERK: a small owl-faced scribe on tall wooden stilts, grey feathers, round bone-white spectacle eyes, hugging an oversized ledger. The open ledger pages show only dice pips, no letters or numbers. It holds a quill dripping ember-red ink (warm orange-red, not pink). Tall spindly silhouette. Idle: peering over the ledger. Attack: slashes the quill to the left, flinging a short arc of glowing ember-ink droplets. Hurt: wobbles on its stilts, feathers ruffled, ledger snapping shut.
All monsters FACE LEFT. Storybook dark, no blood, no gore, no religious symbols. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าเสื้อโค้ทของพ่อค้าวิญญาณเป็นม่วงอมน้ำเงินเข้ม ไม่เพี้ยนไปทางชมพูหรือม่วงแดงจนกลืนกับพื้นหลัง ตรวจว่าวงเสียงของผู้เฝ้าระฆังเป็นสีเทอร์ควอยซ์ทึบ ขอบคม และไม่ล้นช่อง ตรวจว่าสมุดของเสมียนมีแต่จุดลูกเต๋า ไม่มีตัวอักษร และหมึกเป็นสีส้มแดงที่ไม่ดูเหมือนเลือด ให้สร้างใหม่ถ้ามีตัวไหนหันขวา ขนาดตัวไม่เท่ากัน มีตัวอักษรหรือสัญลักษณ์ทางศาสนา หรือขาไม้ของเสมียนยื่นชนขอบช่อง

### 3. มอนสเตอร์หุบเถ้า ชุด C: กิ้งก่าถ่าน, ลูกเต๋ากลวง
**ไฟล์:** `monsters_ashen_c.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** magenta · **ตัด:** 6 ชิ้น 2 แถว x 3: brimlurcher_idle, brimlurcher_attack, brimlurcher_hurt, hollowdie_idle, hollowdie_attack, hollowdie_hurt
**ใช้ทำอะไร:** ชีตสไปรต์มอนสเตอร์ชุดที่สามของหุบเถ้าอเวจี มีท่ายืน ท่าโจมตี และท่าโดนตีของมอนสเตอร์สองตัว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Sprite sheet of two original underworld monsters for the ASHEN ABYSS map, palette of ember orange, coal black, ash grey and bone white. Grid exactly 2 rows x 3 columns on flat #FF00FF magenta, every cell the same size (512x512). Each subject is centred in its cell with clear empty space around it, and nothing touches a neighbouring cell. Scale and outline weight are the same in every cell. Reading order is left to right, top to bottom: brimlurcher_idle, brimlurcher_attack, brimlurcher_hurt, hollowdie_idle, hollowdie_attack, hollowdie_hurt.
Row 1 BRIMLURCHER: a lean, low-slung coal-lizard of cracked black stone with glowing molten-orange seams, spiky shoulders, a long tail, on all fours, with a long, low horizontal silhouette. Idle: crouched and alert, tail curled so it stays inside the cell. Attack: a lunging bite to the left, jaws open with an orange glow inside, body stretched but still within the cell. Hurt: recoils with its head jerked back, a few seams dimmed and small stone chips flying, no gore.
Row 2 HOLLOWDIE: a cracked obsidian die the size of a dog, hopping on its corners. Its pips are glowing ember-holes, and a single bone-white eye peeks out from inside the 1 face. Idle: balanced on one corner mid-hop. Attack: slams down corner-first to the left with a small ring of ash puffs at the impact point. Hurt: tipped backwards, a new crack across one face, its pips flickering dim.
All monsters FACE LEFT. Storybook dark, no blood, no gore. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าตารางเป็น 2x3 พอดีบนผืนผ้าใบ 1536x1024 และหางของกิ้งก่าไม่ยื่นเข้าช่องข้างเคียง ตรวจว่าลูกเต๋ากลวงดูเป็นลูกเต๋าชัดเจน มีจุดเรืองส้ม และมีตาโผล่ออกมาจากหน้าแต้ม 1 ตรวจว่าทั้งสองตัวหันซ้ายทุกช่อง ให้สร้างใหม่ถ้าตัวใดตัวหนึ่งใหญ่หรือเล็กเกินไปเมื่อเทียบกัน แสงลาวาฟุ้งออกไปบนพื้นม่วงแดง หรือจำนวนจุดบนหน้าลูกเต๋าดูมั่วจนอ่านไม่ออก

### 4. ไทล์หุบเถ้า
**ไฟล์:** `tiles_ashen.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: pyre_shrine, brimstone_vent, captive_ember
**ใช้ทำอะไร:** ไทล์กระดานพิเศษสามแบบของแมพหุบเถ้าอเวจี ได้แก่ แท่นเผาหนี้ ปล่องกำมะถัน และดวงไฟที่ถูกขัง
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Board tile sheet for the ASHEN ABYSS map, grid exactly 1 row x 3 columns on flat #FF00FF magenta, every cell the same size (512x512). Each cell holds one square board tile seen flat from above, centred with an even margin of magenta around it, and nothing touches a neighbouring cell. Every tile has the same size and the same frame: a dark basalt border studded with small dice-pip rivets. All glow is kept inside the tile frame. Reading order left to right: pyre_shrine, brimstone_vent, captive_ember.
PYRE_SHRINE: a small round stone altar-brazier seen from above, filled with glowing coals arranged like dice pips, with a calm, warm, steady orange glow and a few rising bone-white embers; inviting and safe. Not religious: no idols and no holy symbols, just a brazier and coal pips.
BRIMSTONE_VENT: a cracked dark stone vent in the centre, ringed by exactly three small glowing notches that read as a countdown, leaking yellow-orange heat haze and sulphur specks from the cracks; clearly a risky hazard tile.
CAPTIVE_EMBER: a small black iron cage-lantern on dark ash-grey stone holding one trapped soulfire-teal wisp with two tiny eyes, pressing against the bars; it feels like it is asking to be freed, gentle rather than threatening.
Palette of coal black, ash grey, ember orange and bone white, with teal only on the captive wisp. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าไทล์ทั้งสามเป็นสี่เหลี่ยมจัตุรัสมองจากด้านบนตรงๆ มีขนาดเท่ากัน และใช้กรอบหินบะซอลต์กับหมุดจุดลูกเต๋าแบบเดียวกัน ตรวจว่าแสงทั้งหมดอยู่ในกรอบ ตรวจว่าแท่นเผาหนี้ไม่มีรูปเคารพหรือสัญลักษณ์ทางศาสนา และปล่องกำมะถันมีรอยบากเรืองแสงครบสามจุด ให้สร้างใหม่ถ้ามุมมองเอียงเป็นสามมิติ แสงล้นกรอบ ไทล์ดูต่างชุดกัน หรือไทล์ดวงไฟถูกขังดูน่ากลัวแทนที่จะดูน่าสงสาร

### 5. โอเวอร์เลย์ไทล์หุบเถ้า
**ไฟล์:** `tile_overlays_ashen.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: vent_ready, vent_erupt, ashen
**ใช้ทำอะไร:** เลเยอร์ซ้อนบนไทล์กระดาน ใช้บอกว่าปล่องจะปะทุ กำลังปะทุ หรือไทล์มอดดับกลายเป็นเถ้าแล้ว
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Tile overlay sheet for the ASHEN ABYSS map, grid exactly 1 row x 3 columns on flat #FF00FF magenta, every cell the same size (512x512). Each cell holds one square, tile-sized overlay seen flat from above, centred, the same size as a board tile, and meant to sit on top of a tile. Each overlay is mostly empty magenta, with content only around the rim and in the centre. All glow is kept inside the tile square, and nothing touches a neighbouring cell. Reading order left to right: vent_ready, vent_erupt, ashen.
VENT_READY: a bright, hard-edged warning ring running around the tile rim in alternating soulfire teal and ember orange, with a single bold upward chevron of heat in the centre; it reads at a glance as "erupts next turn".
VENT_ERUPT: a solid column of fire and brimstone bursting straight up from the centre, drawn in an over-the-top view as a tight blooming burst of orange and yellow flame with dark brimstone chunks and bone-white sparks, contained entirely inside the tile square.
ASHEN: a dull, flat layer of settled grey ash covering the tile, a few cold dead coals in dark grey, and faint drifting ash flakes; the tile looks spent and lifeless, with no glow at all.
Use solid pixel colours with no soft gradient haze. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าโอเวอร์เลย์ทั้งสามมีขนาดเท่าไทล์และว่างตรงกลางพอให้มองเห็นไทล์ข้างใต้ เว้นแต่ vent_erupt ที่ไฟอยู่ตรงกลาง ตรวจว่าวงเตือนของ vent_ready เห็นทั้งสีเทอร์ควอยซ์และสีส้มชัดเจน และลูกศรชี้ขึ้นอ่านง่าย ตรวจว่าขอบสีเป็นพิกเซลทึบ ไม่มีแสงฟุ้งไล่เฉดจนเกิดขอบชมพูเวลาตัดพื้นหลังออก ให้สร้างใหม่ถ้าเปลวไฟหรือแสงล้นกรอบสี่เหลี่ยม เลเยอร์ ashen ทึบจนบังไทล์หมด หรือมีพื้นหินกรอบไทล์เต็มแผ่นติดมาด้วยแทนที่จะเป็นแค่เลเยอร์ซ้อน

### 6. ฉากต่อสู้: ระเบียงถ่านหิน
**ไฟล์:** `bg_ashen_act1.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดียว ไม่ต้องตัด
**ใช้ทำอะไร:** ฉากหลังการต่อสู้ของหุบเถ้าอเวจีในช่วงรอบแรก ๆ ให้บรรยากาศน่าหวั่นใจแต่ยังชวนให้ก้าวลงไป
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. Canvas 1536x1024. Setting: the entrance galleries of the Ashen Abyss, a mine-like cavern gallery deep beneath the world. Black basalt arches march into the distance in layered rows. Chain lanterns hang from the ceiling on long iron chains and cast warm pools of ember-orange light. Seams of glowing coal run through the cavern walls like veins of banked fire. Far in the back, small and distant through the arches, a slow river of teal soulfire glows softly. It is the only teal in the scene and the farthest point of depth. Palette: ember orange, coal black, ash grey and bone white, with soulfire teal only in the distant river. Composition: the upper half is calm and open, made of dim vaulted darkness, a few hanging lanterns and soft haze, with no busy detail that would compete with fighters. The lower third is a clear, flat ground strip of dark basalt slabs dusted with grey ash. It runs fully edge to edge, is perfectly level and readable, and has no rocks, props or holes breaking its surface. Mood: ominous but inviting. Warm ember light pushes against coal-black shadow in a storybook-dark tone. No gore, no blood, no skulls, no religious symbols. Any carved marks are simple dice pips.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าแถบพื้นสามส่วนล่างแบนราบและยาวต่อเนื่องสุดขอบซ้ายขวา ไม่มีหินหรือวัตถุโผล่ขึ้นมาบังตัวละคร ครึ่งบนต้องโล่งและสงบพอ และสีฟ้าอมเขียว (teal) ต้องอยู่เฉพาะแม่น้ำไฟวิญญาณที่ไกลลิบเท่านั้น ให้สั่งทำใหม่ถ้าพื้นเอียงหรือขาดช่วง ถ้ามีตัวละคร ข้อความ หัวกะโหลก หรือสัญลักษณ์ทางศาสนาโผล่มา หรือถ้าโทนสีหลุดจากส้มถ่าน ดำ เทา และขาวกระดูก

### 7. ฉากต่อสู้: ลานบัญชีเถ้า
**ไฟล์:** `bg_ashen_act2.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** scene · **ตัด:** ภาพเดียว ไม่ต้องตัด
**ใช้ทำอะไร:** ฉากหลังการต่อสู้ช่วงรอบหลังที่ลึกและโหดกว่า ร้อนและกดดันกว่าฉากแรกอย่างชัดเจน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. Side-view battle stage, full painted scene, no characters, no text. Canvas 1536x1024. Setting: the Ash Ledger Hall, deeper in the Ashen Abyss. It is an enormous underground hall lined with towering stacks of carved stone ledgers and tall shelves of sealed coal jars. The jars are dark clay vessels with ember light leaking from their lids. Giant iron cages shaped like dice hang from heavy chains in the upper space, each cage face marked with dice-pip holes. Glowing embers drift down through the air like slow snow. In the far floor, cracks of molten orange split the distant stone. The scene is hotter, redder and more oppressive than the upper galleries. Palette: deep ember orange shifting toward red-orange, coal black, ash grey and bone white. Soulfire teal appears only as a few tiny faint glints inside distant jar seals, or not at all. Composition: the upper half stays calm and open, with hanging cages kept as large simple silhouettes against hazy dark-red air and no clutter in the middle. The lower third is a clear, flat ground strip of scorched basalt and packed ash. It runs fully edge to edge, is perfectly level and readable, and has no props, cracks or debris breaking its surface. The molten cracks stay far back, behind the ground strip. Mood: heavy pressure and heat, storybook dark. No gore, no blood, no skulls, no religious symbols. Any carved marks are simple dice pips.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าฉากนี้ร้อนและแดงกว่าฉากระเบียงถ่านหินอย่างเห็นได้ชัด แต่ยังเป็นสไตล์เดียวกัน แถบพื้นสามส่วนล่างต้องแบนและต่อเนื่องสุดขอบ รอยแยกลาวาต้องอยู่ไกลหลังแถบพื้น ไม่ใช่บนพื้นที่ตัวละครยืน กรงลูกเต๋าต้องอ่านออกว่าเป็นลูกเต๋าจากรูแต้ม ให้สั่งทำใหม่ถ้าครึ่งบนรกจนแย่งสายตา ถ้าพื้นมีวัตถุกีดขวาง ถ้ามีตัวละครหรือข้อความ หรือถ้าใช้ teal มากจนดูเป็นสัญญาณอันตราย

### 8. กรอบกระดานหุบเถ้า
**ไฟล์:** `board_frame_ashen.png` · **ผืนผ้าใบ:** 1536x1536 · **พื้นหลัง:** magenta · **ตัด:** ภาพเดียว ไม่ต้องตัด (คีย์สีแมเจนตาตรงกลางออก)
**ใช้ทำอะไร:** กรอบวงแหวนรอบกระดานลูกเต๋าในแผนที่หุบเถ้าอเวจี โดยตรงกลางจะถูกคีย์ออกให้เห็นกระดาน
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. A square board frame ring seen flat from directly above, canvas 1536x1536. The frame is a ring of dark basalt stone that runs along all four outer edges of the canvas. The ring is about 10% of the canvas thick on each side (roughly 150 pixels), with straight, even inner edges. At each of the four corners stands a squat basalt pillar wrapped in heavy iron chains, seen from above. Thin ember cracks glowing orange run along the length of the ring like seams of banked fire. Small round iron rivets shaped like dice pips are set in neat groups along the rim. Palette: coal black basalt, ash grey highlights, ember orange cracks and bone white rivet highlights. There is no teal on the frame. The entire centre area inside the ring is flat, solid #FF00FF magenta with a clean, crisp inner edge. Nothing from the frame intrudes into it: no chains, no ash, no sparks, no glow and no shadow spill onto the magenta. All ember glow stays inside the stone of the ring. No pink or magenta in the frame itself, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าความหนาของกรอบประมาณ 10% เท่ากันทั้งสี่ด้าน ขอบในเป็นเส้นตรงคมชัด และพื้นที่ตรงกลางเป็นแมเจนตา #FF00FF ล้วนไม่มีเงาหรือแสงเรืองซึมเข้ามา เพื่อให้คีย์สีออกได้สะอาด เสาสี่มุมต้องมีโซ่ และหมุดต้องเป็นแต้มลูกเต๋า ให้สั่งทำใหม่ถ้าขอบในโค้งหรือหนาไม่เท่ากัน ถ้ามีสีชมพูหรือม่วงปนในตัวกรอบ ถ้าแสงรอยร้าวล้นออกนอกหิน หรือถ้ามีข้อความหรือสัญลักษณ์อื่นแทนแต้มลูกเต๋า

### 9. ไอคอนหนี้ถ่าน
**ไฟล์:** `ui_ember_debt.png` · **ผืนผ้าใบ:** 1536x512 · **พื้นหลัง:** magenta · **ตัด:** 3 ชิ้น 1 แถว x 3: coal_empty, coal_lit, collectors_due
**ใช้ทำอะไร:** ไอคอนบน HUD ที่แสดงช่องหนี้ถ่านว่าว่างหรือติดไฟ และแสดงสถานะว่าดินแดนกำลังมาทวงหนี้
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. UI icon sheet, grid exactly 1 row x 3 columns on flat #FF00FF magenta. Every cell is the same size (512x512). Each icon is centred with clear empty space around it, and nothing touches a neighbouring cell. All icons share the same scale and outline weight. These icons are shown small on the HUD, so use bold, chunky, instantly readable silhouettes with a thick dark outline and minimal fine detail. Reading order left to right:
Cell 1 COAL_EMPTY: an empty debt slot. A dark, cold, round coal socket set in a ring of grey ash stone. The hollow is black and unlit, with no glow at all.
Cell 2 COAL_LIT: one glowing debt coal. A chunky faceted lump of coal with bright ember-orange cracks across its surface and a tiny soulfire-teal spark glowing at its core. The glow stays tight to the coal.
Cell 3 COLLECTORS_DUE: a status icon meaning the realm is collecting its debt. A clawed iron gauntlet hand grips a coal from below. The coal burns with a strong soulfire-teal centre and orange edges, and the teal is the dominant accent so the icon reads as a danger warning.
Palette: coal black, ash grey, bone white highlights, ember orange, and soulfire teal only where described. No pink or magenta in the subject, no glow or shadow bleeding onto the background, no text.
```
**ตรวจหลังได้ภาพ:** ย่อภาพดูที่ขนาดเล็กประมาณ 32–48 พิกเซล แล้วตรวจว่าทั้งสามไอคอนยังแยกกันออกชัด ช่องว่างต้องมืดสนิทไม่มีแสง ถ่านติดไฟต้องมีแกน teal เล็ก ๆ และมือเหล็กต้องเด่นด้วย teal เป็นสัญญาณอันตราย ให้สั่งทำใหม่ถ้าไอคอนใหญ่ไม่เท่ากันหรือเส้นขอบหนาไม่เท่ากัน ถ้ารายละเอียดละเอียดจนอ่านไม่ออกเมื่อย่อ ถ้าแสงเรืองซึมลงพื้นแมเจนตา หรือถ้ามีสีชมพูในตัวไอคอน

### 10. เอฟเฟกต์ปล่องกำมะถันปะทุ
**ไฟล์:** `fx_brimstone_erupt.png` · **ผืนผ้าใบ:** 1536x1024 · **พื้นหลัง:** black · **ตัด:** 6 ชิ้น 2 แถว x 3: f1, f2, f3, f4, f5, f6
**ใช้ทำอะไร:** แอนิเมชันการปะทุของปล่องกำมะถันจากพื้น ใช้เป็นเอฟเฟกต์อันตรายในแผนที่หุบเถ้าอเวจี
```
Chunky high-detail 16-bit style pixel art, warm storybook fantasy, clean dark outline, soft top-left light, matching the attached style reference. FX sprite sheet, grid exactly 2 rows x 3 columns on pure black #000000, additive-blend friendly. Every cell is the same size (512x512). Frames run f1 to f6 in reading order: row 1 left to right is f1, f2, f3; row 2 left to right is f4, f5, f6. In every frame the effect is anchored at the exact same point, the bottom-centre of the cell, where a small floor vent sits. The effect stays centred horizontally, and nothing crosses the cell borders, including the tallest flames and sparks.
f1: thin cracks around the vent glow ember orange, with faint heat shimmer.
f2: a puff of ash-grey smoke rises from the vent.
f3: a column of fire bursts upward, bright orange with a hot pale core.
f4: the column at its peak height, tall but still inside the cell, with chunky lumps of glowing brimstone flung out to the sides.
f5: the column breaks apart into falling orange sparks, with a brief soulfire-teal flicker at its core.
f6: a few fading embers and a thin wisp of smoke drift above the cooling vent.
Palette: ember orange, hot yellow-white cores, ash grey smoke, and soulfire teal only as the f5 core flicker. No gore, no skulls, no text.
```
**ตรวจหลังได้ภาพ:** ตรวจว่าจุดยึดที่ปล่องอยู่กลางล่างตำแหน่งเดียวกันทุกเฟรม เพื่อให้เล่นต่อกันแล้วไม่สั่นหรือเลื่อน เปลวไฟในเฟรม f4 ต้องไม่ล้นขอบช่อง และพื้นหลังต้องเป็นดำ #000000 ล้วนเพื่อใช้ additive blend ได้ ลำดับการปะทุต้องอ่านออกชัดตั้งแต่รอยร้าว ควัน เปลว จุดพีค ประกาย ไปจนจางหาย ให้สั่งทำใหม่ถ้าเฟรมเรียงผิดลำดับ ถ้าตำแหน่งปล่องขยับ ถ้าพื้นหลังไม่ดำสนิทหรือมีขอบทึบ ถ้ามีข้อความ หรือถ้าสี teal โผล่ในเฟรมอื่นนอกจาก f5
