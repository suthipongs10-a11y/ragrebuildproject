# DICEBOUND: Skill Paths, Shared System & UX

---

## 1. Path-Choice Screen

### When it appears
- **Trigger:** A class's skill reaches **Lv2 for the first time**. The source does not matter: scroll tile, triple, or fortune-spirit blessing.
- **Timing:** It opens after the tile, triple or blessing resolves and before any fight starts. It pauses the run like a reward pick.
- **Multiple triggers** (for example, a triple and a scroll on the same turn): queue them. Show one screen per class, in the order the levels were gained.
- **Absent class:** If a triple levels a class you have no hero for, the level is banked. The choice appears **the moment that class is first recruited** (see §4).

### Can it be deferred?
**Recommendation: yes, once and briefly.**
- **"Decide later"** keeps the starter skill. It still gets the Lv2 power scale (×1.1).
- A pulsing badge appears on that hero's team-bar portrait.
- The choice is **forced before the next gate fight**.
- Why: this serves pillar 2. The player can roll toward the gate, read the boss telegraph and the gate roster, then commit. The cost of waiting is the path skill's spike.
- **Mis-click safety:** A chosen path can be **undone for free until the next die roll**.

### Card layout (2–3 cards, side by side)

| Zone | Content |
|---|---|
| Header | Path name (EN/TH), emblem, path colour band (hex) |
| Fantasy line | One italic sentence |
| Live preview | Loops the Lv2 skill fx (reused fx sheet, tinted) on a dummy foe row |
| Lv2 block (bright) | Skill icon, rule text, **numbers at your current level**, charge |
| Lv3–Lv5 rows (dimmed, lock icon) | Trait, empowered skill and ultimate, one line each. Shows "Unlocks now" if the level is already ≥ that tier |
| Strong vs / Weak vs | Monster-role icons (swarm, tank, armored, flyer, healer/summoner, poisoner, boss), green and red |
| Tip | "Pick this if…" line |

### How players compare paths
- **Context strip** (top of screen): next gate preview with its roles and boss icon, and your current team composition with gaps flagged. Example: "No AoE".
- **Compare (X / ▢):** All cards expand to four rows aligned horizontally. Lv2 sits next to Lv2, ultimate next to ultimate, and numbers are highlighted.
- **Role match:** A role icon glows on a card when it appears in the next gate roster.

### Gamepad / Steam Deck flow
| Input | Action |
|---|---|
| D-pad / L-stick ←→ | Focus card (card lifts and its preview plays) |
| A | Choose, then confirm prompt (A again) |
| Y | Details: full-screen card with tooltip glossary for statuses |
| X | Compare toggle |
| B | Decide later (needs a confirm; hidden when the choice is forced) |
| L1/R1 | Peek team sheet |

- Minimum text size: 16 px at 1280×800.
- The whole screen is touch-friendly on Deck.

### Copy (EN / TH)
| Key | EN | TH |
|---|---|---|
| title | Choose a Path: {Class} | เลือกสายวิชา: {ชื่อคลาส} |
| subtitle | Your {Class} has mastered the basics. Where will the dice lead? | {ชื่อคลาส} ชำนาญพื้นฐานแล้ว ลูกเต๋าจะพาไปทางไหนดี? |
| btn_choose | Choose this Path | เลือกสายนี้ |
| btn_confirm | Confirm | ยืนยัน |
| btn_details | Details | รายละเอียด |
| btn_compare | Compare | เปรียบเทียบ |
| btn_later | Decide Later | ไว้ตัดสินใจทีหลัง |
| btn_back | Back | ย้อนกลับ |
| confirm_body | This path lasts the whole run (free undo until your next roll). | สายวิชานี้จะติดตัวไปตลอดการเดินทางรอบนี้ (ยกเลิกได้ฟรีก่อนทอยเต๋าครั้งถัดไป) |
| badge_pending | Path ready! | มีสายวิชารอเลือก! |
| forced | Choose before the gate fight | ต้องเลือกก่อนสู้ด่านประตู |
| tier_lv2 / lv3 / lv4 / lv5 | Path Skill / Path Trait / Empowered / Ultimate | สกิลประจำสาย / พรสวรรค์ประจำสาย / สกิลขั้นสูง / ท่าไม้ตาย |
| strong / weak | Strong vs / Weak vs | ถนัดรับมือ / แพ้ทาง |
| unlocks_now | Unlocks now | ปลดล็อกทันที |
| next_gate | Next gate | ด่านประตูถัดไป |

---

## 2. Showing the Path (Pillar 3)

The hero changes visibly at each tier, so growth reads at a glance.

| Tier | Battlefield change | Implementation |
|---|---|---|
| Lv2 | **Weapon glow** in the path hex, plus the **path emblem** (12 px pip) left of the HP bar | Shader outline on the weapon mask region; shared emblem atlas |
| Lv3 | **Ground ring** at the feet with a slow pulse; the trait icon appears beside the emblem when the trait triggers | One greyscale ring sheet, tinted per path |
| Lv4 | Ring brightens and **rising motes** drift up | One greyscale mote sheet, tinted |
| Lv5 | **Ultimate gauge** under the HP bar; the aura flares while the gauge is full | Code plus a gauge frame |

