/* ---------- core: state, storage, token parsing, small helpers ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LS = { g(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch (e) { return d } },
  s(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }, r(k) { try { localStorage.removeItem(k) } catch (e) { } } };
const shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const PROFILE = Object.assign({ name: '', pyin: '' }, LS.g('zhProfile', {}));
let name = PROFILE.name || 'Alex', pyin = PROFILE.pyin || name;
/* tokens: "汉字|pinyin|gloss;..." with {n} = the player's name */
const T = s => s.split(';').map(t => { const [z, p, g] = t.split('|'); return { z: z.split('{n}').join(name), p: (p || '').split('{n}').join(pyin), g: (g || '').split('{n}').join(name) } });
const nm = s => String(s).split('{n}').join(name);
const zh = w => T(w).map(t => t.z).join('');
const toneOf = syl => { const s = syl.normalize('NFD'); if (/\u0304/.test(s)) return 1; if (/\u0301/.test(s)) return 2; if (/\u030C/.test(s)) return 3; if (/\u0300/.test(s)) return 4; return 5 };
const PY={};'王wáng李lǐ张zhāng刘liú陈chén杨yáng黄huáng赵zhào周zhōu吴wú徐xú孙sūn马mǎ朱zhū胡hú林lín何hé高gāo罗luó郑zhèng梁liáng谢xiè唐táng许xǔ韩hán冯féng邓dèng曹cáo彭péng曾zēng萧xiāo田tián董dǒng潘pān袁yuán蔡cài蒋jiǎng余yú杜dù叶yè程chéng魏wèi苏sū吕lǚ丁dīng任rèn沈shěn姜jiāng范fàn江jiāng石shí金jīn夏xià方fāng白bái孟mèng秦qín侯hóu龙lóng万wàn钱qián小xiǎo明míng月yuè美měi华huá伟wěi芳fāng娜nà敏mǐn静jìng丽lì强qiáng磊lěi洋yáng杰jié涛tāo超chāo秀xiù英yīng慧huì玉yù云yún文wén婷tíng雪xuě梅méi红hóng燕yàn兰lán霞xiá平píng刚gāng鹏péng飞fēi宇yǔ浩hào轩xuān子zǐ俊jùn凯kǎi欣xīn怡yí佳jiā晨chén阳yáng博bó安ān天tiān海hǎi山shān东dōng南nán北běi春chūn秋qiū冬dōng大dà中zhōng国guó家jiā爱ài心xīn'.replace(/([\u4e00-\u9fff])([^\u4e00-\u9fff]+)/g,(m,c,p)=>{PY[c]=p;return ''});
function autoPy(v){const s=[...v].map(c=>PY[c]||(/[\u4e00-\u9fff]/.test(c)?'?':c)).join(' ').trim();return s.charAt(0).toUpperCase()+s.slice(1)}
/* game state */
let ST = [], sid = 0, N = [], PA = '🧑';
let i = -1, hearts = 3, xp = 0, book = {}, newWords = 0;
let SEEN = LS.g('zhSeen', {}), ALL = LS.g('zhBookAll', {}), DONE = LS.g('zhDone', {}), theme = LS.g('zhTheme', 'auto');
const saveKey = () => sid ? 'zhSave' + (sid + 1) : 'zhSave';
let FL = {}, PTS = 0, CHS = { fl: {}, pts: 0 }, ENDING = '', ENDS = LS.g('zhEndings', {});
function okN(n) { if (!n.if) return true; return n.if.split('&').every(c => { c = c.trim(); const m = c.match(/^pts\s*(>=|<)\s*(\d+)$/); if (m) return m[1] === '>=' ? PTS >= +m[2] : PTS < +m[2]; return c[0] === '!' ? !FL[c.slice(1)] : !!FL[c] }) }
const resetRun = () => { FL = {}; PTS = 0; CHS = { fl: {}, pts: 0 }; ENDING = ''; newWords = 0 };
function applyTheme() { const r = document.documentElement; if (theme === 'auto') r.removeAttribute('data-theme'); else r.dataset.theme = theme }
applyTheme();
function toast(msg, ms) { let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t) }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms || 2200) }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
