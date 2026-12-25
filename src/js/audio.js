/* ---------- audio: recorded voices, procedural music, ambience and UI sounds ---------- */
const AUD = { clips: {}, cast: {}, player: { f: 14, m: 92 }, words: 19, by_avatar: {}, default: 80 };
function setAudioIndex(ix) { if (ix) Object.assign(AUD, ix); AUD.byText = {}; for (const k in AUD.clips) { const t = k.slice(k.indexOf('|') + 1); if (!AUD.byText[t]) AUD.byText[t] = AUD.clips[k] } }
const SET = Object.assign({ rate: .85, pv: 'f', music: .45, amb: .55, sfx: .7, tones: 0, pinyin: 1, en: 0, listen: 0, vary: 1, gram: 1, remind: 0, rtime: '19:30' }, LS.g('zhSettings', {}));
const saveSet = () => LS.s('zhSettings', SET);

/* which recorded voice speaks a line */
function voiceSid(who, av) {
  let c = who != null ? AUD.cast[who] : null;
  if (c == null) c = AUD.by_avatar[av] != null ? AUD.by_avatar[av] : AUD.default;
  if (c === 'player') return AUD.player[SET.pv];
  if (typeof c === 'string') c = AUD.by_avatar[c];
  return c;
}
const rawZh = w => w.split(';').map(t => t.split('|')[0]).join('').split('{n}').join('').replace(/^[，, ]+|[，, ]+$/g, '');
function clipFor(sid, text) {
  const f = AUD.clips[sid + '|' + text];
  if (f) return f;
  for (const k in AUD.player) { const g = AUD.clips[AUD.player[k] + '|' + text]; if (g) return g }
  return AUD.clips[AUD.words + '|' + text] || (AUD.byText && AUD.byText[text]) || null;
}

/* Web Audio graph */
const SND = { ctx: null, master: null, music: null, amb: null, sfx: null, voice: null, verb: null, noise: null, duck: null };
function audioInit() {
  if (SND.ctx) { if (SND.ctx.state === 'suspended') SND.ctx.resume(); return }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  const ctx = SND.ctx = new C();
  const g = v => { const n = ctx.createGain(); n.gain.value = v; return n };
  SND.master = g(1); SND.master.connect(ctx.destination);
  SND.duck = g(1); SND.duck.connect(SND.master);
  SND.music = g(SET.music); SND.amb = g(SET.amb); SND.sfx = g(SET.sfx); SND.voice = g(1);
  SND.music.connect(SND.duck); SND.amb.connect(SND.duck); SND.sfx.connect(SND.master); SND.voice.connect(SND.master);
  // reverb impulse: decaying noise
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) }
  SND.verb = ctx.createConvolver(); SND.verb.buffer = ir; const vg = g(.38); SND.verb.connect(vg); vg.connect(SND.music);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < nd.length; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .029; b1 = .985 * b1 + w * .032; b2 = .95 * b2 + w * .048; nd[i] = (b0 + b1 + b2 + w * .05) * 1.4 }
  SND.noise = nb;
  if (SND.wantMood) music(SND.wantMood); if (SND.wantAmb) ambience(SND.wantAmb);
}
['pointerdown', 'keydown', 'touchstart'].forEach(e => addEventListener(e, audioInit, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!SND.ctx) return; document.hidden ? SND.ctx.suspend() : SND.ctx.resume() });
function setVol(k, v) { SET[k] = v; saveSet(); if (SND[k]) SND[k].gain.setTargetAtTime(v, SND.ctx.currentTime, .05) }

