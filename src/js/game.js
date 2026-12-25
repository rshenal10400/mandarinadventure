/* ---------- story engine and presentation ---------- */
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const cnum = n => n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
const FX = { snow: 'snow', street: 'ember', fireworks: 'ember', tea: 'mote', station: 'mote', hotel: 'mote', school: 'mote', train: '', hutong: 'mote', mountain: '', title: 'ember' };
let curBg = '';

/* scene with crossfade, particles and ambience */
let curWx = '';
function weather(wx, bg) { const k = wx || FX[bg] || ''; if (k === curWx) return; curWx = k; particles(k); if (wx === 'rain') ambience('rain'); else ambience(bg) }
function scene(bg, instant, wx) {
  if (bg === curBg) return weather(wx, bg); curBg = bg; curWx = null;
  const a = $('bg'), b = $('bg2');
  if (instant || reduceMotion || !a.innerHTML) { a.innerHTML = sceneSVG(bg); b.innerHTML = '' }
  else { b.innerHTML = sceneSVG(bg); b.style.transition = 'none'; b.style.opacity = 0; void b.offsetWidth; b.style.transition = ''; b.style.opacity = 1;
    setTimeout(() => { if (curBg !== bg) return; a.innerHTML = b.innerHTML; b.style.transition = 'none'; b.style.opacity = 0; b.innerHTML = ''; void b.offsetWidth; b.style.transition = '' }, 950) }
  weather(wx, bg);
}
function particles(kind) {
  const f = $('fx'); f.innerHTML = ''; if (!kind || reduceMotion) return;
  const H = f.clientHeight || 400, W = f.clientWidth || 400; let h = '';
  if (kind === 'snow') for (let k = 0; k < 46; k++) { const s = 1.5 + Math.random() * 3.5; h += `<i class="p" style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;opacity:${.5 + Math.random() * .5};--h:${H}px;--dx:${(Math.random() * 60 - 30).toFixed(0)}px;animation-duration:${(5 + Math.random() * 7).toFixed(1)}s;animation-delay:-${(Math.random() * 10).toFixed(1)}s"></i>` }
  if (kind === 'rain') { for (let k = 0; k < 70; k++) h += `<i class="rain" style="left:${Math.random() * 104 - 2}%;--h:${H}px;animation-duration:${(.55 + Math.random() * .35).toFixed(2)}s;animation-delay:-${(Math.random() * 2).toFixed(2)}s;opacity:${(.35 + Math.random() * .4).toFixed(2)}"></i>`; h += '<i class="rainsky"></i>' }
  if (kind === 'ember') for (let k = 0; k < 14; k++) h += `<i class="ember" style="left:${Math.random() * 100}%;--dx:${(Math.random() * 60 - 30).toFixed(0)}px;animation-duration:${(5 + Math.random() * 6).toFixed(1)}s;animation-delay:-${(Math.random() * 9).toFixed(1)}s"></i>`;
  if (kind === 'mote') for (let k = 0; k < 16; k++) { const s = 1.5 + Math.random() * 2.5; h += `<i class="mote" style="left:${Math.random() * 100}%;top:${10 + Math.random() * 70}%;width:${s}px;height:${s}px;--dx:${(Math.random() * 40 - 20).toFixed(0)}px;--dy:${(-10 - Math.random() * 30).toFixed(0)}px;animation-duration:${(4 + Math.random() * 5).toFixed(1)}s;animation-delay:-${(Math.random() * 8).toFixed(1)}s"></i>` }
  f.innerHTML = h;
}
/* actors: the character on stage */
let curActor = { key: '', av: '', who: '' };
function setActor(av, who, ex, plain) {
  const cast = $('cast'), sp = plain ? null : charSpec(av, who), key = (plain ? 'p:' : '') + av + '|' + who;
  const html = sp ? charSVG(sp, ex || 'neutral') : `<span>${esc(av)}</span>`;
  const old = cast.querySelector('.actor.on');
  if (old && curActor.key === key) { old.innerHTML = html; return }
  curActor = { key, av, who, sp };
  if (old) { old.classList.remove('on'); old.classList.add('leave'); setTimeout(() => old.remove(), 450) }
  const el = document.createElement('div'); el.className = 'actor enter ' + (sp ? '' : 'emoji'); el.innerHTML = html; cast.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('enter'); el.classList.add('on') }));
}
function react(ex) { if (curActor.sp) setActor(curActor.av, curActor.who, ex) }
const speakerColor = (av, who) => { const sp = charSpec(av, who); return sp ? shade(sp.sh, -.12) : '#b3261e' };

