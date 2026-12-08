# WINDRUNNER (Archer) · Paths

## 1. Class summary + starter

**Role:** A backline sniper who chooses what dies first. The two paths split the class's core question:
- **Bramble** kills *the right one*: back-row healers and summoners, and anything big that needs to rot.
- **Gale** kills *the many*: swarms, flyers diving the backline, and thieves.

**Lv1 starter: `piercing_shot`** (foe_back 180% + poison 3, charge 5). `arrow_rain` is retired.
- It is the archer's identity: it reaches past the tank, which no other class's starter does.
- It seeds both paths. Poison and back-targeting lead into Bramble. Gale brings the volley back in a bigger form, so the switch feels like a promotion.
- `arrow_rain` overlaps the mage's AoE niche. Removing it gives the Hexweaver room.

**Numbers rule:** All numbers below are base values. The level multiplier applies on top (Lv2 ×1.1, Lv3 ×1.2, Lv4 ×1.3, Lv5 ×1.4).

**Ultimate gauge (both paths):** 4 pips.
- Casting the path skill gives +2 pips.
- Each path has its own +1 trigger (listed in its table).
- When the gauge is full, the ultimate replaces Windrunner's next action.
- The ultimate fires once per fight, and the gauge resets each fight.

---

## 2A. Way of the Bramble · วิถีพงหนาม
**Hero title:** Bramblewarden · ผู้พิทักษ์พงหนาม
**Colour:** Moss `#4E8A3A` + berry crimson `#B8324B`. Motif: thorned vines, seed-pods, snake-eye dice pips.
**Fantasy:** A patient forest stalker who plants a thorn in the one foe that matters and lets the forest do the rest.

| Lv | Name EN / TH | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Thornseed Shot** / ศรเมล็ดหนาม | damage {foe_back}; poison {foe_back}; mark {foe_back} | 150% ATK; poison 4; mark +20% dmg taken, 2 rds | charge 5 |
| 3 | **Briar-Tipped** / ปลายศรหนามพิษ (trait) | Plain attacks target a **marked** foe if one exists, otherwise foe_back. Each plain attack adds poison 1. | poison 1 per hit | passive |
| 4 | **Thornseed Snare** / ศรเมล็ดหนามบ่วงรัด | damage {foe_back}; poison; mark; **chill** {foe_back} (vines bind its gauge) | 170% ATK; poison 5; mark +25%, 3 rds; chill −50% charge, 2 rds (boss −25%) | charge 5 |
| 5 | **Snake-Eyes Harvest** / ฤดูเก็บเกี่ยวตางู (ULT) | poison {foe_all}; mark {foe_all}; then **Bloom** on every poisoned foe | poison 5 all; mark +20%, 2 rds; Bloom = 30% ATK per stack (max 10 counted) | 4 pips: +2 per path cast, **+1 when a poisoned foe dies** |

**Weapon add-ons (Thornseed Shot / Snare):**
- **Legendary:** +2 poison stacks on the main target.
- **Mythic:** Also hits foe_most_charge for 80% ATK + chill −50%, 2 rds. Two healers or casters get bound at once.

**Strong vs:**
- **Healers and summoners:** back-targeting plus chill delays their heal or summon gauge.
- **Tanky and armored:** poison and Bloom ignore armor.
- **Bosses:** mark amplifies the whole team's damage, and poison ticks every round.

**Weak vs:**
- **Swarms:** single-target until the ultimate.
- **Flyers:** they reach the backline and nothing punishes them.
- **Explode-on-death:** slow kills let them line up.

**Board / dice synergy — "The Snake Bites First":** Rolling a **1** means the next fight starts with all foes at poison 2. The worst roll becomes a Bramble player's favourite (pillar 1).

