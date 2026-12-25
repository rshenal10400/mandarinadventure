const SKIN=['#f3cfae','#ebbd96','#dca37c','#c98d66'];
const SHIRTS=['#2f6b57','#b3261e','#3b5b9a','#8a5a33','#6b4a8a','#c77d2e','#2a7a8a','#7a2f45'];
const BLACK='#221c1c',GREY='#b9b6b2',BROWN='#4a2f22';
const AVS={
'🛂':{h:'short',hat:'cap',hatc:'#1f3563',sh:'#1f3563',acc:['tie']},
'🧑‍🦱':{h:'curly'},
'👩‍🍳':{h:'bun',hat:'chef',sh:'#f2efe8',acc:['apron']},
'👧':{h:'pigtails',kid:1},
'👴':{h:'bald',hc:GREY,acc:['beard','glasses']},
'👵':{h:'bun',hc:GREY,acc:['glasses']},
'👨‍💼':{h:'short',sh:'#2b2f3a',acc:['tie']},
'💁‍♀️':{h:'long',sh:'#c0262d'},
'🧑‍🍳':{h:'short',hat:'chef',sh:'#f2efe8'},
'👨‍🌾':{h:'short',hat:'straw'},
'🧓':{h:'short',hc:GREY,acc:['beard']},
'👨‍⚕️':{h:'short',sh:'#f4f4f4',acc:['glasses','coat']},
'🧑‍⚕️':{h:'bob',sh:'#f4f4f4',acc:['coat']},
'🎤':{h:'short',acc:['headphones','sunglasses']},
'👮':{h:'short',hat:'cap',hatc:'#203a6b',sh:'#2f4f8a'},
'👩‍💼':{h:'bob',sh:'#2b2f3a'},
'🧑‍⚖️':{h:'short',hc:GREY,sh:'#1c1c1c',acc:['glasses']},
'🧑‍✈️':{h:'short',hat:'cap',hatc:'#2a2a2a',sh:'#2a2a2a',acc:['tie']},
'🙋‍♂️':{h:'short',acc:['bowtie']},
'🍜':{h:'short',sh:'#a8862b',acc:['tie']},
'🙂':{h:'short'},
'🌸':{h:'long',acc:['flower']},
'👰':{h:'bun',sh:'#fbfbfb',acc:['veil']},
'🧑‍💼':{h:'short',sh:'#2b2f3a',acc:['tie']},
'🤵':{h:'short',sh:'#1a1a1a',acc:['bowtie']},
'👩':{h:'bob'},
'🌷':{h:'short',hat:'cap',hatc:'#3f8a4a'},
'📋':{h:'bun',acc:['glasses']},
'🎵':{h:'curly',acc:['headphones']},
'👗':{h:'ponytail'},
'📷':{h:'short',hat:'cap',hatc:'#444'},
'🎂':{h:'short',hat:'chef',sh:'#f2efe8'},
'🎬':{h:'short',hat:'cap',hatc:'#7a2f45'},
'🕶️':{h:'short',sh:'#1a1a1a',acc:['sunglasses','tie']},
'👩‍🦰':{h:'long',hc:'#a5442a',acc:['sunglasses']},
'🧒':{h:'short',kid:1},
'🧔':{h:'short',acc:['beard']},
'👨‍🍳':{h:'short',hat:'chef',sh:'#f2efe8',acc:['mustache']},
'🧑':{h:'short'},
'🙋':{h:'bob'},
'👩‍🎓':{h:'ponytail',acc:['glasses']},
'🎟️':{h:'bob',hat:'cap',hatc:'#b3261e'},
'👨':{h:'short'},
'👩‍🏫':{h:'bun',acc:['glasses']},
'👨‍💻':{h:'messy'},
'👩‍💻':{h:'long',acc:['glasses']},
'🤒':{h:'messy',acc:['sick']},
'🧣':{h:'messy',acc:['scarf']}
};
/* recurring people keep one look even when their emoji changes */
const WHO={'Xiǎo Yuè':{h:'pigtails',sh:'#c0262d'},'Mr. Lin':{h:'bald',hc:GREY,acc:['beard','glasses'],sh:'#2f6b57'},
'Guard':{h:'short',hc:GREY,hat:'cap',hatc:'#203a6b'},'Grandma Mei':{h:'bun',hc:GREY,acc:['glasses'],sh:'#c0262d',hat:'helmet'},
'Ms. Wang':{h:'bun',hc:GREY,sh:'#6b4a8a'},'Seller':{h:'bun',hc:GREY,sh:'#8a5a33'},'Mr. Wang':{h:'short',hc:GREY,sh:'#2b2f3a',acc:['tie','glasses']},
'Man in Grey':{h:'short',sh:'#7d7f86',acc:['glasses']},'Dr. Li':{h:'short',sh:'#f4f4f4',acc:['glasses','coat']},
'Xiao Wang':{h:'messy',sh:'#3b5b9a'},'Xiao Mei':{h:'long',sh:'#2a7a8a',acc:['glasses']},'Ms. Gao':{h:'bob',sh:'#2b2f3a',acc:['glasses']},
'Lìli':{h:'pigtails',kid:1,sh:'#e46a8f'},'Brother':{h:'short',kid:1,sh:'#3b5b9a'},'Little Seven':{h:'pigtails',kid:1,sh:'#c77d2e'},
'Mom':{h:'bob',sh:'#2f6b57'},'Dad':{h:'short',sh:'#8a5a33',acc:['glasses']},'Mr. Zhao':{h:'short',acc:['beard']},'Young Zhao':{h:'short',sh:'#c77d2e'},
'Zhang Wei':{h:'short',sh:'#1a1a1a',acc:['bowtie']},'Li Ming':{h:'short',sh:'#2b3d6b',acc:['bowtie','glasses']},'Waiter':{h:'short',acc:['bowtie']},
'Master Bai':{h:'bald',hc:'#d9d6d0',acc:['beard'],sh:'#5a3a6b'},'Bai Dong':{h:'short',sh:'#2b2f3a',acc:['tie']},'Bai Xue':{h:'ponytail',sh:'#f4f4f4',acc:['coat']},
'Xiao Lin':{h:'messy',sh:'#2f6b57'},'Ms. Fang':{h:'bun',hat:'chef',sh:'#f2efe8',acc:['apron']},'Mr. Tian':{h:'short',hc:'#4a2f22',acc:['glasses'],sh:'#7a2f45'},
'Xiao Zhou':{h:'curly',sh:'#c77d2e'},'Shopkeeper':{h:'short',hc:'#d9d6d0',acc:['glasses'],sh:'#2f6b57'},'Li Na':{h:'long',sh:'#c0262d'},'Grandma':{h:'bun',hc:'#d9d6d0',acc:['glasses'],sh:'#9b2226'},'Xiao Bao':{h:'short',kid:1,sh:'#e8b23a'},'Uncle Li':{h:'short',acc:['mustache'],sh:'#2f6b57'},'Da Wei':{h:'curly',sh:'#3b5b9a'},'Driver':{h:'short',hat:'cap',hatc:'#2a2a2a',sh:'#5a6a7a',acc:['mustache']},'Lin Lin':{h:'ponytail',sh:'#c0262d',acc:['glasses']},'Grandpa Zhou':{h:'bald',hc:GREY,acc:['beard'],sh:'#6b5a3a'},'Teacher Ma':{h:'bun',acc:['glasses'],sh:'#2f6b57'},
'Nurse Su':{h:'bob',sh:'#f4f4f4',acc:['coat']},'Mr. Niu':{h:'short',sh:'#c77d2e',acc:['beard']},'Doudou':{h:'messy',kid:1,sh:'#e8b23a'},'Doudou’s Mom':{h:'long',sh:'#6b4a8a'},'Granny Qian':{h:'bun',hc:GREY,sh:'#c0262d',acc:['flower']},
'Man in Sunglasses':{h:'short',sh:'#1a1a1a',acc:['sunglasses','scarf'],hat:'cap',hatc:'#1a1a1a'},'Ah Lei':{h:'messy',sh:'#7a2f45',acc:['sunglasses']},'Ah Lei’s Mom':{h:'long',hc:'#a5442a',sh:'#2a7a8a'},
'Fang Fang':{h:'pigtails',sh:'#e46a8f'},'Mr. Hu':{h:'bald',hc:'#e8e6e0',acc:['beard','glasses'],sh:'#f2efe8'},'An’an':{h:'long',sh:'#f2efe8'},'Old Ma':{h:'short',hc:'#b9b6b2',hat:'cap',hatc:'#5a3a2a',acc:['mustache'],sh:'#6b5a3a'}};
const hsh=s=>[...String(s)].reduce((a,c)=>(a*31+c.codePointAt(0))>>>0,7);
function charSpec(av,who){const base=AVS[av];if(!base)return null;const w=WHO[who]||{},sp=Object.assign({},base,w);
const ex=(base.acc||[]).filter(a=>a==='sick'||a==='scarf');sp.acc=[...new Set([...(w.acc||base.acc||[]),...ex])];
const k=hsh(who||av);sp.skin=sp.skin||SKIN[k%SKIN.length];sp.sh=sp.sh||SHIRTS[k%SHIRTS.length];sp.hc=sp.hc||(k%5===0?BROWN:BLACK);return sp}

