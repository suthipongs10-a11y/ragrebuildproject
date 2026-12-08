"""Builds a small follow-up pack: only the keys in pending.json (new or changed English since the last translation),
plus each language's glossary so names stay consistent. Usage: python3 tools/i18n-pack/make-delta.py <out_dir>
After importing the answers, empty pending.json."""
import json, shutil, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
out = Path(sys.argv[1]) / 'DICEBOUND_translation_update'
if out.exists(): shutil.rmtree(out)
(out / 'source').mkdir(parents=True)
en = json.loads((ROOT / 'src/data/locales/en.json').read_text(encoding='utf-8'))
keys = json.loads((HERE / 'pending.json').read_text(encoding='utf-8'))
(out / 'source' / 'en.update.json').write_text(json.dumps({k: en[k] for k in en if k in set(keys)}, ensure_ascii=False, indent=2), encoding='utf-8')
shutil.copytree(HERE / 'glossaries', out / 'glossaries')
for f in ('INSTRUCTIONS_FOR_CHATGPT.md', 'UPDATE_INSTRUCTIONS.md', 'README_UPDATE_TH.md', 'languages.json', 'check_translation.py'):
    shutil.copy(HERE / f, out / f)
print(f'{len(keys)} keys at {out}')
