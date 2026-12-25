/* ---------- mock HSK 1 test: 20 listening + 20 reading questions built from the stories' recorded lines ---------- */
const EXH = LS.g('zhExam', []);
const PARTS = [
  ['L', '听力 Listening · Part 1', 'Listen. Which word do you hear?'],
  ['L', '听力 Listening · Part 2', 'Listen. Which sentence do you hear?'],
  ['L', '听力 Listening · Part 3', 'Listen to the question. Choose the best reply.'],
  ['L', '听力 Listening · Part 4', 'Listen, then answer the question.'],
  ['R', '阅读 Reading · Part 1', 'What does the word mean?'],
  ['R', '阅读 Reading · Part 2', 'What does the sentence mean?'],
  ['R', '阅读 Reading · Part 3', 'Choose the best reply.'],
  ['R', '阅读 Reading · Part 4', 'Choose the word that fills the gap.']];
const hasClip = (sid, z) => !!clipFor(sid, z);
function examBank() {
  const lines = [], pairs = [], comp = [];
  ST.forEach((s, si) => s.s.forEach((n, j) => {
    if (n.w && okLen(n.w, 3, 12) && !/{n}/.test(n.w)) lines.push({ n, si, z: rawZh(n.w) });
    const nx = s.s[j + 1];
    // question you ask (correct option) and the reply that follows it
    if (n.c && !n.if && nx && nx.w && !/{n}/.test(nx.w) && AUD.cast[nx.who] !== 'player') { const o = n.c.find(c => c[2]); if (o && o[0] && /[？?]/.test(rawZh(o[0])) && !/{n}/.test(o[0])) pairs.push({ q: o, a: nx, si }) }
    // a line followed by an English comprehension question
    if (n.w && nx && nx.c && nx.c.every(c => !c[0]) && !/{n}/.test(n.w)) comp.push({ n, q: nx, si });
  }));
  return { lines, pairs, comp };
}
const okLen = (w, a, b) => { const k = rawZh(w).replace(/[^\u4e00-\u9fff]/g, '').length; return k >= a && k <= b };
const hz2 = z => z.replace(/[^\u4e00-\u9fff]/g, '');
const wtok = r => `${r[0]}|${r[1]}|${r[2]}`;
function similar(pool, item, f, n) { // n distractors close in length, sharing a character if possible
  const L = hz2(f(item)).length, cs = new Set(hz2(f(item)));
  const c = shuf(pool.filter(x => x !== item && hz2(f(x)) !== hz2(f(item)))).map(x => ({ x, s: Math.abs(hz2(f(x)).length - L) * 2 - [...hz2(f(x))].filter(ch => cs.has(ch)).length + Math.random() }));
  const out = []; for (const v of c.sort((a, b) => a.s - b.s)) { if (out.some(o => hz2(f(o)) === hz2(f(v.x)) || nm(o.n ? o.n.en : '') === nm(v.x.n ? v.x.n.en : '-'))) continue; out.push(v.x); if (out.length >= n) break } return out }