/* ---------- character drawing: shaded faces, blinking, breathing, lip-synced mouth ---------- */
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
  return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('') };
function hairBack(sp, u) { const c = `url(#${u}hr)`; return { long: `<path d="M23 62c0-34 16-44 37-44s37 10 37 44v60q-37 8-74 0z" fill="${c}"/>`, bob: `<path d="M25 62c0-31 15-41 35-41s35 10 35 41v28q-35 6-70 0z" fill="${c}"/>`,
  ponytail: `<path d="M90 44q20 10 12 46q-4 12-10 4q6-30-6-44z" fill="${c}"/>`, pigtails: `<circle cx="23" cy="68" r="11" fill="${c}"/><circle cx="97" cy="68" r="11" fill="${c}"/><path d="M23 80q-4 14 2 22M97 80q4 14-2 22" stroke="${sp.hc}" stroke-width="7" stroke-linecap="round"/>` }[sp.h] || '' }
function hairFront(sp, u) {
  const c = `url(#${u}hr)`, hi = `<path d="M44 30q14-7 30 0" stroke="#fff" stroke-width="3" opacity=".14" fill="none" stroke-linecap="round"/>`,
    top = `<path d="M28 62c-1-28 14-40 32-40s33 12 32 40c-5-12-12-17-20-18 2 4 2 8 0 10-6-8-15-11-26-10 1 3 0 6-2 8-7 1-12 5-16 10z" fill="${c}"/>`;
  switch (sp.h) {
    case 'bald': return `<path d="M28 66q-2-16 6-20v20zM92 66q2-16-6-20v20z" fill="${c}"/><path d="M44 32q16-6 32 0" stroke="#fff" stroke-width="4" opacity=".18" fill="none" stroke-linecap="round"/>`;
    case 'bun': return `<circle cx="60" cy="20" r="12" fill="${c}"/><path d="M54 14q6-4 12 0" stroke="#fff" stroke-width="2" opacity=".2" fill="none"/>` + top + hi;
    case 'curly': return R(9, k => `<circle cx="${30 + k * 7.5}" cy="${42 - Math.sin(k / 8 * Math.PI) * 14}" r="${8 + (k % 2)}" fill="${c}"/>`) + `<path d="M28 58q2-10 6-14M92 58q-2-10-6-14" stroke="${sp.hc}" stroke-width="7" stroke-linecap="round"/>` + hi;
    case 'messy': return top + `<path d="M36 34l-7-11 13 6M57 25l2-13 7 12M80 31l11-8-4 13" fill="${sp.hc}" stroke="${sp.hc}" stroke-width="5" stroke-linejoin="round"/>` + hi;
    case 'bob': case 'long': return `<path d="M28 64c-1-30 14-42 32-42s33 12 32 42c-8-14-18-22-32-22s-24 8-32 22z" fill="${c}"/><path d="M60 22q-6 12-22 18" stroke="${shade(sp.hc, -.3)}" stroke-width="1.5" fill="none" opacity=".6"/>` + hi;
    default: return top + hi } }
