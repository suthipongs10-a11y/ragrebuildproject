# DICEBOUND — Translation UPDATE (read this, then INSTRUCTIONS_FOR_CHATGPT.md for the full style rules)

This is a small follow-up job. The game is already translated; these are **new or changed English strings only**.

1. Read `INSTRUCTIONS_FOR_CHATGPT.md` (sections 1, 4, 5, 6 still apply).
2. Open `glossaries/<id>.glossary.md` for your target language. **Use exactly those translations for every name and term already in it.** Add new names to it.
3. Translate `source/en.update.json` into the target language. Most of these strings belong to the **Bone Chip tree** (`chip.*`, `chiptree.*`): a permanent upgrade screen between runs, where each node is a *fork* (pick side A or side B, switchable for free outside a run), an *unlock* (adds charms/relics to the random pools) or a *loadout* (a choice made when a run starts). Keep node names short (they sit on small cards) and descriptions short and precise.
4. Save as `<id>.update.json` with exactly the same keys in the same order.
5. Run `python3 check_translation.py source/en.update.json <id>.update.json` until it prints `OK`.
6. Deliver `<id>.update.json` and the updated `<id>.glossary.md`.
