#!/usr/bin/env python3
"""Validate stories/*.json, report HSK 1 coverage, and inline everything into one HTML file.
Usage: python3 tools/build.py   ->  dist/mandarin-adventures.html"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
app = (ROOT / 'app.html').read_text(encoding='utf-8')
scenes = set(re.findall(r'^(\w+):svg\(', app, re.M))
manifest = json.loads((ROOT / 'stories/index.json').read_text(encoding='utf-8'))
hsk = (ROOT / 'tools/hsk1.txt').read_text(encoding='utf-8').split()
cjk = lambda s: re.sub(r'[^一-鿿]', '', s)
EXPR = {'neutral', 'happy', 'surprised', 'angry'}
errors, stories, tokens_all = [], [], set()

def tokens(w, where):
    out = []
    for t in w.split(';'):
        parts = t.split('|')
        if len(parts) != 3: errors.append(f'{where}: token needs "汉字|pinyin|gloss": {t!r}')
        out.append(cjk(parts[0]))
    return out

for f in manifest:
    d = json.loads((ROOT / 'stories' / f).read_text(encoding='utf-8'))
    for key in ('title', 'emoji', 'player', 'nodes'):
        if key not in d: errors.append(f'{f}: missing "{key}"')
    toks = set()
    for i, n in enumerate(d['nodes']):
        at = f'{f} node {i}'
        if i == 0 and 'bg' not in n: errors.append(f'{at}: first node needs "bg"')
        if 'bg' in n and n['bg'] not in scenes: errors.append(f'{at}: unknown scene "{n["bg"]}" (have {sorted(scenes)})')
        if 'ex' in n and n['ex'] not in EXPR: errors.append(f'{at}: "ex" must be one of {sorted(EXPR)}')
        if 'w' in n:
            for k in ('who', 'av', 'en'):
                if k not in n: errors.append(f'{at}: dialogue line needs "{k}"')
            toks.update(tokens(n['w'], at))
        elif 'c' in n:
            if sum(1 for o in n['c'] if o[2]) != 1: errors.append(f'{at}: needs exactly one correct option')
            for o in n['c']:
                if o[0]: toks.update(tokens(o[0], at))
        elif 'nar' not in n: errors.append(f'{at}: node is not nar / w / c')
    tokens_all |= toks
    print(f'  {d["emoji"]} {d["title"]:<34} {sum(1 for n in d["nodes"] if "q" in n):>2} chapters  HSK1 {sum(1 for w in hsk if w in toks):>3}/{len(hsk)}')
    stories.append(d)

if errors:
    print('\n'.join(errors)); sys.exit(1)
covered = [w for w in hsk if w in tokens_all]
print(f'HSK 1 coverage (as tappable words): {len(covered)}/{len(hsk)}')
missing = [w for w in hsk if w not in tokens_all]
if missing: print('  missing:', ' '.join(missing))
data = json.dumps(stories, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
out = app.replace('<!--STORIES-->', f'<script>window.__STORIES__={data};</script>', 1)
(ROOT / 'dist').mkdir(exist_ok=True)
(ROOT / 'dist/mandarin-adventures.html').write_text(out, encoding='utf-8')
print(f'built dist/mandarin-adventures.html ({len(out)//1024} KB)')