function hat(sp, u) { const c = sp.hatc || '#333', d = shade(c, -.25); return {
  cap: `<path d="M27 52c2-22 15-31 33-31s31 9 33 31z" fill="${c}"/><path d="M27 52c2-22 15-31 33-31" stroke="${shade(c, .2)}" stroke-width="2" fill="none"/><rect x="22" y="48" width="76" height="8" rx="4" fill="${d}"/><circle cx="60" cy="34" r="4.5" fill="#e8b23a"/>`,
  chef: `<rect x="36" y="20" width="48" height="26" fill="#fff" stroke="#e4e4e4"/><circle cx="44" cy="17" r="11" fill="#fff"/><circle cx="60" cy="10" r="13" fill="#fff"/><circle cx="76" cy="17" r="11" fill="#fff"/><path d="M44 30v14M60 28v16M76 30v14" stroke="#e6e6e6" stroke-width="1.5"/>`,
  straw: `<ellipse cx="60" cy="45" rx="48" ry="10" fill="#d9b56a"/><ellipse cx="60" cy="47" rx="48" ry="6" fill="#b8913f" opacity=".5"/><path d="M38 45c2-17 10-23 22-23s20 6 22 23z" fill="#e6c27a"/><path d="M38 41h44" stroke="#b3261e" stroke-width="4"/>`,
  helmet: `<path d="M26 56c0-26 15-36 34-36s34 10 34 36z" fill="#f2d08a"/><path d="M34 40q26-14 52 0M44 26q16-6 32 0" stroke="#c99a3e" stroke-width="3" fill="none"/>` }[sp.hat] || '' }
