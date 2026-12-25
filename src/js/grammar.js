/* ---------- grammar cards: HSK 1 patterns, spotted in story lines ---------- */
const GR = [
  { id: 'ma', s: '吗', t: 'Yes/no questions with 吗', p: 'Statement + 吗？', d: 'Put 吗 at the end of a statement to turn it into a yes/no question. The word order stays exactly the same.', x: [['你是老师。', 'You are a teacher.'], ['你是老师吗？', 'Are you a teacher?']], re: /吗/ },
  { id: 'ne', s: '呢', t: '“And you?” with 呢', p: 'Noun + 呢？', d: '呢 after a noun or pronoun asks the same question again about someone else: 我很好，你呢？ It also softens questions with a question word (你去哪儿呢？).', x: [['我很好，你呢？', 'I’m fine, and you?']], re: /呢/ },
  { id: 'shi', s: '是', t: 'A 是 B', p: 'A + 是 + noun', d: '是 links two nouns: “A is B”. It is not used before adjectives: say 我很高兴, not 我是高兴.', x: [['我是学生。', 'I am a student.']], re: /是(?!.{0,8}的)/ },
  { id: 'hen', s: '很', t: 'Adjectives with 很', p: 'Subject + 很 + adjective', d: 'Chinese adjectives work like verbs, so there is no 是. 很 usually goes in front. It means “very” only weakly; often it is just needed to make the sentence sound complete.', x: [['今天很冷。', 'It’s cold today.']], re: /很/ },
  { id: 'bu', s: '不', t: 'Saying “not” with 不', p: '不 + verb / adjective', d: '不 negates the present, the future and habits: 我不去 “I’m not going”. Before a 4th-tone syllable 不 is read bú: 不是 bú shì, 不去 bú qù.', x: [['我不喝茶。', 'I don’t drink tea.']], re: /不(?!客气|要)/ },
  { id: 'mei', s: '没', t: '没 and 没有', p: '没(有) + verb / 没有 + noun', d: '没有 means “don’t have”: 我没有钱. Before a verb, 没(有) says something did not happen: 我没去 “I didn’t go”. Use 不 for the present and future, 没 for the past.', x: [['我没有手机。', 'I don’t have a phone.'], ['他没来。', 'He didn’t come.']], re: /没(?!关系|事)/ },
  { id: 'buyao', s: '不要', t: 'Don’t! with 不要', p: '不要 + verb', d: '不要 in front of a verb tells someone not to do it: 不要说话！ “Don’t talk!” It can also simply mean “don’t want”.', x: [['不要看！', 'Don’t look!']], re: /不要/ },
  { id: 'le', s: '了', t: 'Finished actions and changes with 了', p: 'Verb + 了 / sentence + 了', d: 'After a verb, 了 shows the action is done: 我买了一个包子. At the end of a sentence it marks a change: 下雨了 “It has started raining.”', x: [['我吃了。', 'I’ve eaten.'], ['下雪了！', 'It’s snowing (now)!']], re: /了/ },
  { id: 'de', s: '的', t: 'Possession and description with 的', p: 'Noun / pronoun + 的 + noun', d: '的 links a describer to a noun, like ’s: 我的手机 “my phone”, 妈妈的猫 “Mom’s cat”. With close family and friends it is often dropped: 我妈妈.', x: [['这是我的书。', 'This is my book.']], re: /的/ },
  { id: 'zai', s: '在', t: 'Where things are with 在', p: 'Thing + 在 + place', d: '在 as a verb means “to be at”: 猫在家 “The cat is at home”. Before another verb it says where the action happens: 我在学校学习.', x: [['我在饭店。', 'I’m at the restaurant.']], re: /在(?!.{0,6}呢)/ },
  { id: 'zhengzai', s: '正在', t: 'Doing it right now: 正在…(呢)', p: '(正)在 + verb (+ 呢)', d: '正在 or 在 before a verb means the action is happening now, like English “-ing”: 他正在睡觉 “He is sleeping.” 呢 at the end adds the same feeling.', x: [['妈妈正在做饭。', 'Mom is cooking.']], re: /正在|在.{1,6}呢/ },
  { id: 'you', s: '有', t: 'Having and “there is” with 有', p: 'A + 有 + noun', d: '有 means “to have” and also “there is / there are”: 这里有一个商店 “There’s a shop here.” Its negative is always 没有, never 不有.', x: [['我有一只猫。', 'I have a cat.']], re: /有(?!点儿|的|些)/ },
  { id: 'mw', s: '个', t: 'Measure words', p: 'Number + measure word + noun', d: 'A number cannot go straight onto a noun; a measure word comes between them. 个 is the general one; animals take 只, books 本, clothes 件, family members 口, cups 杯.', x: [['三个人', 'three people'], ['两只猫', 'two cats'], ['一本书', 'a book']], re: /[一二两三四五六七八九十几这那每][个只本件口杯块]/ },
  { id: 'liang', s: '两', t: '二 or 两?', p: '两 + measure word', d: 'Both mean “two”. Use 两 before a measure word or as an amount (两个人, 两点 “two o’clock”). Use 二 when counting, in phone numbers, dates and inside bigger numbers (十二, 二月).', x: [['两个包子', 'two buns'], ['十二', 'twelve']], re: /两/ },
  { id: 'jiduo', s: '几', t: 'How many: 几 and 多少', p: '几 + measure word / 多少 (+ noun)', d: '几 asks about small numbers (usually under ten) and needs a measure word: 几个人？ 多少 asks about any amount, often prices: 多少钱？ “How much is it?”', x: [['你有几个孩子？', 'How many children do you have?'], ['多少钱？', 'How much?']], re: /几|多少/ },
  { id: 'qw', s: '什么', t: 'Question words stay in place', p: 'Put 什么 / 谁 / 哪儿 where the answer goes', d: 'Chinese does not move question words to the front. Ask by putting 什么 (what), 谁 (who), 哪儿 (where) or 怎么 (how) in the spot the answer will fill: 你叫什么名字？ → 我叫小明.', x: [['你去哪儿？', 'Where are you going?'], ['他是谁？', 'Who is he?']], re: /什么|谁|哪儿|哪里|怎么(?!样)/ },
  { id: 'zmy', s: '怎么样', t: 'How is it? 怎么样', p: '… 怎么样？', d: '怎么样 at the end asks for an opinion or makes a suggestion: 这个怎么样？ “How about this one?” 天气怎么样？ “What’s the weather like?”', x: [['你觉得怎么样？', 'What do you think?']], re: /怎么样/ },
  { id: 'tai', s: '太…了', t: 'Too … / so …: 太…了', p: '太 + adjective + 了', d: '太…了 wraps an adjective to say “too” or “so”: 太贵了！ “Too expensive!” 太好了！ “Great!”', x: [['太好了！', 'Great!'], ['太贵了！', 'Too expensive!']], re: /太.{1,4}了/ },
  { id: 'youdian', s: '有点儿', t: 'A bit: 有点儿', p: '有点儿 + adjective', d: '有点儿 before an adjective means “a bit”, usually for something unwelcome: 有点儿冷 “a bit cold”, 有点儿贵 “a bit pricey”.', x: [['今天有点儿冷。', 'It’s a bit cold today.']], re: /有点儿/ },
  { id: 'xiang', s: '想', t: 'Wanting: 想 and 要', p: '想 / 要 + verb or noun', d: '想 + verb is a soft “would like to”: 我想喝茶. 要 is firmer, “want / will”: 我要这个 “I’ll have this one.” Both can also take a noun.', x: [['我想去中国。', 'I’d like to go to China.'], ['我要两个。', 'I want two.']], re: /想|要(?!.{0,0}不)/ },
  { id: 'hui', s: '会', t: 'Can: 会, 能, 可以', p: '会 / 能 / 可以 + verb', d: '会 is a learned skill (我会说汉语). 能 is being able in the situation (我能去). 可以 is permission or “it’s OK to” (我可以坐这儿吗？).', x: [['我会写汉字。', 'I can write characters.'], ['我可以进来吗？', 'May I come in?']], re: /会|能|可以/ },
  { id: 'ba', s: '吧', t: 'Suggestions with 吧', p: 'Sentence + 吧', d: '吧 at the end makes a suggestion (“let’s”), a soft command, or asks for confirmation: 我们走吧 “Let’s go.” 你是小明吧？ “You’re Xiaoming, right?”', x: [['我们去吧！', 'Let’s go!']], re: /吧/ },
  { id: 'yedou', s: '也', t: 'Also and all: 也 and 都', p: 'Subject + 也 / 都 + verb', d: '也 (also) and 都 (all, both) go after the subject and before the verb, never at the end of the sentence: 我也是 “Me too”, 我们都去 “We are all going.”', x: [['我也喜欢。', 'I like it too.'], ['我们都是学生。', 'We are all students.']], re: /也|都/ },
  { id: 'time', s: '时间', t: 'Time comes early', p: 'Subject + time + verb', d: 'Words for when (今天, 明天, 下午, 八点) go before the verb, usually right after the subject or at the very start: 我明天去 “I’ll go tomorrow”, never 我去明天.', x: [['我八点上班。', 'I start work at eight.']], re: /(^|[我你他她们])(今天|明天|昨天|上午|下午|中午|晚上|早上|现在|星期.|[一二三四五六七八九十两]+点)/ },
  { id: 'gei', s: '给', t: 'For / to someone: 给', p: '给 + person + verb', d: '给 + person comes before the verb to say who it is for: 给妈妈打电话 “call Mom”, 我给你做饭 “I’ll cook for you.” On its own 给 means “to give”.', x: [['我给你打电话。', 'I’ll call you.']], re: /给/ },
  { id: 'shide', s: '是…的', t: 'When, where, how: 是…的', p: '是 + when / where / how + verb + 的', d: 'For something that already happened, 是…的 puts the spotlight on when, where or how: 我是昨天来的 “It was yesterday that I came.” 是 can be dropped, 的 cannot.', x: [['你是怎么来的？', 'How did you get here?']], re: /是.{1,8}的/ },
  { id: 'yixia', s: '一下', t: 'Softening with 一下', p: 'Verb + 一下', d: '一下 after a verb makes it quick and polite: 看一下 “have a look”, 等一下 “wait a moment”. Doubling a verb does the same: 看看, 听听.', x: [['请看一下。', 'Please take a look.']], re: /一下|看看|听听|想想/ },
  { id: 'he', s: '和', t: 'And: 和 joins nouns', p: 'Noun + 和 + noun', d: '和 joins nouns and pronouns: 我和你, 包子和茶. It does not join sentences or verbs; for “and then” just start a new sentence.', x: [['我和妈妈', 'Mom and me']], re: /和/ },
  { id: 'qing', s: '请', t: 'Please: 请', p: '请 + verb', d: '请 at the start of a request is “please”: 请坐 “Please sit.” 请问 “Excuse me, may I ask…” is the polite way to open a question to a stranger.', x: [['请问，医院在哪儿？', 'Excuse me, where is the hospital?']], re: /请/ }
];
const GRI = {}; GR.forEach(g => GRI[g.id] = g);
let GSEEN = LS.g('zhGram', {});
const grOf = z => GR.filter(g => g.re.test(z));
/* every recorded story line, for examples */
let _gl = null;
function gLines() { if (_gl) return _gl; _gl = []; ST.forEach((s, si) => s.s.forEach(n => { if (n.w) _gl.push({ n, si, z: rawZh(n.w) }) })); return _gl }
/* chips under a dialogue line: unread patterns first, at most two */
function grChips(w) { if (SET.gram === 0) return ''; const z = rawZh(w), gs = grOf(z); if (!gs.length) return '';
  gs.sort((a, b) => (GSEEN[a.id] ? 1 : 0) - (GSEEN[b.id] ? 1 : 0));
  return gs.slice(0, 2).map(g => `<button class="gchip${GSEEN[g.id] ? '' : ' new'}" data-gr="${g.id}" aria-label="Grammar: ${esc(g.t)}">📘 ${esc(g.s)}</button>`).join('') }
