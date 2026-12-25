#!/usr/bin/env python3
"""Record every Chinese line in the stories with neural voices (Kokoro multi-lang v1.1 via sherpa-onnx).
Writes audio/<hash>.mp3 and audio/index.json. Already-recorded clips are skipped, so it is safe to re-run
after editing stories: only new or changed lines are recorded.

  pip install sherpa-onnx numpy
  # model: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2
  python3 tools/gen_voices.py --model /path/to/kokoro-multi-lang-v1_1 [--minutes 9]
"""
import argparse, hashlib, json, pathlib, subprocess, sys, time, os
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
AUD = ROOT / 'audio'
ap = argparse.ArgumentParser()
ap.add_argument('--model', required=True)
ap.add_argument('--prune', action='store_true', help='delete recordings no story uses any more')
ap.add_argument('--minutes', type=float, default=0, help='stop after this many minutes (0 = no limit)')
args = ap.parse_args()
V = json.loads((ROOT / 'tools/voices.json').read_text(encoding='utf-8'))

def zh(w):  # spoken text of a token string, player name removed
    return ''.join(t.split('|')[0] for t in w.split(';')).replace('{n}', '').strip('，, ')

def sid_for(who, av):
    c = V['cast'].get(who)
    if c is None:
        c = V['by_avatar'].get(av, V['default'])
    if isinstance(c, str) and c != 'player':
        c = V['by_avatar'][c]
    return c

jobs = {}  # key "sid|text" -> (sid, text, kind)
def add(sid, text, kind):
    if text: jobs.setdefault(f'{sid}|{text}', (sid, text, kind))

for f in json.loads((ROOT / 'stories/index.json').read_text(encoding='utf-8')):
    for n in json.loads((ROOT / 'stories' / f).read_text(encoding='utf-8'))['nodes']:
        if 'w' in n:
            s = sid_for(n['who'], n['av'])
            for g in (('f', 'm') if s == 'player' else (None,)):
                add(V['player'][g] if g else s, zh(n['w']), 'line')
        for o in n.get('c', []) + n.get('pick', []):
            if o[0]:
                for g in ('f', 'm'): add(V['player'][g], zh(o[0]), 'option')
for l in (ROOT / 'tools/hsk1.tsv').read_text(encoding='utf-8').strip().split('\n'):
    add(V['words'], l.split('\t')[0], 'word')

name = lambda k: hashlib.sha1(k.encode()).hexdigest()[:12]
AUD.mkdir(exist_ok=True)
todo = [k for k in jobs if not (AUD / f'{name(k)}.mp3').exists()]
print(f'{len(jobs)} clips, {len(todo)} to record', flush=True)

if todo:
    import sherpa_onnx
    M = pathlib.Path(args.model)
    def make(lex_extra=None):
        lex = ','.join(([str(lex_extra)] if lex_extra else []) + [str(M / 'lexicon-us-en.txt'), str(M / 'lexicon-zh.txt')])
        return sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
            model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=str(M / 'model.onnx'), voices=str(M / 'voices.bin'), tokens=str(M / 'tokens.txt'),
                data_dir=str(M / 'espeak-ng-data'), dict_dir=str(M / 'dict'), lexicon=lex), num_threads=2),
            rule_fsts=','.join(str(M / x) for x in ('date-zh.fst', 'phone-zh.fst', 'number-zh.fst')), max_num_sentences=1))
    tts = make()
    # isolated HSK words: read measure words with their dictionary tone (not used for full sentences)
    wl = AUD.parent / 'tools' / '.word-lexicon.txt'
    wl.write_text('只 ㄓ 十 1\n个 ㄍ ㄜ 4\n', encoding='utf-8')
    tts_word = make(wl)
    t0 = time.time()
    for k_i, k in enumerate(todo):
        sid, text, kind = jobs[k]
        speak = text.replace('……', '，').replace('…', '，').replace('“', '').replace('”', '').replace('《', '').replace('》', '')
        a = (tts_word if kind == 'word' else tts).generate(speak, sid=sid, speed=V['speed'])
        x = np.asarray(a.samples, dtype=np.float32)
        if x.size == 0: print('empty:', k); continue
        env = np.abs(x) > 0.01  # trim leading/trailing silence, keep 60 ms padding
        idx = np.flatnonzero(env)
        if idx.size: x = x[max(0, idx[0] - 1440): idx[-1] + 1440]
        x = x / max(1e-4, np.abs(x).max()) * 0.89
        raw = (x * 32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(a.sample_rate), '-ac', '1', '-i', '-',
                        '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', str(AUD / f'{name(k)}.mp3')], input=raw, check=True)
        if k_i % 50 == 0: print(f'  {k_i}/{len(todo)}  {time.time() - t0:.0f}s', flush=True)
        if args.minutes and time.time() - t0 > args.minutes * 60:
            print('time limit reached; run again to continue'); break
    wl.unlink(missing_ok=True)

done = {k: name(k) for k in jobs if (AUD / f'{name(k)}.mp3').exists()}
cast = {w: (c if c == 'player' else sid_for(w, '')) for w, c in V['cast'].items()}
(AUD / 'index.json').write_text(json.dumps({'player': V['player'], 'words': V['words'], 'cast': V['cast'],
    'by_avatar': V['by_avatar'], 'default': V['default'], 'clips': done}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
if args.prune:
    keep = set(done.values()); old = [p for p in AUD.glob('*.mp3') if p.stem not in keep]
    for p in old: p.unlink()
    print(f'pruned {len(old)} unused recordings')
size = sum(p.stat().st_size for p in AUD.glob('*.mp3'))
print(f'{len(done)}/{len(jobs)} clips ready, {size / 1e6:.1f} MB')
