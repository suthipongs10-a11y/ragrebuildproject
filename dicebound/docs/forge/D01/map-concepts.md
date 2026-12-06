[
{
"id": "map_dune_caravan",
"name_en": "Dune Caravan Road",
"name_th": "เส้นทางกองคาราวานทราย",
"theme": "Warm desert trade road, sun-bleached bazaar tents and wandering caravans. Best fit for Act 1 (starter-friendly).",
"board_rule": "WIND. A wind banner shows Tailwind or Headwind. Tailwind: every roll moves +1 tile. Headwind: every roll moves -1 tile (minimum 1). Wind is re-rolled 50/50 at the start of each lap, and the next lap's wind is shown as a forecast. Landing on a Wind Vane tile lets you flip the current wind. Combos (pair, straight, triple) read the raw die value, not the wind-adjusted move. The nudge is applied after the wind modifier.",
"tile_set_changes": "Replace 2 gamble tiles with Wind Vane tiles. Replace 1 risk/trap tile with a Caravan Stall. Replace 1 campfire with an Oasis Well. Everything else stays standard.",
"three_new_tiles": [
{"name_en": "Wind Vane", "name_th": "ธงชี้ลม", "effect": "On landing, you may flip the wind (Tailwind <-> Headwind). Star 2: also flip the forecast for next lap. Star 3: gain +1 reroll when you flip."},
{"name_en": "Oasis Well", "name_th": "บ่อน้ำโอเอซิส", "effect": "Heal all units 15% max HP. In Tailwind also grant +1 starting skill charge to all units for the next wave. Stars add +5% heal each."},
{"name_en": "Caravan Stall", "name_th": "แผงพ่อค้าคาราวาน", "effect": "Offers 2 equipment items; pick 1 to buy. Price is -25% during Headwind (merchants are stuck, so they dump stock). Stars raise the maximum rarity offered."}
],
"enemy_themes": [
{"name_en": "Dust Skitterer", "name_th": "แมงป่องฝุ่นจิ๋ว", "signature_skill": "Quick Sting: every 4th attack applies poison (4% max HP per second for 4s)."},
{"name_en": "Hollow-Fang Jackal", "name_th": "หมาจิ้งจอกเขี้ยวกลวง", "signature_skill": "Pack Howl: at full charge all jackals gain +20% speed for 5s."},
{"name_en": "Glassback Scarab", "name_th": "ด้วงหลังแก้ว", "signature_skill": "Mirror Shell: reflects 30% of damage taken back to attackers for 3s."},
{"name_en": "Thirsty Bandit", "name_th": "โจรกระหายน้ำ", "signature_skill": "Coin Snatch: a hit steals 8 gold. Killing the bandit returns the gold."},
{"name_en": "Noon Acolyte", "name_th": "ผู้สวดสุริยะเที่ยงวัน", "signature_skill": "Noon Glare: blinds the highest-ATK ally, -30% ATK for 4s."},
{"name_en": "Burrowing Wormling", "name_th": "ลูกหนอนขุดทราย", "signature_skill": "Burrow Slam: untargetable for 2s, then deals 150% ATK to the nearest 2 units."},
{"name_en": "The Mirage Sovereign", "name_th": "จอมมายาทะเลทราย", "signature_skill": "Sandstorm Pavilion (boss): summons 2 mirage decoys; while any decoy lives the boss takes -50% damage. Decoys have 1 HP and explode for 80% ATK when killed.", "is_boss": true}
],
"why_it_is_fun": "It is a gentle opening that teaches planning. The player sees the wind forecast and decides whether to hold a nudge or flip the wind, so the same die face means different things each lap. Tailwind is for aggression and Headwind for shopping.",
"implementation_risk": "Low. It is one integer modifier on movement plus a UI banner. Watch for roll 1 under Headwind (clamp to 1), and make sure combos and the force dice ignore the wind modifier."
},
{
"id": "map_lanternvein_mines",
"name_en": "Lanternvein Mines",
"name_th": "เหมืองโคมเส้นแร่",
"theme": "Glowing crystal mine, rails, lanterns and mine carts. Fits early Act 1 to 2 as a risk-reward map.",
"board_rule": "MOMENTUM. The pawn rides a cart. Compare each roll's parity (odd/even) with the previous roll. Same parity: Momentum +1 (max 3) and the pawn moves roll + Momentum. Different parity: Momentum resets to 0 and the pawn moves the plain roll. During the wave, the team gets +5% ATK per Momentum stack. At Momentum 3 the cart is overloaded: landing on a recruit tile that turn gives -1 star on the recruit (min 1) because the cart is too fast to board properly.",
"tile_set_changes": "Replace 1 attack shrine with a Brake Pad. Replace 1 shield shrine with a Rail Switch. Convert the gold mine into a Crystal Seam. All other tiles stay.",
"three_new_tiles": [
{"name_en": "Brake Pad", "name_th": "แท่นเบรกรถราง", "effect": "Landing sets Momentum to 0 and grants the team a shield of 10% max HP for the next wave. Good for safe recruit stops."},
{"name_en": "Rail Switch", "name_th": "สวิตช์รางเหมือง", "effect": "Next turn, if the new roll breaks your parity chain, you may take one free reroll (consumed after use). Star 3: keeps the free reroll for 2 turns."},
{"name_en": "Crystal Seam", "name_th": "เส้นแร่ผลึก", "effect": "Gold mine variant: gain 10 x (Momentum + 1) gold, multiplied by star level. At Momentum 3 it also drops a common equipment shard (merges 3 shards into a common item)."}
],
"enemy_themes": [
{"name_en": "Lamp-Eye Bat", "name_th": "ค้างคาวตาตะเกียง", "signature_skill": "Flash Dive: dives at the back-line unit and blinds it for 3s (-40% crit)."},
{"name_en": "Rockhide Mole", "name_th": "ตัวตุ่นหนังหิน", "signature_skill": "Stone Curl: gains +60% DEF for 4s, taunts the front line."},
{"name_en": "Pickaxe Imp", "name_th": "ภูตจิ๋วขวานเหมือง", "signature_skill": "Chip Away: reduces target DEF by 8% (stacks 5 times)."},
{"name_en": "Cart Ghoul", "name_th": "ผีรถเข็นเหมือง", "signature_skill": "Runaway Cart: charges through the line dealing 120% ATK to each unit in a line."},
{"name_en": "Glowcap Sporeling", "name_th": "เห็ดเรืองแสงตัวน้อย", "signature_skill": "Lantern Spores: heals the lowest-HP enemy for 12% max HP."},
{"name_en": "Shaft Warden Golem", "name_th": "โกเลมผู้เฝ้าปล่องเหมือง", "signature_skill": "Cave-In: after 6s of combat, the ceiling drops, dealing 100% ATK AoE to the whole front row."},
{"name_en": "Queen Veinback", "name_th": "ราชินีหลังเส้นแร่", "signature_skill": "Geode Heart (boss): wraps in crystal absorbing 20% of max HP in damage. If the crystal breaks, deals 200% ATK AoE; if it survives 5s, she heals 15%.", "is_boss": true}
],
"why_it_is_fun": "Rolling becomes a parity game. Players chase the same parity for long chains and bigger buffs, but must decide when to brake. The speed gives power and the cost is losing recruit quality.",
"implementation_risk": "Low-medium. It needs one momentum counter and clear parity-history UI. Check interaction with combos (triple often keeps parity) and reroll/force dice (a forced die should still update the parity history)."
},
{
"id": "map_drifting_pads",
"name_en": "Mirewick Drifting Pads",
"name_th": "บึงมิเรวิกแพบัวลอย",
"theme": "Swamp of floating lily pads, fireflies and slow currents. Fits Act 2.",
"board_rule": "DRIFTING PADS. 4 tiles are submerged at any time (never the boss gate or campfire). Submerged tiles are skipped when counting steps, so the pawn hops over them and the ring is effectively shorter. After every turn the submerged set moves 1 tile clockwise. Submerged tiles trigger nothing and show a ripple icon. A tile that surfaces this turn is Fresh: if you land on it next turn, its effect is +1 star (temporary).",
"tile_set_changes": "Replace 2 risk/trap tiles with Glow Lotus and Reed Ferry. Replace 1 fate deck with Toadstool Ring. Everything else stays.",
"three_new_tiles": [
{"name_en": "Glow Lotus", "name_th": "บัวเรืองแสง", "effect": "Never submerges. On landing, gain +1 reroll and show the next turn's submerged tiles with arrows. Star 3: also +1 nudge charge this lap."},
{"name_en": "Reed Ferry", "name_th": "เรือพายกก", "effect": "On landing, move the whole submerged pattern clockwise or counter-clockwise up to 3 steps (choose). Use it to expose recruit tiles."},
{"name_en": "Toadstool Ring", "name_th": "วงเห็ดหนองน้ำ", "effect": "Your team's attacks apply poison (3% max HP per second) for this wave. If the tile was Fresh, poison is doubled and also spreads to an adjacent enemy once."}
],
"enemy_themes": [
{"name_en": "Padhopper Frog", "name_th": "กบกระโดดแพบัว", "signature_skill": "Tongue Yank: pulls the back-line unit to the front row and stuns for 1s."},
{"name_en": "Mudback Leech", "name_th": "ปลิงหลังโคลน", "signature_skill": "Drain Bite: lifesteals 40% of damage dealt for 5s."},
{"name_en": "Fogcap Witch", "name_th": "แม่มดหมวกหมอก", "signature_skill": "Pea-Soup Veil: all enemies get 25% dodge for 4s."},
{"name_en": "Reedspear Lizardfolk", "name_th": "นักรบกิ้งก่าหอกกก", "signature_skill": "Reed Volley: throws 3 spears at random targets, 70% ATK each."},
{"name_en": "Bog Bloom", "name_th": "ดอกหนองงอก", "signature_skill": "Spore Cloud: poisons all units in the front row (3% max HP per second for 5s)."},
{"name_en": "Sunken Bell Eel", "name_th": "ปลาไหลระฆังจม", "signature_skill": "Toll of the Deep: after the bell rings, all allies lose 10% of charge; the eel gains +1 charge per hit."},
{"name_en": "Old Mother Mireroot", "name_th": "ย่าเจ้าบึงรากโคลน", "signature_skill": "Rising Tide (boss): every 8s submerges the front 2 enemy-side cells, hiding allies from targeting for 3s and healing her 8% max HP.", "is_boss": true}
],
"why_it_is_fun": "The ring keeps shifting under the player's feet. The distance between tiles changes every turn, so recruit tiles that were close become far, and every roll needs a fresh read. Reed Ferry lets players steer the swamp like a puzzle.",
"implementation_risk": "Medium. Step counting over hidden tiles, nudge landing on a submerged tile (should skip to the next surfaced tile), lightning chains (count surfaced tiles only?), and UI clarity are the risks. Decide that chain distance uses surfaced tiles only."
},
{
"id": "map_swaying_bridge",
"name_en": "Gale Canyon Rope Bridge",
"name_th": "สะพานเชือกหุบเขาลมกรรโชก",
"theme": "Rope-and-plank ring bridge between sea-cliffs with gulls and wind chimes. Works as an Act 1-2 interlude.",
"board_rule": "PENDULUM. The bridge swings direction every turn: odd turns of the lap walk clockwise, even turns walk counter-clockwise. The pawn's facing is displayed on the HUD. When you land, you may spend your nudge to hold the same direction next turn instead of swinging. Because direction flips constantly, you often step back onto tiles you just used. A tile can trigger twice in a lap, but only the first trigger gives gold.",
"tile_set_changes": "Replace 1 bazaar with a Pivot Anchor. Replace 1 shield shrine with a Counterweight. Add a Chime Post in place of 1 gamble tile.",
"three_new_tiles": [
{"name_en": "Pivot Anchor", "name_th": "หลักยึดสะพาน", "effect": "On landing, choose the direction for your next turn (cw or ccw) and heal 8% HP. Star 3: also choose the direction of the turn after."},
{"name_en": "Counterweight", "name_th": "ตุ้มถ่วงสะพาน", "effect": "Gain a shield of 12% max HP; if you arrived while walking counter-clockwise the shield is 20%."},
{"name_en": "Chime Post", "name_th": "เสาระฆังลม", "effect": "Lightning chain starter: when landed on, trigger all other Chime Posts within 4 steps (instead of the normal 3) in either direction. Each trigger gives +1 skill charge to a random unit."}
],
"enemy_themes": [
{"name_en": "Gale Gull", "name_th": "นกนางนวลพายุ", "signature_skill": "Wing Gust: knocks back the front unit; its next skill charge is delayed by 2s."},
{"name_en": "Rope Cutter Goblin", "name_th": "ก๊อบลินตัดเชือก", "signature_skill": "Snip Snip: removes one unit's shield and deals 90% ATK."},
{"name_en": "Cliffside Harpy", "name_th": "ฮาร์พีหน้าผา", "signature_skill": "Dive Screech: dives for 140% ATK, then flies away untargetable for 2s."},
{"name_en": "Tumblestone Ogre", "name_th": "ยักษ์ก้อนหินกลิ้ง", "signature_skill": "Rockfall: throws a boulder rolling along one column, hitting every unit for 110% ATK."},
{"name_en": "Windchime Sprite", "name_th": "เทพจิ๋วระฆังลม", "signature_skill": "Resonance: gives a random ally +25% speed for 5s; stacks if the sprite lives."},
{"name_en": "Net-Thrower Pirate", "name_th": "โจรสลัดเหวี่ยงแห", "signature_skill": "Net Toss: roots the target (cannot move) for 3s; stuns skills if target is a ranged unit."},
{"name_en": "Skyfather Roc Vellara", "name_th": "ปักษาเวลลารา เจ้าแห่งฟ้า", "signature_skill": "Pendulum Wings (boss): alternates left-side and right-side gales every 5s, dealing 90% ATK to that side and pushing everyone back one cell; the weak side gets +20% damage.", "is_boss": true}
],
"why_it_is_fun": "Everyone is used to always walking forward, so reversing every turn feels like a new rhythm. Players plan a two-turn route (this roll goes forward, next comes back) and the same tile can be farmed in a zigzag.",
"implementation_risk": "Medium. Needs double-direction support for tile triggers, lightning-chain distance (both ways), laps counting (a lap completes when you cross the start gate clockwise only), and clear UI. Boss gate approach needs a rule so players cannot dodge the boss by oscillating (gate is entered only when the lap counter requires it)."
},
{
"id": "map_haunted_keep",
"name_en": "Hollowbell Keep",
"name_th": "ปราสาทระฆังกลวง",
"theme": "Dark castle with candlelit corridors and a friendly-spooky ghost that follows you. Fits Act 3.",
"board_rule": "WRAITH PACER. A ghost pawn starts 8 tiles ahead. After each of your moves, the ghost walks forward the same number of steps you just rolled (the real roll, not combos). The tile where the ghost stops is Haunted until the next turn. Landing on a Haunted tile: its effect triggers twice (shops give a 2nd purchase round; recruits give a free upgrade offer), but the wave's enemies get +25% HP. If the ghost lands exactly on your tile, it passes through: no effect. Passing the ghost on the board does nothing.",
"tile_set_changes": "Replace 1 fate deck with a Spirit Altar. Replace 1 treasure vault with a Crypt Door. Replace 1 gamble with a Candle Stand.",
"three_new_tiles": [
{"name_en": "Candle Stand", "name_th": "แท่นเทียนไขนำทาง", "effect": "Lets you move the ghost 1 to 3 tiles forward or back (choose). Costs nothing. Star 3: the ghost's haunt effect on the chosen tile is cleansed (no enemy +25% HP)."},
{"name_en": "Spirit Altar", "name_th": "แท่นบูชาวิญญาณ", "effect": "Pay 10% of your gold: the ghost becomes an ally for 1 wave as a Tier-1 spirit copy of your strongest class (50% stats). Refused if gold is below 20."},
{"name_en": "Crypt Door", "name_th": "ประตูสุสานเก่า", "effect": "If the ghost is within 3 tiles behind you, open a chest with one rarity higher than normal. If not, a trap triggers instead (lose 8% max HP per unit)."}
],
"enemy_themes": [
{"name_en": "Hushed Armor", "name_th": "เกราะเงียบงัน", "signature_skill": "Empty Guard: reduces damage from the first hit each wave to 0, then falls apart into 2 bone shards."},
{"name_en": "Lantern Moth Swarm", "name_th": "ฝูงมอดโคมไฟ", "signature_skill": "Dust Wing: scatters dust, lowering enemy accuracy: each ally has 20% miss chance for 4s."},
{"name_en": "Tapestry Weaver", "name_th": "ผีนักทอผ้าทอ", "signature_skill": "Thread Bind: links two units; damage to one is 50% copied to the other for 5s."},
{"name_en": "Choir Skeleton", "name_th": "โครงกระดูกคณะประสานเสียง", "signature_skill": "Dirge: every 3 skeletons alive gives all enemies +10% ATK."},
{"name_en": "Gargoyle Sentry", "name_th": "การ์กอยล์ยามประจำ", "signature_skill": "Stone Perch: goes invulnerable for 2s and reflects 50% damage."},
{"name_en": "Pale Butler", "name_th": "พ่อบ้านซีดเซียว", "signature_skill": "Serve Platter: gives a random enemy a shield equal to 15% of its max HP and 15% ATK."},
{"name_en": "Duchess Marrowveil", "name_th": "ดัชเชสมารอว์เวล", "signature_skill": "Ballroom Haunt (boss): every 10s summons a ghostly dancer that steals your highest-ATK unit's buffs (up to 3) for 6s, and the boss takes 20% less damage while buffs are stolen.", "is_boss": true}
],
"why_it_is_fun": "The ghost turns the board into a living puzzle. Players decide whether to chase the haunted bonuses or avoid the +25% HP and tune the ghost's route with Candle Stands. It makes tile doubling a conscious risk.",
"implementation_risk": "Medium. It needs a second pawn and positional state, AI for the ghost, a tile double-trigger code path (watch for shops, fate deck, gamble re-entrancy), and exact-landing edge cases. Ally spirit uses existing unit stat scaling."
},
{
"id": "map_clockwork_observatory",
"name_en": "Clockwork Observatory",
"name_th": "หอดูดาวจักรกล",
"theme": "Brass telescopes, star maps, gears turning inside a mountain tower. Fits late Act 2 to Act 3.",
"board_rule": "FLIP DIE. After each roll showing r, you may flip the die: move 7 - r instead of r (1<->6, 2<->5, 3<->4). Each flip costs 1 Gear. You start each lap with 3 Gears (max 5). Combos read the original die value, not the flipped one. If you do not flip, you gain +1 Gear (max 5). The nudge still works after the flip.",
"tile_set_changes": "Replace 1 gold mine with a Gear Vault. Replace 1 attack shrine with an Oil Drip. Replace 1 gamble tile with an Orrery Dial.",
"three_new_tiles": [
{"name_en": "Gear Vault", "name_th": "คลังเฟือง", "effect": "Gain +2 Gears (max 5) and 15 gold. Star 3: also gain +1 max Gear capacity this lap."},
{"name_en": "Oil Drip", "name_th": "หยดน้ำมันหล่อลื่น", "effect": "Attack shrine variant: team gets +3% ATK for each Gear you hold, until the next wave ends (max +15%). Does not consume Gears."},
{"name_en": "Orrery Dial", "name_th": "จานลูกโลกดาว", "effect": "Spend all Gears (minimum 2) to choose the exact face of your next roll. If you spend 4 or more Gears, it is a free reroll afterward if you dislike the result."}
],
"enemy_themes": [
{"name_en": "Spring-Wind Automaton", "name_th": "หุ่นไขลานตัวเล็ก", "signature_skill": "Overwound: its attack speed increases 5% each hit (max 40%), then it stuns itself for 2s."},
{"name_en": "Lens Warden", "name_th": "ผู้เฝ้าเลนส์", "signature_skill": "Focus Beam: charges 2s then deals 180% ATK to the unit with the highest HP."},
{"name_en": "Gearling Swarm", "name_th": "ฝูงเฟืองจิ๋ว", "signature_skill": "Cog Stick: sticks to a unit and reduces its speed by 20% each (stacks up to 3)."},
{"name_en": "Star-Chart Owl", "name_th": "นกฮูกแผนที่ดาว", "signature_skill": "Predict: marks one unit; the next skill it casts is cancelled and its charge refunds to 0."},
{"name_en": "Brass Knight", "name_th": "อัศวินทองเหลือง", "signature_skill": "Piston Guard: blocks the next 3 hits completely, then deals 100% ATK shockwave."},
{"name_en": "Steam Valve Imp", "name_th": "ภูตวาล์วไอน้ำ", "signature_skill": "Vent: sprays steam dealing 60% ATK to the front row and burning (3% per second for 4s)."},
{"name_en": "The Grand Astrolabe", "name_th": "จักรกลดาราจักรผู้ยิ่งใหญ่", "signature_skill": "Eclipse Ring (boss): three rings rotate; each ring grants it +15% DEF until a different ring is hit by 3 skills. Every 12s it fires a 200% ATK beam at the unit with the most charge.", "is_boss": true}
],
"why_it_is_fun": "The player always has a choice with every roll, but Gears make that choice cost something. Flipping a 1 to a 6 is exciting; saving Gears for Orrery Dial gives a build-around.",
"implementation_risk": "Low-medium. Movement is simple, but it is the largest dice-agency change, so combo, force dice, and reroll values need balance checks (force dice could break the Gear economy; cap Gears at 5)."
},
{
"id": "map_glacier_slide",
"name_en": "Glimmerfrost Glacier",
"name_th": "ธารน้ำแข็งกลิมเมอร์ฟรอสต์",
"theme": "Sparkling ice caves, snow cairns, steaming hot springs. Fits a bonus snow chapter between acts.",
"board_rule": "ICE SLIDE. 5 of the 16 tiles are Ice (no effect of their own, the tile's original effect is removed). When you land on an Ice tile, the pawn slides forward in the same direction until it lands on a non-Ice tile (max 3 extra tiles). Only the final landing tile triggers. Nudge is applied before sliding. Hot Spring and Snow Cairn tiles stop