function makeExam(which) {
  const B = examBank(), Q = [], used = new Set();
  const take = (arr, k, ok) => { const r = []; for (const x of shuf(arr)) { const key = x.z || (x.n && rawZh(x.n.w)) || (x.q && x.q[0]) || x[0]; if (used.has(key) || (ok && !ok(x))) continue; used.add(key); r.push(x); if (r.length >= k) break } return r };
  const words = HSK.filter(r => hasClip(AUD.words, r[0]));
  const wordOpts = r => shuf([r, ...shuf(HSK.filter(x => x !== r && x[0].length === r[0].length && x[2] !== r[2])).slice(0, 2)]);
  const L = which !== 'R', R = which !== 'L';
  if (L) {
    take(words, 5).forEach(r => { const o = wordOpts(r); Q.push({ p: 0, say: { z: r[0], sid: AUD.words }, opts: o.map(x => ({ w: wtok(x) })), a: o.indexOf(r), key: r[0] }) });
    take(B.lines, 5, x => hasClip(voiceSid(x.n.who, x.n.av), x.z)).forEach(x => { const o = shuf([x, ...similar(B.lines, x, y => y.z, 2)]); Q.push({ p: 1, say: { z: x.z, sid: voiceSid(x.n.who, x.n.av) }, opts: o.map(y => ({ w: y.n.w })), a: o.indexOf(x), key: x.n.w, en: x.n.en }) });
    take(B.pairs, 5).forEach(x => { const o = shuf([x, ...similar(B.pairs, x, y => rawZh(y.a.w), 2)]); Q.push({ p: 2, say: { z: rawZh(x.q[0]), sid: AUD.player[SET.pv] }, opts: o.map(y => ({ w: y.a.w })), a: o.indexOf(x), key: x.q[0], en: x.q[1], show: x.q[0] }) });
    take(B.comp, 5, x => hasClip(voiceSid(x.n.who, x.n.av), rawZh(x.n.w))).forEach(x => { const o = shuf(x.q.c.map((c, k) => k)); Q.push({ p: 3, say: { z: rawZh(x.n.w), sid: voiceSid(x.n.who, x.n.av) }, ask: nm(x.q.ask), opts: o.map(k => ({ t: nm(x.q.c[k][1]) })), a: o.findIndex(k => x.q.c[k][2]), key: x.n.w, show: x.n.w, en: x.n.en }) });
  }
  if (R) {
    take(HSK, 5).forEach(r => { const o = wordOpts(r); Q.push({ p: 4, show: wtok(r), opts: o.map(x => ({ t: x[2] })), a: o.indexOf(r), key: r[0] }) });
    take(B.lines, 5).forEach(x => { const o = shuf([x, ...similar(B.lines, x, y => y.z, 2)]); Q.push({ p: 5, show: x.n.w, opts: o.map(y => ({ t: nm(y.n.en) })), a: o.indexOf(x), key: x.n.w }) });
    take(B.pairs, 5).forEach(x => { const o = shuf([x, ...similar(B.pairs, x, y => rawZh(y.a.w), 2)]); Q.push({ p: 6, show: x.q[0], opts: o.map(y => ({ w: y.a.w })), a: o.indexOf(x), key: x.q[0], en: x.q[1] }) });
    take(B.lines, 5, x => T(x.n.w).some(t => HSKI[hz2(t.z)] != null && hz2(t.z).length)).forEach(x => {
      const ts = x.n.w.split(';'), cand = ts.map((t, j) => ({ t, j, z: hz2(t.split('|')[0]) })).filter(c => HSKI[c.z] != null), c = cand[Math.floor(Math.random() * cand.length)], r = HSK[HSKI[c.z]];
      const gap = ts.map((t, j) => { if (j !== c.j) return t; const [z, p] = t.split('|'); return `${z.replace(c.z, '（ ）')}|${p.replace(r[1], '').trim() || ' '}|?` }).join(';'), o = wordOpts(r);
      Q.push({ p: 7, show: gap, opts: o.map(y => ({ w: wtok(y) })), a: o.indexOf(r), key: x.n.w, full: x.n.w, en: x.n.en }) });
  }
  return Q;
}
function examIntro() {
  const last = EXH.slice(-3).reverse();
  sheet(`<h2>📝 Mock HSK 1 test</h2><p>A practice paper in the spirit of the new HSK 1 (HSK 3.0): <b>20 listening</b> and <b>20 reading</b> questions, 5 points each. 120 out of 200 passes.</p>
<p class="en">Like the real HSK 1, every question shows pinyin, and each recording plays twice. You see your answers at the end, not after each question. Questions come from lines in the stories, so every test is different.</p>
<div class="row"><button class="go" id="exa">▶ Full test · 40 questions · ~30 min</button></div><div class="row"><button class="snd" id="exl" style="flex:1">🎧 Listening only</button><button class="snd" id="exr" style="flex:1">📖 Reading only</button></div>
${last.length ? `<h3 class="sec">Recent results</h3>${last.map(e => `<div class="bk"><span><b>${e.s}/${e.max}</b> ${e.max === 200 ? (e.s >= 120 ? '✅ pass' : '· keep going') : e.w === 'L' ? 'listening' : 'reading'}<small>${new Date(e.t).toLocaleDateString()} · listening ${e.l ?? '–'} · reading ${e.r ?? '–'}</small></span></div>`).join('')}` : ''}
<p class="note">The official exam is run by Chinese Testing International. Check the format and dates for your test centre at chinesetest.cn before you book.</p>`);
  $('exa').onclick = () => runExam('A'); $('exl').onclick = () => runExam('L'); $('exr').onclick = () => runExam('R');
}
function runExam(which) {
  const Q = makeExam(which); if (Q.length < 8) return toast('Play a little more first: the test is built from story lines.');
  const ans = Array(Q.length).fill(-1), b = $('book'), T0 = Date.now(), LIM = (which === 'A' ? 32 : which === 'L' ? 15 : 17) * 6e4; let qi = 0, timer = 0, plays = 0, gone = false;
  music(null); ambience(null);
  const left = () => Math.max(0, LIM - (Date.now() - T0)), mmss = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms / 1e3) % 60).padStart(2, '0')}`;
  const quit = () => { gone = true; clearInterval(timer); stopVoice() };
  timer = setInterval(() => { const t = $('exT'); if (t) t.textContent = '⏱ ' + mmss(left()); if (!left()) { quit(); results() } }, 1000);
  const play = q => { if (plays >= 2 || gone) return; plays++; const p = $('expl'); if (p) p.textContent = `🔊 ${plays}/2`;
    speak(q.say.z, { sid: q.say.sid, rate: .9, onEnd: () => { if (plays < 2 && !gone && Q[qi] === q) setTimeout(() => { if (Q[qi] === q) play(q) }, 1300); else { const p2 = $('expl'); if (p2) { p2.disabled = true; p2.textContent = '🔊 played twice' } } } }) };
  function show() {
    if (qi >= Q.length) { quit(); return results() }
    const q = Q[qi], P = PARTS[q.p], lis = !!q.say; plays = 0; stopVoice();
    b.innerHTML = `<div class="exh"><span>${P[1]}</span><span id="exT">⏱ ${mmss(left())}</span></div><div class="bar"><i style="width:${qi / Q.length * 100}%"></i></div><p class="en" style="margin-top:8px">${qi + 1} / ${Q.length} · ${P[2]}</p>
