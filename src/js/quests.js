/* ---------- levels, unlocks, daily quests, achievements, reminders, backup ---------- */
const STATS = Object.assign({ speak: 0, bestTone: 0, exams: 0, bestExam: 0, bestStreak: 0, qok: 0 }, LS.g('zhStats', {}));
const saveStats = () => LS.s('zhStats', STATS);
const totalXP = () => Object.values(DAYS).reduce((a, b) => a + b, 0);
const lvAt = L => 25 * L * (L - 1);                         /* XP needed for level L: 0, 50, 150, 300, 500… */
const level = x => { let L = 1; while (lvAt(L + 1) <= x) L++; return L };
/* avatar items unlocked by level */
const UNL = [{ lv: 2, k: 'hat', v: 'cap', t: '🧢 Cap' }, { lv: 3, k: 'acc', v: 'headphones', t: '🎧 Headphones' }, { lv: 4, k: 'acc', v: 'sunglasses', t: '🕶️ Sunglasses' },
  { lv: 5, k: 'acc', v: 'scarf', t: '🧣 Scarf' }, { lv: 6, k: 'acc', v: 'flower', t: '🌸 Flower' }, { lv: 7, k: 'hat', v: 'straw', t: '👒 Straw hat' },
  { lv: 8, k: 'hat', v: 'chef', t: '👨‍🍳 Chef’s hat' }, { lv: 9, k: 'sh', v: '#d9a63a', t: '✨ Gold jacket' }, { lv: 10, k: 'acc', v: 'bowtie', t: '🎀 Bow tie' }, { lv: 12, k: 'hat', v: 'helmet', t: '⛑️ Explorer helmet' }];
const unlocked = (k, v) => { const u = UNL.find(x => x.k === k && x.v === v); return !u || level(totalXP()) >= u.lv };
function onXP(before, after) { const a = level(before), b = level(after); if (b > a) { const u = UNL.filter(x => x.lv > a && x.lv <= b); setTimeout(() => { toast(`⬆️ Level ${b}!${u.length ? ' Unlocked: ' + u.map(x => x.t).join(', ') : ''}`, 4200); sfx('win') }, 900) } }

/* daily quests: three a day, picked by date */
const QDEF = { q: ['💬', n => `Answer ${n} story questions`, [10, 15, 20]], chapter: ['📚', n => n > 1 ? `Finish ${n} chapters` : 'Finish a chapter', [1, 2]], review: ['🧠', n => `Review ${n} words`, [10]],
  drill: ['🎯', () => 'Finish a drill session', [1]], speak: ['🎤', n => `Use the tone mirror ${n} times`, [3, 5]], grammar: ['📘', n => n > 1 ? `Open ${n} new grammar cards` : 'Open a new grammar card', [1, 2]],
  exam: ['📝', () => 'Finish a mock-exam section', [1]], streak: ['✨', n => `Get ${n} answers right in a row`, [5, 8]] };
let QS = LS.g('zhQuest', null);
function quests() {
  const d = today(); if (QS && QS.d === d) return QS.list;
  const h = hsh(d), pick = (a, s) => a[(h >>> s) % a.length], first = pick(['q', 'chapter'], 1);
  let rest = ['review', 'drill', 'speak', 'grammar', 'exam', 'streak'].filter(k => k !== 'grammar' || Object.keys(GSEEN).length < GR.length);
  if (Object.keys(WS).length < 10) rest = rest.filter(k => k !== 'review');
  const a = rest[h % rest.length], b = rest.filter(k => k !== a)[(h >>> 4) % (rest.length - 1)];
  QS = { d, list: [first, a, b].map((k, j) => ({ k, n: pick(QDEF[k][2], 3 + j * 2), c: 0 })) }; LS.s('zhQuest', QS); return QS.list;
}
/* report progress: quest('q') adds one; quest('streak', 6, 1) sets the best value */
function quest(k, v, max) {
  if (k === 'q') { STATS.qok++; saveStats() }
  quests().forEach(x => { if (x.k !== k || x.done) return; x.c = max ? Math.max(x.c, v) : x.c + (v || 1);
    if (x.c >= x.n) { x.c = x.n; x.done = 1; setTimeout(() => { toast(`✅ Quest complete: ${QDEF[k][1](x.n)} · +20 XP`, 3200); sfx('coin') }, 600); addXP(20) } });
  LS.s('zhQuest', QS); checkAch();
}
function questCard() { return `<div class="quests">${quests().map(x => `<div class="qrow${x.done ? ' done' : ''}"><span>${QDEF[x.k][0]}</span><span class="qt">${esc(QDEF[x.k][1](x.n))}</span><b>${x.done ? '✓' : x.c + '/' + x.n}</b></div>`).join('')}</div>` }