**The ultimate looks like:**
- **Frame 1:** The screen darkens to moss-green. Cut-in: the Windrunner's face half-hidden in leaves, two crimson dice showing **⚀⚀ snake eyes** glowing in her pupils.
- **Frame 2:** She fires a single arrow straight *up*. It bursts into a canopy of thorn-vines that rains seed-pods across every foe. Each foe sprouts a crimson thorn-ring (the mark) and a ticking berry counter (its poison stacks).
- **Frame 3 (Bloom):** Every berry swells and pops in a staggered ripple left to right. Big crimson numbers rise from each foe, scaled in size by stack count, while petals and thorns scatter across the whole battlefield.
- **Scale:** The vines fill the top third of the screen.

**On-path hero look:**
- Moss-green aura with drifting thorn-leaves.
- The bow limbs grow living briar.
- Arrowheads glow berry-crimson.
- A small seed-pod quiver hangs at the hip.

---

## 2B. Way of the Gale · วิถีวายุ
**Hero title:** Galefletcher · ช่างศรวายุ
**Colour:** Sky teal `#7FD4E8` + sun gold `#F2C14E`. Motif: white feathers, wind ribbons, six-pip dice faces.
**Fantasy:** A wind-blessed archer whose arrows never travel alone, and who guards the backline from the sky.

| Lv | Name EN / TH | Effect (building blocks) | Numbers | Charge / gauge |
|---|---|---|---|---|
| 2 | **Featherfall Volley** / ห่าศรขนนก | damage {foe_all}; then damage {foe_least_hp} (finisher) | 50% ATK all; +60% ATK finisher | charge 5 |
| 3 | **Crosswind** / ลมสวนพิทักษ์ (trait) | **Counter-shot:** when a foe damages a backline ally (row ≥1, including Windrunner), she instantly shoots that foe. | 40% ATK; max 1 per round | passive |
| 4 | **Spearwind Volley** / ห่าศรทะลวงลม | Featherfall Volley + a piercing line: damage {foe_front} then damage {foe_rest, maxTargets 2} | 60% all; line: 120% front, 90% to next 2 | charge 5 |
| 5 | **Six-Winds Barrage** / ห่าศรหกสายลม (ULT) | 6 waves of damage {foe_all}; final arrow damage {foe_most_hp}; then **surge** {self} | 6 × 35% all (210% total); final 150%; surge +25% ATK, 2 rds | 4 pips: +2 per path cast, **+1 per counter-shot** |

**Weapon add-ons (Featherfall / Spearwind):**
- **Legendary:** One extra finisher arrow: foe_least_hp 50% ATK.
- **Mythic:** After casting, surge self +25% ATK for 2 rds, so counter-shots and plain attacks hit harder.

**Strong vs:**
- **Swarms:** every hit lands on all foes.
- **Flyers:** each dive into the backline triggers a counter-shot.
- **Gold thieves:** they are low-HP and get finished off.
- **Explode-on-death:** they are cleared early, before they cluster.

**Weak vs:**
- **Armored:** many small hits get shaved by armor.
- **Healers:** spread damage gets healed back.
- **Single tanky bosses:** most of the volley is wasted.

**Board / dice synergy — "Tailwind":** Rolling a **6** gives Windrunner +2 skill charge at the start of the next fight, and her first path cast that fight gives +1 extra ult pip. Bramble loves low rolls and Gale loves high rolls, so every face of the die matters to someone.

**The ultimate looks like:**
- **Frame 1:** A bright gold flash. Cut-in: the Windrunner mid-leap against a teal sky, hair and cloak streaming, a giant **⚅ six-face** die spinning behind her.
- **Frames 2–7:** Six wind-rings bloom one by one across the top of the screen, one per pip of the die. Each ring releases a sheet of feather-arrows that sweeps the whole enemy line, with a satisfying "thup-thup-thup" rhythm.
- **Final frame:** All six rings collapse into one golden spear of wind. It slams the largest foe while the battlefield fills with drifting white feathers.
- **Scale:** Edge to edge, with the camera shaking lightly on the final hit.

**On-path hero look:**
- Teal wind ribbons spiral around her feet.
- The bowstring glows gold.
- White feathers fall from her cloak.
- Faint wind-rings circle each backline ally, showing Crosswind is active.

