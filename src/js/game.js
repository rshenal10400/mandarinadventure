/* ---------- story engine and presentation ---------- */
const CN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const cnum = n => n <= 10 ? CN[n] : n < 20 ? '十' + CN[n - 10] : CN[Math.floor(n / 10)] + '十' + (n % 10 ? CN[n % 10] : '');
const FX = { snow: 'snow', street: 'ember', fireworks: 'ember', tea: 'mote', station: 'mote', hotel: 'mote', school: 'mote', train: '', hutong: 'mote', mountain: '', title: 'ember', restaurant: 'mote', bookstore: 'mote', cinema: 'mote', park: 'mote' };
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
/* stage: up to two people. The speaker is lit; the listener waits, dimmed. The player is always on the left. */
let STAGE = [], _stT = 0;
function mySpec() { if (PROFILE.look) return Object.assign({ acc: [] }, PROFILE.look); return charSpec(PA, '') || { h: 'short', skin: SKIN[1], sh: '#2f6b57', hc: BLACK, acc: [] } }
function stageClear() { $('cast').querySelectorAll('.actor').forEach(a => { a.classList.add('leave'); setTimeout(() => a.remove(), 450) }); STAGE = [] }
function stageLayout(act) {
  const two = STAGE.length > 1;
  STAGE.forEach(s => { const c = s.el.classList; c.toggle('l', two && s.side === 'l'); c.toggle('r', two && s.side === 'r');
    c.toggle('act', s.key === act); c.toggle('dim', two && !!act && s.key !== act); c.toggle('rest', !act) });
}
/* put someone on stage (or update their face) and make them the speaker; act=false keeps everyone resting */
function actor(key, sp, emoji, ex, act) {
  let s = STAGE.find(x => x.key === key); const html = sp ? charSVG(sp, ex || 'neutral') : `<span>${esc(emoji)}</span>`;
  if (s) { if (s.ex !== (ex || 'neutral') || !sp) { s.el.innerHTML = html; s.ex = ex || 'neutral' } }
  else {
    if (STAGE.length >= 2) { const old = STAGE.slice().sort((a, b) => a.t - b.t).find(x => x.key !== 'me' || STAGE.every(y => y.key === 'me')) || STAGE[0];
      old.el.classList.add('leave'); setTimeout(() => old.el.remove(), 450); STAGE = STAGE.filter(x => x !== old) }
    const other = STAGE[0], side = key === 'me' ? 'l' : other ? (other.key === 'me' || other.side === 'l' ? 'r' : 'l') : 'r';
    if (other && key === 'me' && other.side === 'l') other.side = 'r';
    if (other && !other.side) other.side = side === 'l' ? 'r' : 'l';
    const el = document.createElement('div'); el.className = 'actor enter ' + (sp ? '' : 'emoji'); el.innerHTML = html; $('cast').appendChild(el);
    s = { key, el, sp, ex: ex || 'neutral', side, t: 0 }; STAGE.push(s);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove('enter'); el.classList.add('on') }));
  }
  s.t = ++_stT; stageLayout(act === false ? null : key);
}
function setActor(av, who, ex) { const sp = charSpec(av, who); actor(av + '|' + who, sp, av, ex) }
function setMe(ex, act) { actor('me', mySpec(), PA, ex, act) }
function lastNPC() { return STAGE.filter(x => x.key !== 'me').sort((a, b) => b.t - a.t)[0] }
function react(ex, me) { const s = me ? STAGE.find(x => x.key === 'me') : lastNPC(); if (s && s.sp) { s.el.innerHTML = charSVG(s.sp, ex); s.ex = ex } }
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255 };
const speakerColor = (av, who) => { const sp = charSpec(av, who); if (!sp) return '#b3261e'; const c = shade(sp.sh, -.12); return lum(c) > .62 ? shade(sp.hc || '#555555', -.1) : c };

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
let RUNOK = 0;
function begin(k) { i = k; hearts = 3; resetRun(); xp = xp || 0; cardShown = -1; RUNOK = 0; stageClear(); music(ST[sid].mood || 'calm'); draw() }
const MIC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
async function draw() {
  while (i < N.length && !okN(N[i])) { if (N[i].q) { i++; while (i < N.length && !N[i].q) i++ } else i++ }
  if (i >= N.length) return end();
  const n = N[i]; stopVoice();
  if (n.q) { CHS = { fl: JSON.parse(JSON.stringify(FL)), pts: PTS }; if (n.ending) { ENDING = n.ending; const e = ENDS[sid] = ENDS[sid] || []; if (!e.includes(n.ending)) { e.push(n.ending); LS.s('zhEndings', ENDS) } } }
  const bgn = (() => { for (let k = i; k >= 0; k--) if (N[k].bg) return N[k].bg })(), wx = (() => { for (let k = i; k >= 0; k--) { if (N[k].fx) return N[k].fx; if (N[k].q) return '' } return '' })();
  hud(); const b = $('box');
  if (n.q && cardShown !== i) { cardShown = i; stageClear(); scene(bgn, 0, wx); b.innerHTML = ''; await chapterCard(n) } else scene(bgn, 0, wx);
  if (n.bg && !n.q) stageClear();
  b.scrollTop = 0;
  if (n.nar) {
    if (!STAGE.length) setMe('neutral', false); else stageLayout(null);
    const txt = nm(n.nar);
    b.innerHTML = `<p class="nar" id="nartx"></p><div class="row"><button class="go" id="nx">Next ▸</button></div>`;
    typewrite($('nartx'), txt); $('nx').onclick = () => { if (_tw) { finishType(); return } next() }; return;
  }
  if (n.w) {
    const mine = AUD.cast[n.who] === 'player' || n.who === '{n}';
    if (mine) setMe(exprOf(n)); else setActor(n.av, nm(n.who), exprOf(n));
    SEEN[zh(n.w)] = [n.w, n.en]; LS.s('zhSeen', SEEN); markWords(n.w);
    const L = SET.listen;
    b.innerHTML = `<span class="np" style="background:${mine ? 'var(--jade)' : speakerColor(n.av, nm(n.who))}">${esc(nm(n.who))}</span><div id="ln">${L ? '<div class="line"><span class="lsn">🎧 Listen…</span></div>' : line(n.w)}</div>
<p id="gl">${L ? 'Listen first, then tap 👁 to see the words.' : 'Tap a word for its meaning.' + HAS_STAR()}</p>${SET.en ? `<p class="tr">“${esc(nm(n.en))}”</p>` : ''}<div class="gchips">${L ? '' : grChips(n.w)}</div>
<div class="row"><button class="snd" id="pl" aria-label="Play again">🔊</button><button class="snd" id="slow" aria-label="Play slowly">🐢</button>${MIC ? '<button class="snd" id="mic" aria-label="Say it yourself">🎤</button>' : ''}${L ? '<button class="snd" id="pk" aria-label="Show words">👁</button>' : ''}<button class="snd" id="ent" aria-pressed="${!!SET.en}" aria-label="English translation">EN</button><button class="go" id="nx">Next ▸</button></div>`;
    const play = r => sayLine(n, { rate: r, onProgress: p => karaoke($('ln'), p) });
    play(); $('pl').onclick = () => play(); $('slow').onclick = () => play(Math.max(.55, SET.rate - .25));
    $('ent').onclick = () => { SET.en = SET.en ? 0 : 1; saveSet(); draw() };
    if ($('mic')) $('mic').onclick = () => { stopVoice(); toneMirror({ w: n.w, en: n.en, sid: voiceSid(n.who, n.av) }) };
    if ($('pk')) $('pk').onclick = () => { $('ln').innerHTML = line(n.w); $('gl').textContent = 'Tap a word for its meaning.' + HAS_STAR(); b.querySelector('.gchips').innerHTML = grChips(n.w); wireGr(b); wire(); $('pk').hidden = true };
    $('nx').onclick = next; wire(); wireGr(b); return;
  }
  { let L = null; for (let k = i - 1; k >= 0 && !N[k].nar && !N[k].q; k--) if (N[k].w) { L = N[k]; break }
    if (L && !(AUD.cast[L.who] === 'player')) setActor(L.av, nm(L.who), 'neutral'); setMe('neutral') }
  if (n.pick) return choice(n, b);
  const mode = qMode(n);
  if (mode === 'build') return buildQ(n, b);
  if (mode === 'blank') return blankQ(n, b);
  const L = SET.listen || mode === 'listen';
  b.innerHTML = (mode === 'listen' && !SET.listen ? '<span class="qchip">🎧 Listen to each answer, then choose</span>' : '') + `<p class="ask">${esc(nm(n.ask))}</p>` + shuf(n.c.map((o, k) => [o, k])).map(([o, k], ix) => `<div class="ow"><button class="opt" data-k="${k}">${o[0] ? (L ? `<span class="lab">${'ABCD'[ix]}</span><span class="hid" hidden>${line(o[0], 1)}</span>` : line(o[0], 1)) : `<span class="wd"><b style="font-size:1.2rem">${esc(nm(o[1]))}</b></span>`}${o[0] ? `<div class="en" hidden>${esc(nm(o[1]))}</div>` : ''}</button>${o[0] ? `<button class="snd" data-a="${k}" aria-label="Play audio">🔊</button>` : ''}</div>`).join('') + '<p id="fb"></p><div class="row" id="rw"></div>';
  b.querySelectorAll('.opt').forEach(el => el.onclick = () => pick(n, +el.dataset.k, el)); n.c.forEach(o => { if (o[0]) markWords(o[0]) });
  b.querySelectorAll('[data-a]').forEach(el => el.onclick = () => sayOpt(n.c[+el.dataset.a][0]));
}
/* which way to ask a question: tap an answer, build it from tiles, fill a gap or listen. Stable per question. */
function qMode(n) {
  if (!SET.vary || SET.listen) return 'pick';
  const ok = n.c.find(o => o[2]); if (!ok || !ok[0] || n.c.some(o => !o[0])) return 'pick';
  const h = hsh(ST[sid].t + ':' + i) % 10, nt = toks(ok[0]).length;
  if (h >= 7 && nt >= 2 && nt <= 7) return 'build';
  if (h >= 5 && h < 7 && blankPlan(n)) return 'blank';
  if (h === 4) return 'listen';
  return 'pick';
}
const okOpt = n => n.c.find(o => o[2]);
/* gap fill: blank the word that tells the answers apart; wrong choices come from the wrong answers */
function blankPlan(n) {
  const ok = okOpt(n), tk = toks(ok[0]), wrong = n.c.filter(o => !o[2]).flatMap(o => toks(o[0])), wz = new Set(wrong.map(t => t.z));
  const cand = tk.map((t, j) => ({ t, j })).filter(x => /[\u4e00-\u9fff]/.test(x.t.z) && !wz.has(x.t.z) && x.t.z !== name);
  if (!cand.length || tk.length < 2) return null;
  const pick = cand.sort((a, b) => b.t.z.length - a.t.z.length)[0], seen = new Set([pick.t.z]), dis = [];
  for (const t of wrong) if (!seen.has(t.z) && /[\u4e00-\u9fff]/.test(t.z) && !tk.some(x => x.z === t.z)) { seen.add(t.z); dis.push(t) }
  const pool = shuf(HSK.filter(r => !seen.has(r[0]) && Math.abs(r[0].length - pick.t.z.length) <= 1));
  while (dis.length < 2 && pool.length) { const r = pool.pop(); dis.push({ z: r[0], p: r[1], g: r[2] }) }
  return { j: pick.j, ans: pick.t, opts: [pick.t, ...dis.slice(0, 2)] };
}
function blankQ(n, b) {
  const ok = okOpt(n), P = blankPlan(n), raw = ok[0].split(';');
  const hole = raw.map((t, j) => { const z = t.split('|')[0], keep = z.replace(PUNCT, '') !== P.ans.z ? null : z.replace(P.ans.z, '＿＿'); return keep == null ? t : `${keep}|${t.split('|')[1].replace(P.ans.p, '…')}|?` }).join(';');
  const opts = shuf(P.opts);
  b.innerHTML = `<span class="qchip">✏️ Fill the gap</span><p class="ask">${esc(nm(n.ask))}</p><div class="pq gap" id="gapl">${line(hole, 1)}</div><p class="en" style="text-align:center;margin-top:-4px">“${esc(nm(ok[1]))}”</p><div class="tiles" style="justify-content:center">${opts.map((t, k) => `<button class="tile opt2" data-i="${k}"><b>${esc(t.z)}</b><i>${esc(t.p)}</i></button>`).join('')}</div><p id="fb"></p><div class="row" id="rw"></div>`;
  markWords(ok[0]);
  b.querySelectorAll('.opt2').forEach(el => el.onclick = () => { const t = opts[+el.dataset.i];
    if (t.z !== P.ans.z) { sayWord(t.z); return wrongAns(el, `Not quite. ${t.z} (${t.p}) means “${t.g}”. Try another.`) }
    el.classList.add('right'); b.querySelectorAll('.opt2').forEach(x => x.disabled = true); $('gapl').innerHTML = line(ok[0], 1); rightAns(ok) });
}
function buildQ(n, b) {
  const ok = okOpt(n), tk = toks(ok[0]), extra = n.c.filter(o => !o[2]).flatMap(o => toks(o[0])).filter(t => !tk.some(x => x.z === t.z) && /[\u4e00-\u9fff]/.test(t.z))[0];
  const bank = shuf([...tk.map((t, j) => ({ t, j })), ...(extra ? [{ t: extra, j: -1 }] : [])]); let picked = [];
  b.innerHTML = `<span class="qchip">🧩 Build the sentence${extra ? ' · one tile is extra' : ''}</span><p class="ask">${esc(nm(n.ask))}</p><div id="ans" class="tiles slot"></div><div id="bank" class="tiles">${bank.map((x, k) => `<button class="tile" data-i="${k}"><b>${esc(x.t.z)}</b><i>${esc(x.t.p)}</i></button>`).join('')}</div><div class="row"><button class="snd" id="clr2">↺</button><button class="go" id="chk" disabled>Check</button></div><p id="fb"></p><div class="row" id="rw"></div>`;
  markWords(ok[0]);
  const paint = () => { $('ans').innerHTML = picked.map((k, ix) => `<button class="tile on" data-x="${ix}"><b>${esc(bank[k].t.z)}</b><i>${esc(bank[k].t.p)}</i></button>`).join('') || '<span class="en">Tap the words below in order</span>';
    b.querySelectorAll('#bank .tile').forEach(el => el.hidden = picked.includes(+el.dataset.i)); $('chk').disabled = picked.length !== tk.length;
    b.querySelectorAll('#ans .tile').forEach(el => el.onclick = () => { picked.splice(+el.dataset.x, 1); paint() }) };
  b.querySelectorAll('#bank .tile').forEach(el => el.onclick = () => { if (picked.length >= tk.length) return; picked.push(+el.dataset.i); paint(); sayWord(bank[+el.dataset.i].t.z) });
  $('clr2').onclick = () => { picked = []; paint() };
  $('chk').onclick = () => { const got = picked.map(k => bank[k].t.z).join(''), want = tk.map(t => t.z).join('');
    if (got !== want) { $('ans').classList.add('bad'); setTimeout(() => $('ans') && $('ans').classList.remove('bad'), 700); picked = []; paint(); return wrongAns($('ans'), 'Not quite. Listen and try again.', () => sayOpt(ok[0])) }
    $('ans').classList.add('good'); $('chk').disabled = $('clr2').disabled = true; b.querySelectorAll('#bank .tile').forEach(x => x.disabled = true); rightAns(ok) };
  paint();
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
/* shared outcomes for every question type */
function wrongAns(el, msg, after) {
  const fb = $('fb'); hearts--; RUNOK = 0; react('surprised'); sfx('bad'); haptic('bad'); if (el) { el.classList.add('shake'); if (el.classList.contains('opt') || el.classList.contains('opt2')) { el.classList.add('wrong'); el.disabled = true } }
  hud(); fb.className = 'bad'; fb.textContent = msg; if (after) after();
  if (hearts <= 0) { sfx('lose'); fb.textContent = 'Out of hearts! Let’s retry this part of the story.'; document.querySelectorAll('#box .opt,#box .opt2,#box .tile,#chk').forEach(x => x.disabled = true);
    $('rw').innerHTML = '<button class="go" id="rt">↺ Retry chapter</button>'; $('rt').onclick = () => { let j = i; while (!N[j].q) j--; i = j; hearts = 3; FL = JSON.parse(JSON.stringify(CHS.fl)); PTS = CHS.pts; cardShown = i; draw() } }
}
function rightAns(o) {
  const fb = $('fb'); xp += 10; addXP(10); RUNOK++; quest('q'); quest('streak', RUNOK, 1); react('happy'); react('happy', 1); sfx('ok'); haptic('ok'); hud(); xpGain(10);
  if (o[0]) { markWords(o[0]); book[zh(o[0])] = [o[0], o[1]]; ALL[zh(o[0])] = [o[0], o[1]]; LS.s('zhBookAll', ALL); setTimeout(() => sayOpt(o[0]), 350) }
  fb.className = 'ok'; fb.textContent = 'Correct!' + (o[0] ? ' Saved to your phrasebook.' : '');
  $('rw').innerHTML = '<button class="go" id="nx">Next ▸</button>'; $('nx').onclick = next; const rw = $('rw'); if (rw.scrollIntoView) rw.scrollIntoView({ block: 'nearest' }); $('nx').focus();
}
function pick(n, k, el) {
  const o = n.c[k];
  if (!o[2]) { const e1 = el.querySelector('.en'); if (e1) e1.hidden = false; revealOpt(el); return wrongAns(el, `Not quite. That means “${nm(o[1])}”. Try another.`) }
  el.classList.add('right'); const e2 = el.querySelector('.en'); if (e2) e2.hidden = false; document.querySelectorAll('#box .opt').forEach(x => { x.disabled = true; revealOpt(x) });
  rightAns(o);
}
function next() {
  finishType(); i++; if (i < N.length && N[i].q) { hearts = 3; quest('chapter') } sfx('page');
  if (i < N.length) LS.s(saveKey(), { i, xp, name, pyin, book, fl: CHS.fl, pts: CHS.pts, t: Date.now() });
  try { draw() } catch (e) { console.error(e); $('box').innerHTML = '<p class="nar">Something went wrong loading this scene.</p><div class="row"><button class="go" id="nx">Skip ▸</button></div>'; $('nx').onclick = next }
}
function end() {
  stopVoice(); scene('fireworks'); stageClear(); setMe('happy'); quest('chapter'); hud(); music('festive'); sfx('win'); confetti();
  LS.r(saveKey()); DONE[sid] = 1; LS.s('zhDone', DONE); checkAch();
  const n = Object.keys(book).length, nx = ST.findIndex((s, k) => k !== sid && !DONE[k]), ne = N.filter(x => x.ending).length, fe = (ENDS[sid] || []).length;
  $('box').innerHTML = `<p class="big brush" style="text-align:center;color:var(--red)">完</p><p class="ask" style="text-align:center">${ST[sid].e} ${esc(ST[sid].t)}</p>
${ENDING ? `<p class="note">🏁 Ending: <b>${esc(ENDING)}</b> · ${fe}/${ne} endings found${fe < ne ? '. Play again and choose differently!' : '. You found them all!'}</p>` : ''}
<div class="stats"><div><b>⭐ ${xp}</b><small>XP</small></div><div><b>📖 ${n}</b><small>phrases</small></div><div><b>🈶 ${newWords}</b><small>new HSK words</small></div></div>
<div class="row"><button class="snd" id="pr">🎯 Practise</button><button class="snd" id="rv4">🧠 Review</button><button class="snd" id="ob">📖 Phrases</button></div>
<div class="row">${nx >= 0 ? `<button class="go" id="ns">Next: ${ST[nx].e} ${esc(ST[nx].t)}</button>` : ''}<button class="${nx >= 0 ? 'snd' : 'go'}" id="ag">🏠 Home</button></div>`;
  $('ob').onclick = openBook; $('pr').onclick = () => practice(); $('rv4').onclick = () => review(); $('ag').onclick = home;
  if (nx >= 0) $('ns').onclick = () => { selectStory(nx); xp = 0; book = {}; begin(0) };
}