function wireGr(root) { root.querySelectorAll('[data-gr]').forEach(el => el.onclick = e => { e.stopPropagation(); sfx('tap'); grammarCard(el.dataset.gr, 1) }) }
function grammarCard(id, fromStory) {
  const g = GRI[id]; if (!g) return; const first = !GSEEN[id]; GSEEN[id] = Date.now(); LS.s('zhGram', GSEEN); if (first) quest('grammar');
  const heard = gLines().filter(l => g.re.test(l.z)), mine = heard.filter(l => SEEN[l.z.replace(/[，,]/g, '')] || SEEN[zh(l.n.w)]);
  const ex = (mine.length >= 3 ? shuf(mine) : [...shuf(mine), ...shuf(heard.filter(l => !mine.includes(l)))]).slice(0, 4);
  const k = GR.indexOf(g);
  const b = sheet(`<h2>📘 ${esc(g.t)}</h2><p class="gpat">${esc(g.p)}</p><p>${esc(g.d)}</p>
<div class="gx">${g.x.map(([z, e]) => `<div><b>${esc(z)}</b><small>${esc(e)}</small></div>`).join('')}</div>
${ex.length ? `<h3 class="sec">From the stories · ${heard.length} line${heard.length > 1 ? 's' : ''}</h3>` + ex.map((l, j) => `<div class="ow"><div class="opt gl2">${line(l.n.w, 1)}<div class="en">${esc(nm(l.n.en))} <small>· ${esc(ST[l.si].t)}</small></div></div><button class="snd" data-gx="${j}" aria-label="Play audio">🔊</button></div>`).join('') : ''}
<div class="row"><button class="snd" id="gprev" ${k ? '' : 'disabled'}>◂</button><button class="snd" id="gall" style="flex:1">All grammar</button><button class="snd" id="gnext" ${k < GR.length - 1 ? '' : 'disabled'}>▸</button></div>
${fromStory ? '<div class="row"><button class="go" id="gback">Back to the story ▸</button></div>' : ''}`);
  b.querySelectorAll('[data-gx]').forEach(el => el.onclick = () => { const l = ex[+el.dataset.gx]; sayLine(l.n) });
  hilite(b, g);
  $('gall').onclick = () => grammarList(); if ($('gback')) $('gback').onclick = closeSheet;
  $('gprev').onclick = () => grammarCard(GR[k - 1].id, fromStory); $('gnext').onclick = () => grammarCard(GR[k + 1].id, fromStory);
}
/* underline the pattern's characters inside example lines */
function hilite(root, g) { const keys = [...new Set(g.s.replace(/…/g, '').split(''))]; root.querySelectorAll('.gl2 .wd b').forEach(b => { if (keys.some(c => b.textContent.includes(c))) b.parentNode.classList.add('ghi') }) }
function grammarList() {
  const n = Object.keys(GSEEN).filter(k => GRI[k]).length, L = gLines();
  const b = sheet(`<h2>📘 Grammar · ${n}/${GR.length}</h2><p class="en">The patterns HSK 1 expects. In stories, tap 📘 under a line to open the pattern it uses.</p>` +
    GR.map(g => `<button class="bk" data-gr="${g.id}"><span><b>${esc(g.s)}</b> ${esc(g.t.replace(/ with .*$/, ''))}<small>${esc(g.p)} · ${L.filter(l => g.re.test(l.z)).length} story lines</small></span><i>${GSEEN[g.id] ? '✓' : '▸'}</i></button>`).join(''));
  b.querySelectorAll('[data-gr]').forEach(el => el.onclick = () => grammarCard(el.dataset.gr));
}
