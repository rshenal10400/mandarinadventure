/* ---------- HSK 1 words, spaced repetition, daily streak ---------- */
let HSK=[],HSKI={};
let WS=LS.g('zhWords',{}),DAYS=LS.g('zhDays',{});
const GOAL=50,DAY=864e5,BOX=[0,1,2,4,7,15,30];/* review interval in days per box */
const saveWS=()=>LS.s('zhWords',WS);
const dkey=t=>new Date(t).toLocaleDateString('en-CA');
const today=()=>dkey(Date.now());
function setHSK(rows){HSK=rows;HSK.forEach((r,k)=>HSKI[r[0]]=k)}
function markWords(w){let n=0;T(w).forEach(t=>{const z=t.z.replace(/[^一-鿿]/g,'');if(HSKI[z]==null)return;
if(!WS[z]){WS[z]={s:0,b:0,d:Date.now(),ok:0,no:0};n++}WS[z].s++});saveWS();newWords+=n}
function wstate(z){const s=WS[z];if(!s)return 'new';if(s.b>=5)return 'mastered';if(s.b>=3)return 'known';if(s.b>=1)return 'learning';return 'met'}
const dueList=()=>Object.keys(WS).filter(z=>WS[z].d<=Date.now()).sort((a,b)=>WS[a].b-WS[b].b||WS[a].d-WS[b].d);
function streak(){let t=Date.now(),n=0;if(!(DAYS[dkey(t)]>0))t-=DAY;while(DAYS[dkey(t)]>0){n++;t-=DAY}return n}
function addXP(n){const d=today(),before=DAYS[d]||0;DAYS[d]=before+n;LS.s('zhDays',DAYS);
if(before<GOAL&&DAYS[d]>=GOAL)toast(`🎯 Daily goal reached! 🔥 ${streak()}-day streak`,3500);else if(!before)toast(`🔥 ${streak()}-day streak! Keep it going.`)}
function toast(msg,ms){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');document.body.appendChild(t)}
t.textContent=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms||2200)}
function dailyCard(){const x=DAYS[today()]||0,s=streak(),pct=Math.min(100,Math.round(x/GOAL*100)),due=dueList().length,met=Object.keys(WS).length;
return `<div class="daily"><div class="row" style="margin:0;justify-content:space-between"><b>🔥 ${s}-day streak</b><span class="en" style="margin:0">Today ${Math.min(x,GOAL)}/${GOAL} XP${x>=GOAL?' ✓':''}</span></div><div class="bar"><i style="width:${pct}%"></i></div>
</div>`}
function wireDaily(){if($('rv2'))$('rv2').onclick=()=>review();if($('wg'))$('wg').onclick=openWords}
/* word grid */
function openWords(sel){const b=$('book'),cnt={new:0,met:0,learning:0,known:0,mastered:0};HSK.forEach(r=>cnt[wstate(r[0])]++);
const due=dueList().length,met=HSK.length-cnt.new;
b.innerHTML=`<h2>HSK 1 words · ${met}/${HSK.length}</h2><p class="en">Every word of the new HSK 1 list. Words light up as you meet them in stories, and get greener as you review them.</p>
<div class="legend">${[['new','not met',cnt.new],['met','met',cnt.met],['learning','learning',cnt.learning],['known','known',cnt.known],['mastered','mastered',cnt.mastered]].map(([c,l,n])=>`<span><i class="wc ${c}"></i>${l} ${n}</span>`).join('')}</div>
<div class="row"><button class="go" id="rv3">🧠 Review${due?` ${Math.min(due,10)} of ${due} due`:' (nothing due)'}</button><button class="snd" id="cb">Close</button></div>
<div id="wd" class="wd2"><span class="en">Tap a word to see it.</span></div>
<div class="wgrid">${HSK.map((r,k)=>`<button class="wc ${wstate(r[0])}${r[0].length>2?' l3':''}" data-w="${k}" aria-label="${esc(r[0])} ${esc(r[1])}">${esc(r[0])}</button>`).join('')}</div>`;
b.classList.add('on');b.scrollTop=0;$('cb').onclick=()=>b.classList.remove('on');$('rv3').onclick=()=>review();
b.querySelectorAll('[data-w]').forEach(el=>el.onclick=()=>{const r=HSK[+el.dataset.w],s=WS[r[0]],st=wstate(r[0]);
b.querySelectorAll('.wc.sel').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');
const info=!s?'Not met yet. Keep playing to find it in a story.':`Seen ${s.s}× · reviews ✓${s.ok} ✗${s.no} · ${s.d<=Date.now()?'due now':'next review '+new Date(s.d).toLocaleDateString()}`;
$('wd').innerHTML=`<button class="snd" id="wsay" aria-label="Play audio">🔊</button><div><b class="wbig">${esc(r[0])}</b> <i class="wpy">${esc(r[1])}</i><div>${esc(r[2])}</div><small class="en">${st[0].toUpperCase()+st.slice(1)} · ${info}</small></div>`;
$('wsay').onclick=()=>sayWord(r[0]);sayWord(r[0])});
if(sel!=null){const el=b.querySelector(`[data-w="${sel}"]`);if(el)el.click()}}
/* spaced-repetition review */
function grade(z,ok){const s=WS[z];if(!s)return;if(ok){s.ok++;s.b=Math.min(s.b+1,BOX.length-1);s.d=Date.now()+BOX[s.b]*DAY-36e5}else{s.no++;s.b=Math.max(1,s.b-2);s.d=Date.now()+6e5}saveWS()}
function review(){const b=$('book'),met=Object.keys(WS);b.classList.add('on');
if(met.length<3){b.innerHTML='<h2>Review</h2><p class="en">Meet a few HSK words in a story first. They appear here automatically.</p><div class="row"><button class="go" id="cb">Close</button></div>';$('cb').onclick=()=>b.classList.remove('on');return}
let due=dueList(),extra=false;if(!due.length){due=shuf(met);extra=true}
const qs=due.slice(0,10).map(z=>({z,t:['mean','mean','listen','rev'][Math.floor(Math.random()*4)]}));let qi=0,sc=0;
const H=z=>HSK[HSKI[z]],dist=(z,f)=>shuf(HSK.filter(r=>r[0]!==z&&r[2]!==H(z)[2])).slice(0,2);
function q(){if(qi>=qs.length){const left=dueList().length;
b.innerHTML=`<h2>Review done</h2><p class="big">${sc} / ${qs.length}</p><p class="en">${left?`${left} more due. Keep going, or come back later.`:'All caught up. Words come back just before you’d forget them.'} 🔥 ${streak()}-day streak.</p><div class="row">${left?'<button class="go" id="ra">Review more</button>':''}<button class="snd" id="wg2">🈶 Word grid</button><button class="snd" id="cb">Close</button></div>`;
if($('ra'))$('ra').onclick=()=>review();$('wg2').onclick=()=>openWords();$('cb').onclick=()=>b.classList.remove('on');return}
const {z,t}=qs[qi],r=H(z),lis=t==='listen'||(t==='mean'&&SET.listen);
const head=`<h2>Review ${qi+1} / ${qs.length}${extra?' · extra':''}</h2>`,foot='<p id="pfb"></p><div class="row" id="prw"><button class="snd" id="cb">Quit</button></div>';
let opts;if(t==='rev'){opts=shuf([r,...dist(z)]);
b.innerHTML=head+`<p class="ask">Which word means…</p><p class="pq" style="font-size:1.3rem">“${esc(r[2])}”</p><div>`+opts.map((o,ix)=>`<button class="opt" data-i="${ix}"><span class="wbig">${esc(o[0])}</span> <i class="wpy">${esc(o[1])}</i></button>`).join('')+'</div>'+foot}
else{opts=shuf([r,...dist(z)]);
b.innerHTML=head+`<p class="ask">${lis?'Listen. What does it mean?':'What does this word mean?'}</p><div class="pq" id="pqz">${lis?'<button class="snd" id="big" style="font-size:2rem;padding:14px 22px" aria-label="Play audio">🔊</button>':`<b class="wbig" style="font-size:2.6rem">${esc(r[0])}</b><br><i class="wpy">${esc(r[1])}</i>`}</div><div class="row" style="justify-content:center">${lis?'':'<button class="snd" id="pl2" aria-label="Play audio">🔊</button>'}</div><div>`+opts.map((o,ix)=>`<button class="opt" data-i="${ix}">${esc(o[2])}</button>`).join('')+'</div>'+foot;sayWord(z)}
if($('pl2'))$('pl2').onclick=()=>sayWord(z);if($('big'))$('big').onclick=()=>sayWord(z);$('cb').onclick=()=>b.classList.remove('on');b.scrollTop=0;
b.querySelectorAll('.opt').forEach(el=>el.onclick=()=>{const ok=opts[+el.dataset.i]===r;b.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(opts[+x.dataset.i]===r)x.classList.add('right')});
if(!ok)el.classList.add('wrong');else{sc++;addXP(5)}sfx(ok?'ok':'bad');haptic(ok?'ok':'bad');grade(z,ok);if(lis)$('pqz').innerHTML=`<b class="wbig" style="font-size:2.6rem">${esc(r[0])}</b><br><i class="wpy">${esc(r[1])}</i>`;
const f=$('pfb');f.className=ok?'ok':'bad';f.innerHTML=(ok?'Correct!':'Not quite.')+` <b>${esc(r[0])}</b> · ${esc(r[1])} = ${esc(r[2])}`+(ok?` <span class="en">· next in ${BOX[WS[z].b]} day${BOX[WS[z].b]>1?'s':''}</span>`:' <span class="en">· back again soon</span>');
if(t!=='mean'||lis)sayWord(z);$('prw').innerHTML='<button class="go" id="nx2">Next ▸</button>';$('nx2').onclick=()=>{qi++;q()};$('nx2').focus()})}
q()}
