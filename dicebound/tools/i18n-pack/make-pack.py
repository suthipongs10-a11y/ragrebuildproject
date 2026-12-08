"""Builds the translation pack sent to an outside translator (ChatGPT): English split into parts, proper names first,
plus instructions, the language table and a checker the translator runs before handing files back.
Usage: python3 tools/i18n-pack/make-pack.py <out_dir>"""
import json, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PART_SIZE = 200
out = Path(sys.argv[1]) / 'DICEBOUND_translation'
if out.exists(): shutil.rmtree(out)
(out / 'source').mkdir(parents=True)

en = json.loads((ROOT / 'src/data/locales/en.json').read_text(encoding='utf-8'))
names = [k for k in en if k.endswith('.name') or k.endswith('.title')]
rest = [k for k in en if k not in set(names)]
parts = [names] + [rest[i:i + PART_SIZE] for i in range(0, len(rest), PART_SIZE)]
for n, keys in enumerate(parts, 1):
    (out / 'source' / f'en.part{n:02d}.json').write_text(json.dumps({k: en[k] for k in keys}, ensure_ascii=False, indent=2), encoding='utf-8')
(out / 'source' / 'en.full.json').write_text(json.dumps(en, ensure_ascii=False, indent=2), encoding='utf-8')
for f in ('INSTRUCTIONS_FOR_CHATGPT.md', 'README_TH.md', 'languages.json', 'check_translation.py'):
    shutil.copy(HERE / f, out / f)
print(f'{len(en)} keys -> {len(parts)} parts ({len(names)} names in part01) at {out}')