/* a line of tappable words; tone colours, pinyin toggle, karaoke indexes */
function line(w, small) {
  const tg = small ? 'span' : 'button';
  return `<div class="line${SET.pinyin ? '' : ' nopy'}">` + T(w).map((t, k) => {
    const syl = t.p.replace(/[.,!?;:“”"…]/g, ' ').trim().split(/\s+/), chars = [...t.z], cj = chars.filter(c => /[\u4e00-\u9fff]/.test(c));
    let zb = esc(t.z), pb = esc(t.p);
    if (SET.tones && cj.length && cj.length === syl.length) { let j = 0; zb = chars.map(c => /[\u4e00-\u9fff]/.test(c) ? `<span class="t${toneOf(syl[j++])}">${c}</span>` : esc(c)).join('');
      pb = t.p.split(/(\s+)/).map(s => s.trim() ? `<span class="t${toneOf(s)}">${esc(s)}</span>` : s).join('') }
    return `<${tg} class="wd" data-k="${k}" data-n="${Math.max(1, cj.length)}" data-g="${esc(t.z.replace(/[！？。，、：；…“”]/g, ''))} · ${esc(t.p)} = ${esc(t.g)}"><b>${zb}</b><i>${pb}</i></${tg}>`
  }).join('') + '</div>';
}
function karaoke(root, p) {
  const ws = [...root.querySelectorAll('.wd')]; if (!ws.length) return;
  const tot = ws.reduce((s, e) => s + +e.dataset.n, 0); let acc = 0, cur = -1;
  ws.forEach((e, k) => { const a = acc / tot; acc += +e.dataset.n; if (p >= a && p < acc / tot) cur = k });
  ws.forEach((e, k) => { e.classList.toggle('on', k === cur && p < 1); e.classList.toggle('said', k < cur || p >= 1) });
}
function wire() { document.querySelectorAll('#box .wd').forEach(el => el.onclick = () => { sfx('tap'); const g = el.dataset.g.split(' · '); $('gl').innerHTML = `<b>${esc(g[0])}</b> · ${esc(g.slice(1).join(' · '))}`;
  const z = el.dataset.g.split(' · ')[0]; if (HSKI[z] != null || AUD.byText && AUD.byText[z]) sayWord(z) }) }

/* HUD */
function hud() {
  let q = ''; for (let k = Math.min(i, N.length - 1); k >= 0; k--) if (N[k].q && (k === i || okN(N[k]))) { q = N[k].q; break }
  $('hud').innerHTML = `<span id="qt">${esc(q)}</span><span class="pill" aria-label="${hearts} hearts">${'❤️'.repeat(Math.max(0, hearts))}${'🤍'.repeat(Math.max(0, 3 - hearts))}</span><span class="pill" id="xpp">⭐ <span id="xpv">${xp}</span></span><span class="pill" title="Daily streak">🔥 ${streak()}</span><button class="pill ico" id="menu" aria-label="Menu">☰</button>`;
  $('menu').onclick = pauseMenu;
}
function xpGain(n) { const p = $('xpp'); if (!p) return; const r = p.getBoundingClientRect(), g = $('game').getBoundingClientRect(), s = document.createElement('div');
  s.className = 'xpfly'; s.textContent = '+' + n; s.style.left = (r.left - g.left + 6) + 'px'; s.style.top = (r.bottom - g.top + 2) + 'px'; $('game').appendChild(s); setTimeout(() => s.remove(), 1200);
  const v = $('xpv'); if (v) { v.textContent = xp; v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop') } sfx('coin') }
function confetti() { if (reduceMotion) return; const st = $('stage'), cs = ['#d9342b', '#e8b23a', '#1f6b57', '#fff', '#2a62c9'];
  for (let k = 0; k < 26; k++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = '50%'; c.style.top = '55%'; c.style.background = cs[k % 5];
    c.style.setProperty('--dx', (Math.random() * 300 - 150) + 'px'); c.style.setProperty('--dy', (Math.random() * -220 - 20) + 'px'); c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); st.appendChild(c); setTimeout(() => c.remove(), 1500) } }

/* chapter title card */
let cardShown = -1;
function chapterCard(n) {
  return new Promise(res => {
    const c = $('ctitle'); if (reduceMotion) return res();
    let k = 0; for (let j = 0; j <= i; j++) if (N[j].q && !N[j].if) k++;
    const title = n.q.replace(/^Chapter \d+\s*·\s*/, '').replace(/^Ending\s*·\s*/, '');
    c.innerHTML = `<div class="cz brush">${n.ending ? '结局' : '第' + cnum(k) + '章'}</div><div class="cl"></div><div class="ce">${esc(title)}</div>`;
    c.classList.add('on'); sfx('chapter');
    let done = false; const fin = () => { if (done) return; done = true; c.classList.remove('on'); setTimeout(res, 250) };
    c.onclick = fin; setTimeout(fin, 2300);
  });
}

/* story flow */
function begin(k) { i = k; hearts = 3; resetRun(); xp = xp || 0; cardShown = -1; music(ST[sid].mood || 'calm'); draw() }
async function draw() {
  while (i < N.length && !okN(N[i])) { if (N[i].q) { i++; while (i < N.length && !N[i].q) i++ } else i++ }
  if (i >= N.length) return end();
  const n = N[i]; stopVoice();
  if (n.q) { CHS = { fl: JSON.parse(JSON.stringify(FL)), pts: PTS }; if (n.ending) { ENDING = n.ending; const e = ENDS[sid] = ENDS[sid] || []; if (!e.includes(n.ending)) { e.push(n.ending); LS.s('zhEndings', ENDS) } } }
  const bgn = (() => { for (let k = i; k >= 0; k--) if (N[k].bg) return N[k].bg })(), wx = (() => { for (let k = i; k >= 0; k--) { if (N[k].fx) return N[k].fx; if (N[k].q) return '' } return '' })();
  hud(); const b = $('box');
  if (n.q && cardShown !== i) { cardShown = i; scene(bgn, 0, wx); b.innerHTML = ''; await chapterCard(n) } else scene(bgn, 0, wx);
  b.scrollTop = 0;
  if (n.nar) {
    setActor(PA, '', 0, 1); const txt = nm(n.nar);
    b.innerHTML = `<p class="nar" id="nartx"></p><div class="row"><button class="go" id="nx">Next ▸</button></div>`;
    typewrite($('nartx'), txt); $('nx').onclick = () => { if (_tw) { finishType(); return } next() }; return;
  }
  if (n.w) {
    setActor(n.av, nm(n.who), exprOf(n)); SEEN[zh(n.w)] = [n.w, n.en]; LS.s('zhSeen', SEEN); markWords(n.w);
    const L = SET.listen;
    b.innerHTML = `<span class="np" style="background:${speakerColor(n.av, nm(n.who))}">${esc(nm(n.who))}</span><div id="ln">${L ? '<div class="line"><span class="lsn">🎧 Listen…</span></div>' : line(n.w)}</div>
<p id="gl">${L ? 'Listen first, then tap 👁 to see the words.' : 'Tap a word for its meaning.' + HAS_STAR()}</p>${SET.en ? `<p class="tr">“${esc(nm(n.en))}”</p>` : ''}
<div class="row"><button class="snd" id="pl" aria-label="Play again">🔊</button><button class="snd" id="slow" aria-label="Play slowly">🐢</button>${L ? '<button class="snd" id="pk" aria-label="Show words">👁</button>' : ''}<button class="snd" id="ent" aria-pressed="${!!SET.en}" aria-label="English translation">EN</button><button class="go" id="nx">Next ▸</button></div>`;
    const play = r => sayLine(n, { rate: r, onProgress: p => karaoke($('ln'), p) });
    play(); $('pl').onclick = () => play(); $('slow').onclick = () => play(Math.max(.55, SET.rate - .25));
    $('ent').onclick = () => { SET.en = SET.en ? 0 : 1; saveSet(); draw() };
    if ($('pk')) $('pk').onclick = () => { $('ln').innerHTML = line(n.w); $('gl').textContent = 'Tap a word for its meaning.' + HAS_STAR(); wire(); $('pk').hidden = true };
    $('nx').onclick = next; wire(); return;
  }
  { let L = null; for (let k = i - 1; k >= 0 && !N[k].nar && !N[k].q; k--) if (N[k].w) { L = N[k]; break } if (L) setActor(L.av, nm(L.who), 'neutral'); else setActor(PA, '', 0, 1) }
  if (n.pick) return choice(n, b);
  const L = SET.listen;
  b.innerHTML = `<p class="ask">${esc(nm(n.ask))}</p>` + shuf(n.c.map((o, k) => [o, k])).map(([o, k], ix) => `<div class="ow"><button class="opt" data-k="${k}">${o[0] ? (L ? `<span class="lab">${'ABCD'[ix]}</span><span class="hid" hidden>${line(o[0], 1)}</span>` : line(o[0], 1)) : `<span class="wd"><b style="font-size:1.2rem">${esc(nm(o[1]))}</b></span>`}${o[0] ? `<div class="en" hidden>${esc(nm(o[1]))}</div>` : ''}</button>${o[0] ? `<button class="snd" data-a="${k}" aria-label="Play audio">🔊</button>` : ''}</div>`).join('') + '<p id="fb"></p><div class="row" id="rw"></div>';
  b.querySelectorAll('.opt').forEach(el => el.onclick = () => pick(n, +el.dataset.k, el)); n.c.forEach(o => { if (o[0]) markWords(o[0]) });
  b.querySelectorAll('[data-a]').forEach(el => el.onclick = () => sayOpt(n.c[+el.dataset.a][0]));
}
let _tw = null;
function typewrite(el, txt) { if (reduceMotion) { el.textContent = txt; return } let k = 0; el.textContent = ''; _tw = { el, txt, t: setInterval(() => { k += 2; el.innerHTML = esc(txt.slice(0, k)) + '<span class="cur"></span>'; if (k >= txt.length) finishType() }, 22) } }
function finishType() { if (!_tw) return; clearInterval(_tw.t); _tw.el.textContent = _tw.txt; _tw = null }
function revealOpt(el) { el.querySelectorAll('.hid').forEach(h => h.hidden = false) }
let _sN = null, _sV = ''; function HAS_STAR() { if (N !== _sN) { _sN = N; _sV = JSON.stringify(N).includes('★') ? ' ★ = a story word outside HSK 1.' : '' } return _sV }
function choice(n, b) {
  const L = SET.listen;
  b.innerHTML = `<p class="ask">🔀 ${esc(nm(n.ask))}</p><p class="en" style="margin:-6px 0 10px">Your choice. There’s no wrong answer, but people will remember.</p>` + n.pick.map((o, k) => `<div class="ow"><button class="opt choice" data-k="${k}">${o[0] ? (L ? `<span class="lab">${'ABCD'[k]}</span><span class="hid" hidden>${line(o[0], 1)}</span>` : line(o[0], 1)) : ''}<div class="en">${esc(nm(o[1]))}</div></button>${o[0] ? `<button class="snd" data-a="${k}" aria-label="Play audio">🔊</button>` : ''}</div>`).join('') + '<p id="fb"></p><div class="row" id="rw"></div>';
  n.pick.forEach(o => { if (o[0]) markWords(o[0]) }); b.querySelectorAll('[data-a]').forEach(el => el.onclick = () => sayOpt(n.pick[+el.dataset.a][0]));
  b.querySelectorAll('.opt').forEach(el => el.onclick = () => {
    const o = n.pick[+el.dataset.k]; if (o[2]) FL[o[2]] = 1; PTS += o[3] || 0; xp += 10; addXP(10); react((o[3] || 0) > 0 ? 'happy' : 'neutral'); sfx('choice'); haptic('ok');
    b.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x !== el) x.style.opacity = .45; revealOpt(x) }); el.classList.add('right');
    if (o[0]) { sayOpt(o[0]); book[zh(o[0])] = [o[0], o[1]]; ALL[zh(o[0])] = [o[0], o[1]]; LS.s('zhBookAll', ALL) } hud(); xpGain(10);
    const fb = $('fb'); fb.className = 'ok'; fb.textContent = 'You chose.'; $('rw').innerHTML = '<button class="go" id="nx">Next ▸</button>'; $('nx').onclick = next; $('nx').focus();
  });
}
function pick(n, k, el) {
  const o = n.c[k], fb = $('fb');
  if (!o[2]) {
    hearts--; react('surprised'); sfx('bad'); haptic('bad'); el.classList.add('wrong', 'shake'); el.disabled = true; const e1 = el.querySelector('.en'); if (e1) e1.hidden = false; revealOpt(el); hud();
    fb.className = 'bad'; fb.textContent = `Not quite. That means “${nm(o[1])}”. Try another.`;
    if (hearts <= 0) { sfx('lose'); fb.textContent = 'Out of hearts! Let’s retry this part of the story.'; document.querySelectorAll('.opt').forEach(x => x.disabled = true);
      $('rw').innerHTML = '<button class="go" id="rt">↺ Retry chapter</button>'; $('rt').onclick = () => { let j = i; while (!N[j].q) j--; i = j; hearts = 3; FL = JSON.parse(JSON.stringify(CHS.fl)); PTS = CHS.pts; cardShown = i; draw() } }
    return;
  }
  el.classList.add('right'); const e2 = el.querySelector('.en'); if (e2) e2.hidden = false; document.querySelectorAll('.opt').forEach(x => { x.disabled = true; revealOpt(x) });
  xp += 10; addXP(10); react('happy'); sfx('ok'); haptic('ok'); hud(); xpGain(10);
  if (o[0]) { markWords(o[0]); book[zh(o[0])] = [o[0], o[1]]; ALL[zh(o[0])] = [o[0], o[1]]; LS.s('zhBookAll', ALL); setTimeout(() => sayOpt(o[0]), 350) }
  fb.className = 'ok'; fb.textContent = 'Correct!' + (o[0] ? ' Saved to your phrasebook.' : '');
  $('rw').innerHTML = '<button class="go" id="nx">Next ▸</button>'; $('nx').onclick = next; const rw = $('rw'); if (rw.scrollIntoView) rw.scrollIntoView({ block: 'nearest' }); $('nx').focus();
}
function next() {
  finishType(); i++; if (i < N.length && N[i].q) hearts = 3; sfx('page');
  if (i < N.length) LS.s(saveKey(), { i, xp, name, pyin, book, fl: CHS.fl, pts: CHS.pts, t: Date.now() });
  try { draw() } catch (e) { console.error(e); $('box').innerHTML = '<p class="nar">Something went wrong loading this scene.</p><div class="row"><button class="go" id="nx">Skip ▸</button></div>'; $('nx').onclick = next }
}
function end() {
  stopVoice(); scene('fireworks'); setActor('🎉', '', 0, 1); hud(); music('festive'); sfx('win'); confetti();
  LS.r(saveKey()); DONE[sid] = 1; LS.s('zhDone', DONE);
  const n = Object.keys(book).length, nx = ST.findIndex((s, k) => k !== sid && !DONE[k]), ne = N.filter(x => x.ending).length, fe = (ENDS[sid] || []).length;
  $('box').innerHTML = `<p class="big brush" style="text-align:center;color:var(--red)">完</p><p class="ask" style="text-align:center">${ST[sid].e} ${esc(ST[sid].t)}</p>
${ENDING ? `<p class="note">🏁 Ending: <b>${esc(ENDING)}</b> · ${fe}/${ne} endings found${fe < ne ? '. Play again and choose differently!' : '. You found them all!'}</p>` : ''}
<div class="stats"><div><b>⭐ ${xp}</b><small>XP</small></div><div><b>📖 ${n}</b><small>phrases</small></div><div><b>🈶 ${newWords}</b><small>new HSK words</small></div></div>
<div class="row"><button class="snd" id="pr">🎯 Practise</button><button class="snd" id="rv4">🧠 Review</button><button class="snd" id="ob">📖 Phrases</button></div>
<div class="row">${nx >= 0 ? `<button class="go" id="ns">Next: ${ST[nx].e} ${esc(ST[nx].t)}</button>` : ''}<button class="${nx >= 0 ? 'snd' : 'go'}" id="ag">🏠 Home</button></div>`;
  $('ob').onclick = openBook; $('pr').onclick = () => practice(); $('rv4').onclick = () => review(); $('ag').onclick = home;
  if (nx >= 0) $('ns').onclick = () => { selectStory(nx); xp = 0; book = {}; begin(0) };
}
