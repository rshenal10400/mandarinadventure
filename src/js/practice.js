/* ---------- practice drills ---------- */
const PUNCT=/[！？。，、：；…“”《》!?,.:;]/g;
const pool=()=>Object.assign({},SEEN,ALL);
const toks=w=>T(w).map(t=>({z:t.z.replace(PUNCT,''),p:t.p.replace(PUNCT,''),g:t.g})).filter(t=>t.z);
const canOrder=w=>{const n=toks(w).length;return n>=2&&n<=7};
const MODES={mix:'🎲 Mixed',mean:'中→EN Meaning',rev:'EN→中 Reverse',listen:'🎧 Listening',order:'🧩 Word order'};
function practiceMenu(){const P=pool(),n=Object.keys(P).length;
return n>=4?`<p class="ask">Practise (${n} phrases: your phrasebook + lines you’ve heard)</p><div class="row" style="flex-wrap:wrap">`+Object.entries(MODES).map(([k,v])=>`<button class="snd" data-pm="${k}">${v}</button>`).join('')+'</div>':'<p class="en">Play a little more to unlock practice (needs 4 phrases).</p>'}
function wirePM(root){root.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>practice(b.dataset.pm))}
function practice(mode){mode=mode||'mix';const b=$('book'),P=pool(),all=Object.keys(P);if(all.length<4)return openBook();
let keys=mode==='order'?all.filter(k=>canOrder(P[k][0])):all;if(!keys.length){mode='mean';keys=all}
const qs=shuf(keys).slice(0,10).map(k=>{let t=mode;if(t==='mix'){const ts=['mean','rev','listen'];if(canOrder(P[k][0]))ts.push('order','order');t=ts[Math.floor(Math.random()*ts.length)]}if(t==='mean'&&SET.listen)t='listen';return{k,t}});
let qi=0,sc=0;b.classList.add('on');
const enOf=k=>nm(P[k][1]);
const others=(k,f)=>shuf(all.filter(x=>x!==k&&enOf(x)!==enOf(k))).filter((x,i,a)=>a.findIndex(y=>f(y)===f(x))===i).slice(0,2);
function done(ok,k){b.querySelectorAll('.opt,.tile').forEach(x=>x.disabled=true);if(ok){sc++;addXP(5);sfx('ok');haptic('ok')}else{sfx('bad');haptic('bad')}
const f=$('pfb');f.className=ok?'ok':'bad';f.innerHTML=(ok?'Correct!':'Not quite.')+` <b>${esc(k)}</b> · ${esc(T(P[k][0]).map(t=>t.p).join(' '))} = ${esc(enOf(k))}`;
sayOpt(P[k][0]);$('prw').innerHTML='<button class="go" id="nx2">Next ▸</button>';$('nx2').onclick=()=>{qi++;q()};$('nx2').focus()}
function q(){
if(qi>=qs.length){quest('drill');b.innerHTML=`<h2>Practice done</h2><p class="big">${sc} / ${qs.length}</p><p class="en">${sc===qs.length?'Perfect! 太好了！':sc>=qs.length*.7?'Great work. 很好！':'Keep going. 加油！ (jiā yóu)'}</p>${practiceMenu()}<div class="row"><button class="snd" id="pbk">📖 Phrasebook</button><button class="snd" id="cb">Close</button></div>`;wirePM(b);$('pbk').onclick=openBook;$('cb').onclick=()=>b.classList.remove('on');return}
const {k,t}=qs[qi],w=P[k][0],ans=enOf(k);
const head=`<h2>${MODES[t].replace(/^\S+ /,'')} · ${qi+1} / ${qs.length}</h2>`,foot=`<p id="pfb"></p><div class="row" id="prw"><button class="snd" id="cb">Quit</button></div>`;
if(t==='order'){const tk=toks(w),order=shuf(tk.map((x,i)=>i));let picked=[];
b.innerHTML=head+`<p class="ask">Put the words in order:</p><p class="en" style="font-size:1.05rem">“${esc(ans)}”</p><div id="ans" class="tiles slot"></div><div id="bank" class="tiles">${order.map(i=>`<button class="tile" data-i="${i}"><b>${esc(tk[i].z)}</b><i>${esc(tk[i].p)}</i></button>`).join('')}</div><div class="row"><button class="snd" id="clr2">↺ Reset</button><button class="go" id="chk" disabled>Check</button></div>`+foot;
const paint=()=>{$('ans').innerHTML=picked.map((i,ix)=>`<button class="tile on" data-x="${ix}"><b>${esc(tk[i].z)}</b><i>${esc(tk[i].p)}</i></button>`).join('')||'<span class="en">Tap the words below</span>';
b.querySelectorAll('#bank .tile').forEach(el=>el.hidden=picked.includes(+el.dataset.i));$('chk').disabled=picked.length!==tk.length;
b.querySelectorAll('#ans .tile').forEach(el=>el.onclick=()=>{picked.splice(+el.dataset.x,1);paint()})};
b.querySelectorAll('#bank .tile').forEach(el=>el.onclick=()=>{picked.push(+el.dataset.i);paint();sayWord(tk[+el.dataset.i].z)});
$('clr2').onclick=()=>{picked=[];paint()};$('chk').onclick=()=>{const ok=picked.map(i=>tk[i].z).join('')===tk.map(x=>x.z).join('');
if(!ok)$('ans').insertAdjacentHTML('afterend',`<div class="tiles" style="opacity:.75">${tk.map(x=>`<span class="tile right"><b>${esc(x.z)}</b><i>${esc(x.p)}</i></span>`).join('')}</div>`);
$('ans').classList.add(ok?'good':'bad');$('chk').disabled=true;$('clr2').disabled=true;done(ok,k)};paint()}
else if(t==='rev'){const opts=shuf([k,...others(k,x=>x)]);
b.innerHTML=head+`<p class="ask">How do you say this in Chinese?</p><p class="pq" style="font-size:1.25rem">“${esc(ans)}”</p><div>`+opts.map((o,ix)=>`<div class="ow"><button class="opt" data-i="${ix}">${line(P[o][0],1)}</button><button class="snd" data-a="${ix}" aria-label="Play audio">🔊</button></div>`).join('')+'</div>'+foot;
b.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>sayOpt(P[opts[+el.dataset.a]][0]));
b.querySelectorAll('.opt').forEach(el=>el.onclick=()=>{const ok=opts[+el.dataset.i]===k;b.querySelectorAll('.opt').forEach(x=>{if(opts[+x.dataset.i]===k)x.classList.add('right')});if(!ok)el.classList.add('wrong');done(ok,k)})}
else{const opts=shuf([ans,...others(k,x=>enOf(x)).map(enOf)]),lis=t==='listen';
b.innerHTML=head+`<p class="ask">${lis?'Listen. What does it mean?':'What does this mean?'}</p><div class="pq" id="pqz">${lis?'<button class="snd" id="big" style="font-size:2rem;padding:14px 22px" aria-label="Play audio">🔊</button>':line(w,1)}</div>${lis?'<p class="en" style="text-align:center">Tap to hear it again</p>':'<div class="row" style="justify-content:center"><button class="snd" id="pl2" aria-label="Play audio">🔊</button></div>'}<div style="margin-top:10px">`+opts.map((o,ix)=>`<button class="opt" data-i="${ix}">${esc(o)}</button>`).join('')+'</div>'+foot;
sayOpt(w);if($('pl2'))$('pl2').onclick=()=>sayOpt(w);if($('big'))$('big').onclick=()=>sayOpt(w);
b.querySelectorAll('.opt').forEach(el=>el.onclick=()=>{const ok=opts[+el.dataset.i]===ans;b.querySelectorAll('.opt').forEach(x=>{if(opts[+x.dataset.i]===ans)x.classList.add('right')});if(!ok)el.classList.add('wrong');if(lis)$('pqz').innerHTML=line(w,1);done(ok,k)})}
b.scrollTop=0;$('cb').onclick=()=>b.classList.remove('on')}
q()}
