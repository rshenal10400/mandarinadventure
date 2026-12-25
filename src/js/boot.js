/* ---------- start-up: load stories, word list and voice index (inlined by the build, or fetched in dev) ---------- */
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw Error(u); return r.json() });
function loadStories() { if (window.__STORIES__) return Promise.resolve(window.__STORIES__); return getJSON('stories/index.json').then(m => Promise.all(m.map(f => getJSON('stories/' + f)))) }
const loadHSK = () => window.__HSK1__ ? Promise.resolve(window.__HSK1__) : fetch('tools/hsk1.tsv').then(r => r.text()).then(t => t.trim().split('\n').map(l => l.split('\t')));
const loadAudio = () => window.__AUDIO__ ? Promise.resolve(window.__AUDIO__) : getJSON('audio/index.json').catch(() => null);
$('box').innerHTML = '<p class="nar" style="text-align:center">加载中… Loading…</p>';
Promise.all([loadStories(), loadHSK(), loadAudio()]).then(([a, h, au]) => {
  setHSK(h); setAudioIndex(au);
  ST = a.map(x => ({ t: x.title, zh: x.zh, tag: x.tag, mood: x.mood, e: x.emoji, s: x.nodes, pa: x.player }));
  selectStory(0); home();
}).catch(e => { console.error(e); $('box').innerHTML = '<p class="nar">Couldn’t load the story files. Build the game with <code>python3 tools/build.py</code>, then serve the folder (for example <code>python3 -m http.server</code>).</p>' });
