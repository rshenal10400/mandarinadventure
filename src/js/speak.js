/* ---------- tone mirror: record yourself, compare your pitch contour with the voice's ---------- */
/* pitch track by normalised autocorrelation at 16 kHz, 10 ms hop; returns semitones relative to the speaker's median */
function pitchTrack(x, sr) {
  const st = Math.max(1, Math.round(sr / 16000)), R = sr / st, n = Math.floor(x.length / st), y = new Float32Array(n);
  for (let k = 0; k < n; k++) { let s = 0; for (let j = 0; j < st; j++) s += x[k * st + j]; y[k] = s / st }
  const W = Math.round(R * .04), H = Math.round(R * .01), lo = Math.floor(R / 420), hi = Math.ceil(R / 70), F = [], E = [];
  for (let a = 0; a + W + hi < n; a += H) { let e = 0; for (let k = a; k < a + W; k++) e += y[k] * y[k]; E.push(Math.sqrt(e / W)) }
  const emax = E.reduce((m, v) => Math.max(m, v), 0), thr = Math.max(.008, emax * .12);
  for (let f = 0, a = 0; f < E.length; f++, a += H) {
    if (E[f] < thr) { F.push(0); continue }
    let best = 0, bl = 0; const rs = [];
    for (let l = lo; l <= hi; l++) { let s = 0, e1 = 0, e2 = 0; for (let k = a; k < a + W; k += 2) { const p = y[k], q = y[k + l]; s += p * q; e1 += p * p; e2 += q * q } const r = s / Math.sqrt(e1 * e2 + 1e-12); rs[l] = r; if (r > best) { best = r; bl = l } }
    if (best < .5) { F.push(0); continue }
    for (let l = lo; l <= hi; l++) if (rs[l] > best * .92) { bl = l; break }   /* prefer the shortest lag near the peak: avoids octave drops */
    const a1 = rs[bl - 1] || rs[bl], a2 = rs[bl + 1] || rs[bl], d = (a1 - a2) / (2 * (a1 - 2 * rs[bl] + a2) || 1);
    F.push(R / (bl + (isFinite(d) ? Math.max(-1, Math.min(1, d)) : 0)));
  }
  const v = F.filter(f => f > 0).sort((a, b) => a - b); if (v.length < 4) return { s: F.map(() => null), voiced: 0 };
  const med = v[v.length >> 1];
  const s = F.map(f => { if (!f) return null; if (f > med * 1.8) f /= 2; if (f < med * .55) f *= 2; return 12 * Math.log2(f / med) });
  for (let k = 1; k < s.length - 1; k++) if (s[k] != null && s[k - 1] != null && s[k + 1] != null) { const m = [s[k - 1], s[k], s[k + 1]].sort((a, b) => a - b)[1]; if (Math.abs(s[k] - m) > 3) s[k] = m }
  return { s, voiced: v.length };
}
/* voiced span, resampled to n points with gaps filled in */
function shape(tr, n) {
  const s = tr.s; let a = s.findIndex(v => v != null), b = s.length - 1; while (b > a && s[b] == null) b--; if (a < 0 || b - a < 3) return null;
  const seg = s.slice(a, b + 1), out = [];
  for (let k = 0; k < n; k++) { const p = k / (n - 1) * (seg.length - 1), j = Math.floor(p); let v = seg[j];
    if (v == null) { let l = j, r = j; while (l > 0 && seg[l] == null) l--; while (r < seg.length - 1 && seg[r] == null) r++; v = seg[l] != null && seg[r] != null ? seg[l] + (seg[r] - seg[l]) * (j - l) / (r - l || 1) : seg[l] ?? seg[r] }
    out.push(Math.max(-9, Math.min(9, v))) }
  return { pts: out, a, b, gaps: seg.map(v => v == null) };
}
/* dynamic time warping, so a slower or faster delivery still lines up */
function dtw(A, B, band) {
  const n = A.length, m = B.length, D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1).fill(1e9)); D[0][0] = 0;
  for (let i = 1; i <= n; i++) for (let j = Math.max(1, i - band); j <= Math.min(m, i + band); j++) D[i][j] = Math.abs(A[i - 1] - B[j - 1]) + Math.min(D[i - 1][j], D[i][j - 1], D[i - 1][j - 1]);
  return D[n][m] / (n + m) * 2;
}
function drawTones(cv, ref, me, syl) {
  const g = cv.getContext('2d'), W = cv.width, Hh = cv.height, dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  g.clearRect(0, 0, W, Hh); const y = v => Hh * .44 - v / 9 * Hh * .38, pad = 16;
  g.strokeStyle = dark ? '#3a3046' : '#e2d4bd'; g.lineWidth = 1; for (let k = -6; k <= 6; k += 3) { g.beginPath(); g.moveTo(0, y(k)); g.lineTo(W, y(k)); g.stroke() }
  const path = (sh, col, w) => { if (!sh) return; g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); sh.pts.forEach((v, k) => { const X = pad + k / (sh.pts.length - 1) * (W - pad * 2); k ? g.lineTo(X, y(v)) : g.moveTo(X, y(v)) }); g.stroke() };
  path(ref, dark ? '#8fb7d9' : '#7a95b0', 9); path(me, '#d9342b', 4);
  if (syl && syl.length) { g.font = `${Math.round(Hh * .1)}px "Noto Sans SC", sans-serif`; g.textAlign = 'center';
    const tc = ['', '#d9342b', '#e08a12', '#2a8a3e', '#2a62c9', '#7d7d7d'];
    syl.forEach((s, k) => { g.fillStyle = SET.tones ? tc[toneOf(s)] : (dark ? '#f3ece0' : '#2a1f1c'); g.fillText(s, pad + (k + .5) / syl.length * (W - pad * 2), Hh - 10) }) }
}
async function decodeUrl(u) { audioInit(); const r = await fetch(u); if (!r.ok) throw Error(u); return SND.ctx.decodeAudioData(await r.arrayBuffer()) }
function tmPool(kind) {
  if (kind === 'w') return HSK.filter(r => clipFor(AUD.words, r[0])).map(r => ({ w: `${r[0]}|${r[1]}|${r[2]}`, en: r[2], sid: AUD.words }));
  const seen = Object.keys(SEEN), lines = [];
  ST.forEach(s => s.s.forEach(n => { if (n.w && !/{n}/.test(n.w) && clipFor(voiceSid(n.who, n.av), rawZh(n.w)) && rawZh(n.w).replace(/[^\u4e00-\u9fff]/g, '').length <= 9) lines.push({ w: n.w, en: n.en, sid: voiceSid(n.who, n.av), z: zh(n.w) }) }));
  const mine = lines.filter(l => seen.includes(l.z)); return mine.length >= 8 ? mine : lines;
}
let TM = { stream: null, rec: null };
function tmStop() { try { if (TM.rec && TM.rec.state !== 'inactive') TM.rec.stop() } catch (e) { } if (TM.stream) TM.stream.getTracks().forEach(t => t.stop()); TM.stream = null; TM.rec = null }
function toneMirror(item, kind) {
  kind = kind || 'l'; const fromStory = !!item;
  if (!item) { const p = tmPool(kind); if (!p.length) return toast('Meet a few lines in a story first.'); item = p[Math.floor(Math.random() * p.length)] }
  const z = rawZh(item.w), file = clipFor(item.sid, z), syl = T(item.w).flatMap(t => t.p.replace(/[.,!?;:“”"…]/g, ' ').trim().split(/\s+/)).filter(Boolean);
  let ref = null, refBuf = null, myUrl = null, myBuf = null;
  sheet(`<h2>🎤 Tone mirror</h2>${fromStory ? '' : `<div class="seg" id="tmk"><button data-v="l" aria-pressed="${kind === 'l'}">Sentences</button><button data-v="w" aria-pressed="${kind === 'w'}">Single words</button></div>`}
<div class="pq" style="margin-top:10px">${line(item.w, 1)}</div><p class="en" style="text-align:center">${esc(nm(item.en || ''))}</p>
<canvas id="tmc" width="640" height="260" class="tmc" aria-label="Pitch contours"></canvas><p id="tms" class="tms">Listen, then tap ● and say it the same way.</p>
<div class="row"><button class="snd" id="tmref" style="flex:1">🔊 Voice</button><button class="go" id="tmrec" style="flex:1.4">● Record</button><button class="snd" id="tmme" style="flex:1" disabled>▶ You</button></div>
<div class="row">${fromStory ? '<button class="go" id="tmback">Back to the story ▸</button>' : '<button class="snd" id="tmnx" style="flex:1">Another one ▸</button>'}</div>
<p class="note">Blue is the voice, red is you. Height is pitch compared with each speaker’s own voice, so a deep or high voice doesn’t matter: copy the <b>shape</b>. 1st tone stays high and flat, 2nd rises, 3rd dips low, 4th falls.</p>`, tmStop);
  const cv = $('tmc'), msg = t => { $('tms').innerHTML = t };
  drawTones(cv, null, null, syl);
  const playRef = () => speak(z, { sid: item.sid });
  (async () => { if (!file) { msg('No recording for this one, so there’s no contour to compare. Try another.'); $('tmrec').disabled = true; return }
    try { refBuf = await decodeUrl('audio/' + file + '.mp3'); ref = shape(pitchTrack(refBuf.getChannelData(0), refBuf.sampleRate), 60); drawTones(cv, ref, null, syl) } catch (e) { msg('Couldn’t load the voice for this line.') } })();
  setTimeout(playRef, 250);
  $('tmref').onclick = playRef;
  $('tmme').onclick = () => { if (myUrl) { stopVoice(); const a = new Audio(myUrl); a.play() } };
  if ($('tmk')) $('tmk').querySelectorAll('button').forEach(x => x.onclick = () => { tmStop(); toneMirror(null, x.dataset.v) });
  if ($('tmnx')) $('tmnx').onclick = () => { tmStop(); toneMirror(null, kind) };
  if ($('tmback')) $('tmback').onclick = () => { tmStop(); closeSheet() };
  $('tmrec').onclick = async () => {
    const btn = $('tmrec'); if (TM.rec && TM.rec.state === 'recording') { TM.rec.stop(); return }
    stopVoice(); audioInit();
    try { if (!TM.stream) TM.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) }
    catch (e) { msg(CAP ? 'Microphone blocked. Allow it for 你好中国 in Android Settings › Apps › Permissions.' : 'Microphone blocked. Allow it in your browser’s site settings to use the tone mirror.'); return }
    const chunks = [], rec = TM.rec = new MediaRecorder(TM.stream); rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data) };
    const limit = Math.max(2.5, (refBuf ? refBuf.duration : 2) * 1.8 + .8) * 1000, t0 = Date.now(); let tick = 0;
    rec.onstop = async () => { clearInterval(tick); btn.textContent = '● Record again'; btn.classList.remove('recording');
      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); if (myUrl) URL.revokeObjectURL(myUrl); myUrl = URL.createObjectURL(blob); $('tmme').disabled = false;
      try { myBuf = await SND.ctx.decodeAudioData(await blob.arrayBuffer()) } catch (e) { msg('Couldn’t read the recording. Try again.'); return }
      const tr = pitchTrack(myBuf.getChannelData(0), myBuf.sampleRate), me = shape(tr, 60);
      if (!me || !ref || tr.voiced < 8) { drawTones(cv, ref, null, syl); msg('I couldn’t hear you clearly. Hold the phone closer and speak up a little.'); return }
      const cost = dtw(ref.pts, me.pts, 14), sc = Math.max(0, Math.min(100, Math.round(100 - cost * 17)));
      drawTones(cv, ref, me, syl); STATS.speak++; STATS.bestTone = Math.max(STATS.bestTone, sc); saveStats(); quest('speak'); addXP(3);
      msg(`<b class="tmsc">${sc}</b> ${sc >= 85 ? 'Excellent! 很好！ Your tones match.' : sc >= 70 ? 'Good! Close to the voice. Look where the red line drifts away.' : sc >= 50 ? 'Getting there. Listen again and copy the rises and falls.' : 'Quite different. Try slowly with 🐢 first, one syllable at a time.'}`);
      sfx(sc >= 70 ? 'ok' : 'tap'); setTimeout(() => { const a = new Audio(myUrl); a.play() }, 250) };
    rec.start(); btn.textContent = '■ Stop'; btn.classList.add('recording'); msg('Recording… speak now.');
    tick = setInterval(() => { if (Date.now() - t0 > limit && rec.state === 'recording') rec.stop() }, 100);
  };
}
