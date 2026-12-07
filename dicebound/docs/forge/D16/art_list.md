# DICEBOUND: The Underhearth Art Request List

This list uses the working names **The Underhearth** (map), **Ossvane, the Hearthless King** (final boss form 1) and **Ossvane Unbound** (form 2). If the design doc uses different names, swap them in and keep the IDs.

## Global Conventions

- **Palette:** ember orange, coal black, ash grey, bone white, and "soulfire" teal as the readable accent. The teal marks every telegraph and status, so players learn one colour for "danger incoming."
- **Backgrounds:** **Magenta #FF00FF** for sprites, tiles, icons and UI, keyed out in engine. **Black #000000** for light FX, rendered with additive blend.
- **Pixel scale:** native resolution, no anti-aliasing to the background. Keep a 1px dark outline on all sprites.
- **Frame sizes:**

| Asset type | Frame size |
|---|---|
| Regular monsters | 64×64 |
| Mini-bosses | 96×96 |
| Boss form 1 | 128×128 |
| Boss form 2 | 160×160 |
| FX | 64×64, 6 frames |
| Tiles | 48×48 |
| Status icons | 16×16 |

- **Pose order on monster strips:** idle, attack, hit (left to right).
- **Pose order on boss strips:** idle, attack, windup, special, hit, death.
- **Tone:** storybook dark. Silhouettes, chains, coals and bone-like masks are fine. No blood or gore, and no religious symbols. Pips and dice faces replace any sigils.

---

## Pack A: Core Playable (10 files)

*Priority 1. With Pack A alone, the map can be loaded, walked, and fought on, with placeholder gates.*

| ID | Asset | Canvas | BG | Slicing | Content |
|---|---|---|---|---|---|
| UH-A01 | Board frame | 640×360 | Magenta | Single image; centre play area keyed out | Basalt ring with chained corner pillars, ember cracks, and small dice-pip rivets along the rim. |
| UH-A02 | New board tiles | 288×96 | Magenta | 6 cols × 2 rows of 48×48; row 1 normal, row 2 "Branded" state | Ember Vent, Toll Brazier, Chainlock Vault, Bone Table (gamble), Soulwell (rest), Brand overlay (teal pip-ring that sits on top of any tile). |
| UH-A03 | Battle background A ("Coal Galleries") | 640×360 | None (opaque) | Single image; fixed 56px floor band at the bottom for unit placement | Mine-like cavern with hanging chain lanterns, glowing coal seams, and a distant teal soulfire river. |
| UH-A04 | Monster: Ashling | 192×64 | Magenta | 3 × 64×64 (idle / attack / hit) | Small soot-sprite with an ember heart and a lantern-wick tail; flings sparks. |
| UH-A05 | Monster: Chainhound | 192×64 | Magenta | 3 × 64×64 | Lean coal-dog with a loose shackle collar and glowing eye slits; lunging bite. |
| UH-A06 | Monster: Lantern Warden | 192×64 | Magenta | 3 × 64×64 | Hooded hollow figure carrying a teal cage-lantern; raises the lantern to drain charge. |
| UH-A07 | Monster: Coalback | 192×64 | Magenta | 3 × 64×64 | Squat armoured beetle with a back of smouldering coals; shell-slam. |
| UH-A08 | Monster: Pit Dealer | 192×64 | Magenta | 3 × 64×64 | Thin horned croupier with too many fingers and a tray of black dice; throws a die. |
| UH-A09 | Status icons (new) | 64×16 | Magenta | 4 × 16×16 | **Searbrand** (cracked heart, healing reduced), **Shackled** (closed chain loop, charge locked), **Ember Debt** (coin with flame), **Tolled** (hand over coin, gold tax). |
| UH-A10 | FX: Ember Burst | 384×64 | Black | 6 × 64×64 | Coal cracks, then flares, then pops into orange sparks with a teal core. Used for Ember Vent hits and Ember Debt detonation. |

---

## Pack B: Gates & Bosses (10 files)

*Priority 2. Pack B makes the elite, mini-boss and final gates real, so a full 10-lap run can be finished.*