/* plucked string (Karplus-Strong), cached per pitch */
const _pl = {};
function pluckBuf(f) {
  const k = Math.round(f * 10); if (_pl[k]) return _pl[k];
  const ctx = SND.ctx, sr = ctx.sampleRate, n = Math.floor(sr * 2.2), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const p = Math.max(2, Math.round(sr / f)), ring = new Float32Array(p);
  for (let i = 0; i < p; i++) ring[i] = Math.random() * 2 - 1;
  let idx = 0, last = 0;
  for (let i = 0; i < n; i++) { const cur = ring[idx], nxt = ring[(idx + 1) % p], v = .4985 * (cur + nxt); ring[idx] = v * .996 + last * .004; last = v; d[i] = cur * Math.min(1, i / 40); idx = (idx + 1) % p }
  return _pl[k] = b;
}
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function note(kind, midi, t, dur, vel, dest) {
  const ctx = SND.ctx; if (!ctx) return; dest = dest || SND.music; vel = vel || .5;
  const out = ctx.createGain(); out.connect(dest); out.connect(SND.verb);
  if (kind === 'pluck') { const s = ctx.createBufferSource(); s.buffer = pluckBuf(hz(midi)); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3200; s.connect(f); f.connect(out); out.gain.value = vel * .9; s.start(t); s.stop(t + 2.2); return }
  const o = ctx.createOscillator(), o2 = ctx.createOscillator();
  if (kind === 'bell') { o.type = 'sine'; o2.type = 'sine'; o.frequency.value = hz(midi); o2.frequency.value = hz(midi) * 2.76; const g2 = ctx.createGain(); g2.gain.value = .25; o.connect(out); o2.connect(g2); g2.connect(out); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel * .5, t + .005); out.gain.exponentialRampToValueAtTime(.0005, t + dur) }
  else if (kind === 'pad') { o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = hz(midi); o2.frequency.value = hz(midi) * 1.004; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g2 = ctx.createGain(); g2.gain.value = .18; o.connect(f); o2.connect(g2); g2.connect(f); f.connect(out); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel * .22, t + dur * .35); out.gain.linearRampToValueAtTime(0, t + dur) }
  else if (kind === 'sine') { o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = hz(midi); o2.frequency.value = hz(midi + 12); const g2 = ctx.createGain(); g2.gain.value = .12; o.connect(out); o2.connect(g2); g2.connect(out); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel * .35, t + .02); out.gain.exponentialRampToValueAtTime(.0005, t + dur) }
  o.start(t); o2.start(t); o.stop(t + dur + .05); o2.stop(t + dur + .05);
}
function hit(kind, t, vel, dest) {  // percussion from noise
  const ctx = SND.ctx; if (!ctx) return; dest = dest || SND.music;
  const s = ctx.createBufferSource(); s.buffer = SND.noise; const f = ctx.createBiquadFilter(), g = ctx.createGain();
  const P = { wood: ['bandpass', 1800, .05], drum: ['lowpass', 160, .35], gong: ['bandpass', 420, 1.6], pop: ['lowpass', 900, .25], crack: ['highpass', 3500, .08], click: ['highpass', 2500, .02], tick: ['bandpass', 3000, .015] }[kind];
  f.type = P[0]; f.frequency.value = P[1]; f.Q.value = kind === 'gong' ? 8 : 1; s.connect(f); f.connect(g); g.connect(dest);
  g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(.0005, t + P[2]); s.start(t, Math.random() * 2); s.stop(t + P[2] + .05);
  if (kind === 'drum') { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + .25); og.gain.setValueAtTime(vel * 1.4, t); og.gain.exponentialRampToValueAtTime(.0005, t + .3); o.connect(og); og.connect(dest); o.start(t); o.stop(t + .32) }
}

