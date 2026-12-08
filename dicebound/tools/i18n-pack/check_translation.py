"""Checks a finished translation against the English source before it is handed back.
Usage: python3 check_translation.py source/en.full.json <id>.json
Exit code 0 = ready to deliver. It reports every problem it finds, not just the first."""
import json, re, sys

src_path, out_path = sys.argv[1:3]
en = json.load(open(src_path, encoding='utf-8'))
try:
    tr = json.load(open(out_path, encoding='utf-8'))
except Exception as e:
    sys.exit(f'NOT VALID JSON: {e}')
problems = []
missing = [k for k in en if k not in tr]
extra = [k for k in tr if k not in en]
if missing: problems.append(f'{len(missing)} missing keys, e.g. {missing[:5]}')
if extra: problems.append(f'{len(extra)} extra keys, e.g. {extra[:5]}')
if list(tr) != [k for k in en if k in tr]: problems.append('keys are not in the same order as English')
ph = re.compile(r'\{\w+\}')
for k, v in en.items():
    t = tr.get(k)
    if t is None: continue
    if not isinstance(t, str) or not t.strip(): problems.append(f'{k}: empty or not a string'); continue
    if sorted(ph.findall(v)) != sorted(ph.findall(t)): problems.append(f'{k}: placeholders {sorted(ph.findall(v))} became {sorted(ph.findall(t))}')
    if v.count('\n') != t.count('\n'): problems.append(f'{k}: line breaks {v.count(chr(10))} became {t.count(chr(10))}')
    if len(v) >= 12 and len(t) > len(v) * 1.45: problems.append(f'{k}: {len(t)} chars vs English {len(v)} (over +45%, may not fit)')
for p in problems: print('-', p)
print('OK, ready to deliver' if not problems else f'{len(problems)} problem(s)')
sys.exit(1 if [p for p in problems if 'may not fit' not in p] else 0)
