#!/usr/bin/env python3
"""Validate stories, report HSK 1 / voice / font coverage, and build the game.
Usage: python3 tools/build.py
  -> index.html (website, GitHub Pages) + sw.js (offline cache)
  -> www/ (the same game plus voices, fonts and icons, for the Android app)"""
import json, re, sys, pathlib, hashlib, shutil, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
JS_ORDER = ['core', 'scenes', 'chars', 'audio', 'words', 'grammar', 'quests', 'practice', 'game', 'exam', 'speak', 'menus', 'platform', 'boot']
js_src = '\n'.join((SRC / 'js' / f'{n}.js').read_text(encoding='utf-8') for n in JS_ORDER)
app = (SRC / 'index.html').read_text(encoding='utf-8').replace('/*CSS*/', (SRC / 'css/app.css').read_text(encoding='utf-8')).replace('/*JS*/', js_src)
scenes = set(re.findall(r'^(\w+): u => svgWrap', (SRC / 'js/scenes.js').read_text(encoding='utf-8'), re.M))
manifest = json.loads((ROOT / 'stories/index.json').read_text(encoding='utf-8'))
hsk_rows = [l.split('\t') for l in (ROOT / 'tools/hsk1.tsv').read_text(encoding='utf-8').strip().split('\n')]
if any(len(r) != 3 for r in hsk_rows): sys.exit('tools/hsk1.tsv: every line needs word<TAB>pinyin<TAB>meaning')
hsk = [r[0] for r in hsk_rows]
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
    toks, flags, conds = set(), set(), []
    for i, n in enumerate(d['nodes']):
        at = f'{f} node {i}'
        if i == 0 and 'bg' not in n: errors.append(f'{at}: first node needs "bg"')
        if 'bg' in n and n['bg'] not in scenes: errors.append(f'{at}: unknown scene "{n["bg"]}" (have {sorted(scenes)})')
        if 'fx' in n and n['fx'] not in ('rain', 'snow', 'ember', 'mote'): errors.append(f'{at}: "fx" must be rain, snow, ember or mote')
        if 'ex' in n and n['ex'] not in EXPR: errors.append(f'{at}: "ex" must be one of {sorted(EXPR)}')
        if 'w' in n:
            for k in ('who', 'av', 'en'):
                if k not in n: errors.append(f'{at}: dialogue line needs "{k}"')
            toks.update(tokens(n['w'], at))
        elif 'c' in n:
            if sum(1 for o in n['c'] if o[2]) != 1: errors.append(f'{at}: needs exactly one correct option')
            for o in n['c']:
                if o[0]: toks.update(tokens(o[0], at))
        elif 'pick' in n:
            if not 2 <= len(n['pick']) <= 4: errors.append(f'{at}: "pick" needs 2-4 choices')
            for o in n['pick']:
                if len(o) < 2: errors.append(f'{at}: choice needs [tokens, English, flag?, points?]')
                if o[0]: toks.update(tokens(o[0], at))
                if len(o) > 2 and o[2]: flags.add(o[2])
        elif 'nar' not in n: errors.append(f'{at}: node is not nar / w / c / pick')
        if 'if' in n: conds.append((at, n['if']))
        if 'ending' in n and 'q' not in n: errors.append(f'{at}: "ending" goes on a chapter (q) node')
    for at, c in conds:
        for part in c.split('&'):
            part = part.strip()
            if re.fullmatch(r'pts\s*(>=|<)\s*\d+', part): continue
            if part.lstrip('!') not in flags: errors.append(f'{at}: "if" uses flag "{part.lstrip("!")}" that no choice sets')
    tokens_all |= toks
    print(f'  {d["emoji"]} {d["title"]:<34} {sum(1 for n in d["nodes"] if "q" in n):>2} chapters  HSK1 {sum(1 for w in hsk if w in toks):>3}/{len(hsk)}')
    stories.append(d)

if errors:
    print('\n'.join(errors)); sys.exit(1)
covered = [w for w in hsk if w in tokens_all]
print(f'HSK 1 coverage (as tappable words): {len(covered)}/{len(hsk)}')
missing = [w for w in hsk if w not in tokens_all]
if missing: print('  missing:', ' '.join(missing))
# voices: which spoken lines have a recording
aud_path = ROOT / 'audio/index.json'
audio = json.loads(aud_path.read_text(encoding='utf-8')) if aud_path.exists() else None
if audio:
    have = {k.split('|', 1)[1] for k in audio['clips']}
    def zh(w): return ''.join(t.split('|')[0] for t in w.split(';')).replace('{n}', '').strip('，, ')
    need = {zh(n['w']) for d in stories for n in d['nodes'] if 'w' in n} | {zh(o[0]) for d in stories for n in d['nodes'] for o in n.get('c', []) + n.get('pick', []) if o[0]}
    miss = sorted(t for t in need if t and t not in have)
    print(f'voices: {len(need) - len(miss)}/{len(need)} story lines recorded' + (f' (run tools/gen_voices.py for {len(miss)} more)' if miss else ''))
else:
    print('voices: none yet (run tools/gen_voices.py); the browser voice is used instead')
# fonts: characters the bundled subset lacks fall back to the system font
fc = ROOT / 'fonts/chars.txt'
if fc.exists():
    used = set(cjk(json.dumps(stories, ensure_ascii=False)) + cjk(js_src)) | set(''.join(hsk))
    lack = sorted(used - set(fc.read_text(encoding='utf-8')))
    if lack: print(f'fonts: {len(lack)} characters not in the bundled font (run tools/make_fonts.py): {"".join(lack[:40])}')
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
data = f'<script>window.__STORIES__={js(stories)};window.__HSK1__={js(hsk_rows)};window.__AUDIO__={js(audio)};</script>'
out = app.replace('<!--DATA-->', data, 1)
version = hashlib.sha1(out.encode()).hexdigest()[:10]
stamp = datetime.date.today().strftime('%Y.%m.%d')
out = out.replace('<script>window.__STORIES__', f'<script>window.__APPV__="{stamp}-{version[:6]}";window.__STORIES__', 1)
(ROOT / 'index.html').write_text(out, encoding='utf-8')
sw = (ROOT / 'tools/sw.template.js').read_text(encoding='utf-8').replace('__VERSION__', version)
(ROOT / 'sw.js').write_text(sw, encoding='utf-8')
(ROOT / 'dist').mkdir(exist_ok=True)   # old link from before the app moved to index.html
(ROOT / 'dist/mandarin-adventures.html').write_text('<!DOCTYPE html><meta charset="utf-8"><title>你好，中国</title><meta http-equiv="refresh" content="0; url=../"><script>location.replace("../")</script><a href="../">Open the game</a>\n', encoding='utf-8')
# www/: everything the Android app bundles
www = ROOT / 'www'
if www.exists(): shutil.rmtree(www)
www.mkdir()
(www / 'index.html').write_text(out, encoding='utf-8')
for d in ('icons', 'fonts', 'audio'):
    if (ROOT / d).exists(): shutil.copytree(ROOT / d, www / d, ignore=shutil.ignore_patterns('index.json', 'chars.txt'))
shutil.copy(ROOT / 'manifest.webmanifest', www)
size = sum(f.stat().st_size for f in www.rglob('*') if f.is_file())
print(f'built index.html ({len(out)//1024} KB), sw.js cache zh-{version}, www/ {size/1e6:.1f} MB')