${lis ? `<div class="pq"><button class="snd" id="expl" style="font-size:1.4rem;padding:12px 20px">🔊 0/2</button></div>` : ''}${q.ask ? `<p class="ask">${esc(q.ask)}</p>` : ''}${!lis && q.show ? `<div class="pq exs">${line(q.show, 1)}</div>` : ''}
<div>${q.opts.map((o, k) => `<button class="opt" data-i="${k}"><span class="lab">${'ABC'[k]}</span>${o.w ? line(o.w, 1) : esc(o.t)}</button>`).join('')}</div><div class="row"><button class="snd" id="exq">Quit test</button></div>`;
    b.scrollTop = 0; if (lis) { $('expl').onclick = () => play(q); setTimeout(() => play(q), 500) }
    b.querySelectorAll('.opt').forEach(el => el.onclick = () => { ans[qi] = +el.dataset.i; el.classList.add('sel2'); sfx('tap'); b.querySelectorAll('.opt').forEach(x => x.disabled = true); setTimeout(() => { qi++; show() }, 280) });
    $('exq').onclick = () => { const x = $('exq'); if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Tap again to stop (no score)'; return } quit(); closeSheet(); if (i < 0) home() };
  }
  function results() {
    const pts = (f) => Q.reduce((s, q, k) => s + (f(q) && ans[k] === q.a ? 5 : 0), 0), l = pts(q => PARTS[q.p][0] === 'L'), r = pts(q => PARTS[q.p][0] === 'R'), tot = l + r, max = Q.length * 5;
    const e = { t: Date.now(), s: tot, max, w: which, l: which !== 'R' ? l : null, r: which !== 'L' ? r : null }; EXH.push(e); LS.s('zhExam', EXH.slice(-30));
    STATS.exams++; if (max === 200) STATS.bestExam = Math.max(STATS.bestExam, tot); saveStats(); addXP(Math.round(tot / 10)); quest('exam');
    const byPart = PARTS.map((P, p) => { const qs = Q.filter(q => q.p === p); return qs.length ? { P, n: qs.length, ok: qs.filter(q => ans[Q.indexOf(q)] === q.a).length } : null }).filter(Boolean);
    const wrong = Q.map((q, k) => ({ q, k })).filter(x => ans[x.k] !== x.q.a);
    b.innerHTML = `<button class="x" id="cx" aria-label="Close">✕</button><h2>Your result</h2><p class="big" style="text-align:center">${tot} <small style="font-size:1rem">/ ${max}</small></p>
