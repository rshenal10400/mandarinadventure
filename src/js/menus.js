/* ---------- home screen, story sheets, settings, pause menu, phrasebook, controls ---------- */
function sheet(html, onClose) {
  const b = $('book'); b.innerHTML = `<button class="x" id="cx" aria-label="Close">✕</button>` + html; b.classList.add('on'); b.scrollTop = 0;
  $('cx').onclick = () => { closeSheet(); if (onClose) onClose() }; return b }
function closeSheet() { $('book').classList.remove('on'); sfx('tap'); if (TM.stream || TM.rec) tmStop() }
const chaptersOf = k => ST[k].s.filter(n => n.q && !n.if).length;
function storyProgress(k) { const sv = LS.g(k ? 'zhSave' + (k + 1) : 'zhSave', null), tot = chaptersOf(k);
  if (DONE[k]) return { pct: 100, ch: tot, tot, sv };
  if (!sv || !sv.i) return { pct: 0, ch: 0, tot, sv: null };
  let ch = 0; for (let j = 0; j <= sv.i && j < ST[k].s.length; j++) if (ST[k].s[j].q && !ST[k].s[j].if) ch++;
  return { pct: Math.round((ch - 1) / tot * 100), ch, tot, sv } }
function selectStory(k) { sid = k; N = ST[k].s; PA = ST[k].pa }
const firstBg = k => (ST[k].s.find(n => n.bg) || {}).bg || 'title';