/* achievements */
const mastered = () => Object.values(WS).filter(s => s.b >= 5).length;
const ACH = [
  ['first', '🏁', 'First story', 'Finish a story', () => Object.keys(DONE).length >= 1],
  ['five', '📚', 'Bookworm', 'Finish 5 stories', () => Object.keys(DONE).length >= 5],
  ['all', '👑', 'Every story', 'Finish every story', () => ST.length && ST.every((s, k) => DONE[k])],
  ['ends', '🔀', 'Every ending', 'Find all endings of a story', () => ST.some((s, k) => { const n = s.s.filter(x => x.ending).length; return n && (ENDS[k] || []).length >= n })],
  ['w50', '🌱', '50 words', 'Meet 50 HSK 1 words', () => Object.keys(WS).length >= 50],
  ['w150', '🌿', 'Halfway', 'Meet 150 HSK 1 words', () => Object.keys(WS).length >= 150],
  ['w300', '🌳', 'The whole list', 'Meet all 300 HSK 1 words', () => HSK.length && Object.keys(WS).length >= HSK.length],
  ['m50', '💎', 'Memory palace', 'Master 50 words in review', () => mastered() >= 50],
  ['m300', '🏯', 'Word master', 'Master all 300 words', () => HSK.length && mastered() >= HSK.length],
  ['s7', '🔥', 'One week', 'Keep a 7-day streak', () => STATS.bestStreak >= 7],
  ['s30', '🌋', 'One month', 'Keep a 30-day streak', () => STATS.bestStreak >= 30],
  ['g', '📘', 'Grammar nerd', 'Open every grammar card', () => GR.every(g => GSEEN[g.id])],
  ['ex', '📝', 'Exam ready', 'Pass a mock HSK 1 exam (120+)', () => STATS.bestExam >= 120],
  ['ex180', '🎓', 'Top marks', 'Score 180+ in a mock exam', () => STATS.bestExam >= 180],
  ['sp', '🎤', 'Chatterbox', 'Use the tone mirror 20 times', () => STATS.speak >= 20],
  ['tone', '🎶', 'Perfect pitch', 'Score 90+ in the tone mirror', () => STATS.bestTone >= 90],
  ['q500', '💬', 'Talker', 'Answer 500 story questions', () => STATS.qok >= 500],
  ['xp', '⭐', '1,000 XP', 'Earn 1,000 XP in total', () => totalXP() >= 1000]];
let ACHS = LS.g('zhAch', {});
function checkAch() { const s = streak(); if (s > STATS.bestStreak) { STATS.bestStreak = s; saveStats() }
  const got = ACH.filter(a => !ACHS[a[0]] && a[4]()); if (!got.length) return; got.forEach(a => ACHS[a[0]] = Date.now()); LS.s('zhAch', ACHS);
  got.forEach((a, k) => setTimeout(() => { toast(`🏆 ${a[1]} ${a[2]}: ${a[3]}`, 3600); sfx('win') }, 1400 + k * 3800)) }
function progressSheet() {
  checkAch(); const x = totalXP(), L = level(x), lo = lvAt(L), hi = lvAt(L + 1), n = Object.keys(ACHS).length;
  sheet(`<h2>🏆 Progress</h2><div class="lvl"><div class="lvb">Lv ${L}</div><div style="flex:1"><b>${x.toLocaleString()} XP</b><div class="bar"><i style="width:${Math.round((x - lo) / (hi - lo) * 100)}%"></i></div><small class="en">${hi - x} XP to level ${L + 1} · best streak ${STATS.bestStreak} days</small></div></div>
<h3 class="sec">Unlocks for your character</h3><div class="unl">${UNL.map(u => `<span class="${L >= u.lv ? 'on' : ''}">${u.t}<small>${L >= u.lv ? 'unlocked' : '🔒 Lv ' + u.lv}</small></span>`).join('')}</div>
<div class="row"><button class="snd" id="pav" style="flex:1">🧑 Edit your character</button></div>
<h3 class="sec">Achievements · ${n}/${ACH.length}</h3><div class="ach">${ACH.map(a => `<div class="${ACHS[a[0]] ? 'on' : ''}"><span>${a[1]}</span><b>${esc(a[2])}</b><small>${esc(a[3])}</small></div>`).join('')}</div>
<h3 class="sec">Today’s quests</h3>${questCard()}`);
  $('pav').onclick = () => profileSheet(null);
}