| ID | Asset | Canvas | BG | Slicing | Content |
|---|---|---|---|---|---|
| UH-B01 | Elite variants I | 192×192 | Magenta | 3 rows × 3 cols of 64×64; rows = Ashling, Chainhound, Lantern Warden; cols = idle/attack/hit | Elite recolours with a teal crown-flame, heavier chains, and a dice-pip glow on the chest. The affix badge is drawn by the engine, not baked in. |
| UH-B02 | Elite variants II | 128×192 | Magenta | 2 cols × 3 rows of 64×64; rows = Coalback, Pit Dealer, spare; cols = idle/attack/hit (truncated) | **See note below this table.** Same elite treatment as B01. |
| UH-B03 | Mini-boss: The Knotted Gaoler | 288×96 | Magenta | 3 × 96×96 (idle / attack / hit) | Huge jailer of knotted chains with a keyring belly and a lantern face; whips chain across the hero line. |
| UH-B04 | Mini-boss: Mother Smoulder | 288×96 | Magenta | 3 × 96×96 | Stout furnace-matron with a grated door in her chest; spawns Ashlings from the door. |
| UH-B05 | Final boss form 1: Ossvane, the Hearthless King | 768×128 | Magenta | 6 × 128×128 (idle / attack / windup / special / hit / death) | Tall bone-masked king on a throne of stacked black dice, with a cold teal hearth in his chest. The windup raises a die overhead with a teal glow. The death pose shows the mask cracking. |
| UH-B06 | Final boss form 2: Ossvane Unbound | 960×160 | Magenta | 6 × 160×160 (idle / attack / windup / special / hit / death) | The throne collapses into him, leaving a towering ember giant with six orbiting dice and a cracked-open blazing teal hearth. The windup shows the dice aligning in a ring. The death pose shows the dice falling and the embers dimming. |
| UH-B07 | Boss cut-in portrait | 512×128 | Magenta | 2 × 256×128; frame 1 = form 1, frame 2 = form 2 | Wide dramatic bust for the intro and phase-change banners, with mask and eyes in the foreground. |
| UH-B08 | Battle background B ("Throne of the Underhearth") | 640×360 | None (opaque) | Single image; same 56px floor band as A03 | Vast hall with dice-stair terraces, hanging chain chandeliers, and a sealed hearth-gate behind. Used for the lap-10 gate and mini-boss gates. |
| UH-B09 | FX: Chain Bind | 384×64 | Black | 6 × 64×64 | Teal chain links snake in, wrap, cinch with a flash, then settle into a faint loop. Used to apply Shackled. |
| UH-B10 | FX: Soulsear Brand | 384×64 | Black | 6 × 64×64 | Teal pip-ring stamps down, sears, and fades to a glowing crack. Used to apply Searbrand and to flash Brand tiles. |

**Note on UH-B02:** this file is simplest as a 192×128 sheet: 2 rows (Coalback, Pit Dealer) × 3 cols (idle/attack/hit). That changes the slicing to 3 cols × 2 rows of 64×64, which is the version to commission. The table row above was a mistake; correct the sheet to **192×128**.

---

## Pack C: Presentation & Polish (8 files)

*Priority 3. Pack C covers map select, the unlock moment, and the boss signature FX. The map is playable without it, but it doesn't feel finished.*

| ID | Asset | Canvas | BG | Slicing | Content |
|---|---|---|---|---|---|
| UH-C01 | Map card background | 320×180 | None (opaque) | Single image | Storybook vignette: a dice-stair descending into an ember cavern, with Ossvane's silhouette faint on a far throne. |
| UH-C02 | Map card locked overlay | 320×180 | Magenta | Single image | Heavy chains and a padlock shaped like a die across the card. Shown until every other map has been beaten. |
| UH-C03 | Map emblem | 128×64 | Magenta | 2 × 64×64; frame 1 = normal, frame 2 = cleared (gold rim) | Cracked hearth with a single die inside showing one teal pip. |
| UH-C04 | FX: Hearthfall (boss special) | 384×64 | Black | 6 × 64×64; tiles under each targeted hero | Teal-and-orange pillar drops from above, impacts, splashes outward, then embers drift. Paired with the boss windup. |
| UH-C05 | FX: Toll Coin Drain | 384×64 | Black | 6 × 64×64 | Gold coins lift from a hero, turn teal, and stream upward. Used for Tolled and drain_charge visuals on this map. |
| UH-C06 | Boss windup telegraph marker | 192×32 | Magenta | 6 × 32×32 | Floating die above the boss that counts down pips 6 to 1. The engine shows the current count. |
| UH-C07 | Tile landing FX: Brand Trigger | 288×48 | Black | 6 × 48×48 | Pip-ring glow pulse on a tile when the pawn lands on a Branded tile. |
| UH-C08 | Reward chest: Underhearth Vault | 192×64 | Magenta | 3 × 64×64 (closed / opening / open) | Chained coal-iron chest with teal lock glow, used for the richer map rewards. |

---

## Totals & Readability Checklist

**Totals:** 28 files.
- 1 board frame and 1 tile sheet (5 new tile types plus the Brand state)
- 2 battle backgrounds
- 5 regular monsters, 5 elite variants and 2 mini-bosses
- 2 boss forms and 1 cut-in sheet
- 6 FX sheets (4 combat FX and 2 board FX)
- 1 four-icon status strip
- Map card, locked overlay and emblem
- Chest and telegraph marker

**Readability checks for the artist:**
- Every enemy that applies a new status shows **teal** on its attack pose. The Lantern Warden's lantern, the Gaoler's chains and the Pit Dealer's thrown die all carry it, so the source of each status is obvious.
- Boss windup poses (B05 and B06, frame 3) must read clearly different from idle at 1× zoom. Use a big pose change plus the teal glow, not small detail.
- Status icons must stay distinct in silhouette alone: heart, loop, coin-flame and hand.
- Elite variants must keep the base monster's silhouette, so players recognise the threat type instantly.