<p style="text-align:center">${max === 200 ? (tot >= 120 ? '✅ That’s a pass (120+). 太好了！' : `Pass mark is 120. ${120 - tot} more points to go. 加油！`) : tot >= max * .6 ? '✅ Above the pass level for this section.' : 'Below 60% for this section. Keep practising!'}</p>
<div class="stats">${which !== 'R' ? `<div><b>${l}</b><small>listening / 100</small></div>` : ''}${which !== 'L' ? `<div><b>${r}</b><small>reading / 100</small></div>` : ''}<div><b>${mmss(Date.now() - T0)}</b><small>time</small></div></div>
${byPart.map(x => `<div class="qrow"><span class="qt">${x.P[1].replace(/^\S+ /, '')}</span><b>${x.ok}/${x.n}</b></div>`).join('')}
${wrong.length ? `<h3 class="sec">To review · ${wrong.length}</h3>` + wrong.map(({ q, k }) => { const o = q.opts[q.a], mine = q.opts[ans[k]];
      return `<div class="exr"><small>${PARTS[q.p][1].replace(/^\S+ /, '')}</small>${q.full ? line(q.full, 1) : q.show ? line(q.show, 1) : ''}${q.ask ? `<p class="ask" style="margin:4px 0">${esc(q.ask)}</p>` : ''}
<div class="ok2">✓ ${o.w ? line(o.w, 1) : esc(o.t)}</div>${mine ? `<div class="no2">✗ ${mine.w ? line(mine.w, 1) : esc(mine.t)}</div>` : '<div class="no2">✗ no answer</div>'}${q.en ? `<p class="en">“${esc(nm(q.en))}”</p>` : ''}${q.say ? `<button class="snd" data-ex="${k}">🔊 Hear it again</button>` : ''}</div>` }).join('') : '<p>Every answer right! 满分！</p>'}
<div class="row"><button class="go" id="exag">Take another test</button><button class="snd" id="exc">Close</button></div>`;
    b.scrollTop = 0; sfx(tot >= max * .6 ? 'win' : 'chapter'); if (tot >= max * .6) confetti();
    b.querySelectorAll('[data-ex]').forEach(el => el.onclick = () => { const q = Q[+el.dataset.ex]; speak(q.say.z, { sid: q.say.sid }) });
    const close = () => { closeSheet(); if (i < 0) home(); else music(ST[sid].mood || 'calm') };
    $('cx').onclick = close; $('exc').onclick = close; $('exag').onclick = examIntro; checkAch();
  }
  b.classList.add('on'); show();
}
