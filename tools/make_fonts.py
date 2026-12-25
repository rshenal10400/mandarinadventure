#!/usr/bin/env python3
"""Make small font files with only the characters the game uses (run again after adding stories).
  npm pack @fontsource/noto-sans-sc @fontsource/ma-shan-zheng   # then extract both .tgz files
  pip install fonttools brotli
  python3 tools/make_fonts.py --noto <noto-sans-sc>/package/files --msz <ma-shan-zheng>/package/files
Writes fonts/nsc-400|500|700.woff2, fonts/msz.woff2 and fonts/chars.txt (the covered characters)."""
import argparse, json, pathlib, re
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.merge import Merger

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument('--noto', required=True); ap.add_argument('--msz', required=True); a = ap.parse_args()
text = ''.join(p.read_text(encoding='utf-8') for p in (ROOT / 'stories').glob('*.json'))
text += (ROOT / 'tools/hsk1.tsv').read_text(encoding='utf-8')
text += ''.join(p.read_text(encoding='utf-8') for p in (ROOT / 'src').rglob('*.*'))
cjk = sorted(set(re.findall(r'[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]', text)))
latin = [chr(c) for c in range(0x20, 0x17f)] + list('ǎǐǒǔǖǘǚǜǍǏǑǓ•★✓✕▸▶↺')
OUT = ROOT / 'fonts'; OUT.mkdir(exist_ok=True)
WIDE = set('‘’“”–—…·')  # left out: Noto Sans SC draws these full-width, which looks wrong in English; the system font draws them instead

def sub(src, chars, dst):
    f = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(f); f.flavor = 'woff2'; f.save(dst); return f

N = pathlib.Path(a.noto)
for w in (400, 500, 700):
    parts = []
    for name, chars in ((f'noto-sans-sc-chinese-simplified-{w}-normal.woff2', [c for c in cjk + latin if c not in WIDE]), (f'noto-sans-sc-latin-{w}-normal.woff2', latin), (f'noto-sans-sc-latin-ext-{w}-normal.woff2', latin)):
        tmp = OUT / f'_tmp_{w}_{len(parts)}.ttf'; f = TTFont(N / name); f.flavor = None
        o = subset.Options(); o.layout_features = ['*']; o.notdef_outline = True; s = subset.Subsetter(o); s.populate(text=''.join(chars)); s.subset(f); f.save(tmp); parts.append(tmp)
    try:
        m = Merger().merge([str(p) for p in parts]); m.flavor = 'woff2'; m.save(OUT / f'nsc-{w}.woff2')
    except Exception as e:  # CFF fonts can refuse to merge: the CJK file already holds Latin glyphs, so use it alone
        f = TTFont(parts[0]); f.flavor = 'woff2'; f.save(OUT / f'nsc-{w}.woff2')
    for p in parts: p.unlink()
sub(pathlib.Path(a.msz) / 'ma-shan-zheng-chinese-simplified-400-normal.woff2', cjk + latin, OUT / 'msz.woff2')
(OUT / 'chars.txt').write_text(''.join(cjk), encoding='utf-8')
for p in sorted(OUT.glob('*.woff2')): print(f'{p.name}: {p.stat().st_size // 1024} KB')
print(f'{len(cjk)} CJK characters')
