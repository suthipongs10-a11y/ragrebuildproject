# 10 Position & Formation Enemy Mechanics

**Slots:** 1 = front, 5 = back. "ATK" is the monster's ATK.

---

### 1. Lobbed Shell *(Early)*
- **Rule:** Every 3rd round, a Mortar Imp ignores the front line and hits slot 5 (or the last living unit) for 120% ATK.
- **Player sees:** A shadow ring lands on the back unit one round before impact, with a short arc animation.
- **Counter:** Put a high-HP knight or shielded unit at the back. A mage or archer can kill the imp first, and shield tiles protect the target.

### 2. Tethered Guard *(Early)*
- **Rule:** A Shieldbearer links to the monster directly behind it. Single-target damage to that monster is redirected: 50% goes to the Shieldbearer. The link breaks when the guard dies.
- **Player sees:** A glowing rope between the two sprites, and split damage numbers.
- **Counter:** Kill the guard first, or use area and multi-target skills, which ignore redirection.

### 3. Fallback Step *(Early)*
- **Rule:** Once per fight, a front-row monster below 40% HP swaps places with the monster behind it and heals 10% max HP.
- **Player sees:** A small white-flag icon on its health bar, then a backward hop.
- **Counter:** Burst it down from 40% to 0 in one round, or use skills that hit the back row. Archers are strong here.

### 4. Chain Hook *(Mid)*
- **Rule:** On round 2 and every 4th round after, a Hookman yanks your slot-5 unit to slot 1. The unit takes 80% ATK and the others shift back one slot.
- **Player sees:** A chain flies to the back, and the pulled unit skids forward with a clank.
- **Counter:** Take an **Anchor** charm or knight perk that makes a unit immune to movement. Put a durable unit at slot 5, or kill the Hookman first (it has low HP).

### 5. Ram Shove *(Mid)*
- **Rule:** Every 3rd round a Tusk Ram hits slot 1 for 100% ATK and sends it to slot 5. Everyone else moves up one slot.
- **Player sees:** A dust-cloud charge line, then a rotation arrow over your line.
- **Counter:** Build a team that works in any slot, such as a cleric with a rear aura plus a knight with a taunt. Anchor effects also stop the shove, and stunning or killing the Ram works too.

### 6. Rear Flanker *(Mid)*
- **Rule:** A Dusk Stalker starts the fight behind your line. For rounds 1–3 it attacks your slot-5 unit for 100% ATK. After that it returns to the monster line and attacks normally.
- **Player sees:** A shadowy silhouette behind your team, with a 3-pip counter showing rounds left.
- **Counter:** Put a tank at the back for those rounds. Mana-fueled skills that hit "all enemies" can still reach it.

### 7. Sandbag Perch *(Mid)*
- **Rule:** A Marksman in slot 2 or deeper gains +30% damage while at least one living monster stands in front of it. If it is slot 1, it loses the bonus.
- **Player sees:** A sandbag icon and a gold glow on its weapon, both of which fade when exposed.
- **Counter:** Kill the front monsters quickly, or use pierce and back-row skills. A shield on your front units absorbs its shots.

### 8. Shield Wall Formation *(Late)*
- **Rule:** Each Wallguard gets -10% damage taken per adjacent Wallguard (max -20%). If the middle one dies, the others lose the bonus for 2 rounds.
- **Player sees:** Overlapping tower shields that join into one glowing line, with small "-10%" pips.
- **Counter:** Focus the middle Wallguard, use area damage, or bring a unit that targets a specific slot (archer, mage). Armor-piercing weapons also help.

### 9. Cursed Slot Banner *(Late)*
- **Rule:** A Hexbanner marks one player slot with a glowing floor rune. The unit standing there takes +50% damage. The rune moves one slot back every 3 rounds, starting at slot 1.
- **Player sees:** A red floor rune under your line with a visible path of upcoming slots.
- **Counter:** Pre-fight formation can put sturdy or shielded units where the rune will land. A cleric's heal timing matters, and the banner dies with one hit (low HP).

### 10. Gale Rotation *(Late, Storm Tyrant minion on Gale Road)*
- **Rule:** Every 4th round a gust rotates your whole line one step: slot 1 → slot 5, and everyone else moves up. Then the Tyrant's next attack hits the new slot 1 for 150% ATK.
- **Player sees:** A wind spiral over your team, with a 4-round counter on the Tyrant's totem.
- **Counter:** An **Anchor** relic locks the knight in front. Alternatively, build all units to be sturdy in any slot, or time shield buffs and heals for the rotation. Destroying the totem stops it.

---

### Design Notes
- **One shared counter keyword, Anchor:** it appears on a charm, a relic, and a knight perk, so mechanics 4, 5, and 10 share the same answer without feeling identical.
- **Telegraphing:** every effect shows an icon or a one-round warning, which keeps fights readable at a glance.
- **Determinism:** all triggers use fixed round counters and fixed slots, with no randomness. Replays are reproducible.
- **Gale Road tie-in:** wind could also add +1 to a shove/pull trigger or push the rune an extra slot, tying position mechanics to the map's identity.