- **Colour-blind safety:** Every emblem has a distinct *shape* (flame, flake, bolt, and so on), never colour alone. The emblem tooltip names the path.

**Team bar and board:**
- Portrait frame tinted in the path colour, plus the emblem corner.
- The board pawn gets a tiny ring of emblem dots, one per class on a path.

**Character sheet:**
- Path banner (colour, emblem, name EN/TH).
- A **4-step track** (Lv2–5) with filled or empty pips. The next unlock is shown with its source hints: "Scroll tiles, triples, blessings".
- Ultimate rule text and live gauge.
- Weapon rarity extras listed under the path skill (legendary/mythic lines are greyed until owned).

---

## 3. Ultimate Presentation

### Gauge rule (system default; a class doc may override)

Fights last about 4 rounds and the path skill casts roughly every 4–5 actions. A gauge that resets every fight would rarely fill. Default rule:
- **3 pips.** +1 each time the path skill is cast. +1 at the start of every **gate fight**.
- The gauge **carries between fights** within the run and resets only when the ultimate fires.
- Limit: **once per fight.**
- If the owner dies, the gauge is kept (the class "remembers").

### Gauge display
- Three segmented pips under the HP bar, in the path colour.
- When full: gold shimmer, the emblem spins, and a soft chime plays.
- The ultimate fires **on the owner's next action** and replaces it. It is never mid-turn, which keeps combat readable.

### Sequence and timing

| Phase | ×1 (ms) | ×2 (ms) | Notes |
|---|---|---|---|
| Dim battlefield to 40% and freeze | 0–120 | 0–60 | |
| Cut-in band slides in | 120–300 | 60–150 | Middle-third band in the path gradient, speed lines |
| Hold: hero + name | 300–900 | 150–450 | Hero sprite at 3× nearest-neighbour with path rim light. Ultimate name EN large, TH below |
| Band out | 900–1050 | 450–520 | |
| Ultimate fx plays | 1050–2050 | 520–1020 | fx sheet at 8 fps (×1) or 16 fps (×2) |
| Impact | ~1450 | ~720 | Shake 6 px / 200 ms (×2: 4 px / 120 ms); one 60 ms flash at 35% white max |
| Numbers + recover | to 2300 | to 1200 | Damage numbers 1.5× size in the path colour |

### Short cut-in
Used for the **3rd+ ultimate in a fight**, or when the "Short cut-ins" setting is on: no band, a name banner only, 300 ms hold. Total is about 1500 ms at ×1 and 800 ms at ×2.

### Photosensitivity
No more than 1 flash per ultimate, and never more than 3 flashes per second across chained ultimates.

### Reduced motion (setting, default off; auto-on with the OS flag)
- No shake, no flash, no slide.
- The banner fades in over 150 ms.
- The fx plays at 60% opacity, or as a single static impact frame plus a path-colour vignette.
- Numbers and outcome stay unchanged. Total is about 900 ms.

### Queue rules (several ultimates ready in the same round)
1. Each ultimate resolves on its owner's own action, in normal action order. This sequences them naturally.
2. Gap of at least 250 ms between two ultimates. The second skips the dim-in because the screen is already dimmed.
3. Two ultimates **back-to-back with no action between** become a **"Chain"**. A split band shows both heroes, and the second hold is shortened to 300 ms.
4. If no valid target remains (the wave is cleared), the ultimate is **not consumed** and the gauge stays full.
5. Boss telegraphs still display. An ultimate never cancels a telegraph unless that path explicitly says so.

---

## 4. Edge-Case Rules

| Case | Rule (recommended) |
|---|---|
| Two heroes of one class | **Share the path** (level is per class). Each has its own charge and own ultimate gauge, and both can ultimate in the same fight. Balance lever if the sim flags it: the duplicate's ultimate deals 70%. |
| Class recruited at Lv2+ | Choice screen **immediately** after recruitment resolves. All tiers ≤ current level unlock at once; cards show "Unlocks now". |
| Class with banked levels, no hero | No choice until first recruited. |
| Hero dies / is replaced | The path stays with the class for the run. A new hero of that class inherits it, and the gauge persists. |
| Level-up while a choice is pending | Queued. The pending card updates its "Unlocks now" rows. |
| Respec | Free undo until the next roll. After that, respec costs **40% of current gold (minimum 15)**, offered by a fortune-spirit blessing option ("Unwrite the Path" / "ลบรอยทางเดิม"). It is not a permanent menu button, because commitment is the point of pillar 2. |
| Save/load | Save fields: `pathByClass {class: pathId\|null}`, `pendingPathChoices[]`, `pathDeferred: bool`, `ultGauge[heroId]` (int 0–3). Autosave at turn start; the gauge is saved, but mid-fight state is not. All paths are always offered, so there is nothing to save-scum. **Migration:** old saves load with null paths; any class at Lv2+ gets a pending choice on load. |
| Smart bot | Never defers unless the next gate roster is unknown. Score per path: `Σ(next 2 gates + current lap roles × strongVs/weakVs matrix) + 2×team-gap bonus (e.g. no AoE → AoE path) + 0.5 diversity bonus − duplicate-role penalty`. Role tags come from the same JSON the card displays, so the UI and the bot can't drift apart. Ultimate: always fire; no holding. |