/* generative music */
const MOODS = {
  calm: { bpm: 64, root: 62, scale: [0, 2, 4, 7, 9], lead: 'pluck', density: .38, pad: 1, perc: 0 },
  playful: { bpm: 104, root: 67, scale: [0, 2, 4, 7, 9], lead: 'pluck', density: .55, pad: 0, perc: 'wood' },
  mystery: { bpm: 52, root: 57, scale: [0, 3, 5, 7, 10], lead: 'bell', density: .22, pad: 1, perc: 0, drone: 45 },
  festive: { bpm: 116, root: 60, scale: [0, 2, 4, 7, 9], lead: 'pluck', density: .62, pad: 0, perc: 'drum' },
  scifi: { bpm: 84, root: 64, scale: [0, 3, 5, 7, 10], lead: 'sine', density: .5, pad: 1, perc: 0 },
  spy: { bpm: 96, root: 57, scale: [0, 3, 5, 7, 10], lead: 'pluck', density: .48, pad: 0, perc: 'wood' }
};
let _mus = null;
function music(mood) {
  SND.wantMood = mood; if (!SND.ctx) return;
  if (_mus && _mus.mood === mood) return;
  if (_mus) { clearInterval(_mus.timer); const old = _mus.bus; old.gain.setTargetAtTime(0, SND.ctx.currentTime, .6); setTimeout(() => old.disconnect(), 3000) }
  _mus = null; if (!mood || !MOODS[mood]) return;
  const M = MOODS[mood], ctx = SND.ctx, bus = ctx.createGain(); bus.gain.value = 0; bus.connect(SND.music); bus.gain.setTargetAtTime(1, ctx.currentTime, 1.2);
  const step = 60 / M.bpm / 2; let t = ctx.currentTime + .2, n = 0, last = 2, prog = [0, 5, 3, 4], bar = 0;
  const S = { mood, bus, timer: 0 };
  S.timer = setInterval(() => {
    while (t < ctx.currentTime + .6) {
      const beat = n % 16;
      if (beat === 0) { bar++; const deg = prog[bar % 4]; if (M.pad) note('pad', M.root - 12 + M.scale[deg % 5] + (deg >= 5 ? 12 : 0), t, step * 16, .55, bus); if (M.drone) note('pad', M.drone, t, step * 16, .5, bus) }
      if (Math.random() < M.density * (beat % 4 === 0 ? 1.4 : beat % 2 ? .6 : 1)) {
        last = Math.max(0, Math.min(9, last + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
        const m = M.root + M.scale[last % 5] + (last >= 5 ? 12 : 0);
        note(M.lead, m, t + (Math.random() - .5) * .012, M.lead === 'bell' ? 2.6 : M.lead === 'sine' ? .5 : 1.6, .32 + Math.random() * .18, bus);
        if (M.lead === 'sine' && Math.random() < .5) note('sine', m + 12, t + step * .5, .35, .14, bus);
      }
      if (M.perc === 'wood' && (beat % 4 === 2 || (beat === 15 && Math.random() < .5))) hit('wood', t, .16, bus);
      if (M.perc === 'drum') { if (beat % 8 === 0) hit('drum', t, .38, bus); if (beat % 8 === 4 && Math.random() < .6) hit('wood', t, .12, bus); if (beat === 0 && bar % 4 === 0) hit('gong', t, .12, bus) }
      t += step; n++;
    }
  }, 120);
  _mus = S;
}

/* ambience per scene */
let _amb = null;
const AMB = {
  street: [['murmur', 650, .16], ['sizzle', 0, .04]], hutong: [['wind', 380, .07], ['birds', 0, .05]], tea: [['room', 220, .05], ['kettle', 0, .03]],
  taxi: [['engine', 0, .09], ['murmur', 420, .05]], air: [['hall', 520, .09], ['chime', 0, .05]], station: [['hall', 450, .1], ['chime', 0, .06]],
  train: [['rumble', 0, .16], ['clack', 0, .12]], pier: [['waves', 0, .2]], mountain: [['wind', 300, .1], ['birds', 0, .07]], snow: [['wind', 520, .12]],
  school: [['room', 260, .04], ['tick', 0, .05]], office: [['hum', 0, .03], ['keys', 0, .05]], hotel: [['hall', 380, .07]], fireworks: [['pops', 0, .2], ['murmur', 500, .06]], rain: [['rain', 0, .22], ['waves', 0, .1]], title: [],
  restaurant: [['murmur', 600, .12], ['sizzle', 0, .03]], home: [['room', 240, .04], ['tick', 0, .04]], supermarket: [['hall', 600, .07], ['chime', 0, .05]],
  bookstore: [['room', 200, .04], ['tick', 0, .03]], cinema: [['hall', 340, .06], ['murmur', 480, .05]], hospital: [['hum', 0, .03], ['hall', 520, .05], ['chime', 0, .04]], park: [['wind', 340, .06], ['birds', 0, .08]]
};
function ambience(bg) {
  SND.wantAmb = bg; if (!SND.ctx) return; if (_amb && _amb.bg === bg) return;
  if (_amb) { _amb.stop() } _amb = null; const L = AMB[bg]; if (!L || !L.length) return;
  const ctx = SND.ctx, bus = ctx.createGain(); bus.gain.value = 0; bus.connect(SND.amb); bus.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
  const nodes = [], timers = [];
  const loop = (type, freq, q, vol) => { const s = ctx.createBufferSource(); s.buffer = SND.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(bus); s.start(0, Math.random() * 3); nodes.push(s); return { f, g } };
  const lfo = (param, rate, depth, base) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = rate; og.gain.value = depth; param.value = base; o.connect(og); og.connect(param); o.start(); nodes.push(o) };
  const every = (ms, fn) => { timers.push(setInterval(() => { if (!document.hidden) fn(ctx.currentTime + .05) }, ms)) };
  for (const [k, fq, v] of L) {
    if (k === 'murmur') { const a = loop('bandpass', fq, .8, v); lfo(a.g.gain, .23, v * .35, v); const b = loop('bandpass', fq * 2.1, 1.2, v * .5); lfo(b.g.gain, .37, v * .3, v * .5) }
    if (k === 'wind') { const a = loop('bandpass', fq, 1.6, v); lfo(a.f.frequency, .07, fq * .45, fq); lfo(a.g.gain, .11, v * .5, v) }
    if (k === 'room' || k === 'hall') { const a = loop('lowpass', fq, .5, v); if (k === 'hall') { const b = loop('bandpass', 1300, .7, v * .35); lfo(b.g.gain, .3, v * .2, v * .35) } }
    if (k === 'rumble') { const a = loop('lowpass', 110, .7, v); lfo(a.g.gain, .5, v * .2, v) }
    if (k === 'engine') { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 42; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; const g = ctx.createGain(); g.gain.value = v * .5; o.connect(f); f.connect(g); g.connect(bus); o.start(); nodes.push(o); lfo(o.frequency, .08, 6, 42); loop('lowpass', 180, .6, v * .6) }
    if (k === 'waves') { const a = loop('lowpass', 700, .4, v); lfo(a.g.gain, .085, v * .8, v * .9); lfo(a.f.frequency, .085, 350, 700) }
    if (k === 'hum') { const o = ctx.createOscillator(); o.frequency.value = 100; const g = ctx.createGain(); g.gain.value = v * .3; o.connect(g); g.connect(bus); o.start(); nodes.push(o); loop('lowpass', 300, .5, v) }
    if (k === 'birds') every(2300, t => { if (Math.random() < .45) { const n = 2 + Math.floor(Math.random() * 4), base = 2400 + Math.random() * 1600; for (let j = 0; j < n; j++) { const o = ctx.createOscillator(), g = ctx.createGain(), s = t + j * .12; o.type = 'sine'; o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * .4), s + .07); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * .9, s + .01); g.gain.exponentialRampToValueAtTime(.0005, s + .09); o.connect(g); g.connect(bus); o.start(s); o.stop(s + .1) } } });
    if (k === 'clack') every(1150, t => { hit('drum', t, v * .55, bus); hit('click', t + .02, v * .5, bus); hit('drum', t + .19, v * .45, bus) });
    if (k === 'tick') every(1000, t => hit('tick', t, v * 1.6, bus));
    if (k === 'keys') every(260, t => { if (Math.random() < .35) hit('click', t, v * (.4 + Math.random() * .6), bus) });
    if (k === 'rain') { const x = loop('highpass', 900, .3, v); lfo(x.g.gain, .13, v * .25, v); const y = loop('bandpass', 2600, .5, v * .5); every(380, t => { if (Math.random() < .5) hit('tick', t, v * .5, bus) }) }
    if (k === 'sizzle') { const a = loop('highpass', 4200, .3, v); lfo(a.g.gain, .19, v * .6, v) }
    if (k === 'kettle') { const a = loop('bandpass', 2600, 6, 0); every(9000, t => { a.g.gain.setTargetAtTime(v, t, 1.2); a.g.gain.setTargetAtTime(0, t + 3, 1.2) }) }
    if (k === 'chime') every(23000, t => { if (Math.random() < .6) { note('bell', 76, t, 2.2, .3, bus); note('bell', 72, t + .55, 2.6, .3, bus) } });
    if (k === 'pops') every(700, t => { if (Math.random() < .55) { hit('pop', t, v * (.5 + Math.random()), bus); for (let j = 0; j < 6; j++) hit('crack', t + .25 + Math.random() * .5, v * .25, bus) } });
  }
  _amb = { bg, stop() { timers.forEach(clearInterval); bus.gain.setTargetAtTime(0, ctx.currentTime, .5); setTimeout(() => { nodes.forEach(n => { try { n.stop() } catch (e) { } }); bus.disconnect() }, 2500) } };
}