/* eyes, brows, mouth per expression */
function face(sp, ex, u) {
  const iris = sp.iris || '#3a2618', skinD = shade(sp.skin, -.18);
  const eye = (x, open) => `<ellipse cx="${x}" cy="64" rx="6.2" ry="${4.8 * open}" fill="#fff"/><circle cx="${x + .5}" cy="${64.3}" r="${open > 1 ? 3 : 3.5}" fill="${iris}"/><circle cx="${x + .5}" cy="64.3" r="1.6" fill="#0d0806"/><circle cx="${x + 2}" cy="62.6" r="1.1" fill="#fff"/>`;
  const lid = x => `<g class="lid" style="transform:scaleY(0);transform-origin:${x}px 58.4px"><ellipse cx="${x}" cy="64" rx="7" ry="5.6" fill="${sp.skin}"/><path d="M${x - 6} 64q6 3 12 0" stroke="${skinD}" stroke-width="1.2" fill="none"/></g>`;
  const brow = (d) => `<path d="${d}" stroke="${shade(sp.hc === GREY ? '#888888' : sp.hc, .05)}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const mouthOpen = `<g class="mouthOpen" style="transform:scaleY(0);transform-origin:60px 79px"><ellipse cx="60" cy="83" rx="6.5" ry="4.5" fill="#5a1a1a"/><path d="M54.5 81.5q5.5-1.6 11 0" stroke="#fff" stroke-width="1.6" fill="none"/><ellipse cx="60" cy="85.6" rx="3.4" ry="1.4" fill="#d9706a"/></g>`;
  let eyes, brows, mouth;
  if (ex === 'happy') {
    eyes = [48, 72].map(x => `${eye(x, .85)}<path d="M${x - 7} 67q7-3.5 14 0v3h-14z" fill="${sp.skin}"/>`).join('');
    brows = brow('M41 52q6-4 12-1') + brow('M67 51q6-3 12 1'); mouth = `<path d="M50 79q10 9 20 0q-10 4-20 0z" fill="#6a1f1c"/><path d="M51 79.6q9 2 18 0" stroke="#fff" stroke-width="1.6" fill="none"/>`;
  } else if (ex === 'surprised') {
    eyes = eye(48, 1.25) + eye(72, 1.25); brows = brow('M41 49q6-6 12-2') + brow('M67 47q6-4 12 2'); mouth = `<ellipse cx="60" cy="84" rx="4.6" ry="6" fill="#5a1a1a"/><ellipse cx="60" cy="87" rx="2.6" ry="1.6" fill="#d9706a"/>`;
  } else if (ex === 'angry') {
    eyes = [48, 72].map(x => `${eye(x, .95)}<path d="M${x - 7} 59l14 ${x < 60 ? 4 : -4}v-6h-14z" fill="${sp.skin}"/>`).join('');
    brows = brow('M41 53l13 5') + brow('M79 53l-13 5'); mouth = `<path d="M51 86q9-6 18 0" stroke="#6a2a22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  } else {
    eyes = eye(48, 1) + eye(72, 1); brows = brow('M42 54q5-2 11 0') + brow('M67 54q6-2 11 0'); mouth = `<path d="M53 82q7 3.6 14 0" stroke="#7a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }
  return eyes + `<g class="lids">${lid(48)}${lid(72)}</g>` + brows + `<path d="M60 66q-3 8-2 10q2 1.4 5 0" stroke="${skinD}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`
    + mouth + mouthOpen + `<ellipse cx="40" cy="76" rx="5.5" ry="3.2" fill="#ff8a8a" opacity="${ex === 'happy' ? .45 : .18}"/><ellipse cx="80" cy="76" rx="5.5" ry="3.2" fill="#ff8a8a" opacity="${ex === 'happy' ? .45 : .18}"/>`
    + (ex === 'angry' ? `<path d="M88 38l6-6M92 45l7-2M86 31l1-7" stroke="#d33" stroke-width="2.4" stroke-linecap="round"/>` : '') }
