# DICEBOUND — Translation brief (read fully before translating)

You are the localizer for **DICEBOUND**, a commercial indie game to be sold on Steam. Translate the game's interface text from English into ONE target language per conversation, and deliver a ready-to-use JSON file.

## 1. The game (for tone and context)
- A roguelike auto-battler on a looping board game track (like a property-trading board game). The player rolls a six-sided die, moves a pawn, lands on tiles (recruit heroes, gold, buffs, traps), upgrades tiles, and a small party of fantasy heroes fights monsters automatically.
- A run is 10 laps across 3 acts plus a final boss. Between runs the player spends **Bone Chips** on a permanent upgrade tree.
- Look and feel: warm storybook fantasy, chunky pixel art, playful but not silly. Think "cozy tabletop adventure", not grimdark.
- Players are PC/Steam Deck gamers who know genre words: reroll, buff, debuff, crit, elite, boss, relic, synergy, lap, gold, XP. Use the terms gamers in your language actually use in roguelikes/deckbuilders, not literal dictionary translations.

## 2. Files you receive
- `languages.json` — target language ids. Your output file is named `<id>.json` (e.g. `de.json`, `zh-hans.json`, `pt-br.json`).
- `source/en.part01.json` — ALL proper names and titles (heroes, monsters, tiles, relics, charms, items, maps, skills...). **Translate this part first**; it becomes your glossary.
- `source/en.part02.json` … `en.partNN.json` — all other text, ~200 strings each.
- `source/en.full.json` — the whole English file, in the final key order (for the merge step and the checker).
- `check_translation.py` — run it on your final file.

## 3. Workflow
1. Translate `en.part01.json` (names). Keep a consistent glossary: every later string that mentions a name must use exactly the same translation.
2. Translate parts 02…NN, one at a time, keeping the glossary consistent. If a part is too long to finish in one reply, continue in the next reply, and never skip or summarize strings.
3. Merge all translated parts into ONE object **in exactly the key order of `source/en.full.json`**, save it as `<id>.json` (UTF-8, no BOM, 2-space indent, `ensure_ascii=False`).
4. Run: `python3 check_translation.py source/en.full.json <id>.json`. Fix every problem it reports (length warnings: shorten if you reasonably can). Re-run until it prints `OK`.
5. Give me `<id>.json` as a downloadable file. Also give `<id>.glossary.md`: a two-column table, English name → your translation, plus any notes on terms you were unsure of.

## 4. Hard rules (the build rejects the file if broken)
- **Keys never change.** Only translate the values. Same keys, no missing, no extra, same order.
- **Placeholders stay exactly as written**, e.g. `{n}`, `{gold}`, `{name}`, `{atk}`. Do not translate, rename, add spaces inside, or remove them. You MAY move them to where the grammar of your language needs them.
- Keep `\n` line breaks: same count, at a sensible spot.
- Keep symbols the game uses as markup: `[` `]` around control placeholders (`[{confirm}] select`), `%` after numbers, `~`, `★`, `+`, `-`, `×`, `/`.
- `app.title` stays `DICEBOUND`. Do not translate the game name anywhere.
- Plain text only: no HTML, no Markdown, no emoji that are not in the English.

## 5. Style rules
- **Length:** the UI has fixed boxes. Stay within about **+35% of the English length** (CJK: usually shorter, which is good). Buttons and labels (`menu.*`, `ui.*`, `settings.*`, short `*.name`) must stay short; prefer common short gamer terms over long precise ones.
- **Names (part01):** translate or localize every name in the style a fantasy game in your language would use. Translate meaning-based names (e.g. "Dune Stalker", "Lucky Clover", "Spare Pip"); transliterate only when a name has no meaning. Keep them punchy and original. The same English word must map to the same translated word everywhere.
- **Numbers and stats:** keep numbers as placeholders; use your language's normal form for "ATK", "HP", "DEF" etc. if games commonly do (many languages keep ATK/HP).
- **Plurals:** strings are written to avoid plural agreement (`Rerolls: {n}`). Keep that label-colon-value form; do not build sentences that need a plural form of `{n}`.
- **Address the player** the way games in your language normally do (e.g. German "du", French "tu" or neutral imperative, Japanese neutral polite-plain mix typical of games, Korean 해요/합니다 consistently for system text). Pick one and stay consistent.
- **Capitalization:** follow your language's rules, not English title case. No ALL-CAPS emphasis unless the English has it.
- Chinese: Simplified for `zh-hans`, Traditional (Taiwan usage) for `zh-hant` — not a character conversion of each other; use the vocabulary of each region. Full-width punctuation.
- Japanese/Chinese/Korean: do not insert spaces between words except where the language normally has them (Korean uses spaces).

## 6. Key prefixes — what the text is
| prefix | where it shows |
|---|---|
| `menu.*`, `ui.*`, `settings.*`, `setup.*`, `result.*` | menus, buttons, settings, run setup and result screens — keep short |
| `unit.*`, `monster.*`, `elite.*`, `helper.*` | hero classes, monsters, elite modifiers, helper dragons |
| `tile.*`, `face.*`, `relic.*`, `charm.*`, `item.*`, `inv.*` | board tiles, special die faces, relics, charms, equipment, inventory |
| `skill.*`, `path.*`, `blessing.*`, `effect.*`, `intent.*`, `stat.*` | hero skills, skill paths, buffs/effects, enemy intent icons, stats — tooltips, can be a bit longer |
| `log.*`, `float.*`, `gain.*` | battle log lines and floating combat text — `float.*` must be VERY short (1–2 words) |
| `chip.*` | Bone Chip permanent upgrade tree |
| `spire.*`, `altar.*` | "The Spire" side mode |
| `tip.*`, `info.*`, `codex.*` | first-run tips, help text, collection book |
| `modifier.*`, `mod.*` | run modifiers and stat modifiers |

When a string is ambiguous, look at neighbouring keys with the same prefix for context.