/* UI sounds */
function sfx(name) {
  if (!SND.ctx) return; const t = SND.ctx.currentTime + .01, D = SND.sfx;
  if (name === 'tap') hit('click', t, .25, D);
  if (name === 'page') { const s = SND.ctx.createBufferSource(); s.buffer = SND.noise; const f = SND.ctx.createBiquadFilter(), g = SND.ctx.createGain(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2800, t + .18); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .05); g.gain.exponentialRampToValueAtTime(.0005, t + .22); s.connect(f); f.connect(g); g.connect(D); s.start(t, Math.random()); s.stop(t + .25) }
  if (name === 'ok') { note('bell', 79, t, .9, .45, D); note('bell', 84, t + .09, 1.2, .45, D) }
  if (name === 'bad') { note('sine', 50, t, .35, .55, D); note('sine', 49, t + .12, .4, .45, D) }
  if (name === 'coin') { note('bell', 88, t, .5, .3, D); note('bell', 91, t + .07, .7, .3, D) }
  if (name === 'choice') { note('pluck', 67, t, 1.2, .5, D); note('pluck', 74, t + .1, 1.4, .45, D) }
  if (name === 'chapter') { hit('gong', t, .3, D); note('pluck', 62, t + .1, 2, .5, D); note('pluck', 69, t + .35, 2, .45, D) }
  if (name === 'win') { [67, 71, 74, 79, 83].forEach((m, k) => note('pluck', m, t + k * .11, 2, .5, D)); hit('gong', t + .6, .25, D) }
  if (name === 'lose') { [64, 60, 57].forEach((m, k) => note('sine', m, t + k * .18, .6, .35, D)) }
}
function haptic(kind) {
  try { const H = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Haptics; if (H) { kind === 'bad' ? H.notification({ type: 'ERROR' }) : H.impact({ style: kind === 'ok' ? 'MEDIUM' : 'LIGHT' }); return } } catch (e) { }
  try { navigator.vibrate && navigator.vibrate(kind === 'bad' ? [30, 40, 30] : 15) } catch (e) { }
}

