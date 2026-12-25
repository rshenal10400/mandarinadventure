#!/usr/bin/env python3
"""Play every story to the end in headless Chromium, answering correctly in every question type,
then open each tool (grammar, mock test, tone mirror, progress, backup, character editor).
Fails on any page error. Run after tools/build.py:   pip install playwright && playwright install chromium
  python3 tools/playtest.py [--shots DIR] [--stories 0,5]"""
import argparse, json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser(); ap.add_argument('--shots'); ap.add_argument('--stories'); ap.add_argument('--port', type=int, default=8791); a = ap.parse_args()
shots = pathlib.Path(a.shots) if a.shots else None
if shots: shots.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(a.port), '-d', str(ROOT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs, fails = [], []
def shot(pg, name):
    if shots: pg.screenshot(path=str(shots / f'{name}.png'))
try:
    p = sync_playwright().start()
    b = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 400, 'height': 820}, reduced_motion='reduce', permissions=['microphone'])
    ctx.add_init_script("if(!localStorage.getItem('zhProfile'))localStorage.setItem('zhProfile',JSON.stringify({name:'Alex',pyin:'Alex'}))")
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://localhost:{a.port}/'); pg.wait_for_selector('.card')
    shot(pg, 'home')
    n_st = pg.evaluate('ST.length'); which = [int(x) for x in a.stories.split(',')] if a.stories else range(n_st)
    modes = {}
    for s in which:
        pg.evaluate(f"()=>{{selectStory({s});xp=0;book={{}};begin(0)}}"); steps = 0
        while steps < 1500:
            steps += 1
            if pg.evaluate("()=>i>=N.length||!!document.getElementById('ag')"): break
            if pg.query_selector('#rt'): fails.append(f'story {s}: ran out of hearts at node {pg.evaluate("i")}'); break
            t = pg.evaluate("()=>{const n=N[i];return n.pick?'p':n.c?'c':'x'}")
            if t == 'c' and not pg.query_selector('#nx'):
                if pg.query_selector('#bank'):
                    modes['build'] = modes.get('build', 0) + 1
                    for z in pg.evaluate("()=>toks(okOpt(N[i])[0]).map(t=>t.z)"):
                        pg.evaluate("z=>{const t=[...document.querySelectorAll('#bank .tile')].find(e=>!e.hidden&&e.querySelector('b').textContent===z);t.click()}", z)
                    pg.click('#chk')
                elif pg.query_selector('.opt2'):
                    modes['blank'] = modes.get('blank', 0) + 1
                    pg.evaluate("()=>{const z=blankPlan(N[i]).ans.z;[...document.querySelectorAll('.opt2')].find(e=>e.querySelector('b').textContent===z).click()}")
                elif pg.query_selector('.opt:not([disabled])'):
                    modes['listen' if pg.query_selector('.qchip') else 'pick'] = modes.get('listen' if pg.query_selector('.qchip') else 'pick', 0) + 1
                    pg.click(f'.opt[data-k="{pg.evaluate("()=>N[i].c.findIndex(o=>o[2])")}"]')
            elif t == 'p' and pg.query_selector('.opt:not([disabled])'):
                pg.click('.opt[data-k="0"]')
            nx = pg.query_selector('#nx')
            if nx: nx.click()
            if pg.query_selector('#nartx'):
                n2 = pg.query_selector('#nx'); n2 and n2.click()
        done = bool(pg.query_selector('#ag'))
        print(f'story {s:2} {pg.evaluate(f"ST[{s}].t"):32} steps {steps:4} finished {done}', flush=True)
        if not done: fails.append(f'story {s} did not finish')
    print('question types seen:', modes)
    for k in ('build', 'blank', 'pick'):
        if not modes.get(k): fails.append(f'no {k} questions were shown')
    # a wrong answer costs a heart
    pg.evaluate("()=>{selectStory(5);begin(0)}"); pg.wait_for_timeout(300)
    for _ in range(12):
        if pg.evaluate("()=>!!N[i].c"): break
        n2 = pg.query_selector('#nx'); n2 and n2.click()
    if pg.query_selector('.opt'):
        pg.click(f'.opt[data-k="{pg.evaluate("()=>N[i].c.findIndex(o=>!o[2])")}"]')
        if pg.evaluate('hearts') != 2: fails.append('a wrong answer did not cost a heart')
    pg.evaluate("()=>{let n=0;for(;i<N.length&&n<40;n++){if(N[i].w){draw();break}i++}}"); pg.wait_for_timeout(400)
    shot(pg, 'dialogue')
    if pg.query_selector('.gchip'):
        pg.click('.gchip'); pg.wait_for_selector('.gpat'); shot(pg, 'grammar_card'); pg.click('#gback')
    pg.evaluate('home()'); pg.wait_for_selector('.card')
    # tools
    pg.evaluate('grammarList()'); pg.wait_for_timeout(200); shot(pg, 'grammar_list')
    pg.evaluate('examIntro()'); pg.click('#exa'); pg.wait_for_selector('.exh'); shot(pg, 'exam_q1')
    for k in range(40):
        if not pg.query_selector('.exh'): break
        if k == 22: shot(pg, 'exam_reading')
        pg.click('.opt[data-i="0"]'); pg.wait_for_timeout(330)
    pg.wait_for_selector('#exag'); shot(pg, 'exam_result')
    sc = pg.evaluate('EXH[EXH.length-1]'); print('mock exam (always answer A):', sc)
    if sc['max'] != 200: fails.append(f"mock exam had {sc['max'] // 5} questions, not 40")
    pg.evaluate('closeSheet();home()')
    if pg.evaluate('MIC'):
        pg.evaluate('toneMirror()'); pg.wait_for_timeout(1500); pg.click('#tmrec'); pg.wait_for_timeout(2200)
        if pg.query_selector('.recording'): pg.click('#tmrec')
        pg.wait_for_timeout(1500); shot(pg, 'tone_mirror'); print('tone mirror:', pg.inner_text('#tms')[:80])
        pg.evaluate('closeSheet()')
    pg.evaluate('progressSheet()'); pg.wait_for_timeout(200); shot(pg, 'progress')
    pg.evaluate('profileSheet(null)'); pg.wait_for_timeout(200); pg.click('#lrand'); shot(pg, 'character'); pg.click('#psave')
    pg.evaluate('backupSheet()'); pg.click('#bcopy'); pg.wait_for_timeout(500)
    code = pg.input_value('#bcode'); print('backup code', len(code), 'chars')
    before = pg.evaluate("Object.keys(localStorage).filter(k=>/^zh/.test(k)).length")
    pg.evaluate("async c=>{await restoreCode(c)}", code)
    if pg.evaluate("Object.keys(localStorage).filter(k=>/^zh/.test(k)).length") != before: fails.append('backup round trip lost keys')
    pg.evaluate('closeSheet();home()'); pg.wait_for_timeout(600); shot(pg, 'home_after')
    print('met words', pg.evaluate('Object.keys(WS).length'), '· achievements', pg.evaluate('Object.keys(ACHS).length'), '· level', pg.evaluate('level(totalXP())'))
    b.close(); p.stop()
finally:
    srv.kill()
for e in errs[:10]: print('PAGE ERROR:', e)
for f in fails: print('FAIL:', f)
sys.exit(1 if errs or fails else 0)