function home() {
  stopVoice(); finishType(); closeSheet(); i = -1; scene('title'); music('calm');
  stageClear(); if (PROFILE.name) setTimeout(() => { if (i < 0 && !STAGE.length) setMe('happy', false) }, 500); checkAch();
  $('hud').innerHTML = `<span id="qt" style="visibility:hidden"></span><button class="pill" id="lvp" aria-label="Progress">Lv ${level(totalXP())}</button><span class="pill">🔥 ${streak()}</span><button class="pill ico" id="menu" aria-label="Settings">⚙️</button>`; $('menu').onclick = settings; $('lvp').onclick = progressSheet;
  let last = null; ST.forEach((s, k) => { const p = storyProgress(k); if (p.sv && (!last || (p.sv.t || 0) > (last.p.sv.t || 0))) last = { k, p } });
  const b = $('box'); b.scrollTop = 0;
  b.innerHTML = `<div class="hero"><h1 class="brush">你好，中国</h1><p>Nǐ hǎo, Zhōngguó · ${PROFILE.name ? 'Welcome back, ' + esc(PROFILE.name) + '!' : 'Mandarin story adventures · HSK 1'}</p></div>
${dailyCard()}
${last ? `<button class="cont" id="cont"><span style="font-size:1.8rem">${ST[last.k].e}</span><span><b>Continue: ${esc(ST[last.k].t)}</b><small>Chapter ${last.p.ch} of ${last.p.tot}</small></span><span class="play">▶</span></button>` : ''}
<h3 class="sec">Stories</h3><div class="cards">${ST.map((s, k) => { const p = storyProgress(k), e = (ENDS[k] || []).length, ne = s.s.filter(n => n.ending).length;
  return `<button class="card" data-s="${k}"><div class="th">${sceneSVG(firstBg(k), 1)}<span class="zt brush">${esc(s.zh || '')}</span><span class="em">${s.e}</span><span class="tag">${esc(s.tag || '')}</span>${DONE[k] ? '<span class="done">✓</span>' : ''}</div><div class="pbar"><i style="width:${p.pct}%"></i></div><div class="cb"><b>${esc(s.t)}</b><small>${p.tot} chapters${ne ? ` · ${e}/${ne} endings` : ''}</small></div></button>` }).join('')}</div>
<h3 class="sec">Practice</h3><div class="tools"><button class="snd" id="wg">🈶 HSK 1 words<small>${Object.keys(WS).length}/${HSK.length || 300} met</small></button><button class="snd" id="rv2">🧠 Review<small>${dueList().length} due</small></button>
<button class="snd" id="pb">📖 Phrasebook<small>${Object.keys(ALL).length} phrases</small></button><button class="snd" id="pm">🎯 Drills<small>meaning, listening, order</small></button>
<button class="snd" id="gmr">📘 Grammar<small>${Object.keys(GSEEN).filter(k => GRI[k]).length}/${GR.length} patterns</small></button><button class="snd" id="exm">📝 Mock HSK 1 test<small>${STATS.bestExam ? 'best ' + STATS.bestExam + '/200' : '40 questions · listening + reading'}</small></button>
${MIC ? `<button class="snd" id="tmr">🎤 Tone mirror<small>say it, see your tones</small></button>` : ''}<button class="snd" id="prg">🏆 Progress<small>Lv ${level(totalXP())} · ${Object.keys(ACHS).length}/${ACH.length} achievements</small></button></div>
<div class="row" style="flex-wrap:wrap">${installBtn()}<button class="snd" id="st2">⚙️ Settings</button></div><p class="kbd">Keyboard: 1–3 answer · Enter next · R replay · Esc close</p>`;
  b.querySelectorAll('.card').forEach(el => el.onclick = () => { sfx('tap'); storySheet(+el.dataset.s) });
  if (last) $('cont').onclick = () => { sfx('tap'); resume(last.k) };
  $('wg').onclick = () => openWords(); $('rv2').onclick = () => review(); $('pb').onclick = openBook; $('pm').onclick = () => practice(); $('st2').onclick = settings; wireDaily(); wireInstall();
  $('gmr').onclick = grammarList; $('exm').onclick = examIntro; $('prg').onclick = progressSheet; if ($('tmr')) $('tmr').onclick = () => toneMirror(); planReminders();
}
function storySheet(k) {
  const s = ST[k], p = storyProgress(k), intro = (s.s.find(n => n.nar) || {}).nar || '', e = ENDS[k] || [], ne = s.s.filter(n => n.ending).length;
  sheet(`<div style="margin:-14px -16px 12px;height:160px;position:relative;overflow:hidden">${sceneSVG(firstBg(k), 1)}<div style="position:absolute;left:16px;bottom:10px;color:#fff;text-shadow:0 2px 8px #000"><div class="brush" style="font-size:2.2rem">${esc(s.zh || '')}</div><b style="font-size:1.2rem">${s.e} ${esc(s.t)}</b></div></div>
<p class="note">${esc(s.tag || '')} · ${p.tot} chapters${ne ? ` · ${e.length}/${ne} endings found` : ''}${DONE[k] ? ' · ✓ finished' : ''}</p><p class="nar" style="font-size:.98rem">${esc(nm(intro))}</p>
${e.length ? `<p class="en">Endings found: ${e.map(x => '🏁 ' + esc(x)).join(', ')}</p>` : ''}
<div class="row">${p.sv ? '<button class="go" id="sres">▶ Continue</button><button class="snd" id="snew">Start over</button>' : `<button class="go" id="snew">▶ ${DONE[k] ? 'Play again' : 'Start'}</button>`}</div><div class="row"><button class="snd" id="sch">📚 Choose a chapter</button></div>`);
  if ($('sres')) $('sres').onclick = () => resume(k);
  $('snew').onclick = () => withProfile(() => { selectStory(k); xp = 0; book = {}; closeSheet(); begin(0) });
  $('sch').onclick = () => chapters(k);
}
function resume(k) {
  const sv = storyProgress(k).sv; if (!sv) return storySheet(k);
  selectStory(k); closeSheet(); xp = sv.xp || 0; book = sv.book || {}; resetRun(); FL = sv.fl || {}; PTS = sv.pts || 0;
  let j = sv.i; while (j > 0 && !N[j].q) j--; i = j; hearts = 3; cardShown = -1; music(ST[sid].mood || 'calm'); draw();
}
function chapters(k) {
  sheet(`<h2>Chapters</h2><p class="en">${ST[k].e} ${esc(ST[k].t)}: pick a chapter to start from.</p>` + ST[k].s.map((n, j) => n.q && !n.if ? `<button class="bk" data-k="${j}"><span><b>${esc(n.q)}</b></span><i>▶</i></button>` : '').join(''));
  $('book').querySelectorAll('[data-k]').forEach(el => el.onclick = () => withProfile(() => { selectStory(k); xp = 0; book = {}; closeSheet(); begin(+el.dataset.k) }));
}
/* first-run profile: name and voice */
function withProfile(go) { if (PROFILE.name) return go(); profileSheet(go) }
const LOOK = { h: [['short', 'Short'], ['messy', 'Messy'], ['curly', 'Curly'], ['bob', 'Bob'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['pigtails', 'Pigtails'], ['bun', 'Bun'], ['bald', 'Bald']],
  hc: ['#221c1c', '#4a2f22', '#a5442a', '#c9a25a', '#b9b6b2', '#3b5b9a', '#e46a8f'], skin: ['#f6d8bd', '#f3cfae', '#ebbd96', '#dca37c', '#c98d66', '#a8714a', '#7a4e32'],
  sh: ['#2f6b57', '#b3261e', '#3b5b9a', '#8a5a33', '#6b4a8a', '#c77d2e', '#2a7a8a', '#7a2f45', '#2b2f3a', '#f2efe8', '#d9a63a'],
  acc: [['glasses', 'Glasses'], ['beard', 'Beard'], ['mustache', 'Moustache'], ['headphones', 'Headphones'], ['sunglasses', 'Sunglasses'], ['scarf', 'Scarf'], ['flower', 'Flower'], ['bowtie', 'Bow tie']],
  hat: [['', 'No hat'], ['cap', 'Cap'], ['straw', 'Straw hat'], ['chef', 'Chef’s hat'], ['helmet', 'Helmet']] };
function lookEditor(look) {
  const lock = (k, v) => unlocked(k, v) ? '' : ` disabled title="Unlocks at level ${UNL.find(x => x.k === k && x.v === v).lv}"`;
  const lk = (k, v) => unlocked(k, v) ? '' : `<small>🔒${UNL.find(x => x.k === k && x.v === v).lv}</small>`;
  const chips = (k, list) => `<div class="chips">${list.map(([v, l]) => `<button data-lk="${k}" data-v="${v}" aria-pressed="${k === 'acc' ? look.acc.includes(v) : (look[k] || '') === v}"${lock(k, v)}>${l}${lk(k, v)}</button>`).join('')}</div>`;
  const sw = (k, list) => `<div class="chips sw2">${list.map(v => `<button data-lk="${k}" data-v="${v}" style="background:${v}" aria-label="${k} colour ${v}" aria-pressed="${look[k] === v}"${lock(k, v)}>${unlocked(k, v) ? '' : '🔒'}</button>`).join('')}</div>`;
  return `<div class="avp">${charSVG(look, 'happy')}</div><div class="ave"><span class="lbl">Hair</span>${chips('h', LOOK.h)}${sw('hc', LOOK.hc)}<span class="lbl">Skin</span>${sw('skin', LOOK.skin)}<span class="lbl">Outfit</span>${sw('sh', LOOK.sh)}<span class="lbl">Extras</span>${chips('acc', LOOK.acc)}${chips('hat', LOOK.hat)}<button class="snd" id="lrand" style="margin-top:6px">🎲 Surprise me</button></div>`;
}
function profileSheet(after) {
  const look = JSON.parse(JSON.stringify(mySpec())); look.acc = (look.acc || []).filter(a => LOOK.acc.some(x => x[0] === a)); delete look.kid;
  sheet(`<h2>${after ? 'Welcome! 欢迎！' : 'You · 我'}</h2><p class="en">The characters will call you by your name. Type it in letters or Chinese characters.</p>
<div class="set"><label for="pn">Your name</label><input id="pn" maxlength="10" value="${esc(PROFILE.name || '')}" placeholder="e.g. Alex or 小明" autocomplete="off"></div>
<div class="set"><label for="pp">Pinyin <small>fills in automatically for Chinese names</small></label><input id="pp" maxlength="30" value="${esc(PROFILE.pyin || '')}" autocomplete="off"></div>
<div class="set"><span class="lbl">Your voice <small>for your own lines and answers</small></span><div class="seg" id="pvs"><button data-v="f" aria-pressed="${SET.pv === 'f'}">Female</button><button data-v="m" aria-pressed="${SET.pv === 'm'}">Male</button></div></div>
<div class="set"><span class="lbl">Your character <small>who stands on stage when you speak · more items unlock as you level up</small></span><div id="lked"></div></div>
<div class="row"><button class="go" id="psave">${after ? 'Start the story ▸' : 'Save'}</button></div>`);
  const paint = () => { $('lked').innerHTML = lookEditor(look);
    $('lked').querySelectorAll('[data-lk]').forEach(x => x.onclick = () => { const k = x.dataset.lk, v = x.dataset.v; sfx('tap');
      if (k === 'acc') { look.acc = look.acc.includes(v) ? look.acc.filter(a => a !== v) : [...look.acc, v]; if (v === 'sunglasses') look.acc = look.acc.filter(a => a !== 'glasses'); if (v === 'glasses') look.acc = look.acc.filter(a => a !== 'sunglasses') }
      else look[k] = v; if (k === 'hat') look.hatc = shade(look.sh, -.25); paint() });
    $('lrand').onclick = () => { const r = a => a[Math.floor(Math.random() * a.length)], ok = (k, l) => l.filter(v => unlocked(k, v));
      look.h = r(LOOK.h)[0]; look.hc = r(LOOK.hc); look.skin = r(LOOK.skin); look.sh = r(ok('sh', LOOK.sh)); look.acc = shuf(ok('acc', LOOK.acc.map(x => x[0]))).slice(0, Math.floor(Math.random() * 2)); look.hat = Math.random() < .3 ? r(ok('hat', LOOK.hat.map(x => x[0]))) : ''; look.hatc = shade(look.sh, -.25); sfx('choice'); paint() } };
  paint();
  $('pn').oninput = () => { const v = $('pn').value; $('pp').value = /[\u4e00-\u9fff]/.test(v) ? autoPy(v) : v };
  $('pvs').querySelectorAll('button').forEach(x => x.onclick = () => { SET.pv = x.dataset.v; saveSet(); $('pvs').querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); sayOpt('你好|nǐ hǎo|hello') });
  $('psave').onclick = () => { const v = ($('pn').value.trim() || 'Alex').replace(/[^\w\u00C0-\u024F\u4e00-\u9fff ]/g, '') || 'Alex';
    PROFILE.name = name = v; PROFILE.pyin = pyin = ($('pp').value.trim() || v).replace(/[^\w\u00C0-\u024F ?]/g, '') || v; PROFILE.look = look; LS.s('zhProfile', PROFILE);
    STAGE.filter(x => x.key === 'me').forEach(x => { x.sp = mySpec(); x.el.innerHTML = charSVG(x.sp, x.ex) }); closeSheet(); if (after) after(); else if (i < 0) home() };
}
function settings() {
  const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
  const tog = (id, on, l, s) => `<div class="set"><label>${l}<small>${s}</small><span class="sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><i></i></span></label></div>`;
  const vol = (id, l) => `<div class="set"><label for="${id}">${l} <span>${Math.round(SET[id] * 100)}%</span></label><input type="range" id="${id}" min="0" max="1" step=".05" value="${SET[id]}"></div>`;
  sheet(`<h2>Settings</h2>
<div class="set"><span class="lbl">Name <small>${esc(PROFILE.name || 'not set')}${PROFILE.pyin && PROFILE.pyin !== PROFILE.name ? ' · ' + esc(PROFILE.pyin) : ''}</small><button class="snd" id="edn">Edit</button></span></div>
<div class="set"><span class="lbl">Voice speed <small>how fast characters speak</small></span>${seg('rate', [[.6, '0.6×'], [.75, '0.75×'], [.85, '0.85×'], [1, '1×']], SET.rate)}</div>
<div class="set"><span class="lbl">Your voice <small>for your lines and answer options</small></span>${seg('pv', [['f', 'Female'], ['m', 'Male']], SET.pv)}</div>
${tog('spy', SET.pinyin, 'Show pinyin', 'under every character')}${tog('stn', SET.tones, 'Tone colours', '1st red · 2nd orange · 3rd green · 4th blue')}
${tog('sen', SET.en, 'English translation', 'under each line')}${tog('sls', SET.listen, 'Listening mode', 'hide the text until you tap 👁')}
${tog('svy', SET.vary, 'Mixed question types', 'build sentences, fill gaps and listen, as well as tap the answer')}${tog('sgr', SET.gram, 'Grammar tips', 'show 📘 under lines that use an HSK 1 pattern')}
${CAP && PLUG('LocalNotifications') ? `${tog('srm', SET.remind, 'Daily reminder', 'a nudge on days you haven’t played yet')}<div class="set"><label for="rtm">Reminder time <input type="time" id="rtm" value="${esc(SET.rtime || '19:30')}" style="width:auto"></label></div>` : ''}
${vol('music', '🎵 Music')}${vol('amb', '🌧 Ambience')}${vol('sfx', '🔔 Effects')}
<div class="set"><span class="lbl">Theme</span>${seg('thm', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']], theme)}</div>
${!CAP && 'caches' in window && Object.keys(AUD.clips).length ? `<div class="set"><span class="lbl">Offline voices <small>save every recording so the website works without internet</small><button class="snd" id="dlv">⬇ Save</button></span></div>` : ''}
<div class="set"><span class="lbl">Backup &amp; restore <small>move your progress between phone and web</small><button class="snd" id="bkp">💾 Open</button></span></div>
<div class="set"><span class="lbl">Progress <small>stories, words, streak and phrasebook on this device</small><button class="snd" id="rst">Reset…</button></span></div>
<p class="kbd">Voices: Kokoro TTS (Apache-2.0). Fonts: Noto Sans SC, Ma Shan Zheng (SIL OFL). Version ${APPV}.</p>`, () => { if (i < 0) home() });
  const wireSeg = (id, f) => $(id).querySelectorAll('button').forEach(x => x.onclick = () => { $(id).querySelectorAll('button').forEach(y => y.setAttribute('aria-pressed', y === x)); f(x.dataset.v); sfx('tap') });
  wireSeg('rate', v => { SET.rate = +v; saveSet(); sayOpt('你好|nǐ hǎo|hello') }); wireSeg('pv', v => { SET.pv = v; saveSet(); sayOpt('你好|nǐ hǎo|hello') });
  wireSeg('thm', v => { theme = v; LS.s('zhTheme', v); applyTheme() });
  if ($('srm')) { $('srm').onchange = async () => { SET.remind = $('srm').checked ? 1 : 0; saveSet(); const ok = await planReminders(true); if (SET.remind && ok) toast('Reminder set for ' + (SET.rtime || '19:30') + ' on days you haven’t played.'); if (!ok) { SET.remind = 0; saveSet(); $('srm').checked = false } };
    $('rtm').onchange = () => { SET.rtime = $('rtm').value || '19:30'; saveSet(); planReminders() } }
  [['spy', 'pinyin'], ['stn', 'tones'], ['sen', 'en'], ['sls', 'listen'], ['svy', 'vary'], ['sgr', 'gram']].forEach(([id, k]) => $(id).onchange = () => { SET[k] = $(id).checked ? 1 : 0; saveSet(); sfx('tap') });
  ['music', 'amb', 'sfx'].forEach(k => { const r = $(k); r.oninput = () => { setVol(k, +r.value); r.previousElementSibling.querySelector('span').textContent = Math.round(r.value * 100) + '%' }; r.onchange = () => sfx('ok') });
  $('edn').onclick = () => profileSheet(null); $('bkp').onclick = backupSheet;
  if ($('dlv')) $('dlv').onclick = async () => { const x = $('dlv'), fs = [...new Set(Object.values(AUD.clips))]; x.disabled = true; let n = 0;
    const c = await caches.open('zh-voices'); for (let k = 0; k < fs.length; k += 8) { await Promise.all(fs.slice(k, k + 8).map(f => c.add('audio/' + f + '.mp3').catch(() => { }))); n = Math.min(fs.length, k + 8); x.textContent = Math.round(n / fs.length * 100) + '%' }
    x.textContent = '✓ Saved'; toast('All voices saved for offline play.') };
  $('rst').onclick = () => { const x = $('rst'); if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Tap again to erase everything'; return }
    ['zhSave', 'zhDone', 'zhEndings', 'zhBookAll', 'zhSeen', 'zhWords', 'zhDays', 'zhGram', 'zhQuest', 'zhAch', 'zhStats', 'zhExam'].forEach(k => LS.r(k)); ST.forEach((s, k) => LS.r('zhSave' + (k + 1))); location.reload() };
}
function pauseMenu() {
  sfx('tap'); sheet(`<h2>Paused</h2><p class="en">${ST[sid] ? ST[sid].e + ' ' + esc(ST[sid].t) : ''}</p>
<div class="row"><button class="go" id="pres">▶ Resume</button></div><div class="row"><button class="snd" id="pch" style="flex:1">📚 Chapters</button><button class="snd" id="pst" style="flex:1">⚙️ Settings</button></div>
<div class="row"><button class="snd" id="pbk" style="flex:1">📖 Phrasebook</button><button class="snd" id="pgr" style="flex:1">📘 Grammar</button></div><div class="row"><button class="snd" id="phm" style="flex:1">🏠 Home</button></div><p class="kbd">Your place is saved automatically.</p>`);
  $('pres').onclick = closeSheet; $('pgr').onclick = grammarList; $('pch').onclick = () => chapters(sid); $('pst').onclick = settings; $('pbk').onclick = openBook; $('phm').onclick = home;
}
function openBook() {
  const ks = Object.keys(ALL);
  const b = sheet(`<h2>Phrasebook · ${ks.length}</h2><p class="en">Every phrase you’ve answered correctly, across all stories. Tap one to hear it.</p>${practiceMenu()}` +
    (ks.length ? ks.map(k => `<button class="bk" data-z="${esc(k)}"><span><b>${esc(k)}</b><small><em>${esc(T(ALL[k][0]).map(t => t.p).join(' '))}</em> · ${esc(nm(ALL[k][1]))}</small></span><i>🔊</i></button>`).join('') + '<div class="row"><button class="snd" id="clr">Clear phrasebook</button></div>' : '<p>Answer questions in a story to collect phrases.</p>'));
  b.querySelectorAll('.bk').forEach(el => el.onclick = () => sayOpt(ALL[el.dataset.z][0])); wirePM(b);
  if ($('clr')) $('clr').onclick = () => { const c = $('clr'); if (c.dataset.sure) { ALL = {}; LS.s('zhBookAll', ALL); openBook() } else { c.dataset.sure = 1; c.textContent = 'Tap again to clear everything' } };
}
/* keyboard */
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  const bk = $('book').classList.contains('on'), root = bk ? $('book') : $('box');
  if (e.key === 'Escape') { if (bk) closeSheet(); else if (i >= 0) pauseMenu(); return }
  if ($('ctitle').classList.contains('on') && (e.key === 'Enter' || e.key === ' ')) { $('ctitle').click(); return }
  if (/^[1-4]$/.test(e.key)) { const o = root.querySelectorAll('.opt')[+e.key - 1]; if (o && !o.disabled) { o.click(); e.preventDefault() } return }
  if (e.key === 'Enter' || e.key === 'ArrowRight') { const n = root.querySelector('#nx,#nx2,#rt'); if (n && document.activeElement.tagName !== 'BUTTON') { n.click(); e.preventDefault() } return }
  if (e.key === 'r' || e.key === 'R') { const p = root.querySelector('#pl,#pl2'); if (p) p.click() }
});