/* voice playback */
const VO = { el: null, src: null, an: null, buf: null, speaking: false, onWord: null, raf: 0 };
function stopVoice() { if (VO.el) { VO.el.pause(); VO.el.onended = null } try { speechSynthesis.cancel() } catch (e) { } voiceDone() }
function voiceDone() { VO.speaking = false; cancelAnimationFrame(VO.raf); document.body.classList.remove('talking'); setMouth(0); if (SND.duck) SND.duck.gain.setTargetAtTime(1, SND.ctx.currentTime, .3); if (VO.onEnd) { const f = VO.onEnd; VO.onEnd = null; f() } }
function setMouth(v) { const m = document.querySelector('#cast .actor.act .chr .mouthOpen') || document.querySelector('#cast .actor.on .chr .mouthOpen'); if (m) m.style.transform = `scaleY(${v.toFixed(2)})` }
/* speak(text, {sid, w, onProgress, onEnd, rate}) */
function speak(text, o) {
  o = o || {}; stopVoice(); if (!text) return;
  const sid = o.sid != null ? o.sid : AUD.player[SET.pv], file = clipFor(sid, text), rate = o.rate || SET.rate;
  VO.onEnd = o.onEnd || null; VO.speaking = true; document.body.classList.add('talking');
  if (SND.duck) SND.duck.gain.setTargetAtTime(.35, SND.ctx.currentTime, .15);
  const prog = p => { if (o.onProgress) o.onProgress(p) };
  if (file) {
    if (!VO.el) { VO.el = new Audio(); VO.el.preload = 'auto'; VO.el.crossOrigin = 'anonymous' }
    const el = VO.el; el.src = 'audio/' + file + '.mp3'; el.playbackRate = rate; el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = true;
    if (SND.ctx && !VO.src && location.protocol !== 'file:') { try { VO.src = SND.ctx.createMediaElementSource(el); VO.an = SND.ctx.createAnalyser(); VO.an.fftSize = 512; VO.buf = new Uint8Array(VO.an.fftSize); VO.src.connect(VO.an); VO.an.connect(SND.voice) } catch (e) { VO.src = 1 } }
    el.onended = () => { prog(1); voiceDone() }; el.onerror = () => { fallbackSpeak(text, rate, prog) };
    const p = el.play(); if (p && p.catch) p.catch(() => fallbackSpeak(text, rate, prog));
    const tick = () => { if (!VO.speaking) return; if (el.duration) prog(el.currentTime / el.duration);
      let lv = 0; if (VO.an && VO.an.getByteTimeDomainData) { VO.an.getByteTimeDomainData(VO.buf); let s = 0; for (let i = 0; i < VO.buf.length; i += 4) { const x = (VO.buf[i] - 128) / 128; s += x * x } lv = Math.min(1, Math.sqrt(s / (VO.buf.length / 4)) * 5) } else lv = .5 + .5 * Math.sin(performance.now() / 70);
      setMouth(lv); VO.raf = requestAnimationFrame(tick) };
    tick();
  } else fallbackSpeak(text, rate, prog);
}
function fallbackSpeak(text, rate, prog) {
  try {
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-CN'; u.rate = Math.max(.5, rate * .9);
    const t0 = performance.now(), est = text.length * 260 / rate;
    const tick = () => { if (!VO.speaking) return; prog(Math.min(.98, (performance.now() - t0) / est)); setMouth(.5 + .5 * Math.sin(performance.now() / 70)); VO.raf = requestAnimationFrame(tick) };
    u.onend = () => { prog(1); voiceDone() }; u.onerror = () => voiceDone();
    speechSynthesis.cancel(); speechSynthesis.speak(u); tick();
  } catch (e) { voiceDone() }
}
/* convenience: a story line, a player option, a word */
const sayLine = (n, o) => speak(rawZh(n.w), Object.assign({ sid: voiceSid(n.who, n.av) }, o));
const sayOpt = (w, o) => speak(rawZh(w), Object.assign({ sid: AUD.player[SET.pv] }, o));
const sayWord = z => speak(z, { sid: AUD.words });