function acc(sp, a, u) { return {
  glasses: `<g fill="#fff" fill-opacity=".12" stroke="#2a2a2a" stroke-width="2"><circle cx="48" cy="64" r="8.8"/><circle cx="72" cy="64" r="8.8"/></g><path d="M56.8 63h6.4M39 63l-8-2M81 63l8-2" stroke="#2a2a2a" stroke-width="2"/>`,
  sunglasses: `<rect x="37.5" y="57" width="21" height="12.5" rx="5" fill="#141414"/><rect x="61.5" y="57" width="21" height="12.5" rx="5" fill="#141414"/><path d="M58.5 61h3M39 62l-8-2M81 62l8-2" stroke="#141414" stroke-width="2.2"/><path d="M41 60l6 0M65 60l6 0" stroke="#fff" stroke-width="1.5" opacity=".35"/>`,
  beard: `<path d="M33 72q3 33 27 33t27-33q-5 9-12 11q-6-6-15-6t-15 6q-7-2-12-11z" fill="url(#${u}hr)"/><path d="M52 81q8 3 16 0" stroke="#7a3a2a" stroke-width="2" fill="none"/>`,
  mustache: `<path d="M47 78q6-6 13-2q7-4 13 2q-6 3-13 0q-7 3-13 0z" fill="${sp.hc}"/>`,
  headphones: `<path d="M25 64c0-31 15-45 35-45s35 14 35 45" stroke="#333" stroke-width="5" fill="none"/><rect x="18" y="55" width="13" height="22" rx="6" fill="#b3261e"/><rect x="89" y="55" width="13" height="22" rx="6" fill="#b3261e"/>`,
  flower: `<g transform="translate(85 34)">${R(5, k => `<circle cx="${Math.cos(k * 1.256) * 6}" cy="${Math.sin(k * 1.256) * 6}" r="5" fill="#f58fb0"/>`)}<circle r="3.5" fill="#ffd35a"/></g>`,
  veil: `<path d="M30 30q30-22 60 0l15 110H15z" fill="#fff" opacity=".5"/>`,
  sick: `<rect x="35" y="40" width="50" height="11" rx="4" fill="#eaf4fb" stroke="#9cc3dd" stroke-width="1.5"/><path d="M46 40v11M56 40v11M66 40v11M76 40v11" stroke="#9cc3dd" stroke-width="1"/>`,
  scarf: `<path d="M34 102q26 13 52 0v13q-26 11-52 0z" fill="#d1453b"/><path d="M34 106q26 12 52 0" stroke="#a8322a" stroke-width="2" fill="none"/><rect x="66" y="110" width="11" height="28" rx="2" fill="#d1453b"/>` }[a] || '' }