---

## 5. New Art Assets

P = total number of paths (expected about 13). Cut-in portraits are **not** needed for v1: the 3× hero sprite plus rim light does the job.

| File | Size / frame | BG | Frames | Description |
|---|---|---|---|---|
| `fx_ult_{class}_{path}.png` (×P) | 640×360 (sheet 4×2) | Black (additive) | 8 | Screen-filling ultimate per path; the hero piece of each path |
| `fx_skill_{class}_{path}.png` (only where no existing fx fits) | 192×192 | Black | 6 | Lv2/Lv4 path skill impact; otherwise reuse the existing 6-frame fx tinted |
| `ui_path_emblems.png` | 32×32 (+16×16 row) | Magenta | P icons | Shape-distinct path emblems for HP bar, team bar and cards |
| `fx_aura_ring.png` | 96×32 | Black | 6 | Greyscale ground ring, tinted per path (Lv3+) |
| `fx_aura_motes.png` | 64×96 | Black | 6 | Greyscale rising motes, tinted (Lv4+) |
| `fx_path_awaken.png` | 192×192 | Black | 8 | Greyscale burst when a path is chosen or a tier unlocks, tinted |
| `fx_ult_ready.png` | 48×48 | Black | 6 | Sparkle loop on a full ultimate gauge |
| `ui_ult_band_lines.png` | 1280×240 | Black | 4 | Speed-line overlay for the cut-in band (band colour drawn in code) |
| `ui_ult_gauge.png` | 48×8 | Magenta | 1 | 3-segment gauge frame |
| `ui_path_card.png` | 320×480 (9-slice) | Magenta | 1 | Card frame with header slot, tier rows and lock icon |
| `ui_role_icons.png` (skip if it already exists) | 24×24 | Magenta | 8 icons | Swarm, tank, armored, flyer, healer/summoner, poisoner, exploder, boss |
| `ui_tier_pips.png` | 16×16 | Magenta | 3 states | Empty / filled / next-unlock pip for the sheet track |
| `portrait_{class}.png` (v2, optional) | 256×256 | Magenta | 1 | Class cut-in portrait; the path rim colour is applied in code |

**Totals for v1:** P ultimate sheets plus about 9 shared files. Weapon glow is a shader and needs no asset.

---

## 6. Balance-Test Plan

### Sim setup
- 2,000 runs per configuration, per difficulty (Normal / Hard / Hell). Fixed seed sets so every configuration faces the same dice.
- Bot variants:
  - **Baseline:** current game, no paths.
  - **Smart-path:** bot picks paths as described in §4.
  - **Random-path:** bot picks paths at random.
  - **Forced-path ×P:** each path forced whenever its class appears.
  - **Duplicate stress:** two heroes of the same class on the same path.

### Measure
- Win rate and average lap reached.
- Gate-fight win rate by role (swarm, tank, flyer, healer, boss) against each path. This produces the strong/weak matrix check.
- Per path:
  - Pick rate (smart bot).
  - Win-rate delta when picked.
  - Share of team damage and healing.
- Ultimates:
  - Fire rate (fights where the owner lives).
  - Share of fight damage.
  - Percentage of boss HP removed by one ultimate.
- Stun/freeze-type uptime on bosses.
- Rounds per fight, and real seconds per lap at ×1 and ×2 (presentation cost).

### Targets
| Metric | Target |
|---|---|
| Smart-path vs baseline win rate | +6 to +10 pp (Normal), +4 to +8 pp (Hell) |
| Random-path vs baseline | ≥ +2 pp (no trap paths) |
| Path win-rate spread within a class | ≤ ±4 pp of the class mean |
| Smart-bot pick rate | 20–60% (3-path classes), 35–65% (2-path classes) |
| Ultimate share of fight damage/heal | 10–25% |
| Ultimate fired by gate fights from lap 5 on | ≥ 70% |
| Seconds per lap at ×1 | ≤ +15% vs baseline |

### Red flags (block the ship)
- Any path more than 6 pp from its class mean, or picked more than 75% of the time.
- One ultimate removes more than 35% of a boss's HP.
- Boss control uptime above 25%.
- Duplicate-class teams above +15 pp.
- Fights averaging under 2 rounds (waves trivialised).
- An offense cleric path that makes healer-less teams dominant.
- Any role (for example, flyers) whose gate win rate drops by more than 10 pp for every path. That would mean the paths ignore it.