---

## 3. New mechanics, rules and readability

### Opened monster blocks (no new code concepts)

**mark (Bramble)**
- **Rule:** The foe takes +X% damage from all heroes for N rounds. Reapplying refreshes duration and keeps the higher %.
- **Bosses:** Full effect. It is a team-play reward, not a lockdown.
- **Readability:** A crimson thorn-ring under the foe, with a round counter.

**chill (Bramble Lv4 / mythic)**
- **Rule:** The foe gains X% less skill charge for N rounds. Reapplying refreshes and does not stack.
- **Bosses:** Effect is halved (−25%), and it cannot delay a boss's telegraphed big move past the turn it was announced.
- **Readability:** Shown as green vines coiled around the foe's charge gauge, a reskin of the monster chill VFX so players read it as "bound" and never as ice.

**surge (Gale ult / mythic)**
- **Rule:** Self ATK +X% for N rounds. Does not stack; refreshes.
- **Readability:** A gold glow on the bow.

### New mechanic, Bramble: **Bloom** (poison detonation)
- **Damage:** Each poisoned foe instantly takes **30% of Windrunner's ATK per poison stack**, counting a maximum of 10 stacks.
- **Armor and shields:** Bloom damage ignores armor, like poison ticks. It is **blocked by shields**, so monster wards remain an answer.
- **After Bloom:** The foe keeps half its stacks, rounded down, so poison keeps ticking.
- **Bosses:** No special resistance. The 10-stack cap is the limit.
- **Readability:** Every poisoned foe already shows a berry icon with its stack number. Bloom pops it, and the damage number's size scales with stacks.

### New mechanic, Gale: **Counter-shot** (reactive attack)
- **Trigger:** After a foe's attack deals damage to any hero in row ≥1, Windrunner fires at that foe for 40% ATK.
- **Limits:** Once per round. It does not trigger off poison, burn or explosions, and only fires if Windrunner is alive.
- **Order:** It resolves immediately and can kill the foe before its follow-up hits.
- **Readability:**
  - A teal wind-ring circles each protected backline ally.
  - When the shot fires, the ring flashes gold and a feather-streak zips to the attacker.
  - A small "1/round" pip on the archer's portrait greys out once used.

### Counterplay and balance notes
- **Bramble is slow:**
  - Total damage on Lv2 is about 150% plus poison, but it lands on the *right* target and amplifies the team by 20–25%.
  - Monster cleansers or healers that remove poison are a soft counter.
  - Shields blunt Bloom.
- **Gale is wide:**
  - Lv2 deals about 260% total ATK into 4 foes, but armor eats each hit.
  - Counter-shot needs enemies to dive the backline. Against a pure tank-and-heal wall it rarely fires, and the ultimate fills slower.
- **Ultimate parity:**
  - Six-Winds deals about 210% to all plus a 150% spike, with armor applying per hit.
  - Snake-Eyes typically deals about 150–240% per foe ignoring armor (5 fresh stacks plus 0–3 existing), plus a team mark.
  - Bramble's ultimate is better on few big foes, Gale's on many small ones.
- **No mandatory pick:**
  - Swarm and flyer laps favour Gale.
  - Healer, summoner and boss laps favour Bramble.
  - In Hard and Hell, gate variety means both stay live.

---

## 4. Choice-card tips

| Path | EN | TH |
|---|---|---|
| Bramble | **Pick this if** enemy healers and summoners keep undoing your work, or you need armor-proof damage for bosses. | **เลือกสายนี้ถ้า** นักบวชกับผู้อัญเชิญฝั่งศัตรูคอยกวนใจ หรืออยากได้ดาเมจทะลุเกราะไว้ล้มบอส |
| Gale | **Pick this if** swarms and flyers are overrunning your backline and you want every arrow to hit them all. | **เลือกสายนี้ถ้า** ฝูงมอนสเตอร์กับตัวบินบุกแนวหลังไม่หยุด และอยากให้ทุกลูกศรกวาดศัตรูทั้งฝูง |