function bodyAcc(sp, a) { return {
  tie: `<path d="M56 107l4-4 4 4-3 4 3 22-4 5-4-5 3-22z" fill="#b3261e"/>`, bowtie: `<path d="M49 106l11 5-11 5zM71 106l-11 5 11 5z" fill="#b3261e"/><circle cx="60" cy="111" r="2.4" fill="#8e1d17"/>`,
  coat: `<path d="M50 102l10 26 10-26" stroke="#d9d9d9" stroke-width="3" fill="none"/><path d="M36 140V118M84 140V118" stroke="#d0d0d0" stroke-width="2"/><circle cx="74" cy="124" r="4" fill="none" stroke="#5a8aa8" stroke-width="2"/>`,
  apron: `<path d="M43 112h34v28H43z" fill="#fff" opacity=".92"/><path d="M43 112l-6-8M77 112l6-8" stroke="#fff" stroke-width="2.5"/>` }[a] || '' }
let _cu = 0;
function charSVG(sp, ex) {
  const u = 'c' + (++_cu) + '_', sc = sp.kid ? .86 : 1, ty = sp.kid ? 20 : 0, sk = sp.skin, sh = sp.sh;
  const defs = `<defs><radialGradient id="${u}sk" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="${shade(sk, .12)}"/><stop offset=".7" stop-color="${sk}"/><stop offset="1" stop-color="${shade(sk, -.14)}"/></radialGradient>
<linearGradient id="${u}sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(sh, .12)}"/><stop offset="1" stop-color="${shade(sh, -.28)}"/></linearGradient>
<linearGradient id="${u}hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(sp.hc, .18)}"/><stop offset="1" stop-color="${shade(sp.hc, -.2)}"/></linearGradient></defs>`;
  const body = `<path d="M10 140c0-27 21-40 50-40s50 13 50 40z" fill="url(#${u}sh)"/><path d="M44 101q16 12 32 0l-3 8q-13 8-26 0z" fill="${shade(sh, -.35)}" opacity=".6"/><path d="M47 100l13 12 13-12" stroke="${shade(sh, .22)}" stroke-width="2.4" fill="none"/>`;
  const neck = `<path d="M51 86h18v18q-9 6-18 0z" fill="${shade(sk, -.08)}"/><path d="M51 92q9 6 18 0v4q-9 5-18 0z" fill="${shade(sk, -.22)}" opacity=".7"/>`;
  const head = `<ellipse cx="31" cy="67" rx="6" ry="7.5" fill="${sk}"/><path d="M30 63q-3 4 0 8" stroke="${shade(sk, -.22)}" stroke-width="1.5" fill="none"/><ellipse cx="89" cy="67" rx="6" ry="7.5" fill="${sk}"/><path d="M90 63q3 4 0 8" stroke="${shade(sk, -.22)}" stroke-width="1.5" fill="none"/>
<path d="M31 62c0-22 12-33 29-33s29 11 29 33c0 20-12 34-29 34s-29-14-29-34z" fill="url(#${u}sk)"/>`;
  return `<svg class="chr" viewBox="0 0 120 140" aria-hidden="true">${defs}<g class="breathe"><g transform="translate(${60 - 60 * sc} ${ty}) scale(${sc})">`
    + (sp.acc.includes('veil') ? acc(sp, 'veil', u) : '') + hairBack(sp, u) + body + sp.acc.map(a => bodyAcc(sp, a)).join('') + neck
    + `<g class="headbob" style="transform-origin:60px 96px">` + head + face(sp, ex, u) + hairFront(sp, u) + sp.acc.filter(a => a !== 'veil').map(a => acc(sp, a, u)).join('') + hat(sp, u) + `</g></g></g></svg>`;
}
function exprOf(n) { if (n.ex) return n.ex; const e = n.en || '';
  if (/\?!|!\?|Really\?|^What[?!]|^Oh no|^Oh!|^Ah|^Look!|Wrong|forty\?!/i.test(e)) return 'surprised';
  if (/\bNOT\b|^No[!.]|Give it to me|Hurry|Too expensive|Too slow|Faster/.test(e)) return 'angry';
  if (/!/.test(e)) return 'happy'; return 'neutral' }