/* daily reminder (Android app): the next 7 evenings, skipping today once the goal is met */
async function planReminders(ask) {
  const LN = PLUG('LocalNotifications'); if (!LN) return false;
  try {
    await LN.cancel({ notifications: [1, 2, 3, 4, 5, 6, 7].map(id => ({ id })) });
    if (!SET.remind) return true;
    if (ask) { const p = await LN.requestPermissions(); if (p.display !== 'granted') { toast('Notifications are turned off for 你好中国 in Android settings.', 4000); return false } }
    const [hh, mm] = (SET.rtime || '19:30').split(':').map(Number), s = streak(), due = dueList().length, list = [];
    for (let d = 0; d < 7; d++) { const t = new Date(); t.setDate(t.getDate() + d); t.setHours(hh, mm, 0, 0);
      if (t <= new Date() || (d === 0 && (DAYS[today()] || 0) >= GOAL)) continue;
      const k = s + d; list.push({ id: d + 1, title: k > 1 ? `🔥 Keep your ${k}-day streak` : '你好！Time for some Chinese', body: due ? `${due} words are ready to review, or play the next chapter.` : 'Five minutes with a story keeps your Chinese growing. 加油！', schedule: { at: t, allowWhileIdle: true }, smallIcon: 'ic_stat_notify', iconColor: '#b3261e' }) }
    if (list.length) await LN.schedule({ notifications: list }); return true;
  } catch (e) { console.warn(e); return false }
}

/* backup: everything in localStorage that starts with zh, as a code or a file */
const b64 = u8 => { let s = ''; for (let k = 0; k < u8.length; k += 32768) s += String.fromCharCode.apply(null, u8.subarray(k, k + 32768)); return btoa(s) };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function backupCode() {
  const d = {}; for (let k = 0; k < localStorage.length; k++) { const key = localStorage.key(k); if (/^zh/.test(key)) d[key] = localStorage.getItem(key) }
  const raw = new TextEncoder().encode(JSON.stringify({ v: 1, t: Date.now(), d }));
  if (window.CompressionStream) { const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); return 'ZHB1.' + b64(z) }
  return 'ZHB0.' + b64(raw);
}
async function restoreCode(code) {
  code = code.trim().replace(/\s+/g, ''); const m = code.match(/^ZHB([01])\.(.+)$/); if (!m) throw Error('That doesn’t look like a 你好中国 backup code.');
  let u = unb64(m[2]); if (m[1] === '1') u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const j = JSON.parse(new TextDecoder().decode(u)); if (!j.d) throw Error('The backup is empty.');
  Object.keys(localStorage).filter(k => /^zh/.test(k)).forEach(k => localStorage.removeItem(k)); for (const k in j.d) localStorage.setItem(k, j.d[k]); return j;
}
function backupSheet() {
  sheet(`<h2>💾 Backup &amp; restore</h2><p class="en">Move your progress between the phone app and the website, or keep a copy. A backup holds your stories, words, reviews, streak, phrasebook, settings and character.</p>
<div class="row"><button class="go" id="bcopy">📋 Copy backup code</button>${CAP ? '' : '<button class="snd" id="bfile">⬇ Save file</button>'}</div>
<textarea id="bcode" rows="5" placeholder="Paste a backup code here to restore it" spellcheck="false"></textarea>
<div class="row"><button class="snd" id="bload" style="flex:1">📂 Open a backup file</button><button class="go" id="brest" style="flex:1">Restore</button></div><input type="file" id="bfin" accept=".txt,text/plain" hidden>
<p class="note">Restoring replaces the progress on this device.</p>`);
  const ta = $('bcode');
  $('bcopy').onclick = async () => { const c = await backupCode(); ta.value = c; let ok = false; try { await navigator.clipboard.writeText(c); ok = true } catch (e) { ta.select(); try { ok = document.execCommand('copy') } catch (e2) { } }
    toast(ok ? `Backup code copied (${Math.round(c.length / 1024) || 1} KB). Paste it into the app or site to restore.` : 'Select the code in the box and copy it.', 4200) };
  if ($('bfile')) $('bfile').onclick = async () => { const c = await backupCode(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([c], { type: 'text/plain' })); a.download = `nihao-zhongguo-backup-${today()}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) };
  $('bload').onclick = () => $('bfin').click(); $('bfin').onchange = async () => { const f = $('bfin').files[0]; if (f) ta.value = await f.text() };
  $('brest').onclick = async () => { const x = $('brest'); if (!ta.value.trim()) return toast('Paste a backup code first.');
    if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = 'Tap again to replace this device’s progress'; return }
    try { const j = await restoreCode(ta.value); toast('Restored backup from ' + new Date(j.t).toLocaleString()); setTimeout(() => location.reload(), 1200) } catch (e) { toast(e.message || 'Couldn’t read that backup.', 4000); x.textContent = 'Restore'; delete x.dataset.sure } };
}
