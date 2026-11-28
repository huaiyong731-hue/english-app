/* 英文從零開始 — 主程式 */
(function(){
'use strict';
const D = window.APP_DATA;
const app = document.getElementById('app');
const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rows = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
const rnd = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; };
function chunk(arr, max){ const n=arr.length, k=Math.ceil(n/max), out=[]; let i=0; for(let j=0;j<k;j++){ const s=Math.ceil((n-i)/(k-j)); out.push(arr.slice(i,i+s)); i+=s; } return out; }
const pad = n => String(n).padStart(2,'0');
function dayStr(d){ d = d||new Date(); return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()); }
function addDays(n){ const d=new Date(); d.setDate(d.getDate()+n); return dayStr(d); }

/* ---------- 建立課程 ---------- */
const ITEMS = {};
const LESSONS = [];
const STAGES = [
  {key:'1', name:'字母 A–Z', icon:'🔤', desc:'認識 26 個字母：大小寫、唸法、發音、拼音對照、寫法'},
  {key:'r', name:'英文的原理', icon:'🧠', desc:'英文是怎麼組成的：拼字規則、單字積木、句子骨架（會一步步解鎖）'},
  {key:'2', name:'自然發音', icon:'🗣️', desc:'看到字就會唸：用拼音對照母音、組合音、拼拼看'},
  {key:'3', name:'基礎單字', icon:'🍎', desc:'約 300 個最常用的單字，每課只學 5 個'},
  {key:'p', name:'句型套用', icon:'🔁', desc:'21 個萬用句型：換一個字，就是一句新句子'},
  {key:'4', name:'常用句子', icon:'💬', desc:'150 句生活會話，每課 3–4 句'},
  {key:'5', name:'基礎文法', icon:'🧩', desc:'中英對比＋容易搞混的地方，用最簡單的中文說明'},
  {key:'6', name:'簡單對話', icon:'👫', desc:'15 段生活對話，一次聽完整段'}
];
const SI = k => STAGES.findIndex(s => s.key===k);
function addItem(it){ if(!ITEMS[it.id]) ITEMS[it.id]=it; return it.id; }
function addLesson(key, o){ const st=STAGES[SI(key)]; o.stage=SI(key); st.count=(st.count||0)+1; o.id='s'+key+'-'+st.count; o.n=st.count; LESSONS.push(o); return o; }
const strip = m => m.replace(/\[(\w+):([^\]]*)\]/g, '$2');
const chunks = m => [...m.matchAll(/\[(\w+):([^\]]*)\]/g)].map(x => ({r:x[1], t:x[2]}));
const colorize = m => esc(m).replace(/\[(\w+):([^\]]*)\]/g, (_, r, t) => '<span class="k k-'+r+'">'+t+'</span>');
// 1 letters
chunk(D.letters, 3).forEach(g => {
  const ids = g.map(r => { const lp=(D.letterPy||{})[r[0]]||[]; return addItem({id:'let-'+r[0], type:'letter', en:r[0]+' '+r[0].toLowerCase(), say:r[1], zh:'字母 '+r[0], hint:r[2], emoji:r[6],
    sound:r[3], word:r[4], wordZh:r[5], wordHint:r[7], write:r[8], U:r[0], py:lp[0], mouth:lp[1], err:lp[2], nocn:lp[3]}); });
  addLesson('1', {kind:'letter', title:'字母 '+g.map(r=>r[0]).join(' '), items:ids});
});
// r principles
(D.principles||[]).forEach((pr,pi) => {
  const ids = rows(pr.e).map((r,j) => addItem({id:'r-'+pi+'-'+j, type:'ex', mk:r[0], en:strip(r[0]), zh:r[1], emoji:r[2], hint:'', say:strip(r[0])}));
  addLesson('r', {kind:'prin', title:pr.t, req:pr.r, explain:pr.x, drills:pr.d, items:ids});
});
// 2 phonics
D.phonics.forEach((p,pi) => {
  const parts = {}; const pp=(D.phonicsPy||[])[pi]||[];
  const ids = rows(p.w).map(r => { const w=r[0].replace(/-/g,''); const id=addItem({id:'w-'+w.toLowerCase(), type:'word', en:w, zh:r[1], emoji:r[2], hint:r[3], say:w}); if(r[0].includes('-')) parts[id]=r[0].split('-'); return id; });
  addLesson('2', {kind:'phon', title:p.t, rule:p.r, focus:p.f, parts, items:ids, py:pp[0], mouth:pp[1], err:pp[2], nocn:pp[3]});
});
// 3 words
D.words.forEach(t => {
  const all = rows(t.w).map(r => addItem({id:'w-'+r[0].toLowerCase(), type:'word', en:r[0], zh:r[1], emoji:r[2], hint:r[3], say:r[0]}));
  const groups = chunk(all, 5);
  groups.forEach((g,i) => addLesson('3', {kind:'word', title:t.t+(groups.length>1?' '+(i+1):''), items:g}));
});
// p patterns
(D.patterns||[]).forEach((pt,pi) => {
  const fs = rows(pt.f);
  const ids = fs.map((f,j) => addItem({id:'pt-'+pi+'-'+j, type:'sent', en:pt.p.replace('___', f[0]), zh:pt.z.replace('___', f[1]), emoji:f[2],
    hint:pt.h.replace('___', f[3]||f[0]), say:pt.p.replace('___', f[0]), fill:f[0], fillZh:f[1]}));
  addLesson('p', {kind:'pat', title:pt.p.replace('___','＿＿'), pat:pt, items:ids.slice(0,3), drillIds:ids});
});
// 4 sentences
let sc=0;
D.sentences.forEach(t => {
  const all = rows(t.w).map(r => addItem({id:'s-'+(++sc), type:'sent', en:r[0], zh:r[1], emoji:r[2], hint:r[3], say:r[0]}));
  const groups = chunk(all, 4);
  groups.forEach((g,i) => addLesson('4', {kind:'sent', title:t.t+(groups.length>1?' '+(i+1):''), items:g}));
});
// 5 grammar
D.grammar.forEach((g,gi) => {
  const ids = rows(g.e).map((r,j) => addItem({id:'g-'+gi+'-'+j, type:'sent', en:r[0], zh:r[1], emoji:r[2], hint:'', say:r[0]}));
  const cn=(D.grammarCn||[])[gi]||{};
  addLesson('5', {kind:'gram', title:g.t, explain:g.x, quiz:g.q, cn:cn.cn||[], err:cn.err||[], items:ids});
});
// 6 dialogues
D.dialogues.forEach((d,di) => {
  const ids = rows(d.l).map((r,j) => addItem({id:'d-'+di+'-'+j, type:'line', spk:r[0], en:r[1], zh:r[2], emoji:r[0]==='A'?'🧑':'👩', hint:'', say:r[1]}));
  addLesson('6', {kind:'dlg', title:d.t, items:ids});
});
LESSONS.sort((a,b) => a.stage-b.stage || a.n-b.n);
LESSONS.forEach((l,i) => l.idx=i);
const byId = id => LESSONS.find(l => l.id===id);
/* 每一課的故事場景與「今天就能說」：見 genScene() */

/* ---------- 進度儲存 ---------- */
const KEY='eng-zero-v1';
const DEF = {done:{}, cards:{}, days:{}, streak:0, lastDay:'', reviewDay:'', ck:{last:'', streak:0, days:{}}, ckTask:null, dayLesson:'', s:{rate:0.8, voice:'', hint:true, hm:'py', auto:true, trate:0.75, tauto:true, tvoice:'', tpitch:1.1}};
let P;
try { P = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY)||'{}')); P.s = Object.assign({}, DEF.s, P.s||{}); P.ck = Object.assign({last:'', streak:0, days:{}}, P.ck||{}); P.bl = P.bl||{}; } catch(e){ P = JSON.parse(JSON.stringify(DEF)); }
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(P)); }catch(e){} }
function markStudy(){ const t=dayStr(); if(P.lastDay!==t){ P.streak = (P.lastDay===addDays(-1)) ? P.streak+1 : 1; P.lastDay=t; } save(); }
const INTERVAL = {1:1, 2:2, 3:4, 4:7, 5:14};
function cardable(id){ const it=ITEMS[id]; return it && it.type!=='line' && it.type!=='ex'; }
function learnCard(id){ if(cardable(id) && !P.cards[id]) P.cards[id]={b:1, due:addDays(1)}; }
function gradeCard(id, ok){ const c=P.cards[id]||{b:1}; c.b = ok ? Math.min(5,c.b+1) : 1; c.due = addDays(ok?INTERVAL[c.b]:1); P.cards[id]=c; save(); }
function dueIds(){ const t=dayStr(); return Object.keys(P.cards).filter(id => ITEMS[id] && P.cards[id].due<=t); }
const locked = l => false; /* 一條路線，依序學，不再上鎖 */
function nextLesson(){ const n=nextNode(); return n&&n.L||null; }
function learnOrder(){ const done=new Set(), out=[]; while(out.length<LESSONS.length){ const l=LESSONS.find(x=>!done.has(x.id) && (!x.req || done.has(x.req))); if(!l) break; done.add(l.id); out.push(l); } LESSONS.forEach(l=>{ if(!done.has(l.id)) out.push(l); }); return out; }
let lastAct = Date.now(), active=false;
['pointerdown','keydown'].forEach(e => document.addEventListener(e, () => { lastAct=Date.now(); }, {passive:true}));
setInterval(() => { if(active && !document.hidden && Date.now()-lastAct<90000){ const t=dayStr(); P.days[t]=(P.days[t]||0)+10; save(); } }, 10000);
const todayMin = () => Math.floor((P.days[dayStr()]||0)/60);

/* ---------- 語音 ---------- */
const synth = window.speechSynthesis;
let voices=[], zhVoices=[], curUtt=null;
const BAD = /Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Grandma|Grandpa|Rocko|Shelley|Eddy|Flo|Reed|Sandy/i;
const nl = l => String(l||'').replace(/_/g,'-'); /* Android 有時用 en_US 這種寫法 */
function loadVoices(){ if(!synth) return; const all=synth.getVoices(); voices = all.filter(v => /^en[-_]/i.test(v.lang) || v.lang==='en');
  zhVoices = all.filter(v => /^(zh|cmn)/i.test(v.lang) && !/yue|HK|MO/i.test(v.lang)).sort((a,b)=>zs(b)-zs(a)); }
/* 老師的中文聲音：台灣女聲優先 → 其他台灣聲音 → 大陸女聲 → 其他 */
const ZF = /Mei-?Jia|美佳|Hsiao ?Chen|曉臻|Hsiao ?Yu|曉雨|Yating|雅婷|Hanhan|涵涵|Ting-?Ting|婷婷|Xiao ?xiao|曉曉|Xiao ?yi|曉伊|Huihui|慧慧|Yaoyao|瑤瑤|Yu-?shu|語舒|Lili|莉莉|Shan-?Shan|珊珊|Lanlan|female|女|x-ctc|x-ssa/i;
const ZM = /Li-?Mu|李牧|Zhiwei|志偉|Yun ?Jhe|雲哲|Yun ?xi|Yun ?yang|Yun ?jian|Yun ?xia|Kangkang|康康|Han\b|male|男|x-ctd|x-cte|x-ctg/i;
const zTW = v => /TW|Hant/i.test(v.lang);
const zFem = v => ZF.test(v.name) && !/\bmale|男/i.test(v.name) ? 1 : (ZM.test(v.name) ? -1 : 0);
function zs(v){ let s=0; if(zTW(v)) s+=100; else if(/CN|Hans/i.test(v.lang)) s+=40; const g=zFem(v); if(g>0) s+=30; else if(g<0) s-=20;
  if(/Mei-?Jia|美佳/i.test(v.name)) s+=10; if(/Enhanced|Premium|Natural|增強|高音質/i.test(v.name)) s+=8; if(v.localService) s+=2; return s; }
function teacherVoice(){ if(!zhVoices.length) loadVoices(); if(P.s.tvoice){ const v=zhVoices.find(v=>v.voiceURI===P.s.tvoice); if(v) return v; } return zhVoices[0]||null; }
const zDesc = v => (zTW(v)?'台灣':'中國')+(zFem(v)>0?'女聲':zFem(v)<0?'男聲':'');
if(synth){ loadVoices(); if('onvoiceschanged' in synth) synth.onvoiceschanged = () => { loadVoices(); if(route().v==='settings') render(); }; }
function scoreVoice(v){ let s=0; if(/en[-_]US/i.test(v.lang)) s+=50; if(v.localService) s+=5; if(/en-us-x-|English United States/i.test(v.name)) s+=25; else if(/en[-_](GB|AU|CA|IE)/i.test(v.lang)) s+=20;
  if(/Samantha|Ava|Allison|Susan|Zoe|Nicky|Joelle|Evan|Nathan|Tom/i.test(v.name)) s+=30; if(/Google US English|Aria|Jenny|Guy|Natural/i.test(v.name)) s+=35;
  if(/Enhanced|Premium|Neural|Natural/i.test(v.name)) s+=15; if(BAD.test(v.name)) s-=100; return s; }
function mainVoice(){ if(!voices.length) loadVoices(); if(P.s.voice){ const v=voices.find(v=>v.voiceURI===P.s.voice); if(v) return v; } return voices.slice().sort((a,b)=>scoreVoice(b)-scoreVoice(a))[0]||null; }
function altVoice(){ const m=mainVoice(); const c=voices.filter(v=>v!==m && !BAD.test(v.name) && /en[-_]US/i.test(v.lang)).sort((a,b)=>scoreVoice(b)-scoreVoice(a)); return c[0]||null; }
function speak(text, o){ o=o||{}; if(!synth){ toast('這台裝置不支援語音 😢'); o.onend&&o.onend(); return; }
  const go = () => { const u=new SpeechSynthesisUtterance(text); u.lang='en-US'; const v=o.voice||mainVoice(); if(v){u.voice=v; u.lang=nl(v.lang);} u.rate=o.rate||P.s.rate; u.pitch=o.pitch||1;
    u.onend = () => { o.onend && o.onend(); }; u.onerror = () => { o.onend && o.onend(); }; curUtt=u; synth.speak(u); };
  if(synth.speaking || synth.pending){ synth.cancel(); setTimeout(go, 80); } else go(); }
function stopSpeak(){ TQ++; CHT++; if(synth) synth.cancel(); }
let CHT=0;
/* 老師說話：中文用中文聲音、英文用英文聲音，慢慢說 */
let TQ=0;
function speakT(text, slow, onend){ if(!synth){ onend&&onend(); return; } const my=++TQ; const rate=slow?Math.max(0.5,P.s.trate-0.2):P.s.trate;
  const clean=String(text).replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F\u200D→←＋]/gu,' ');
  const segs=clean.split(/([A-Za-z][A-Za-z'’\- ,.?!]*[A-Za-z.?!]|[A-Za-z])/).map(x=>x.trim()).filter(x=>x && /[A-Za-z\u4e00-\u9fff]/.test(x));
  let i=0; const zv=teacherVoice();
  const next=()=>{ if(my!==TQ) return; if(i>=segs.length){ onend&&onend(); return; } const t=segs[i++]; const en=/^[A-Za-z]/.test(t);
    const u=new SpeechSynthesisUtterance(t); if(en){ const v=mainVoice(); if(v){u.voice=v;} u.lang=v?nl(v.lang):'en-US'; u.rate=Math.min(rate, P.s.rate); } else { if(zv){u.voice=zv; u.lang=nl(zv.lang);} else u.lang='zh-TW'; u.rate=rate; u.pitch=P.s.tpitch||1.1; }
    u.onend=()=>setTimeout(next,150); u.onerror=()=>setTimeout(next,50); curUtt=u; synth.speak(u); };
  if(synth.speaking||synth.pending){ synth.cancel(); setTimeout(next,80); } else next(); }
function tbub(text, cls){ return '<div class="tbub '+(cls||'')+'"><div class="tav">👩‍🏫</div><div class="tb"><div class="tt">'+esc(text)+'</div><div class="tbtn"><button data-tsay="'+esc(text)+'">🔁 再講一次</button><button data-tsay="'+esc(text)+'" data-tslow="1">🐢 講慢一點</button></div></div></div>'; }
function autoT(lines){ if(!P.s.tauto) return; let i=0; const go=()=>{ if(i<lines.length) speakT(lines[i++], false, ()=>setTimeout(go,300)); }; setTimeout(go,250); }
const RECAP = L => { const ps=path(), k=ps.findIndex(n=>n.L===L); const pv=k>0?ps[k-1]:null; if(!pv) return '第一課耶！我們慢慢來喔 😊'; let t=pv.title; if(t.length>10) t=t.slice(0,9)+'…'; return '上次學了「'+t+'」喔 👍'; };
const PRAISE = ['你超棒的耶！今天又進步囉 🌟','老師好開心喔，你做完了！🎉','慢慢來就好，你一直在進步喔 🌱','好厲害喔！給你拍拍手 👏'];
const LINE_T = ['慢慢看喔，看懂就好啦 😊','這個蠻重要的喔 ⭐','我們跟中文比一比好不好 🀄','不用背啦，看懂就好 👍'];
let unlocked=false;
function unlock(){ if(unlocked||!synth) return; unlocked=true; try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; synth.speak(u); }catch(e){} loadVoices(); }
document.addEventListener('touchend', unlock, {passive:true}); document.addEventListener('click', unlock);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = s => s.toLowerCase().replace(/[^a-z0-9' ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){ const m=[]; for(let i=0;i<=a.length;i++){m[i]=[i];} for(let j=1;j<=b.length;j++) m[0][j]=j; for(let i=1;i<=a.length;i++) for(let j=1;j<=b.length;j++) m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return m[a.length][b.length]; }
function similar(target, heard){ const t=norm(target), h=norm(heard); if(!t||!h) return 0; const tw=t.split(' ');
  if(tw.length===1) return Math.max(...h.split(' ').concat([h]).map(x => 1-lev(t,x)/Math.max(t.length,x.length)));
  const hw=new Set(h.split(' ')); return tw.filter(w=>hw.has(w)).length/tw.length; }
function repeatAfterMe(it, box){
  const target = it.say;
  if(!SR){ // 沒有語音辨識：先播放，再請使用者自己唸
    box.innerHTML='<div class="rec">👂 先聽…</div>';
    speak(target, {onend: () => { box.innerHTML='<div class="rec big">🗣️ 換你唸唸看！<br><small>大聲唸一次，唸完按「下一個」</small></div>'; }});
    return; }
  stopSpeak();
  let rec; try { rec = new SR(); } catch(e){ box.innerHTML='<div class="rec">🗣️ 大聲跟著唸一次就好 😊</div>'; return; }
  rec.lang='en-US'; rec.interimResults=false; rec.maxAlternatives=3;
  box.innerHTML='<div class="rec on">🎤 請說：<b>'+esc(it.type==='letter'?it.U:it.en)+'</b></div>';
  let got=false;
  rec.onresult = e => { got=true; const alts=[...e.results[0]].map(a=>a.transcript); const best=Math.max(...alts.map(a=>similar(target,a)));
    const heard=alts[0]||''; if(it.type==='letter' || best>=0.6) box.innerHTML='<div class="rec ok">🎉 唸得很棒耶！<br><small>我聽到：'+esc(heard)+'</small></div>';
    else box.innerHTML='<div class="rec">😊 我聽到「'+esc(heard)+'」<br><small>很接近了喔！我們再來一次就更棒了</small></div>'; };
  rec.onerror = () => { if(!got) box.innerHTML='<div class="rec">🙂 沒聽清楚，沒關係啦！<br><small>大聲唸一次，然後按「下一個」</small></div>'; got=true; };
  rec.onend = () => { if(!got) box.innerHTML='<div class="rec">🙂 沒聽到聲音，沒關係啦！<br><small>可以再按一次 🎤，或直接下一個</small></div>'; };
  try{ rec.start(); }catch(e){ box.innerHTML='<div class="rec">🗣️ 大聲跟著唸一次就好 😊</div>'; }
}

/* ---------- 小工具 ---------- */
function toast(msg){ let t=document.getElementById('toast'); if(!t){ t=document.createElement('div'); t.id='toast'; document.body.appendChild(t);} t.textContent=msg; t.className='show'; clearTimeout(t._h); t._h=setTimeout(()=>t.className='',1800); }
function hl(word, focus){ if(!focus) return esc(word);
  if(focus.includes('_e')){ const v=focus.replace('_e',''); const m=word.match(new RegExp('^(.*?)('+v+')([^aeiou]+)(e)$','i')); if(m) return esc(m[1])+'<b class="hl">'+esc(m[2])+'</b>'+esc(m[3])+'<b class="hl">'+esc(m[4])+'</b>'; return esc(word); }
  const m = word.match(new RegExp(focus,'i')); if(!m) return esc(word); const i=m.index; return esc(word.slice(0,i))+'<b class="hl">'+esc(m[0])+'</b>'+esc(word.slice(i+m[0].length)); }
const PYM = window.PY || {};
const toPy = h => String(h||'').trim().split(/\s+/).map(t => PYM[t] || t).join(' ');
function hintHTML(h, label){ if(!h || P.s.hm==='off') return ''; const py=toPy(h), m=P.s.hm;
  let o=''; if(m==='py'||m==='both') o+='<div class="hint py">'+(label||'拼音')+'：'+esc(py)+'</div>'; if(m==='xy'||m==='both') o+='<div class="hint">'+(label?label+'（諧音）':'諧音')+'：'+esc(h)+'</div>'; return o; }
function pyBox(o){ if(!o || !o.py) return ''; return '<div class="card pybox'+(o.nocn?' nocn':'')+'">'+(o.nocn?'<div class="nocn-tag">❗ 中文沒有這個音，要特別練習</div>':'')+
  '<div><b>🅿️ 拼音對照：</b>'+esc(o.py)+'</div><div><b>👄 嘴型：</b>'+esc(o.mouth)+'</div><div class="warn"><b>⚠️ 小心這裡：</b>'+esc(o.err)+'</div></div>'; }
function speakBtns(text, cls){ return '<div class="sbtns '+(cls||'')+'"><button class="btn sound" data-say="'+esc(text)+'">🔊 聽</button><button class="btn sound slow" data-say="'+esc(text)+'" data-rate="0.55">🐢 慢慢聽</button></div>'; }
app.addEventListener('click', e => { const bka=e.target.closest('a[href="#/blocks"]'); if(bka){ unlock(); acx(); } const cp=e.target.closest('[data-chplay]'); if(cp){ e.preventDefault(); unlock(); acx(); playChant(+cp.dataset.chplay, cp.closest('.chant2')); return; } if(e.target.closest('[data-chstop2]')){ stopSpeak(); app.querySelectorAll('.ck.on').forEach(x=>x.classList.remove('on')); return; } const tb=e.target.closest('[data-tsay]'); if(tb){ e.preventDefault(); speakT(tb.dataset.tsay, !!tb.dataset.tslow); return; } const b=e.target.closest('[data-say]'); if(b){ e.preventDefault(); speak(b.dataset.say, {rate: b.dataset.rate?parseFloat(b.dataset.rate):undefined}); } });

/* ---------- 路由 ---------- */
function route(){ const h=(location.hash||'#/home').slice(2).split('/'); return {v:h[0]||'home', a:h[1]}; }
function go(h){ if(location.hash==='#/'+h) render(); else location.hash='#/'+h; }
window.addEventListener('hashchange', render);
function nav(cur){ const tabs=[['home','🏠','首頁'],['course','📚','課程'],['settings','⚙️','設定']];
  return '<nav class="tabs">'+tabs.map(t=>'<a href="#/'+t[0]+'" class="'+(cur===t[0]?'on':'')+'"><span>'+t[1]+'</span>'+t[2]+'</a>').join('')+'</nav>'; }
function page(cur, html){ active=false; FLOW=false; stopSpeak(); app.innerHTML='<main class="page">'+html+'</main>'+nav(cur); window.scrollTo(0,0); }
function render(){ const r=route();
  if(r.v==='lesson') return startLesson(byId(r.a));
  if(r.v==='under') return (r.a?startUnit(r.a):viewUnder());
  if(r.v==='splitter') return viewSplitter(r.a);
  if(r.v==='review') return startReview(r.a==='free');
  if(r.v==='checkin') return startCheckin();
  if(r.v==='blend') return (r.a!=null && r.a!=='') ? startBlend(r.a) : viewCourse();
  if(r.v==='blocks') return viewBlocks();
  ({home:viewHome, course:viewCourse, settings:viewSettings}[r.v]||viewHome)(r.a); }

/* ---------- 首頁 ---------- */
function todayState(){ const t=dayStr(), due=dueIds().length; return {t, due, rv:due>0 && P.reviewDay!==t, nl:(P.dayLesson!==t) ? nextNode() : null, ck:ckAvailable() && P.ck.last!==t}; }
function viewHome(){
  const S=todayState(), t=S.t, nn=nextNode(), ps=path(), doneN=ps.filter(nodeDone).length;
  const h=new Date().getHours(); const greet = h<11?'早安 ☀️':h<18?'午安 🌤️':'晚安 🌙';
  const todo = S.rv||S.nl||S.ck;
  const row=(ok,icon,txt)=>`<div class="trow ${ok?'ok':''}"><span>${ok?'✅':icon}</span><b>${txt}</b></div>`;
  const rows = [
    row(!(S.due>0 && P.reviewDay!==t), '🃏', S.due>0 && P.reviewDay!==t ? '複習 '+Math.min(S.due,15)+' 張卡片' : '今天不用複習 👍'),
    row(P.dayLesson===t || !nn, '📘', P.dayLesson===t ? '今天的新課完成了' : nn ? '新課：'+esc(nn.title) : '全部課程都學完了'),
    ckAvailable() ? row(P.ck.last===t, '✍️', '每日背誦打卡') : '' ].join('');
  const btn = todo ? '▶ 開始今天的學習' : nn ? '➕ 再多學一課' : '🃏 隨便複習 10 張';
  page('home', `
  <h1 class="greet">${greet}</h1>
  <p class="lead">${nn?'今天小美要「'+esc(D.story[chapOf(nn)].t)+'」'+D.story[chapOf(nn)].icon+'，一起去吧！':'小美的故事都走完了 🎉'}</p>
  <p class="small">${P.streak?'🔥 已經連續學習 <b>'+P.streak+'</b> 天':'🌱 今天是第一天，一起加油喔！'}</p>
  <button class="btn primary huge mainbtn" id="goToday">${btn}</button>
  <button class="btn soft huge blockbtn" id="goBlocks">🧱 看懂怎麼拼、怎麼讀</button>
  <div class="card today"><h3>今天的學習</h3>${rows}
  </div>${miniMap()}`);
  document.getElementById('goToday').onclick = () => { unlock(); acx(); if(todo) flowNext(); else if(nn){ FLOW=false; goNode(nn); } else go('review/free'); };
  document.getElementById('goBlocks').onclick = () => { unlock(); acx(); go('blocks'); };
}
let FLOW=false;
/* 每天的流程：複習 → 一課新課 → 打卡 → 今天完成 */
function flowNext(){ FLOW=true; const S=todayState(); if(S.rv) return go('review'); if(S.nl) return goNode(S.nl); if(S.ck) return go('checkin'); FLOW=false; doneToday(); }
function doneToday(){ const nn=nextNode(); const m='今天的都完成了，好棒喔 🎉';
  page('home', `<div class="center intro"><div class="emoji-big bounce">🏆</div><h1>今天完成了！</h1>${tbub(m,'happy')}
   <p class="lead">🔥 連續學習 ${P.streak||0} 天<br>明天再來，記得更牢喔 😊</p>
   <button class="btn primary huge" id="hm">🏠 回首頁</button>${nn?`<a class="more" href="#/${nodeHref(nn)}">想多學一點？再學一課 ›</a>`:''}</div>`);
  speakT(m); sfx('win'); confetti(30); document.getElementById('hm').onclick=()=>go('home'); }
/* 完成畫面的按鈕：在每日流程裡就「下一步」，不然就回首頁 */
function endBtns(extra){ return `<button class="btn primary huge" id="nxf">${FLOW?'▶ 下一步':'🏠 回首頁'}</button>${extra||''}`; }
function bindEnd(){ document.getElementById('nxf').onclick=()=>{ if(FLOW) flowNext(); else go('home'); }; }
function vidLink(sec){ const k={'1':'letters','b':'blend','2':'phonics','p':'sentences','4':'sentences'}[sec]; const h=k?vidHTML(k):''; return h?`<details class="vidbox"><summary>📺 看影片</summary>${h}</details>`:''; }

/* ---------- 每日背誦打卡 ---------- */
function ckAvailable(){ return Object.keys(P.cards).filter(id=>ITEMS[id] && ITEMS[id].type==='word').length>=3; }
function ckTask(){ const t=dayStr(); if(P.ckTask && P.ckTask.day===t && P.ckTask.ids.every(id=>ITEMS[id])) return P.ckTask;
  const pick=(f,n)=>shuffle(Object.keys(P.cards).filter(id=>ITEMS[id] && f(ITEMS[id]))).sort((a,b)=>P.cards[a].b-P.cards[b].b).slice(0,n);
  const w=pick(it=>it.type==='word', 5); let st=pick(it=>it.type==='sent' && it.en.split(' ').length<=6, 1);
  P.ckTask={day:t, ids:w.concat(st)}; save(); return P.ckTask; }
let CK=null;
function startCheckin(){
  if(!ckAvailable()){ page('home', `<div class="center intro"><div class="emoji-big">🌱</div><h1>還不能打卡</h1><p class="lead">再學幾課，有單字了就可以打卡囉 😊</p><button class="btn primary huge" onclick="location.hash='#/home'">回首頁</button></div>`); return; }
  active=true; const T=ckTask(); CK={ids:T.ids.slice(), q:[], i:0, tries:0};
  const its=CK.ids.map(id=>ITEMS[id]); const nw=its.filter(x=>x.type==='word').length, ns=its.length-nw;
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit">✕</button><div class="bar"><i style="width:5%"></i></div></div>
   <h1>✅ 每日背誦打卡</h1><p class="lead">今天背 <b>${nw} 個單字${ns?' ＋ '+ns+' 句':''}</b>。<br>先聽、先唸幾次，背好了再測驗。全部答對就打卡成功！</p>
   <button class="btn sound" id="playall">🔊 全部播一次</button>
   ${its.map(it=>`<div class="card ckrow" data-say="${esc(it.say)}"><span class="emoji-mid">${it.emoji}</span><div><div class="en-mid">${esc(it.en)}</div>${hintHTML(it.hint)}<div class="zh">${esc(it.zh)}</div></div><span class="play">🔊</span></div>`).join('')}
   <div class="actions"><button class="btn primary" id="nx">我背好了，開始測驗 ▶</button></div></main>`;
  document.getElementById('quit').onclick=()=>{ stopSpeak(); CK=null; FLOW=false; go('home'); };
  document.getElementById('playall').onclick=()=>{ let i=0; const step=()=>{ if(!CK||CK.q.length||i>=its.length) return; speak(its[i].say,{onend:()=>{ i++; setTimeout(step,600); }}); }; step(); };
  document.getElementById('nx').onclick=()=>{ stopSpeak(); CK.q=shuffle(CK.ids); CK.i=0; ckQ(); };
}
function ckQ(){
  if(CK.i>=CK.q.length) return ckDone();
  const it=ITEMS[CK.q[CK.i]]; CK.tries=0; const sent=it.type==='sent';
  const pct=Math.round(10+CK.i/CK.q.length*90);
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>
   <p class="small center">背誦測驗 ${CK.i+1} / ${CK.q.length}</p>
   <div class="card flash"><div class="emoji-big">${it.emoji}</div><div class="zh big">${esc(it.zh)}</div><p class="small">${sent?'把英文句子排出來，或直接說出來 🗣️':'用英文打出來，或直接說出來 🗣️'}</p></div>
   ${sent ? `<div class="built" id="built"></div><div class="tiles">${shuffle(it.en.split(' ').map((w,i)=>({w,i}))).map((o,k)=>`<button class="tile wtile" data-w="${esc(o.w)}">${esc(o.w)}</button>`).join('')}</div><div class="row-c"><button class="btn tiny" id="undo">↩ 退回</button></div>`
     : `<input id="ans" class="ans" type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="在這裡打英文"><button class="btn primary" id="ok">✔ 確定</button>`}
   <div class="row-c">${SR?'<button class="btn soft" id="say">🎤 說說看</button>':''}<button class="btn soft" id="hintb">💡 提示</button><button class="btn soft" id="show">👀 看答案</button></div>
   <div id="fb"></div></main>`;
  document.getElementById('quit').onclick=()=>{ stopSpeak(); CK=null; FLOW=false; go('home'); };
  const fb=document.getElementById('fb');
  const pass=()=>{ sfx('ok'); confetti(10); fb.innerHTML='<div class="fb ok">'+rnd(D.cheers)+'<br><b>'+esc(it.en)+'</b></div>'; speak(it.say); gradeCard(it.id, CK.tries===0); CK.i++; setTimeout(()=>{ if(CK) ckQ(); }, 1500); };
  const miss=msg=>{ CK.tries++; fb.innerHTML='<div class="fb soft">'+(msg||rnd(D.soft))+'</div>'; };
  document.getElementById('show').onclick=()=>{ CK.tries++; fb.innerHTML='<div class="fb soft">答案是：<b>'+esc(it.en)+'</b><br><small>記住了嗎？等一下會再考一次喔 😊</small></div><button class="btn primary" id="cont">我記住了 ▶</button>'; speak(it.say);
    document.getElementById('cont').onclick=()=>{ CK.q.push(it.id); CK.i++; ckQ(); }; };
  if(SR) document.getElementById('say').onclick=()=>{ stopSpeak(); let rec; try{ rec=new SR(); }catch(e){ return; } rec.lang='en-US'; rec.maxAlternatives=3; fb.innerHTML='<div class="rec on">🎤 請說英文…</div>'; let got=false;
    rec.onresult=e=>{ got=true; const alts=[...e.results[0]].map(a=>a.transcript); const best=Math.max(...alts.map(a=>similar(it.en,a))); if(best>=(sent?0.6:0.7)) pass(); else miss('我聽到「'+esc(alts[0]||'')+'」，再試一次，或用打字 😊'); };
    rec.onerror=()=>{ if(!got){ got=true; miss('沒聽清楚，沒關係啦！再說一次，或用打字 😊'); } }; rec.onend=()=>{ if(!got) miss('沒聽到聲音，再試一次 😊'); };
    try{ rec.start(); }catch(e){ miss('麥克風無法使用，請用打字 😊'); } };
  if(sent){
    const tb=[...app.querySelectorAll('.tile')], built=document.getElementById('built'); let cur=[];
    const draw=()=>built.innerHTML=cur.map(t=>'<span>'+esc(t.dataset.w)+'</span>').join(' ');
    tb.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; t.classList.add('used'); cur.push(t); draw();
      if(cur.length===tb.length){ if(cur.map(t=>t.dataset.w).join(' ')===it.en) pass(); else { miss('順序還不太對，再排一次 😊'); setTimeout(()=>{ cur.forEach(t=>t.classList.remove('used')); cur=[]; draw(); }, 900); } } });
    document.getElementById('undo').onclick=()=>{ const t=cur.pop(); if(t) t.classList.remove('used'); draw(); };
    document.getElementById('hintb').onclick=()=>{ const w=it.en.split(' ')[cur.length]; const t=tb.find(x=>!x.classList.contains('used')&&x.dataset.w===w); if(t && cur.map(x=>x.dataset.w).join(' ')===it.en.split(' ').slice(0,cur.length).join(' ')) t.click(); else { cur.forEach(t=>t.classList.remove('used')); cur=[]; draw(); } };
  } else {
    const inp=document.getElementById('ans'); let hintN=0;
    const check=()=>{ const v=norm(inp.value), tg=norm(it.en); if(!v) return; if(v===tg) pass(); else if(tg.length>=5 && lev(v,tg)<=1){ fb.innerHTML=''; pass(); fb.insertAdjacentHTML('afterbegin','<small>差一個字母，算你過！</small>'); } else miss(); };
    document.getElementById('ok').onclick=check; inp.addEventListener('keydown', e=>{ if(e.key==='Enter') check(); });
    document.getElementById('hintb').onclick=()=>{ hintN=Math.min(it.en.length, hintN+1); CK.tries++; inp.value=it.en.slice(0,hintN); inp.focus(); speak(it.say); };
  }
}
function ckDone(){
  const t=dayStr(); if(P.ck.last!==t){ P.ck.streak = (P.ck.last===addDays(-1)) ? P.ck.streak+1 : 1; P.ck.last=t; P.ck.days[t]=true; }
  markStudy(); save(); CK=null; const chain=FLOW; setTimeout(()=>{ sfx('win'); confetti(28); },200);
  app.innerHTML=`<main class="page run"><div class="center intro"><div class="emoji-big bounce">🏅</div><h1>今日打卡成功！</h1><div class="stars">✅ 連續打卡 ${P.ck.streak} 天</div>
   <p class="lead">${P.ck.streak>=7?'一整個星期都沒斷，太厲害了！🌟':P.ck.streak>=3?'連續好幾天了，習慣正在養成 💪':'好的開始！明天再來打卡 😊'}</p>
   ${endBtns()}</div></main>`; FLOW=chain; bindEnd();
}

/* ---------- 課程：一條路線 ---------- */
function viewCourse(){
  const ps=path(), nn=nextNode(), cur=nn?chapOf(nn):D.story.length-1;
  page('course', `<h1>🗺️ 小美的故事地圖</h1><p class="lead">跟著小美，一章一章往前走 😊</p>${(()=>{ const us=ps.filter(n=>n.U), d=us.filter(nodeDone).length; return `<a class="ucta blocks" href="#/blocks"><span>🧱</span><b>拼字積木</b><small>看字母怎麼連成一個字、怎麼讀</small></a><a class="ucta" href="#/under"><span>🧠</span><b>怎麼看懂英文</b><small>${d} / ${us.length} 課・學會拆開一句英文</small></a><a class="ucta tool" href="#/splitter"><span>🔧</span><b>拆句子小工具</b><small>選一句，看它怎麼拆</small></a>`; })()}<div class="map">${D.story.map((ch,c)=>{
    const ns=ps.filter(n=>chapOf(n)===c), d=ns.filter(nodeDone).length, st=(d===ns.length)?'ok':c===cur?'cur':'';
    return `<details class="stop ${st} ${c%2?'r':'l'}" ${c===cur?'open':''}><summary><span class="pin">${ch.icon}${c===cur?'<em class="me">👧</em>':''}</span><span class="st-t"><b>第 ${c+1} 章・${esc(ch.t)}</b><small>${d} / ${ns.length} 課</small><i class="mbar"><i style="width:${Math.round(d/ns.length*100)}%"></i></i></span></summary>
    ${ns.map(n=>{ const ok=nodeDone(n), sec=SECS.find(x=>x[0]===n.sec); return `<a class="lrow ${ok?'ok':''} ${n===nn?'nextup':''}" href="#/${nodeHref(n)}"><span class="ln">${ok?'✅':n.i+1}</span><span class="lt">${sec[2]} ${esc(n.title)}</span>${n===nn?'<em>下一課</em>':''}</a>`; }).join('')}</details>`; }).join('')}</div>`);
  const c=app.querySelector('.lrow.nextup'); if(c) setTimeout(()=>c.scrollIntoView({block:'nearest'}),60);
}

/* ---------- 課程進行 ---------- */
let R=null;
function startLesson(L){
  if(!L){ return go('home'); }
  if(locked(L)){ const rq=byId(L.req); page('course', `<div class="center intro"><div class="emoji-big">🔒</div><h1>這一課還沒打開</h1><p class="lead">先完成「${esc(rq.title)}」，這一課就會自動解鎖。<br>一步一步來，學得最穩 😊</p><button class="btn primary huge" onclick="location.hash='#/home'">回首頁</button></div>`); return; }
  stopSpeak(); active=true;
  const steps=[{k:'intro'}];
  if(L.kind==='dlg'){ steps.push({k:'dlg'}); }
  else { if(L.kind==='gram'||L.kind==='prin'){ const T=(L.kind==='gram'?D.teachG:D.teachP)||[]; const t=T[L.n-1];
      if(t){ steps.push({k:(t.s&&t.s.length)?'story':'pic', t}); steps.push({k:'try', t}); } /* 故事「或」圖片，再試一題 */
      steps.push({k:'explain'}); }
    if(L.kind==='pat') steps.push({k:'patIntro'});
    let ids=L.items; if(L.kind==='phon' && (D.combo||[])[L.n-1]){ steps.push({k:'combo'}); const ex=comboEx(L); ids=L.items.filter(id=>!ex.includes(id)); }
    ids.forEach(id=>steps.push({k:'learn', id})); if(L.kind==='pat') steps.push({k:'drill'}); if(L.kind==='letter') steps.push({k:'chant'}); }
  buildQuiz(L).forEach(q=>steps.push(q));
  steps.push({k:'say'}); steps.push({k:'done'});
  R={L, steps, i:0, right:0, total:0, requeued:new Set()};
  showStep();
}
function poolFor(L, type){ return Object.values(ITEMS).filter(it => it.type===type && (L.stage<2 ? it.id.startsWith(type==='letter'?'let':'w-') : true)); }
function opts(correct, others, n){ const o=[correct]; shuffle(others).forEach(x=>{ if(o.length<n && !o.some(y=>y.en.toLowerCase()===x.en.toLowerCase()||y.zh===x.zh)) o.push(x); }); return shuffle(o); }
function buildQuiz(L){
  const its=L.items.map(id=>ITEMS[id]); const qs=[];
  if(L.kind==='letter'){
    const pool=poolFor(L,'letter');
    its.forEach(it=>qs.push({k:'q', t:'listenLetter', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
    shuffle(its).forEach(it=>qs.push({k:'q', t:'letterWord', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
  } else if(L.kind==='word'||L.kind==='phon'){
    const pool=poolFor(L,'word');
    its.forEach(it=>qs.push({k:'q', t:'listen', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
    shuffle(its).slice(0,3).forEach(it=>qs.push({k:'q', t:'zh', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
    shuffle(its).filter(it=>/^[a-z]{2,6}$/i.test(it.en)).slice(0,2).forEach(it=>qs.push({k:'q', t:'spell', it}));
  } else if(L.kind==='prin'){
    L.drills.forEach(d=>qs.push({k:'q', t:d.b?'build':'orderc', d}));
  } else if(L.kind==='pat'){
    const di=L.drillIds.map(id=>ITEMS[id]);
    shuffle(di).slice(0,3).forEach(it=>qs.push({k:'q', t:'zh', it, o:opts(it, di.filter(x=>x!==it), 3)}));
    shuffle(di).filter(it=>it.en.split(' ').length<=7).slice(0,2).forEach(it=>qs.push({k:'q', t:'order', it}));
  } else if(L.kind==='gram'){
    L.quiz.forEach(q=>qs.push({k:'q', t:'fill', q:q[0], o:q[1].split('|'), a:q[2]}));
    L.err.slice(0,1).forEach(e=>{ const o=shuffle([e[0],e[1]]); qs.push({k:'q', t:'fill', q:'哪一句是對的？', o, a:o.indexOf(e[1]), note:e[2]}); });
    const pool=Object.values(ITEMS).filter(x=>x.type==='sent');
    shuffle(its).slice(0,1).forEach(it=>qs.push({k:'q', t:'meaning', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
  } else { // sent / dlg
    const pool=Object.values(ITEMS).filter(x=>x.type===(L.kind==='dlg'?'line':'sent'));
    const sel = L.kind==='dlg' ? shuffle(its).slice(0,4) : its;
    sel.forEach(it=>qs.push({k:'q', t:'meaning', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}));
    shuffle(sel).forEach(it=>{ const w=it.en.split(' '); if(w.length>=2 && w.length<=6) qs.push({k:'q', t:'order', it}); else qs.push({k:'q', t:'zh', it, o:opts(it, its.filter(x=>x!==it).concat(pool), 3)}); });
  }
  return qs;
}
function frame(inner, opt){ opt=opt||{}; const pct=Math.round(R.i/(R.steps.length-1)*100);
  app.innerHTML = `<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>${inner}</main>`;
  document.getElementById('quit').onclick = () => { stopSpeak(); if(R && R.steps[R.i].k!=='done' && R.i>1 && !confirm('要先休息嗎？這一課的進度不會儲存喔。')) return; R=null; FLOW=false; go('home'); };
  window.scrollTo(0,0); }
function nextStep(){ stopSpeak(); R.i++; showStep(); }
function showStep(){
  const s=R.steps[R.i], L=R.L;
  if(s.k==='intro'){
    const n=path().find(x=>x.L===L), b1=RECAP(L);
    frame(`${sceneHTML(n)}${tbub(b1)}<p class="small center">第 ${n.i+1} / ${path().length} 課・${esc(L.title)}</p><button class="btn primary huge" id="nx">開始學 ▶</button>`);
    const play=bindScene(n); document.getElementById('nx').onclick = () => { unlock(); acx(); nextStep(); };
    if(P.s.tauto) speakT(b1, false, ()=>{ if(P.s.auto && R && R.steps[R.i]===s) setTimeout(play,300); }); else if(P.s.auto) play();
  }
  else if(s.k==='say'){ const n=path().find(x=>x.L===L);
    frame(sayHTML(n)+'<div class="actions"><button class="btn primary" id="nx">我會說了 ▶</button></div>');
    autoT(['這兩句今天就能用喔']); document.getElementById('nx').onclick=()=>{ sceneOf(n).s.say.forEach(p=>learnCard(p.id)); nextStep(); };
  }
  else if(s.k==='explain'){ const pr=L.kind==='prin', lines = pr ? L.explain : L.explain.split('\n'); const b='重點在這裡，看懂就好喔 😊';
    frame(`<h1>${pr?'🧠':'📐'} ${esc(L.title)}</h1>${tbub(b)}<div class="card explain ${pr?'prin':''}">${lines.map(x=>'<p>'+(pr?colorize(x):esc(x))+'</p>').join('')}</div>${pr?legend(L):''}
      ${(L.cn||[]).length?'<div class="card cmp"><h3>🀄 中文這樣說 → 🔤 英文要這樣說</h3>'+L.cn.map(c=>'<div class="cmp-row"><div class="cz">'+esc(c[0])+'</div><div class="arr">→</div><div class="ce" data-say="'+esc(c[1].replace(/（.*?）/g,''))+'">'+esc(c[1])+' 🔊</div></div>').join('')+'</div>':''}
      ${(L.err||[]).length?'<div class="card errbox"><h3>🤗 容易搞混的地方</h3>'+L.err.map(e=>'<div class="err-row"><div class="bad">🤔 容易說成：'+esc(e[0])+'</div><div class="good" data-say="'+esc(e[1])+'">😊 要這樣說：'+esc(e[1])+' 🔊</div><small>'+esc(e[2])+'</small></div>').join('')+'</div>':''}
      <div class="actions"><button class="btn primary" id="nx">懂了 ▶</button></div>`);
    autoT([b]); document.getElementById('nx').onclick=nextStep;
  }
  else if(s.k==='combo'){ /* 字母組合：怎麼唸 → 為什麼 → 三個常見的字 */
    const c=D.combo[L.n-1], ex=comboEx(L).map(id=>ITEMS[id]), lines=c.s.concat(c.y), ny=c.s.length; let shown=1, exOn=false;
    const bub=i=>(i===ny?'<p class="whyh">🤔 為什麼？</p>':'')+tbub(lines[i]);
    frame(`<p class="small center">🔤 字母組合</p><h1 class="center">${esc(L.title)}</h1><div id="bubs">${bub(0)}</div><div id="exs"></div><div class="actions"><button class="btn primary" id="nx">老師再說 ▶</button></div>`);
    autoT([lines[0]]); const nx=document.getElementById('nx');
    nx.onclick=()=>{ if(shown<lines.length){ document.getElementById('bubs').insertAdjacentHTML('beforeend', bub(shown)); autoT([lines[shown]]); shown++; if(shown>=lines.length) nx.textContent='看三個例字 ▶'; window.scrollTo(0,document.body.scrollHeight); }
      else if(!exOn){ exOn=true; const t='我們來看三個常見的字喔';
        document.getElementById('exs').innerHTML=tbub(t)+`<div class="exs">${ex.map(it=>`<div class="card ex" data-say="${esc(it.say)}"><span class="emoji-mid">${it.emoji}</span><div><div class="en-mid">${hl(it.en,L.focus)}</div>${hintHTML(it.hint)}<div class="zh">${esc(it.zh)}</div></div><span class="play">🔊</span></div>`).join('')}</div>
          ${L.py?'<div class="card mini pyline">🅿️ '+esc(L.py)+(L.nocn?' <b class="nocn-mini">❗中文沒有</b>':'')+(L.err?'<br><small>⚠️ '+esc(String(L.err).replace(/^⚠️\s*/,''))+'</small>':'')+'</div>':''}`;
        const kj=(D.koujue||[])[L.n-1]; document.getElementById('exs').insertAdjacentHTML('beforeend', (kj?chantBox(kjChant(kj),'🎵 口訣：'+kj):'')+chantBox(phonChant(L,ex),'🎶 唱一唱'));
        nx.textContent='我懂了 ▶'; window.scrollTo(0,document.body.scrollHeight);
        speakT(t, false, ()=>{ let i=0; const g=()=>{ if(i<ex.length && R && R.steps[R.i]===s) speak(ex[i++].say,{onend:()=>setTimeout(g,500)}); }; g(); }); }
      else { ex.forEach(it=>learnCard(it.id)); nextStep(); } };
  }
  else if(s.k==='story'){ const lines=s.t.s; let shown=1;
    frame(`<p class="small center">📖 先聽老師講個小故事</p><div id="bubs">${tbub(lines[0])}</div><div class="actions"><button class="btn primary" id="nx">${lines.length>1?'下一句 ▶':'我懂了 ▶'}</button></div>`);
    autoT([lines[0]]);
    document.getElementById('nx').onclick=()=>{ if(shown<lines.length){ document.getElementById('bubs').insertAdjacentHTML('beforeend', tbub(lines[shown])); autoT([lines[shown]]); shown++; if(shown>=lines.length) document.getElementById('nx').textContent='我懂了 ▶'; window.scrollTo(0,document.body.scrollHeight); } else nextStep(); };
  }
  else if(s.k==='pic'){ const b='我們來看圖記一記喔 👀';
    frame(`<p class="small center">🖼️ 看圖片</p>${tbub(b)}<div class="card pic center"><div class="pic-big">${esc(s.t.p[0])}</div><div class="zh big">${esc(s.t.p[1])}</div></div><div class="actions"><button class="btn primary" id="nx">記住了 ▶</button></div>`);
    autoT([b, s.t.p[1]]); document.getElementById('nx').onclick=nextStep;
  }
  else if(s.k==='try'){ const b='換你來試試看囉 ✋'; const o=s.t.t[1].split('|');
    frame(`<p class="small center">✋ 試試看</p>${tbub(b)}<div class="q"><h2>${esc(s.t.t[0])}</h2><div class="opts">${o.map((x,i)=>`<button class="opt big" data-i="${i}">${esc(x)}</button>`).join('')}</div><div id="fb"></div></div>`);
    autoT([b]);
    app.querySelectorAll('.opt').forEach(btn=>btn.onclick=()=>{ const ok=+btn.dataset.i===s.t.t[2]; const fb=document.getElementById('fb');
      if(ok){ app.querySelectorAll('.opt').forEach(x=>x.disabled=true); btn.classList.add('right'); const m=rnd(D.cheers); fb.innerHTML=tbub(m,'happy')+'<button class="btn primary" id="cont">繼續 ▶</button>'; speakT(m.replace(/[!！]/g,'')); document.getElementById('cont').onclick=nextStep; }
      else { btn.classList.add('soft-miss'); btn.disabled=true; fb.innerHTML=tbub('差一點點耶，我們再來一次喔 😊'); speakT('差一點點耶，我們再來一次喔'); } });
  }
  else if(s.k==='line'){ const b=LINE_T[s.j%LINE_T.length];
    frame(`<p class="small center">重點 ${s.j+1} / ${s.of}</p>${tbub(b)}<div class="card explain prin one">${colorize(s.x)}</div>${L.kind==='prin'?legend({explain:[s.x],items:[]}):''}<div class="actions"><button class="btn primary" id="nx">${s.j+1<s.of?'下一個重點 ▶':'懂了 ▶'}</button></div>`);
    autoT([b]); document.getElementById('nx').onclick=nextStep;
  }
  else if(s.k==='cn'){ const b='中文跟英文，我們比一比喔 🀄';
    frame(`${tbub(b)}<div class="card cmp"><h3>🀄 中文這樣說 → 🔤 英文要這樣說</h3>${L.cn.map(c=>'<div class="cmp-row"><div class="cz">'+esc(c[0])+'</div><div class="arr">→</div><div class="ce" data-say="'+esc(c[1].replace(/（.*?）/g,''))+'">'+esc(c[1])+' 🔊</div></div>').join('')}</div><div class="actions"><button class="btn primary" id="nx">懂了 ▶</button></div>`);
    autoT([b]); document.getElementById('nx').onclick=nextStep;
  }
  else if(s.k==='err'){ const b='這裡大家蠻常搞混的啦 🤗';
    frame(`${tbub(b)}<div class="card errbox"><h3>🤗 容易搞混的地方</h3>${L.err.map(e=>'<div class="err-row"><div class="bad">🤔 容易說成：'+esc(e[0])+'</div><div class="good" data-say="'+esc(e[1])+'">😊 要這樣說：'+esc(e[1])+' 🔊</div><small>'+esc(e[2])+'</small></div>').join('')}</div><div class="actions"><button class="btn primary" id="nx">懂了，聽例句 ▶</button></div>`);
    autoT([b]); document.getElementById('nx').onclick=nextStep;
  }
  else if(s.k==='gram'){
    frame(`<h1>🧩 ${esc(L.title)}</h1><div class="card explain">${esc(L.explain).replace(/\n/g,'<br>')}</div>
      ${L.cn.length?'<div class="card cmp"><h3>🀄 中文這樣說 → 🔤 英文要這樣說</h3>'+L.cn.map(c=>'<div class="cmp-row"><div class="cz">'+esc(c[0])+'</div><div class="arr">→</div><div class="ce" data-say="'+esc(c[1].replace(/（.*?）/g,''))+'">'+esc(c[1])+' 🔊</div></div>').join('')+'</div>':''}
      ${L.err.length?'<div class="card errbox"><h3>🤗 容易搞混的地方</h3>'+L.err.map(e=>'<div class="err-row"><div class="bad">❌ '+esc(e[0])+'</div><div class="good" data-say="'+esc(e[1])+'">✅ '+esc(e[1])+' 🔊</div><small>'+esc(e[2])+'</small></div>').join('')+'</div>':''}
      <p class="small">接下來會一句一句聽例句 👂</p><button class="btn primary huge" id="nx">懂了，聽例句 ▶</button>`);
    document.getElementById('nx').onclick = nextStep;
  }
  else if(s.k==='prin'){
    frame(`<h1>🧠 ${esc(L.title)}</h1><div class="card explain prin">${L.explain.map(x=>'<p>'+colorize(x)+'</p>').join('')}</div>${legend(L)}
      <p class="small">接下來看例子、聽聲音 👂</p><button class="btn primary huge" id="nx">懂了，看例子 ▶</button>`);
    document.getElementById('nx').onclick = nextStep;
  }
  else if(s.k==='patIntro'){ const pt=L.pat;
    frame(`<h1>🔁 句型：${esc(pt.p)}</h1><div class="card pat-frame"><div class="en-sent">${esc(pt.p).replace('___','<span class="slot">＿＿</span>')}</div><div class="zh big">${esc(pt.z).replace('___','<span class="slot">＿＿</span>')}</div>${hintHTML(pt.h)}
      <button class="btn sound" data-say="${esc(pt.p.replace('___',''))}">🔊 聽句型</button></div>
      <div class="card explain">💡 ${esc(pt.n)}</div><p class="small">先聽 3 個例句，再自己換字造句 ✨</p><button class="btn primary huge" id="nx">聽例句 ▶</button>`);
    document.getElementById('nx').onclick = nextStep;
  }
  else if(s.k==='why'){ const lines=D.phonWhy[L.n-1]; let shown=1;
    frame(`<p class="small center">🤔 為什麼這樣唸？</p><div class="card rule">📌 ${esc(L.rule)}</div><div id="bubs">${tbub(lines[0])}</div><div class="actions"><button class="btn primary" id="nx">${lines.length>1?'老師再說 ▶':'我懂了 ▶'}</button></div>`);
    autoT([lines[0]]);
    document.getElementById('nx').onclick=()=>{ if(shown<lines.length){ document.getElementById('bubs').insertAdjacentHTML('beforeend', tbub(lines[shown])); autoT([lines[shown]]); shown++; if(shown>=lines.length) document.getElementById('nx').textContent='我懂了，聽例字 ▶'; window.scrollTo(0,document.body.scrollHeight); } else nextStep(); };
  }
  else if(s.k==='chant'){ const ls=L.items.map(id=>ITEMS[id].U.toLowerCase()); const AZ='abcdefghijklmnopqrstuvwxyz'; const last=Math.max(...ls.map(l=>AZ.indexOf(l))); const cum=AZ.slice(0,last+1);
    const b1='跟著節拍一起唸喔 🥁', b2='字母、字母、聲音、聲音';
    frame(`${tbub(b1)}${tbub(b2)}${chantBox(letterChant(ls),'🎵 字母、字母、聲音、聲音')}<details class="fold"><summary>🔤 從 A 開始全部唸（周老師的方法）</summary>${chantHTML(cum, ls.join(''), '從頭一起唸')}</details><div class="actions"><button class="btn primary" id="nx">唸好了 ▶</button></div>`);
    bindChant(app); autoT([b1,b2]); document.getElementById('nx').onclick=()=>{ BT++; nextStep(); };
  }
  else if(s.k==='drill'){ showDrill(L); }
  else if(s.k==='dlg'){ showDialogue(L); }
  else if(s.k==='learn'){ showLearn(ITEMS[s.id], L); }
  else if(s.k==='qintro'){
    frame(`<div class="center intro"><div class="emoji-big">🎯</div><h1>小遊戲時間</h1>${tbub('來玩小遊戲囉！不會也沒關係啦 😊')}${tbub('不會的沒關係，等一下會再出現喔 🌱')}<button class="btn primary huge" id="nx">來玩 ▶</button></div>`);
    document.getElementById('nx').onclick = nextStep; autoT(['來玩小遊戲！不會也沒關係']);
  }
  else if(s.k==='q'){ showQ(s); }
  else if(s.k==='done'){ finishLesson(); }
}
function showLearn(it, L){
  const lids=R.steps.filter(x=>x.k==='learn').map(x=>x.id), num=lids.indexOf(it.id)+1;
  let body='';
  if(it.type==='letter'){
    body = `<div class="letter-big">${esc(it.U)}<span>${esc(it.U.toLowerCase())}</span></div>
    <div class="row-c"><button class="btn sound" data-say="${esc(it.say)}">🔊 字母名稱</button></div>
    <div class="center">${hintHTML(it.hint,'字母名稱唸法')}</div>
    ${chantHTML(it.U.toLowerCase(), '', '', true)}
    ${it.py?'<div class="card mini pyline">🅿️ '+esc(it.py)+(it.nocn?' <b class="nocn-mini">❗中文沒有</b>':'')+(it.err?'<br><small>⚠️ '+esc(String(it.err).replace(/^⚠️\s*/,''))+'</small>':'')+'</div>':''}
    <div class="card ex" data-say="${esc(it.word)}"><span class="emoji-mid">${it.emoji}</span><div><div class="en-mid">${hl(it.word, it.U)}</div>${hintHTML(it.wordHint)}<div class="zh">${esc(it.wordZh)}</div></div><span class="play">🔊</span></div>
    <details class="fold"><summary>✍️ 寫寫看</summary><p class="small">${esc(it.write)}</p><div class="trace"><canvas id="cv" width="600" height="300"></canvas><button class="btn tiny" id="clr">擦掉重寫</button></div></details>`;
  } else {
    const parts = L.parts && L.parts[it.id];
    body = `<div class="emoji-big">${it.emoji}</div>
    ${it.type==='line'?'<div class="spk">'+(it.spk==='A'?'🧑 A 說：':'👩 B 說：')+'</div>':''}
    ${parts?'<div class="parts">'+parts.map(p=>'<span>'+esc(p)+'</span>').join('<i>+</i>')+'<i>=</i></div>':''}
    <div class="${it.type==='word'||(it.type==='ex'&&!it.en.includes(' '))?'en-big':'en-sent'}">${it.type==='ex'?colorize(it.mk):L.kind==='phon'?hl(it.en,L.focus):(it.type==='sent'||it.type==='line')?glossHTML(it.en,'big'):esc(it.en)}</div>${(it.type==='sent'||it.type==='line')?'<p class="small center glnote">小字是每個字的中文（大概的意思）</p>':''}
    ${hintHTML(it.hint)}<div class="zh big">${esc(it.zh)}</div>${speakBtns(it.say)}`;
  }
  frame(`<p class="small center">${num} / ${lids.length}</p>${it.type==='letter'?tbub('跟小美一起唸 '+it.word+' '+it.emoji,'mini'):num===1?tbub('先聽老師唸喔 👂 再跟著唸 🗣️','mini'):''}<div class="learn">${body}</div>
    <div id="recbox"></div>
    <div class="actions"><button class="btn soft" id="rep">🎤 跟我唸</button><button class="btn primary" id="nx">下一個 ▶</button></div>`);
  document.getElementById('nx').onclick = () => { learnCard(it.id); nextStep(); };
  document.getElementById('rep').onclick = () => repeatAfterMe(it, document.getElementById('recbox'));
  const ex=app.querySelector('.card.ex'); if(ex) ex.onclick=()=>speak(it.word);
  if(it.type==='letter'){ setupTrace(it); bindChant(app); }
  if(P.s.auto){ if(it.type==='letter') speak(it.say, {onend:()=>setTimeout(()=>speak(it.word),250)}); else speak(it.say); }
}
function setupTrace(it){ const cv=document.getElementById('cv'); const c=cv.getContext('2d');
  const bg=()=>{ c.clearRect(0,0,600,300); c.fillStyle='#eef2f7'; c.fillRect(0,0,600,300); c.strokeStyle='#c9d6e8'; c.lineWidth=2; [70,150,230].forEach(y=>{c.beginPath();c.moveTo(0,y);c.lineTo(600,y);c.stroke();});
    c.fillStyle='rgba(80,110,160,.22)'; c.font='bold 190px Arial, Helvetica, sans-serif'; c.textBaseline='alphabetic'; c.fillText(it.U, 60, 230); c.fillText(it.U.toLowerCase(), 350, 230); };
  bg(); let drawing=false;
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*600, (e.clientY-r.top)/r.height*300]; };
  cv.addEventListener('pointerdown', e=>{ drawing=true; cv.setPointerCapture(e.pointerId); const [x,y]=pos(e); c.beginPath(); c.moveTo(x,y); });
  cv.addEventListener('pointermove', e=>{ if(!drawing) return; const [x,y]=pos(e); c.lineTo(x,y); c.strokeStyle='#ff6b4a'; c.lineWidth=14; c.lineCap='round'; c.lineJoin='round'; c.stroke(); });
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev, ()=>drawing=false));
  document.getElementById('clr').onclick=bg; }
function showDialogue(L){
  const its=L.items.map(id=>ITEMS[id]);
  frame(`<h1>👫 ${esc(L.title)}</h1>${tbub('先聽整段喔，不用全懂啦 👂')}<p class="small">點任何一句，可以單獨聽。</p>
    <div class="row-c"><button class="btn primary" id="all">▶ 播放整段</button><button class="btn soft" id="allslow">🐢 慢速整段</button></div>
    <div class="dlg">${its.map((it,i)=>`<div class="bubble ${it.spk==='A'?'a':'b'}" data-i="${i}"><div class="who">${it.spk==='A'?'🧑 A':'👩 B'}</div><div class="en-line">${glossHTML(it.en,'sm')}</div><div class="zh">${esc(it.zh)}</div></div>`).join('')}</div>
    <div class="actions"><button class="btn primary" id="nx">聽好了 ▶</button></div>`);
  const bs=[...app.querySelectorAll('.bubble')]; const alt=altVoice();
  const vo = it => it.spk==='A' ? {} : (alt?{voice:alt}:{pitch:1.35});
  bs.forEach(b=>b.onclick=()=>{ const it=its[+b.dataset.i]; mark(+b.dataset.i); speak(it.say, vo(it)); });
  function mark(i){ bs.forEach((b,j)=>b.classList.toggle('now', j===i)); if(bs[i]) bs[i].scrollIntoView({block:'nearest', behavior:'smooth'}); }
  let token=0;
  function playAll(rate){ const my=++token; let i=0; const step=()=>{ if(my!==token||!R) return; if(i>=its.length){ mark(-1); return; } mark(i); const it=its[i]; speak(it.say, Object.assign({rate, onend:()=>{ i++; setTimeout(step, 500); }}, vo(it))); }; step(); }
  document.getElementById('all').onclick=()=>playAll();
  document.getElementById('allslow').onclick=()=>playAll(0.6);
  document.getElementById('nx').onclick=()=>{ token++; nextStep(); };
}
function showQ(s){
  const it=s.it; let head='', choices='';
  const label = x => x.type==='letter' ? x.U+' '+x.U.toLowerCase() : x.en;
  switch(s.t){
    case 'listenLetter': head=`<h2>👂 聽聽看，是哪一個字母？</h2><button class="btn sound huge" data-say="${esc(it.say)}">🔊 再聽一次</button>`; choices=s.o.map(o=>`<button class="opt big" data-id="${o.id}">${esc(label(o))}</button>`).join(''); break;
    case 'case': head=`<h2>小寫 <span class="q-big">${esc(it.U.toLowerCase())}</span> 的大寫是？</h2>`; choices=s.o.map(o=>`<button class="opt big" data-id="${o.id}">${esc(o.U)}</button>`).join(''); break;
    case 'letterWord': head=`<h2>${it.emoji} ${esc(it.wordZh)}</h2><p class="lead">「${esc(it.word)}」是哪個字母開頭？</p><button class="btn sound" data-say="${esc(it.word)}">🔊 聽</button>`; choices=s.o.map(o=>`<button class="opt big" data-id="${o.id}">${esc(label(o))}</button>`).join(''); break;
    case 'listen': head=`<h2>👂 聽聽看，是哪一個？</h2><button class="btn sound huge" data-say="${esc(it.say)}">🔊 再聽一次</button>`; choices=s.o.map(o=>`<button class="opt" data-id="${o.id}"><span class="oe">${o.emoji}</span>${esc(o.en)}</button>`).join(''); break;
    case 'zh': head=`<h2>「${esc(it.zh)}」的英文是？</h2>${it.type==='word'?'<div class="emoji-mid center">'+it.emoji+'</div>':''}`; choices=s.o.map(o=>`<button class="opt" data-id="${o.id}">${esc(o.en)}</button>`).join(''); break;
    case 'meaning': head=`<h2>👂 這句是什麼意思？</h2><div class="en-sent">${esc(it.en)}</div><button class="btn sound huge" data-say="${esc(it.say)}">🔊 聽</button>`; choices=s.o.map(o=>`<button class="opt" data-id="${o.id}">${esc(o.zh)}</button>`).join(''); break;
    case 'fill': head=`<h2>選一個填進空格</h2><div class="en-sent">${esc(s.q)}</div>`; choices=s.o.map((o,i)=>`<button class="opt big" data-i="${i}">${esc(o)}</button>`).join(''); break;
    case 'spell': return showSpell(s);
    case 'build': return showBuild(s);
    case 'orderc': return showOrderC(s);
    case 'order': return showOrder(s);
  }
  frame(`<div class="q">${head}<div class="opts">${choices}</div><div id="fb"></div></div>`);
  if(['listenLetter','listen','meaning'].includes(s.t)) speak(it.say);
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    const ok = s.t==='fill' ? (+b.dataset.i===s.a) : (b.dataset.id===it.id);
    app.querySelectorAll('.opt').forEach(x=>{ x.disabled=true; const good = s.t==='fill' ? (+x.dataset.i===s.a) : (x.dataset.id===it.id); if(good) x.classList.add('right'); });
    if(!ok) b.classList.add('wrong');
    if(s.note) document.getElementById('fb').insertAdjacentHTML('beforebegin','<div class="card mini">💡 '+esc(s.note)+'</div>');
    answer(s, ok, s.t==='fill' ? ((t=>/[a-z]/i.test(t)?t:s.o[s.a])(s.q.replace(/_+/, s.o[s.a]).replace(/[^\x00-\x7F]+/g,' ').trim())) : (it.type==='letter' ? (s.t==='letterWord'?it.word:it.say) : it.say));
  });
}
function answer(s, ok, sayText){
  const fb=document.getElementById('fb');
  if(!R.requeued.has(s)) { R.total++; if(ok) R.right++; }
  if(ok){ sfx('ok'); confetti(10); fb.innerHTML='<div class="fb ok pop">'+rnd(D.cheers)+'</div>'; speak(sayText); if(s.it) gradeLight(s.it.id, true); setTimeout(()=>{ if(R && R.steps[R.i]===s) nextStep(); }, 1300); }
  else {
    if(!R.requeued.has(s)){ R.requeued.add(s); const again=Object.assign({}, s); R.requeued.add(again); const at=R.steps.findIndex(x=>x.k==='say'||x.k==='done'); R.steps.splice(at<0?R.steps.length-1:at, 0, again); }
    sfx('no'); fb.innerHTML=tbub(rnd(D.soft))+'<div class="fb soft">看一下綠色的答案 👀</div><button class="btn primary" id="cont">繼續 ▶</button>'; speak(sayText);
    document.getElementById('cont').onclick=nextStep; }
}
function gradeLight(){ /* 課堂中的答題不改變卡片盒子，只在複習時調整 */ }
function showSpell(s){
  const it=s.it, target=it.en.toLowerCase(); const letters=shuffle(target.split(''));
  frame(`<div class="q"><h2>✏️ 拼拼看</h2><div class="emoji-mid center">${it.emoji}</div><p class="lead center">${esc(it.zh)}</p><button class="btn sound" data-say="${esc(it.say)}">🔊 聽</button>
   <div class="slots">${target.split('').map(()=>'<span></span>').join('')}</div><div class="tiles">${letters.map((l,i)=>`<button class="tile" data-i="${i}">${esc(l)}</button>`).join('')}</div>
   <div class="row-c"><button class="btn tiny" id="undo">↩ 退回</button><button class="btn tiny" id="hintb">💡 提示</button></div><div id="fb"></div></div>`);
  speak(it.say);
  const slots=[...app.querySelectorAll('.slots span')], tiles=[...app.querySelectorAll('.tile')]; let cur=[];
  const draw=()=>slots.forEach((sp,i)=>sp.textContent=cur[i]?cur[i].textContent:'');
  const check=()=>{ if(cur.length<target.length) return; const w=cur.map(t=>t.textContent).join(''); tiles.forEach(t=>t.disabled=true);
    slots.forEach(sp=>sp.classList.add(w===target?'right':'wrong')); if(w!==target){ slots.forEach((sp,i)=>sp.textContent=target[i]); } answer(s, w===target, it.say); };
  tiles.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; t.classList.add('used'); cur.push(t); draw(); check(); });
  document.getElementById('undo').onclick=()=>{ const t=cur.pop(); if(t) t.classList.remove('used'); draw(); };
  document.getElementById('hintb').onclick=()=>{ const k=cur.length; if(k>=target.length) return; if(cur.map(t=>t.textContent).join('')!==target.slice(0,k)){ cur.forEach(t=>t.classList.remove('used')); cur=[]; }
    const t=tiles.find(t=>!t.classList.contains('used') && t.textContent===target[cur.length]); if(t) t.click(); };
}
function showOrder(s){
  const it=s.it, words=it.en.split(' '); const sh=shuffle(words.map((w,i)=>({w,i})));
  frame(`<div class="q"><h2>🧩 排排看</h2><p class="lead center">「${esc(it.zh)}」</p><button class="btn sound" data-say="${esc(it.say)}">🔊 聽</button>
   <div class="built" id="built"></div><div class="tiles">${sh.map((o,k)=>`<button class="tile wtile" data-k="${k}">${esc(o.w)}</button>`).join('')}</div>
   <div class="row-c"><button class="btn tiny" id="undo">↩ 退回</button></div><div id="fb"></div></div>`);
  speak(it.say);
  const tiles=[...app.querySelectorAll('.tile')], built=document.getElementById('built'); let cur=[];
  const draw=()=>built.innerHTML=cur.map(t=>'<span>'+esc(t.textContent)+'</span>').join(' ');
  tiles.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; t.classList.add('used'); cur.push(t); draw();
    if(cur.length===words.length){ const ans=cur.map(t=>t.textContent).join(' '); const ok=ans===it.en; tiles.forEach(x=>x.disabled=true); built.classList.add(ok?'right':'wrong'); if(!ok) built.innerHTML+='<div class="correct">'+esc(it.en)+'</div>'; answer(s, ok, it.say); } });
  document.getElementById('undo').onclick=()=>{ const t=cur.pop(); if(t) t.classList.remove('used'); draw(); };
}
function legend(L){ const all=L.explain.join(' ')+L.items.map(id=>ITEMS[id].mk).join(' '); const names={L:'字母的音',x:'不發音',p:'字首',r:'字根',s:'字尾',S:'主詞（誰）',V:'動詞（做）',O:'受詞（什麼）',C:'補語（怎樣）',T:'時間',P:'地點',Q:'問句詞'};
  const used=Object.keys(names).filter(k=>all.includes('['+k+':')); if(!used.length) return '';
  return '<div class="legend">'+used.map(k=>'<span class="k k-'+k+'">'+names[k]+'</span>').join('')+'</div>'; }
function showDrill(L){
  const its=L.drillIds.map(id=>ITEMS[id]); const pt=L.pat; const tried=new Set();
  frame(`<h1>✨ 換字造句</h1>${tbub('換一個字，就是新句子耶 ✨')}<p class="small center">點下面的字放進空格（至少試 3 個）</p>
   <div class="card pat-frame" id="pf"><div class="en-sent" id="pen">${esc(pt.p).replace('___','<span class="slot">＿＿</span>')}</div><div class="zh big" id="pzh">${esc(pt.z).replace('___','<span class="slot">＿＿</span>')}</div><div id="phint"></div>
   <button class="btn sound" id="psay" disabled>🔊 再聽一次</button></div>
   <div class="fillers">${its.map((it,i)=>`<button class="filler" data-i="${i}"><span>${it.emoji}</span>${esc(it.fill)}<small>${esc(it.fillZh)}</small></button>`).join('')}</div>
   <div class="actions"><button class="btn primary" id="nx" disabled>我會了 ▶</button></div>`);
  let cur=null;
  app.querySelectorAll('.filler').forEach(b=>b.onclick=()=>{ const it=its[+b.dataset.i]; cur=it; tried.add(it.id); b.classList.add('done');
    app.querySelectorAll('.filler').forEach(x=>x.classList.toggle('on', x===b));
    document.getElementById('pen').innerHTML=esc(pt.p).replace('___','<span class="slot filled">'+esc(it.fill)+'</span>');
    document.getElementById('pzh').innerHTML=esc(pt.z).replace('___','<span class="slot filled">'+esc(it.fillZh)+'</span>');
    document.getElementById('phint').innerHTML=glossHTML(it.en)+hintHTML(it.hint);
    const ps=document.getElementById('psay'); ps.disabled=false; speak(it.say);
    if(tried.size>=Math.min(3,its.length)) document.getElementById('nx').disabled=false; });
  document.getElementById('psay').onclick=()=>{ if(cur) speak(cur.say); };
  document.getElementById('nx').onclick=()=>{ its.forEach(it=>learnCard(it.id)); nextStep(); };
}
function showBuild(s){
  const d=s.d, parts=chunks(d.b), word=parts.map(p=>p.t).join('');
  const others=[].concat(...R.L.drills.filter(x=>x!==d&&x.b).map(x=>chunks(x.b))).filter(p=>!parts.some(q=>q.t===p.t));
  const tiles=shuffle(parts.concat(shuffle(others).slice(0,1)));
  frame(`<div class="q"><h2>🧱 用積木組出這個字</h2><div class="emoji-mid center">${d.e}</div><p class="lead center">${esc(d.z)}</p>
   <div class="built word" id="built"></div><div class="tiles">${tiles.map((p,i)=>`<button class="tile k k-${p.r}" data-i="${i}">${esc(p.t)}</button>`).join('')}</div>
   <div class="row-c"><button class="btn tiny" id="undo">↩ 退回</button><button class="btn tiny" data-say="${esc(word)}">🔊 聽答案</button></div><div id="fb"></div></div>`);
  const tb=[...app.querySelectorAll('.tile')], built=document.getElementById('built'); let cur=[];
  const draw=()=>built.innerHTML=cur.map(i=>'<span class="k k-'+tiles[i].r+'">'+esc(tiles[i].t)+'</span>').join('');
  tb.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; t.classList.add('used'); cur.push(+t.dataset.i); draw();
    const w=cur.map(i=>tiles[i].t).join('');
    if(w.length>=word.length){ const ok=w===word; tb.forEach(x=>x.disabled=true); built.classList.add(ok?'right':'wrong'); if(!ok) built.insertAdjacentHTML('beforeend','<div class="correct">'+colorize(d.b)+'</div>'); answer(s, ok, word); } });
  document.getElementById('undo').onclick=()=>{ const i=cur.pop(); if(i!=null) tb[i].classList.remove('used'); draw(); };
}
function showOrderC(s){
  const d=s.d, parts=chunks(d.o), plain=strip(d.o), end=(plain.match(/[.?!]$/)||[''])[0];
  const tiles=shuffle(parts.map((p,i)=>Object.assign({i},p)));
  frame(`<div class="q"><h2>🧩 把積木排成句子</h2><p class="lead center">「${esc(d.z)}」</p>${legend({explain:[d.o],items:[]})}
   <div class="built" id="built"></div><div class="tiles">${tiles.map((p,k)=>`<button class="tile wtile k k-${p.r}" data-k="${k}">${esc(p.t)}</button>`).join('')}</div>
   <div class="row-c"><button class="btn tiny" id="undo">↩ 退回</button><button class="btn tiny" data-say="${esc(plain)}">🔊 聽答案</button></div><div id="fb"></div></div>`);
  const tb=[...app.querySelectorAll('.tile')], built=document.getElementById('built'); let cur=[];
  const draw=()=>built.innerHTML=cur.map(k=>'<span class="k k-'+tiles[k].r+'">'+esc(tiles[k].t)+'</span>').join(' ');
  tb.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; t.classList.add('used'); cur.push(+t.dataset.k); draw();
    if(cur.length===parts.length){ const ok=cur.map(k=>tiles[k].t).join(' ')===parts.map(p=>p.t).join(' '); tb.forEach(x=>x.disabled=true); built.classList.add(ok?'right':'wrong'); built.insertAdjacentHTML('beforeend', ok?end:'<div class="correct">'+colorize(d.o)+'</div>'); answer(s, ok, plain); } });
  document.getElementById('undo').onclick=()=>{ const k=cur.pop(); if(k!=null) tb[k].classList.remove('used'); draw(); };
}
function finishLesson(){
  const L=R.L; const acc=R.total?R.right/R.total:1; const stars=acc>=0.9?3:acc>=0.6?2:1;
  const first=!P.done[L.id]; P.done[L.id]=Math.max(P.done[L.id]||0, stars); L.items.forEach(learnCard); if(first) P.dayLesson=dayStr(); markStudy(); save();
  const m=rnd(PRAISE), n=path().find(x=>x.L===L);
  frame(`<div class="center intro"><div class="emoji-big bounce">🎉</div><h1>完成了！</h1><div class="stars">${'⭐'.repeat(stars)}</div>${tbub(m,'happy')}
    ${endBtns('<a class="more" id="again" href="javascript:void 0">🔁 再做一次</a>')}${vidLink(n&&n.sec)}</div>`);
  speakT(m); sfx('win'); confetti(28); bindEnd(); document.getElementById('again').onclick=()=>startLesson(L);
}

/* ---------- 複習（萊特納盒子閃卡） ---------- */
let RV=null;
function startReview(free){
  let ids = free ? shuffle(Object.keys(P.cards).filter(id=>ITEMS[id])).slice(0,10) : shuffle(dueIds()).sort((a,b)=>P.cards[a].b-P.cards[b].b).slice(0,15);
  if(!ids.length){ if(FLOW && !free){ P.reviewDay=dayStr(); save(); return flowNext(); } page('home', `<div class="center intro"><div class="emoji-big">😌</div><h1>${free?'還沒有卡片':'今天沒有要複習的'}</h1><p class="lead">${free?'先學一課，學過的東西會自動變成卡片。':'太棒了！所有卡片都記得。'}</p><button class="btn primary huge" onclick="location.hash='#/home'">回首頁</button></div>`); return; }
  active=true; RV={ids, i:0, ok:0, free, again:new Set()}; showCard(false);
}
function cardFront(it){ if(it.type==='letter') return `<div class="letter-big">${esc(it.U)}<span>${esc(it.U.toLowerCase())}</span></div>`;
  return `<div class="emoji-big">${it.emoji}</div><div class="${it.type==='word'?'en-big':'en-sent'}">${esc(it.en)}</div>`; }
function showCard(flipped){
  const id=RV.ids[RV.i], it=ITEMS[id], c=P.cards[id]||{b:1};
  const pct=Math.round(RV.i/RV.ids.length*100);
  const back = it.type==='letter' ? `<div class="zh big">唸「${esc(it.hint)}」</div><div class="small">${it.emoji} ${esc(it.word)} ＝ ${esc(it.wordZh)}</div>` : `${hintHTML(it.hint)}<div class="zh big">${esc(it.zh)}</div>`;
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>
   <p class="small center">🃏 複習 ${RV.i+1} / ${RV.ids.length} · 盒子 ${c.b}</p>
   <div class="card flash ${flipped?'flipped':''}">${cardFront(it)}${flipped?back:'<p class="small">先想想看是什麼意思 🤔</p>'}
   <div class="row-c"><button class="btn sound" data-say="${esc(it.say)}">🔊 聽</button><button class="btn sound slow" data-say="${esc(it.say)}" data-rate="0.55">🐢 慢</button></div></div>
   ${flipped?'<div class="actions"><button class="btn soft" id="no">🤔 還不熟</button><button class="btn primary" id="yes">😊 記得</button></div>':'<button class="btn primary huge" id="flip">看答案</button>'}</main>`;
  document.getElementById('quit').onclick=()=>{ stopSpeak(); RV=null; FLOW=false; go('home'); };
  if(!flipped){ speak(it.say); document.getElementById('flip').onclick=()=>showCard(true); return; }
  const done=ok=>{ if(!RV.free && !RV.again.has(id)) gradeCard(id, ok); if(ok) RV.ok++; else if(!RV.again.has(id)){ RV.again.add(id); RV.ids.push(id); }
    RV.i++; if(RV.i<RV.ids.length) showCard(false); else finishReview(); };
  document.getElementById('yes').onclick=()=>done(true);
  document.getElementById('no').onclick=()=>{ speak(it.say); done(false); };
}
function finishReview(){
  if(!RV.free) P.reviewDay=dayStr(); markStudy(); save();
  app.innerHTML=`<main class="page run"><div class="center intro"><div class="emoji-big bounce">🌟</div><h1>複習完成！</h1><p class="lead">記得 ${RV.ok} 張。忘記的明天會再出現喔 😊</p>
   ${endBtns()}</div></main>`;
  RV=null; bindEnd();
}
function viewCards(){
  const boxes=[0,0,0,0,0]; Object.keys(P.cards).forEach(id=>{ if(ITEMS[id]) boxes[P.cards[id].b-1]++; }); const due=dueIds().length, tot=boxes.reduce((a,b)=>a+b,0);
  page('cards', `<h1>🃏 複習卡片</h1><p class="lead">學過的東西會變成卡片。記得的卡片會放到下一個盒子，越後面的盒子越久才複習一次。</p>
   <div class="boxes">${boxes.map((n,i)=>`<div><b>${n}</b><span>盒子${i+1}</span><small>${INTERVAL[i+1]} 天</small></div>`).join('')}</div>
   <button class="btn primary huge" onclick="location.hash='#/review'" ${due?'':'disabled'}>${due?'▶ 複習今天到期的 '+due+' 張':'今天沒有到期的卡片 😌'}</button>
   <button class="btn soft" onclick="location.hash='#/review/free'" ${tot?'':'disabled'}>🎲 隨便抽 10 張練習（不影響盒子）</button>
   <div class="card small">共 ${tot} 張卡片。忘記的卡片會回到盒子 1，明天再複習。每天先複習、再學新的，記得最牢！</div>`);
}

/* ---------- 計畫 ---------- */
function viewPlan(){
  const N=LESSONS.length, ORD=learnOrder(), days=[]; for(let d=0; d<60; d++) days.push(ORD.slice(Math.floor(d*N/60), Math.floor((d+1)*N/60)));
  const cur=days.findIndex(ls=>ls.some(l=>!P.done[l.id]));
  page('plan', `<h1>🗓️ 每日計畫</h1>
  <div class="card"><b>建議每天 20–30 分鐘：</b><ol class="plan-list"><li>🃏 先複習舊卡片（約 5 分鐘）</li><li>✅ 每日背誦打卡：5 個單字＋1 句（約 5 分鐘）</li><li>📘 學 2–3 課新課（約 15 分鐘）</li><li>🗣️ 大聲跟著唸、聽一段對話（約 5 分鐘）</li></ol>
  <small>首頁的「開始今天的學習」會自動幫你照這個順序安排，不用自己決定 😊<br>跟不上也沒關係，慢一點、每天做，比快更重要。</small></div>
  <h2>60 天路線圖</h2><p class="small">全部 ${N} 課，平均每天約 ${(N/60).toFixed(1)} 課。</p>
  <div class="road">${days.map((ls,d)=>{ const all=ls.every(l=>P.done[l.id]); const st=ls.length?STAGES[ls[0].stage]:null;
    return `<div class="day ${all?'ok':''} ${d===cur?'cur':''}"><div class="dn">${all?'✅':'第 '+(d+1)+' 天'}</div><div class="dl">${st?st.icon:''} ${ls.map(l=>`<a href="#/lesson/${l.id}">${esc(l.title)}</a>`).join('、')}${d===cur?' <b class="tag">👈 今天</b>':''}</div></div>`; }).join('')}</div>`);
  const c=app.querySelector('.day.cur'); if(c) setTimeout(()=>c.scrollIntoView({block:'center'}),50);
}

/* ---------- 設定 ---------- */
function viewSettings(){
  const vs=voices.filter(v=>!BAD.test(v.name)); const mv=mainVoice(), tv=teacherVoice();
  const seg=(arr,cur,attr)=>`<div class="seg">${arr.map(r=>`<button class="${cur===r[0]?'on':''}" ${attr}="${r[0]}">${r[1]}</button>`).join('')}</div>`;
  page('settings', `<h1>⚙️ 設定</h1>
  <div class="card"><h3>👩‍🏫 老師的聲音</h3><select id="tvoice"><option value="">自動選擇（${tv?esc(tv.name)+'・'+zDesc(tv):'找不到中文聲音'}）</option>${zhVoices.map(v=>`<option value="${esc(v.voiceURI)}" ${P.s.tvoice===v.voiceURI?'selected':''}>${esc(v.name)} (${esc(v.lang)})${zDesc(v)?' · '+zDesc(v):''}</option>`).join('')}</select>
  <button class="btn sound" data-tsay="哈囉！我們慢慢學喔，不用急啦 😊">🔊 聽老師說話</button>
  <small id="tvinfo">${tv?'現在用的聲音：'+esc(tv.name)+'（'+esc(tv.lang)+(zDesc(tv)?'・'+zDesc(tv):'')+'）':'找不到中文聲音，老師只會用文字說話。'}</small>
  <h3>🔊 英文的聲音</h3><select id="voice"><option value="">自動選擇（${mv?esc(mv.name):'預設'}）</option>${vs.map(v=>`<option value="${esc(v.voiceURI)}" ${P.s.voice===v.voiceURI?'selected':''}>${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>
  <button class="btn sound" data-say="Hello! Nice to meet you. Let's learn English together.">🔊 試聽</button></div>
  <div class="card"><h3>🐢 說話速度</h3><b class="sub">老師（中文）</b>${seg([[0.6,'很慢'],[0.75,'慢 ✨'],[0.95,'正常']],P.s.trate,'data-trate-set')}
  <b class="sub">英文</b>${seg([[0.6,'很慢'],[0.8,'慢 ✨'],[1,'正常']],P.s.rate,'data-rate-set')}</div>
  <div class="card"><h3>🅿️ 發音提示</h3>${seg([['py','拼音'],['xy','諧音'],['both','都要'],['off','不要']],P.s.hm,'data-hm')}<small>例：cat → 拼音「kai-te」、諧音「凱特」</small></div>
  <div class="card"><h3>📲 安裝到手機</h3>${window.__BIP?'<button class="btn primary" id="inst">📲 安裝成 App</button>':''}
   <details class="fold"><summary>iPhone（Safari）</summary><ol class="plan-list"><li>用 Safari 打開這個網頁</li><li>按下方的「分享」<span class="ios">⬆️</span></li><li>選「加入主畫面」</li></ol></details>
   <details class="fold"><summary>Android（Chrome）</summary><ol class="plan-list"><li>用 Chrome 打開這個網頁</li><li>按右上角「⋮」</li><li>選「安裝應用程式」或「加到主畫面」</li></ol></details></div>
  <details class="card fold adv"><summary>🔧 進階設定</summary>
   <h3>🎵 老師的音調</h3>${seg([[1,'低一點'],[1.1,'剛好 ✨'],[1.2,'高一點']],P.s.tpitch||1.1,'data-tpitch')}
   <label class="sw"><input type="checkbox" id="tauto" ${P.s.tauto?'checked':''}> 老師自動說話</label>
   <label class="sw"><input type="checkbox" id="auto" ${P.s.auto?'checked':''}> 新東西自動播放聲音</label>
   <small>想要台灣女生的聲音：iPhone「設定 → 輔助使用 → 朗讀內容 → 聲音 → 中文（台灣）」下載「美佳」；Android「文字轉語音」安裝 Google 中文（台灣）和英文語音資料。</small>
   <small>🎤 ${SR?'這台裝置可以聽你唸得像不像。':'這台裝置不支援語音辨識，會「先播放，再請你自己唸」。'}</small>
   <h3>📊 我的進度</h3><p class="small">完成 ${path().filter(nodeDone).length} / ${path().length} 課，卡片 ${Object.keys(P.cards).length} 張。進度存在這台手機的瀏覽器裡。</p>
   <button class="btn danger" id="reset">清除所有進度</button></details>`);
  app.querySelectorAll('[data-trate-set]').forEach(b=>b.onclick=()=>{ P.s.trate=parseFloat(b.dataset.trateSet); save(); viewSettings(); speakT('這樣子的速度可以嗎？'); });
  document.getElementById('tvoice').onchange=e=>{ P.s.tvoice=e.target.value; save(); viewSettings(); speakT('哈囉，我是你的英文老師喔！'); };
  app.querySelectorAll('[data-tpitch]').forEach(b=>b.onclick=()=>{ P.s.tpitch=parseFloat(b.dataset.tpitch); save(); viewSettings(); speakT('這樣子聽起來可以嗎？'); });
  document.getElementById('tauto').onchange=e=>{ P.s.tauto=e.target.checked; save(); };
  app.querySelectorAll('[data-rate-set]').forEach(b=>b.onclick=()=>{ P.s.rate=parseFloat(b.dataset.rateSet); save(); viewSettings(); speak('Hello!'); });
  document.getElementById('voice').onchange=e=>{ P.s.voice=e.target.value; save(); speak('Hello! I am your English teacher.'); };
  app.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{ P.s.hm=b.dataset.hm; save(); viewSettings(); });
  document.getElementById('auto').onchange=e=>{ P.s.auto=e.target.checked; save(); };
  const ib=document.getElementById('inst'); if(ib) ib.onclick=()=>{ const e=window.__BIP; if(!e) return; e.prompt(); (e.userChoice||Promise.resolve()).then(()=>{ window.__BIP=null; viewSettings(); }); };
  document.getElementById('reset').onclick=()=>{ if(confirm('確定要清除所有進度嗎？這無法復原。')){ const s=P.s; P=JSON.parse(JSON.stringify(DEF)); P.s=s; save(); toast('已清除'); viewHome(); location.hash='#/home'; } };
}

/* ---------- 真實音檔（Web Audio：字母的「聲音」） ---------- */
let AC=null; const BUF={};
function acx(){ if(!AC){ const C=window.AudioContext||window.webkitAudioContext; if(C){ try{ AC=new C(); }catch(e){} } } if(AC && AC.state==='suspended'){ try{ AC.resume(); }catch(e){} } return AC; }
function b64buf(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; }
function loadPh(k){ if(BUF[k]) return BUF[k]; const ac=acx(); if(!ac) return Promise.resolve(null);
  const src = (window.SND_B64 && window.SND_B64[k]) ? Promise.resolve(b64buf(window.SND_B64[k])) : fetch('snd/'+k+'.mp3').then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); });
  BUF[k]=src.then(b=>new Promise((res,rej)=>{ const p=ac.decodeAudioData(b,res,rej); if(p&&p.catch) p.catch(rej); })).catch(()=>null); return BUF[k]; }
const PHFB={a:'at',ah:'ah',e:'eh',i:'it',o:'ah',u:'uh',s:'sss',m:'mmm',n:'nnn',l:'lll',f:'fff',v:'vvv',z:'zzz',r:'rrr',h:'ha',w:'wuh',y:'yuh',x:'ks',q:'kw',j:'juh',c:'kuh',k:'kuh',b:'buh',p:'puh',t:'tuh',d:'duh',g:'guh',sh:'shh',ch:'ch',ee:'eee',oo:'ooo'};
const wait = ms => new Promise(r=>setTimeout(r,ms));
let BT=0; /* 拼讀播放的序號，換畫面就作廢 */
function playPh(k, overlap){ return loadPh(k).then(b=>new Promise(res=>{
  if(!b || !AC){ speak(PHFB[k]||k, {rate:0.7, onend:res}); return; }
  const s=AC.createBufferSource(); s.buffer=b; s.connect(AC.destination); s.start();
  const ms=b.duration*1000*(overlap||1); setTimeout(res, Math.max(120, ms)); })); }
function capP(f, ms){ return new Promise(r=>{ let d=false; const k=()=>{ if(!d){ d=true; r(); } }; setTimeout(k, ms); f(k); }); } /* 語音沒回應時也不會卡住 */
function spP(text, o){ return capP(k=>speak(text, Object.assign({}, o||{}, {onend:k})), 1500+String(text).length*180); }
function sayT(text){ if(!P.s.tauto) return Promise.resolve(); return capP(k=>speakT(text, false, k), 2000+String(text).length*350); }
/* 周育如式：字母、字母、聲音、聲音 */
const ZH = D.zhou||{};
const zc = (l, end) => { const z=ZH[l]||{}; return (end && z.e) ? z.e : (z.c||l); };
function chantLine(l){ const z=ZH[l]||{}, U=l; return z.e ? `${U} ${U} ${z.c} ${z.c}（字前）／${U} ${U} ${z.e} ${z.e}（字後）` : `${U} ${U} ${z.c} ${z.c}`; }
function letterName(l){ const it=ITEMS['let-'+l.toUpperCase()]; return it ? it.say : l.toUpperCase(); }
async function chantOne(l, my){ const nm=letterName(l); for(let i=0;i<2;i++){ if(my!==BT) return; await spP(nm); }
  for(let i=0;i<2;i++){ if(my!==BT) return; await playPh(l); await wait(120); } }
function chantHTML(letters, fresh, title, compact){ fresh=fresh||'';
  if(compact) return `<div class="card chant compact"><div class="ch-rows">${letters.split('').map(l=>`<button class="ch-row" data-ch="${l}"><b>🎵 ${l.toUpperCase()} ${l}</b><span>${esc(chantLine(l))}</span><small>[${esc((ZH[l]||{}).k||'')}]</small></button>`).join('')}</div><small>周育如老師的唸法：字母、字母、聲音、聲音。點一下聽 👆</small></div>`;
  return `<div class="card chant"><h3>🎵 ${esc(title||'從頭一起唸')}</h3><p class="small">周育如老師的唸法：<b>字母、字母、聲音、聲音</b>。中文字只是借音，唸的時候不要把中文的母音唸出來。</p>
  <div class="ch-rows">${letters.split('').map(l=>`<button class="ch-row ${fresh.includes(l)?'new':''}" data-ch="${l}"><b>${l.toUpperCase()} ${l}</b><span>${esc(chantLine(l))}</span><small>[${esc((ZH[l]||{}).k||'')}]</small>${fresh.includes(l)?'<em class="newtag">新</em>':''}</button>`).join('')}</div>
  <div class="row-c"><button class="btn primary" data-chall="1">▶ 從頭一起唸</button><button class="btn soft" data-chall="-1">⏪ 倒著唸</button><button class="btn soft" data-chstop="1">⏹ 停</button></div></div>`; }
function bindChant(root){ const rows=[...root.querySelectorAll('.ch-row')];
  const mark=i=>rows.forEach((r,j)=>r.classList.toggle('now', j===i));
  rows.forEach((r,i)=>r.onclick=()=>{ unlock(); acx(); stopSpeak(); const my=++BT; mark(i); chantOne(r.dataset.ch, my).then(()=>{ if(my===BT) mark(-1); }); });
  root.querySelectorAll('[data-chall]').forEach(b=>b.onclick=async()=>{ unlock(); acx(); stopSpeak(); const my=++BT; const ord=rows.map((r,i)=>i); if(b.dataset.chall==='-1') ord.reverse();
    for(const i of ord){ if(my!==BT) return; mark(i); rows[i].scrollIntoView({block:'nearest'}); await chantOne(rows[i].dataset.ch, my); await wait(250); } mark(-1); });
  root.querySelectorAll('[data-chstop]').forEach(b=>b.onclick=()=>{ BT++; stopSpeak(); mark(-1); }); }
/* 影片連結 */
function vidHTML(kind){ const g=(D.vid||{})[kind]; if(!g) return '';
  return g.map(x=>`<div class="card vids"><b>${esc(x.label)}</b>${x.list.map(v=>`<a class="vlink" href="${esc(v.u)}" target="_blank" rel="noopener">▶ ${esc(v.t)}<small>${esc(v.c)}</small></a>`).join('')}<small class="vnote">免費影片，會開新分頁（需要網路）</small></div>`).join(''); }
const STAGE_VID = {'1':'letters','2':'phonics','p':'sentences','4':'sentences'};
/* 逐字中文 */
const GL = (()=>{ const g={}; Object.values(ITEMS).forEach(it=>{ if(it.type==='word' && !it.en.includes(' ')){ const z=String(it.zh).split(/[／/、，,]/)[0].replace(/（.*?）|\(.*?\)/g,'').trim(); if(z && !g[it.en.toLowerCase()]) g[it.en.toLowerCase()]=z; } }); return Object.assign(g, D.gloss||{}); })();
const gtok = t => t.toLowerCase().replace(/[’]/g,"'").replace(/^[^a-z0-9']+|[^a-z0-9'\-]+$/g,'');
function glossHTML(en, cls){ return '<div class="gl '+(cls||'')+'">'+String(en).split(/\s+/).filter(Boolean).map(t=>{ const g=GL[gtok(t)]||''; return '<span class="gw"><b>'+esc(t)+'</b><i>'+esc(g||'·')+'</i></span>'; }).join('')+'</div>'; }

/* ---------- 拼讀練習 ---------- */
const BS = (D.blendSets||[]).map((s,i)=>({i, t:s.t, n:s.n, cv:!!s.cv, L:s.L||'', items:rows(s.w).map(r=>({w:r[0], zh:r[1], emoji:r[2], life:r[3], ex:r[4]||'', gl:r[5]?r[5].split('/'):[], cv:!!s.cv}))}));
function cumLetters(si){ let s=''; for(let i=0;i<=si;i++) s+=BS[i].L||''; return s; }
function phKeys(it){ const ls=it.w.split(''); return it.cv ? [ls[0],'ah'] : ls; }
function tileSound(it, j){ const ls=it.w.split(''); if(it.cv && j===1) return '啊'; return zc(ls[j], j===ls.length-1 && j>0); }
function blendDone(){ P.bl=P.bl||{}; return P.bl; }
function nextSet(){ const d=blendDone(); const f=BS.find(s=>!d[s.i]); return f||null; }
/* ---------- 一條學習路線 ---------- */
const SECS=[['1','字母','🔤'],['b','拼讀','🧩'],['u','看懂英文','🧠'],['2','自然發音','🗣️'],['3','基礎單字','🍎'],['p','句型','🔁'],['4','常用句子','💬'],['5','文法','📐'],['6','對話','👫']];
let PATH=null;
function path(){ if(PATH) return PATH; const out=[]; const LS=k=>LESSONS.filter(l=>STAGES[l.stage].key===k); const pr=LS('r');
  const add=(sec,x)=>{ if(!x) return; out.push(x.kind ? {sec, L:x, id:x.id, title:x.title} : Object.assign({sec}, x)); };
  /* 英文的原理放進路線裡相關的地方 */
  LS('1').forEach(l=>add('1',l)); add('1',pr[0]); add('b',pr[1]);
  BS.forEach(s=>add('b',{bs:s, id:'bl-'+s.i, title:'拼讀 '+s.t}));
  (D.under||[]).forEach(u=>add('u',{U:u, id:u.id, title:u.t}));
  LS('2').forEach((l,i)=>{ if(i===8) add('2',pr[2]); if(i===11) add('2',pr[3]); add('2',l); });
  pr.slice(4,7).forEach(x=>add('2',x));
  LS('3').forEach(l=>add('3',l)); pr.slice(7).forEach(x=>add('p',x)); LS('p').forEach(l=>add('p',l));
  LS('4').forEach(l=>add('4',l)); LS('5').forEach(l=>add('5',l)); LS('6').forEach(l=>add('6',l));
  out.forEach((n,i)=>n.i=i); PATH=out; out.forEach(n=>{ try{ sceneOf(n); }catch(e){ console.error('scene', n.id, e); } }); return PATH; }
const nodeHref = n => n.L ? 'lesson/'+n.L.id : n.U ? 'under/'+n.id : 'blend/'+n.bs.i;
function nodeDone(n){ return n.U ? !!P.done[n.id] : n.L ? !!P.done[n.L.id] : !!blendDone()[n.bs.i]; }
function nextNode(){ return path().find(n=>!nodeDone(n))||null; }
function goNode(n){ go(nodeHref(n)); }
const COMBO_EX={10:[0,1,3],22:[0,1,3]};
function comboEx(L){ return (COMBO_EX[L.n-1]||[0,1,2]).map(i=>L.items[i]).filter(Boolean); }
/* ---------- 小美的故事 ---------- */
function chapOf(n){ const N=path().length, K=D.story.length; return Math.min(K-1, Math.floor(n.i*K/N)); }
/* ---------- 每一課一個獨一無二的場景：用這一課自己的字、句子、文法，放在這一章的場所 ---------- */
const FW={i:'我',you:'你',is:'是',are:'是',am:'是',a:'一個',an:'一個',the:'那個',this:'這個',that:'那個',it:'它',my:'我的',your:'你的',look:'看',at:'（看）',for:'代表',like:'喜歡',see:'看見',have:'有',can:'會',read:'讀',what:'什麼',does:'（助動詞）',mean:'意思',means:'意思是',"let's":'我們來',count:'數',number:'號碼',please:'請',where:'哪裡',go:'去',to:'到',want:'想要',do:'做',hurts:'痛',touch:'摸',and:'和',yes:'是的',no:'不',very:'很',"i'm":'我是',"it's":'它是',on:'在',in:'在',birthday:'生日',good:'好',job:'工作',here:'這裡',need:'需要',near:'附近',so:'好',cute:'可愛',nice:'美',really:'真的',too:'也',ok:'好',or:'還是',new:'新的'};
function glossOf(en){ return String(en).split(' ').map(t=>{ if(/^[A-Z][.!?,]?$/.test(t) && / is for /.test(en)) return '字母 '+t.replace(/[.!?,]/,''); const k=gtok(t); return GL[k]||FW[k]||''; }); }
const zc1 = z => String(z||'').split(/[／/、，,]/)[0].replace(/（.*?）|\(.*?\)/g,'').trim();
const cap = x => x.charAt(0).toUpperCase()+x.slice(1);
const LETS=/^(go|eat|drink|look|watch|listen|talk|read|write|sleep|walk|run|sit|stand|buy|play|cook|study|learn|wait|work|wash|help|swim|sing|dance|call|open|close|start|stop|come|speak|pay|make|get|rest|drive|clean|shop|meet|try|ask|answer|travel)$/;
const FEEL=/^(hungry|thirsty|tired|happy|sad|sick|busy|young|old|tall|short|right|wrong)$/;
function wordCore(L, its, cs){ const w=its.map(x=>x.en), lw=w.map(x=>x.toLowerCase()), z=its.map(x=>zc1(x.zh)), cat=L.title.replace(/\s*\d+$/,''), ME='小美', AMY='Amy';
  const W=k=>lw[k%lw.length], Z=k=>z[k%z.length];
  const adj=k=>FEEL.test(W(k))?[`I'm ${W(k)}.`,`我${Z(k)}。`]:[`It's very ${W(k)}.`,`它很${Z(k)}。`];
  const mean=k=>[`What does ${w[k%w.length]} mean?`,`${w[k%w.length]} 是什麼意思？`];
  const dm=k=>/day$/i.test(W(k))?[`See you on ${w[k%w.length]}!`,`${Z(k)}見！`]:[`My birthday is in ${w[k%w.length]}.`,`我的生日在${Z(k)}。`];
  const vb=k=>LETS.test(W(k))?[`Let's ${W(k)}!`,`我們來${Z(k)}吧！`]:mean(k);
  const bePl=k=>/^(clothes|shoes)$/.test(W(k))?'are':'is';
  const T={
   '數字':[[ME,`Let's count: ${W(0)}, ${W(1)}, ${W(2)}!`,`我們來數：${Z(0)}、${Z(1)}、${Z(2)}！`],[AMY,`Number ${W(3)}, please.`,`請給我 ${Z(3)} 號。`],[ME,`${cap(W(4))}! Good job!`,`${Z(4)}！很棒！`]],
   '顏色':[[ME,`The ${cs.obj} is ${W(0)}.`,`${cs.objZh}是${Z(0)}的。`],[AMY,`I like ${W(1)}.`,`我喜歡${Z(1)}。`],[ME,`Is it ${W(2)} or ${W(3)}?`,`是${Z(2)}還是${Z(3)}？`]],
   '家人':[[ME,`This is my ${W(0)}.`,`這是我的${Z(0)}。`],[AMY,`Is this your ${W(1)}?`,`這是你的${Z(1)}嗎？`],[ME,`Yes! And that is my ${W(2)}.`,`對！那是我的${Z(2)}。`]],
   '身體':[[ME,`My ${W(0)} hurts.`,`我的${Z(0)}痛。`],[AMY,`Touch your ${W(1)}!`,`摸摸你的${Z(1)}！`],[ME,`This is my ${W(2)}.`,`這是我的${Z(2)}。`]],
   '食物飲料':[[ME,`I want ${W(0)}.`,`我想要${Z(0)}。`],[AMY,`Do you like ${W(1)}?`,`你喜歡${Z(1)}嗎？`],[ME,`Yes! And ${W(2)}, please.`,`喜歡！還要${Z(2)}，謝謝。`]],
   '動物':[[ME,`Look at the ${W(0)}!`,`看那隻${Z(0)}！`],[AMY,`I like the ${W(1)}.`,`我喜歡${Z(1)}。`],[ME,`The ${W(2)} is so cute.`,`${Z(2)}好可愛。`]],
   '天氣與自然':[[ME,`Look at the ${W(0)}!`,`看那個${Z(0)}！`],[AMY,`I like the ${W(1)}.`,`我喜歡${Z(1)}。`],[ME,`The ${W(2)} is so nice.`,`${Z(2)}好美。`]],
   '地點':[[AMY,`Where is the ${W(0)}?`,`${Z(0)}在哪裡？`],[ME,`Let's go to the ${W(1)}.`,`我們去${Z(1)}吧。`],[AMY,`Is the ${W(2)} near here?`,`${Z(2)}在附近嗎？`]],
   '日常物品與交通':[[AMY,`Where ${bePl(0)} my ${W(0)}?`,`我的${Z(0)}在哪裡？`],[ME,`Here ${bePl(1)} your ${W(1)}.`,`你的${Z(1)}在這裡。`],[AMY,`I need my ${W(2)}, too.`,`我也需要我的${Z(2)}。`]],
   '星期與月份':[[ME,...dm(0)],[AMY,...dm(1)],[ME,`${w[2%w.length]}? OK!`,`${Z(2)}？好！`]],
   '動詞（動作）':[[ME,...vb(0)],[AMY,...vb(1)],[ME,`${cap(W(2))} means 「${Z(2)}」.`,`${W(2)} 的意思是「${Z(2)}」。`]],
   '形容詞（描述）':[[ME,...adj(0)],[AMY,...adj(1)],[ME,...adj(2)]] };
  let r=T[cat] || [[AMY,...mean(0)],[ME,`It means 「${Z(0)}」.`,`意思是「${Z(0)}」。`],[AMY,`And ${w[1%w.length]}? ${cap(w[2%w.length])}?`,`那 ${w[1%w.length]}（${Z(1)}）呢？${w[2%w.length]}（${Z(2)}）呢？`]];
  return r.map(l=>[l[0], l[1].replace(/to the home\b/,'home').replace(/the home\b/,'home'), l[2]]); }
function sceneOf(n){ if(n._sc) return n._sc;
  if(n.U){ const c=chapOf(n), ch=D.story[c], cs=D.chap[c], u=n.U, lines=u.scene.lines;
    return n._sc={c, ch, s:{title:cs.place+'・'+n.title, pic:ch.icon+u.scene.pic, lines, words:u.kw, say:u.scene.say.map((k,q)=>({en:lines[k][1], zh:lines[k][2], g:glossOf(lines[k][1]), id:addItem({id:'ph-'+n.id+'-'+q, type:'sent', en:lines[k][1], zh:lines[k][2], emoji:Array.from(u.scene.pic)[0], hint:'', say:lines[k][1]})}))}}; }
  const c=chapOf(n), ch=D.story[c], cs=D.chap[c], first=path().findIndex(x=>chapOf(x)===c), j=n.i-first, L=n.L, ME='小美', AMY='Amy', sp=k=>k%2?AMY:ME;
  const op=cs.open[j%cs.open.length]; let lines, words, pic, say=[1,2];
  const its = L ? L.items.map(id=>ITEMS[id]) : n.bs.items;
  if(!L){ const b=its; words=b.map(x=>x.w); pic=b.slice(0,3).map(x=>x.emoji).join('');
    lines=[op].concat(n.bs.cv ? [[ME,`${b[0].w}, ${b[1].w}!`,`${b[0].zh}、${b[1].zh}！`],[AMY,`${b[2].w}, ${b[3].w}!`,`${b[2].zh}、${b[3].zh}！`],[ME,`${b[4].w}! I can read ${b[4].w}.`,`${b[4].zh}！我會讀 ${b[4].w}。`]]
      : [0,1,2].map(k=>[sp(k), b[k].ex, b[k].gl.join('')])); }
  else if(L.kind==='letter'){ words=its.map(x=>x.word.toLowerCase()); pic=its.map(x=>x.emoji).join(''); lines=[op].concat(its.map((it,k)=>[sp(k), `${it.U} is for ${it.word}.`, `${it.U} 是 ${it.word}（${it.wordZh}）的 ${it.U}。`])); if(lines.length<4) lines.push([sp(2), `${cap(its[0].word)} and ${its[its.length-1].word.toLowerCase()}!`, `${its[0].wordZh}和${its[its.length-1].wordZh}！`]); }
  else if(L.kind==='phon'){ const w=its.map(x=>x.en.toLowerCase()), z=its.map(x=>zc1(x.zh)), v=j%3; words=w; pic=its.slice(0,3).map(x=>x.emoji).join('');
    lines=[op].concat(v===0?[[ME,`I can read ${w[0]}.`,`我會讀 ${w[0]}（${z[0]}）。`],[AMY,`Can you read ${w[1]}?`,`你會讀 ${w[1]}（${z[1]}）嗎？`],[ME,`Yes! ${cap(w[1])} and ${w[2]}.`,`會！${z[1]}和${z[2]}。`]]
      : v===1?[[AMY,`Look! ${cap(w[0])}!`,`看！${z[0]}！`],[ME,`I see ${w[0]} and ${w[1]}.`,`我看到${z[0]}和${z[1]}。`],[AMY,`And ${w[2]}, too!`,`還有${z[2]}！`]]
      : [[ME,`Let's read: ${w[0]}, ${w[1]}.`,`我們來讀：${z[0]}、${z[1]}。`],[AMY,`What does ${w[2]} mean?`,`${w[2]} 是什麼意思？`],[ME,`It means 「${z[2]}」.`,`意思是「${z[2]}」。`]]); }
  else if(L.kind==='word'){ words=its.map(x=>x.en.toLowerCase()); pic=its.slice(0,3).map(x=>x.emoji).join(''); lines=[op].concat(wordCore(L, its, cs)); }
  else if(L.kind==='dlg'){ const m={A:(cs.who!==ME&&cs.who!==AMY?cs.who:AMY),B:ME}; words=its.map(x=>x.en); pic=its[0].emoji+'💬'+its[1].emoji; lines=its.slice(0,4).map(x=>[m[x.spk]||ME, x.en.replace(/\bLin\b/g,'Mei'), x.zh.replace(/Lin/g,'小美')]); say=[0,1]; }
  else if(L.kind==='prin'){ words=its.map(x=>x.en); pic=its.slice(0,3).map(x=>x.emoji).join(''); lines=[op].concat(its.slice(0,3).map((it,k)=>/\s/.test(it.en)?[sp(k), it.en, it.zh]:[sp(k), `What does ${it.en} mean?`, `${it.en} 是什麼意思？（${it.zh}）`])); }
  else { words=its.map(x=>x.en); pic=its.slice(0,3).map(x=>x.emoji).join(''); lines=[op].concat(its.slice(0,3).map((it,k)=>[k===2&&cs.who!==ME&&cs.who!==AMY?cs.who:sp(k), it.en, it.zh])); }
  if(L&&L.kind!=='dlg' && lines[1][0]===lines[0][0]) lines=lines.map((l,k)=>k?[l[0]===ME?AMY:l[0]===AMY?ME:l[0], l[1], l[2]]:l);
  const sc={title:cs.place+'・'+n.title, pic:ch.icon+(pic||''), lines, words,
    say:say.map((k,q)=>({en:lines[k][1], zh:lines[k][2], g:glossOf(lines[k][1]), id:addItem({id:'ph-'+n.id+'-'+q, type:'sent', en:lines[k][1], zh:lines[k][2], emoji:Array.from(pic||ch.icon)[0], hint:'', say:lines[k][1]})}))};
  return n._sc={c, ch, s:sc}; }
const WHO={'小美':'👧','路人':'🧑‍💼','Amy':'👱‍♀️','媽媽':'👩','Tom':'🧑','醫生':'👩‍⚕️','老闆':'🧑‍🌾','服務生':'🧑‍🍳','司機':'🧑‍✈️','地勤':'🧑‍💼'};
function miniMap(){ const nn=nextNode(), cur=nn?chapOf(nn):D.story.length-1, ps=path();
  return `<a class="card minimap" href="#/course"><div class="mm-row">${D.story.map((ch,c)=>`<span class="mm ${c<cur?'ok':c===cur?'cur':''}">${c===cur?'<em class="me">👧</em>':''}${ch.icon}</span>`).join('<i></i>')}</div>
   <small>📍 第 ${cur+1} 章：${esc(D.story[cur].t)}・全部 ${ps.filter(nodeDone).length} / ${ps.length} 課 ›</small></a>`; }
function sceneHTML(n){ const {c,ch,s}=sceneOf(n), key=s.say.map(p=>p.en);
  return `<div class="scene"><div class="sc-top">${ch.icon} 第 ${c+1} 章・${esc(ch.t)}</div><div class="sc-pic">${s.pic}</div><h2 class="center">${esc(s.title)}</h2>
   <div class="sc-lines">${s.lines.map((l,i)=>`<div class="sc-line ${l[0]==='小美'?'me':''}" data-li="${i}"><span class="who">${WHO[l[0]]||'🧑'}<small>${esc(l[0])}</small></span><div class="sb"><b>${esc(l[1])}${key.includes(l[1])?' ⭐':''}</b><span>${esc(l[2])}</span></div></div>`).join('')}</div>
   <button class="btn sound" id="scplay">▶ 聽這一段</button><small class="center">⭐ 是今天要學會說的話</small></div>`; }
function bindScene(n){ const {s}=sceneOf(n), rows=[...app.querySelectorAll('.sc-line')]; let tok=0;
  const vo=w=> w==='小美'?{pitch:1.25}:w==='Amy'?(altVoice()?{voice:altVoice()}:{pitch:1.05}):{pitch:0.85};
  const mark=i=>rows.forEach((r,j)=>r.classList.toggle('now',j===i));
  const play=()=>{ const my=++tok; let i=0; const st=()=>{ if(my!==tok||!document.getElementById('scplay')) return; if(i>=s.lines.length){ mark(-1); return; } mark(i); const l=s.lines[i]; speak(l[1], Object.assign({rate:0.85, onend:()=>{ i++; setTimeout(st,450); }}, vo(l[0]))); }; st(); };
  rows.forEach((r,i)=>r.onclick=()=>{ tok++; mark(i); const l=s.lines[i]; speak(l[1], vo(l[0])); });
  document.getElementById('scplay').onclick=()=>{ unlock(); play(); };
  return play; }
function sayHTML(n){ const {s}=sceneOf(n), steps=[], nb=t=>Math.ceil(t.split(' ').length/2)+1;
  s.say.forEach(p=>{ steps.push({d:p.en, s:p.en, v:'en', b:nb(p.en)}, {d:p.zh, s:p.zh, v:'zh', b:2}, {d:p.en, s:p.en, v:'en', b:nb(p.en)}); });
  return `<div class="center"><div class="emoji-big bounce">💬</div><h1>今天就能說</h1></div>${tbub('這兩句今天就能用喔 😊')}
   ${s.say.map(p=>`<div class="card sayc" data-say="${esc(p.en)}"><div class="gl big">${p.en.split(' ').map((w,i)=>`<span class="gw"><b>${esc(w)}</b><i>${esc(p.g[i]||'')}</i></span>`).join('')}</div><div class="zh big">${esc(p.zh)} 🔊</div></div>`).join('')}
   ${chantBox(steps,'🎵 跟著節拍唸')}<small class="center">這兩句會放進複習卡片 🃏</small>`; }
/* ---------- 節拍口訣（原創；Web Audio 鼓聲＋拍手，字一個一個亮） ---------- */
const CHANTS=[];
function chantBox(steps, title){ const id=CHANTS.push(steps)-1; return `<div class="card chant2"><h3>${esc(title)}</h3><div class="ckl">${steps.map((st,i)=>`<span class="ck">${esc(st.d)}</span>`).join(' ')}</div><div class="row-c"><button class="btn primary" data-chplay="${id}">▶ 一起唸</button><button class="btn soft" data-chstop2="1">⏹ 停</button></div></div>`; }
function beat(k){ const ac=acx(); if(!ac) return; const t=ac.currentTime;
  if(k%2===0){ const o=ac.createOscillator(), g=ac.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(45,t+0.15); g.gain.setValueAtTime(0.55,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+0.22); }
  else { const len=Math.floor(ac.sampleRate*0.08), buf=ac.createBuffer(1,len,ac.sampleRate), d=buf.getChannelData(0); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
    const src=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(); f.type='highpass'; f.frequency.value=1200; g.gain.value=0.3; src.buffer=buf; src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t); } }
async function playChant(id, box){ const steps=CHANTS[id]; if(!steps||!box) return; stopSpeak(); const my=++CHT, iv=60000/92, sp=[...box.querySelectorAll('.ck')]; let k=0;
  for(let i=0;i<steps.length;i++){ if(my!==CHT) return; const st=steps[i]; sp.forEach((x,j)=>x.classList.toggle('on',j===i));
    if(st.v==='en') speak(st.s,{rate:0.95}); else if(st.v==='zh'){ const t=TQ; speakT(st.s); TQ=t+1; } else if(st.v==='ph') playPh(st.s);
    for(let b=0;b<(st.b||1);b++){ if(my!==CHT) return; beat(k++); await wait(iv); } }
  sp.forEach(x=>x.classList.remove('on')); }
function letterChant(ls){ const st=[]; ls.forEach(l=>{ const it=ITEMS['let-'+l.toUpperCase()], z=ZH[l]||{};
  st.push({d:l.toUpperCase(), s:it.say, v:'en'}, {d:l.toUpperCase(), s:it.say, v:'en'}, {d:z.c||l, s:l, v:'ph'}, {d:z.c||l, s:l, v:'ph'}, {d:it.word, s:it.word, v:'en', b:2}); }); return st; }
function phonChant(L, ex){ const c=D.combo[L.n-1], m=(c.s[0].match(/「([^」]+)」/)||[])[1], foc=String(L.focus||'').replace(/[\[\]]/g,'').replace(/\|/g,'、'), st=[];
  if(m) st.push({d:foc, s:m, v:'zh'}, {d:foc, s:m, v:'zh'}, {d:m, s:m, v:'zh'}, {d:m, s:m, v:'zh'});
  ex.forEach(it=>st.push({d:it.en, s:it.say, v:'en'}, {d:it.en, s:it.say, v:'en'}, {d:it.zh, s:it.zh, v:'zh', b:2})); return st; }
function kjChant(t){ const p=t.split('，'); const st=p.map(x=>({d:x, s:x, v:'zh', b:3})); return st.concat(st); }
/* ---------- 音效與彩帶 ---------- */
function sfx(kind){ const ac=acx(); if(!ac) return; const t0=ac.currentTime; const N={ok:[[880,0],[1320,0.09]], no:[[330,0],[262,0.12]], win:[[523,0],[659,0.12],[784,0.24],[1047,0.36]]}[kind]||[];
  N.forEach(([fq,dl])=>{ const o=ac.createOscillator(), g=ac.createGain(), t=t0+dl; o.type=kind==='no'?'triangle':'sine'; o.frequency.value=fq; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(kind==='no'?0.12:0.22,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.3); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t+0.32); }); }
function confetti(n){ const box=document.createElement('div'); box.className='confetti'; const em=['⭐','🎉','✨','💖','🌟','🎈'];
  for(let i=0;i<(n||16);i++){ const e=document.createElement('span'); e.textContent=em[i%em.length]; e.style.left=(Math.random()*100)+'%'; e.style.animationDelay=(Math.random()*0.3)+'s'; e.style.fontSize=(18+Math.random()*18)+'px'; box.appendChild(e); }
  document.body.appendChild(box); setTimeout(()=>box.remove(),1900); }
function viewBlend(){ const d=blendDone(), ns=nextSet();
  const b1='英文跟拼音蠻像的喔 😊', b2='一個字母，一個聲音喔', b3='連起來就是一個字耶！';
  page('home', `<a class="back" href="#/home">‹ 回首頁</a><h1>🔤 拼讀練習</h1><p class="lead">看字母怎麼變成字：一個一個點、聽聲音，再連起來。</p>
   ${tbub(b1)}${tbub(b2)}${tbub(b3)}
   <div class="card rule">📌 字母有「名字」，也有「聲音」。<br>拼字的時候，唸的是<b>聲音</b>。<br>例：c 的名字是 see，聲音是「咳」。</div>
   ${ns?`<button class="btn primary huge" id="bgo">▶ ${d[0]?'繼續':'開始'}：${esc(ns.t)}</button>`:'<div class="card center"><div class="emoji-big">🏆</div><b>全部練完了！可以再挑一組複習。</b></div>'}
   ${BS.map(s=>`<a class="card lesson ${ns===s?'nextup':''}" href="#/blend/${s.i}"><div class="ln">${d[s.i]?'✅':(s.i+1)}</div><div class="lb"><b>${esc(s.t)}</b><small>${esc(s.items.map(x=>x.w).join('、'))}</small><small>${esc(s.n)}</small></div></a>`).join('')}
   ${vidHTML('blend')}`);
  autoT([b1,b2,b3]);
  const g=document.getElementById('bgo'); if(g) g.onclick=()=>{ unlock(); acx(); go('blend/'+ns.i); };
}
let B=null;
function startBlend(si){ si=+si; const S=BS[si]; if(!S) return go('course'); stopSpeak(); BT++; active=true;
  const steps=[{k:'bintro'}]; S.items.forEach((it,j)=>{ steps.push({k:'btiles', it, j}); if(!it.cv) steps.push({k:'bsent', it, j}); });
  shuffle(S.items).forEach(it=>steps.push({k:'bq', it})); steps.push({k:'bsay'}); steps.push({k:'bdone'});
  B={S, si, steps, i:0}; bStep(); }
function bframe(inner){ const pct=Math.round(B.i/(B.steps.length-1)*100);
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>${inner}</main>`;
  document.getElementById('quit').onclick=()=>{ BT++; stopSpeak(); B=null; FLOW=false; go('home'); }; window.scrollTo(0,0); }
function bNext(){ BT++; stopSpeak(); B.i++; bStep(); }
function bStep(){ const s=B.steps[B.i], S=B.S;
  if(s.k==='bintro'){ const fresh=S.L, cum=cumLetters(B.si);
    const vow=[...new Set(S.items.flatMap(it=>it.cv?[]:it.w.split('').filter(c=>'aeiou'.includes(c))))].filter(v=>!BS.slice(0,B.si).some(p=>!p.cv && p.items.some(x=>x.w.includes(v))));
    const b1 = S.cv ? '這些跟拼音一模一樣耶 😊' : '一個字母一個聲音喔 🔤';
    const b2 = S.cv ? '還不是單字啦，先暖身一下' : '連起來就是一個字耶！';
    const n=path().find(x=>x.bs===S);
    bframe(`${sceneHTML(n)}<div class="center intro"><p class="small">🧩 拼讀 · 第 ${n.i+1} / ${path().length} 課</p><h1>${esc(S.t)}</h1>${tbub(b1)}${tbub(b2)}
      ${S.cv?`<div class="card rule">📌 拼音裡 b＋a 唸 ba（爸）。<br>英文也一樣：<b>b 的聲音＋a 的聲音 → ba</b>。</div>`:''}
      ${vow.length?`<div class="card rule">📌 <b>為什麼這樣唸？</b><br>${vow.map(v=>esc(D.vowelWhy[v]||'')).join('<br>')}<br><small>夾在兩個子音中間的母音，唸短短的「聲音」，不是字母的名字。</small></div>`:''}
      ${fresh?chantHTML(fresh, '', '', true):''}
      <button class="btn primary huge" id="nx">開始拼 ▶</button></div>`);
    bindScene(n); if(fresh) bindChant(app); autoT([b1,b2]); document.getElementById('nx').onclick=()=>{ unlock(); acx(); bNext(); };
  }
  else if(s.k==='btiles') bTiles(s.it, s.j);
  else if(s.k==='bsent') bSent(s.it);
  else if(s.k==='bqintro'){ const b1='換你自己讀囉！👀', b2='看看字，選對的圖片喔';
    bframe(`<div class="center intro"><div class="emoji-big">👀</div><h1>你來讀</h1>${tbub(b1)}${tbub(b2)}${tbub('不會也沒關係啦，可以按提示喔 💡')}<button class="btn primary huge" id="nx">來讀 ▶</button></div>`);
    autoT([b1,b2]); document.getElementById('nx').onclick=bNext; }
  else if(s.k==='bq') bQuiz(s.it);
  else if(s.k==='bsay'){ const n=path().find(x=>x.bs===S); bframe(sayHTML(n)+'<div class="actions"><button class="btn primary" id="nx">我會說了 ▶</button></div>'); autoT(['這兩句今天就能用喔']);
    document.getElementById('nx').onclick=()=>{ sceneOf(n).s.say.forEach(p=>learnCard(p.id)); bNext(); }; }
  else if(s.k==='bdone'){ if(!blendDone()[B.si]) P.dayLesson=dayStr(); blendDone()[B.si]=true; markStudy(); save(); const m=rnd(PRAISE);
    bframe(`<div class="center intro"><div class="emoji-big bounce">🎉</div><h1>完成了！</h1>${tbub(m,'happy')}<div class="card mini">你自己拼出了：${B.S.items.map(x=>'<b>'+esc(x.w)+'</b> '+x.emoji).join('　')}</div>
      ${endBtns()}${vidLink('b')}</div>`);
    speakT(m.replace(/[!！]/g,'')); sfx('win'); confetti(28); bindEnd(); }
}
/* 一個字：字母方塊一個一個出現 → 點一下聽聲音 → 兩個連起來 → 再加一個 → 整個字 */
function bTiles(it, j){ const ls=it.w.split(''), keys=phKeys(it), n=ls.length;
  bframe(`<p class="small center">第 ${j+1} / ${B.S.items.length} 個字 · 一步一步拼</p>
   <div id="tbw">${tbub('點第一個字母，聽聽看它的聲音喔 👆')}</div>
   <div class="btiles" id="bt">${ls.map((l,k)=>`<button class="btile c${k%4} ${k===0?'show':''}" data-k="${k}"><b>${esc(l)}</b><small class="bz"></small></button>`).join('')}</div>
   <div class="bmerge" id="bm"></div>
   <div id="bmean"></div>
   <div class="actions" id="bact"></div>`);
  const tiles=[...app.querySelectorAll('.btile')], tbw=document.getElementById('tbw'), act=document.getElementById('bact'), bm=document.getElementById('bm');
  let say=t=>{ tbw.innerHTML=tbub(t); return sayT(t); };
  let tapped=0, busy=false;
  const lit=(a,b,cls)=>tiles.forEach((t,k)=>{ t.classList.toggle('lit', k>=a && k<=b); t.classList.toggle('tight', !!cls && k>=a && k<=b); });
  async function merge(upto){ const my=++BT; busy=true; act.innerHTML=''; const part=ls.slice(0,upto+1).join(''), snd=ls.slice(0,upto+1).map((l,k)=>k===1&&it.cv?'啊':tileSound(it,k));
    const last=upto===n-1;
    const line = upto===1 ? `${snd[0]}＋${snd[1]}，連快一點喔 → ${part}` : `再加 ${ls[upto]}「${snd[upto]}」→ ${part}`;
    say(line);
    bm.innerHTML=`<div class="mg-row">${snd.map((x,k)=>`<span class="mg" data-m="${k}">${esc(ls[k])}<small>${esc(x)}</small></span>`).join('<i>＋</i>')}<i>→</i><span class="mg-out">${esc(part)}</span></div><div class="mg-lab" id="ml">🐢 慢慢唸</div>`;
    const mgs=[...bm.querySelectorAll('.mg')], out=bm.querySelector('.mg-out'), ml=document.getElementById('ml');
    await wait(700);
    /* 慢：一個一個亮起來 */
    for(let k=0;k<=upto;k++){ if(my!==BT) return; lit(0,k); mgs.forEach((m,q)=>m.classList.toggle('on', q<=k)); await playPh(keys[k]); await wait(450); }
    if(my!==BT) return; ml.textContent='🐇 快一點'; lit(0,upto,1); bm.classList.add('fast'); await wait(300);
    /* 快：聲音黏在一起 */
    for(let k=0;k<=upto;k++){ if(my!==BT) return; await playPh(keys[k], 0.72); }
    if(my!==BT) return; await wait(250); out.classList.add('on');
    if(last){ ml.textContent='🗣️ 整個字'; await spP(it.w, {rate:0.7}); if(my!==BT) return; await wait(200); await spP(it.w); }
    else { ml.textContent='👍 '+part+' 連好了'; }
    busy=false; if(my!==BT) return;
    if(last) showMeaning(); else { tiles[upto+1].classList.add('show'); say('再點下一個字母喔 👆'); act.innerHTML=`<button class="btn soft" id="again">🔁 再連一次</button>`; document.getElementById('again').onclick=()=>merge(upto); }
  }
  function showMeaning(){ const b1 = it.cv ? `${it.w} 就像拼音啦，是暖身` : `${it.w} 就是「${it.zh}」${it.emoji}`, b2 = it.cv ? `就像${it.life}` : `就像「${it.life}」`;
    document.getElementById('bmean').innerHTML=`<div class="card bmeaning center"><div class="emoji-big">${it.emoji}</div><div class="en-big">${esc(it.w)}</div><div class="zh big">${esc(it.zh)}</div><div class="life">👉 ${esc(it.life)}</div></div>${tbub(b1)}${tbub(b2)}`;
    act.innerHTML=`<button class="btn soft" id="again">🔁 再連一次</button><button class="btn primary" id="nx">${it.cv?'下一個 ▶':'用在句子裡 ▶'}</button>`;
    document.getElementById('again').onclick=()=>merge(n-1); document.getElementById('nx').onclick=bNext;
    autoT([b1,b2]); window.scrollTo(0, document.body.scrollHeight); }
  tiles.forEach((t,k)=>t.onclick=async()=>{ if(busy || !t.classList.contains('show')) return; unlock(); acx();
    const l=ls[k], z=tileSound(it,k), first=(k===tapped);
    t.querySelector('.bz').textContent=z; t.classList.add('heard'); lit(k,k); const my=++BT; stopSpeak();
    await playPh(keys[k]); if(my!==BT) return;
    let line = (it.cv && k===1) ? 'a 在這裡唸「啊」，像拼音 a' : `${l} 的聲音是「${z}」`;
    if(!it.cv && k===n-1 && ZH[l] && ZH[l].e) line = `${l} 在字後面，唸「${z}」`;
    await say(line); if(my!==BT) return; await playPh(keys[k]);
    if(first){ tapped++;
      if(k===0){ tiles[1].classList.add('show'); say('再點下一個字母喔 👆'); }
      else { act.innerHTML=`<button class="btn primary huge" id="mg">🔗 ${k===1?'連起來':'再連起來'}</button>`; document.getElementById('mg').onclick=()=>merge(k); } }
  });
  autoT(['點第一個字母，聽聽看它的聲音喔']);
}
/* 例句：每個英文字下面都有中文，老師一個字一個字講為什麼 */
function bSent(it){ const ws=it.ex.split(' '), whyOf=(w,k)=>{ const t=gtok(w); if(t===it.w) return `${it.w} ＝ ${it.zh} ${it.emoji}`; return (D.why||{})[t] || `${w.replace(/[.!?]/g,'')} ＝ ${it.gl[k]}`; };
  const full=it.gl.join(''); let k=-1;
  bframe(`<p class="small center">用在句子裡</p>
    <div class="card bsent center"><div class="gl big">${ws.map((w,q)=>`<span class="gw" data-q="${q}"><b>${esc(w)}</b><i>${esc(it.gl[q]||'')}</i></span>`).join('')}</div>
    <div class="zh big">${esc(full)}</div>${speakBtns(it.ex)}</div>
    <div id="why">${tbub('意思是：'+full,'happy')}</div><p class="small center">點一個字，老師講給你聽 👆</p><div class="actions"><button class="btn primary" id="nx">下一個 ▶</button></div>`);
  const gws=[...app.querySelectorAll('.gw')], nx=document.getElementById('nx'), wy=document.getElementById('why');
  speak(it.ex, {rate:0.7}); autoT(['意思是：'+full]);
  gws.forEach((g,q)=>g.onclick=()=>{ gws.forEach(x=>x.classList.toggle('now', x===g)); const t=whyOf(ws[q],q); wy.innerHTML=tbub(t); speakT(t); });
  nx.onclick=bNext; return;
  nx.onclick=()=>{ k++; if(k<ws.length){ gws.forEach((g,q)=>g.classList.toggle('now', q===k)); const t=whyOf(ws[k],k); wy.innerHTML=tbub(t); speakT(t); nx.textContent = k<ws.length-1 ? '下一個字 ▶' : '整句連起來 ▶'; }
    else if(k===ws.length){ gws.forEach(g=>g.classList.remove('now')); const t='意思是：'+full; wy.innerHTML=tbub(t,'happy'); speakT(t); speak(it.ex,{rate:0.7}); nx.textContent='我懂了，下一個 ▶'; }
    else bNext(); };
}
/* 你來讀：只看字，選圖 */
function bQuiz(it){ const others=shuffle(B.S.items.filter(x=>x!==it)).slice(0,2), o=shuffle([it].concat(others)); let miss=0;
  const lab=x=>x.cv?((x.life.match(/「(.)」/)||[])[1]||x.zh):x.zh;
  bframe(`<p class="small center">你來讀 👀</p>${tbub('換你讀囉！是哪個意思呢？')}
   <div class="btiles quiz">${it.w.split('').map((l,k)=>`<span class="btile show c${k%4}"><b>${esc(l)}</b></span>`).join('')}</div>
   <div class="row-c"><button class="btn soft" id="hint">💡 提示：一個一個聲音</button></div>
   <div class="opts">${o.map((x,q)=>`<button class="opt" data-q="${q}"><span class="oe">${x.emoji}</span>${esc(lab(x))}</button>`).join('')}</div><div id="fb"></div>`);
  document.getElementById('hint').onclick=async()=>{ unlock(); acx(); const my=++BT; const ts=[...app.querySelectorAll('.btile')]; const ks=phKeys(it);
    for(let q=0;q<ks.length;q++){ if(my!==BT) return; ts.forEach((t,r)=>t.classList.toggle('lit', r===q)); await playPh(ks[q]); await wait(400); } ts.forEach(t=>t.classList.remove('lit')); };
  app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ const x=o[+b.dataset.q], fb=document.getElementById('fb');
    if(x===it){ sfx('ok'); confetti(10); app.querySelectorAll('.opt').forEach(y=>y.disabled=true); b.classList.add('right'); const m=rnd(D.cheers); fb.innerHTML=tbub(m,'happy')+`<div class="card mini center"><b>${esc(it.w)}</b> ＝ ${esc(it.zh)} ${it.emoji}</div><button class="btn primary" id="cont">繼續 ▶</button>`;
      spP(it.w,{rate:0.75}).then(()=>speakT(m.replace(/[!！]/g,''))); document.getElementById('cont').onclick=bNext; }
    else { sfx('no'); miss++; b.classList.add('soft-miss'); b.disabled=true; fb.innerHTML=tbub(miss>1?'按 💡 提示喔，我們一個一個聽':'差一點點耶，我們再來一次喔 😊'); speakT(miss>1?'按提示喔，我們一個一個聽':'差一點點耶，我們再來一次喔'); } });
}


/* ---------- 🧱 拼字積木：看字母怎麼連成一個字、怎麼讀 ---------- */
let BKT=0;
const BK = () => D.blocks||[];
const DIG = {sh:1, ch:1, ee:1, oo:1};
function viewBlocks(){ BKT++; stopSpeak(); blocksIntro(); }
function blocksIntro(){
  const n=BK().length, next=Math.min(P.bkI||0, n);
  const mid=next>0 && next<n, done=n>0 && next>=n;
  const b1='一個字母就是一個音。從左到右唸，再唸快黏起來，就是一個字。';
  const goBtn=mid?`<button class="btn primary huge wide" id="pkgo">從第 ${next+1} 個繼續 ▶</button><button class="btn soft wide" id="pkfresh">從頭開始</button>`:
        done?`<button class="btn primary huge wide" id="pkgo">再練一次 ▶</button>`:
        `<button class="btn primary huge wide" id="pkgo">開始看 ▶</button>`;
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:0"></i></div></div>
    <div class="center intro pk-intro">
      <div class="emoji-mid">🧱</div>
      <h1>拼字積木</h1>
      <p class="lead"><b>一個字母 ＝ 一個音</b><br>從左到右唸，再唸快黏起來<br>＝ 一個字</p>
      <div class="card rule pk-demo">
        <p>📌 你會的拼音：</p>
        <div class="pk-eq"><span class="pk-mini">m</span><i>＋</i><span class="pk-mini c1">a</span><i>＝</i><b>ma</b><em>媽</em></div>
        <p>英文也一樣，常常再多接一個音：</p>
        <div class="pk-eq"><span class="pk-mini">h</span><i>＋</i><span class="pk-mini c1">o</span><i>＋</i><span class="pk-mini c2">t</span><i>＝</i><b>hot</b><em>熱</em></div>
      </div>
    </div>
    <div class="actions pk-act">${goBtn}</div></main>`;
  window.scrollTo(0,0);
  document.getElementById('quit').onclick=()=>{ BKT++; stopSpeak(); go('home'); };
  const start=from=>{ unlock(); acx(); P.bkI=from; save(); showBrick(from,{auto:true}); };
  document.getElementById('pkgo').onclick=()=>start(done?0:next);
  const fr=document.getElementById('pkfresh'); if(fr) fr.onclick=()=>start(0);
  autoT([b1]);
}
function showBrick(i, opt){
  opt=opt||{};
  const items=BK(), it=items[i];
  if(!it) return blocksDone();
  BKT++; stopSpeak();
  const parts=it.parts, n=items.length, pct=n<=1?100:Math.round(i/(n-1)*100);
  const tiles=parts.map((p,k)=>{
    const di=DIG[p]?' di':'';
    return `<div class="pk-tile c${k%4}${di}" data-k="${k}"><b>${esc(p)}</b><small>${esc((D.blockHint||{})[p]||p)}</small></div>`;
  }).join('');
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:${pct}%"></i></div><span class="pk-n">${i+1} / ${n}</span></div>
    <div id="pkt">${tbub('一塊一塊聽喔')}</div>
    <div class="pk-stage">
      <div class="pk-tiles" id="pktiles">${tiles}</div>
      <div class="pk-word" id="pkword">${esc(it.w)}</div>
      <div class="pk-lab" id="pklab"></div>
    </div>
    <div id="pkmean"></div>
    <div class="actions pk-act" id="pkact">
      <button class="btn primary huge wide" id="pkplay">▶ 看它怎麼拼、怎麼讀</button>
    </div></main>`;
  window.scrollTo(0,0);
  document.getElementById('quit').onclick=()=>{ BKT++; stopSpeak(); go('home'); };
  document.getElementById('pkplay').onclick=()=>{ unlock(); acx(); playBrick(i,{}); };
  if(opt.auto){ unlock(); acx(); playBrick(i, opt); }
}
function setPkBub(t, cls){
  const mean=document.getElementById('pkmean');
  if(mean && mean.innerHTML){
    const top=document.getElementById('pkt'); if(top) top.innerHTML='';
    let el=document.getElementById('pkt2');
    if(!el){ el=document.createElement('div'); el.id='pkt2'; mean.appendChild(el); }
    el.innerHTML=tbub(t, cls||'');
    return;
  }
  const el=document.getElementById('pkt'); if(el) el.innerHTML=tbub(t, cls||'');
}
function bkSay(text, slow){ setPkBub(text); return capP(k=>speakT(text, !!slow, k), 2000+String(text).length*350); }
function playBtns(i, items){
  const last=i>=items.length-1, act=document.getElementById('pkact');
  if(!act) return;
  act.innerHTML=`<button class="btn soft" id="pkagain">🔁 再聽一次</button>
    <button class="btn soft" id="pkslow">🐢 慢一點</button>
    <button class="btn soft" id="pksay">🎤 換我唸</button>
    <button class="btn primary" id="pknext">${last?'完成了 ▶':'下一個 ▶'}</button>`;
  document.getElementById('pkagain').onclick=()=>{ unlock(); acx(); playBrick(i,{}); };
  document.getElementById('pkslow').onclick=()=>{ unlock(); acx(); playBrick(i,{slow:1}); };
  document.getElementById('pksay').onclick=()=>brickSay(i);
  document.getElementById('pknext').onclick=()=>{ unlock(); acx(); P.bkI=i+1; save(); if(last) blocksDone(true); else showBrick(i+1,{auto:true}); };
}
function brickSay(i){
  const it=BK()[i]; BKT++; stopSpeak();
  const t='換你囉！請大聲唸三次：'+it.w;
  setPkBub(t,'happy');
  document.getElementById('pkact').innerHTML=`<div class="card pk-sayme center wide"><div class="emoji-mid">🎤</div><p class="lead">請大聲唸 3 次</p><div class="en-big">${esc(it.w)}</div><div class="zh big">${esc(it.zh)}</div></div>
    <button class="btn primary huge wide" id="pkok">我唸好了</button>`;
  speakT(t);
  document.getElementById('pkok').onclick=()=>{ const m='好棒！再聽一次，或看下一個字喔'; setPkBub(m,'happy'); speakT(m); playBtns(i, BK()); };
}
async function playBrick(i, opt){
  const items=BK(), it=items[i]; if(!it) return;
  const my=++BKT; stopSpeak();
  const slow=!!(opt&&opt.slow), parts=it.parts;
  const tiles=()=>[...document.querySelectorAll('.pk-tile')];
  const alive=()=>my===BKT;
  const lit=k=>tiles().forEach((t,q)=>t.classList.toggle('lit', k===q));
  const lab=s=>{ const el=document.getElementById('pklab'); if(el) el.textContent=s; };
  const gap=cls=>{ const ts=document.getElementById('pktiles'); if(ts) ts.className='pk-tiles'+(cls?(' '+cls):''); };
  const ts0=document.getElementById('pktiles'), wr0=document.getElementById('pkword'), mn=document.getElementById('pkmean'), ac=document.getElementById('pkact');
  if(ts0){ ts0.className='pk-tiles'; tiles().forEach(t=>t.classList.remove('lit')); }
  if(wr0) wr0.classList.remove('on');
  if(mn) mn.innerHTML='';
  lab('');
  if(ac) ac.innerHTML='<p class="small center wide">聽完再繼續喔 👂</p>';
  const gap1=slow?900:520, gap2=slow?800:380;
  unlock(); acx();
  await bkSay(slow?'我們再慢一點聽喔':'一塊一塊聽喔', slow);
  if(!alive()) return;
  for(let k=0;k<parts.length;k++){ if(!alive()) return; lit(k); await playPh(parts[k]); await wait(gap1); }
  if(!alive()) return;
  lit(-1); lab('🐢 慢慢連起來'); gap('closer');
  await bkSay('現在慢慢連起來，像拼音一樣', slow);
  if(!alive()) return;
  for(let k=0;k<parts.length;k++){ if(!alive()) return; lit(k); await playPh(parts[k]); await wait(gap2); }
  if(!alive()) return;
  if(!slow){
    lab('🐇 快一點，黏在一起'); gap('tight');
    await bkSay('再快一點，黏在一起');
    if(!alive()) return;
    for(let k=0;k<parts.length;k++){ if(!alive()) return; lit(k); await playPh(parts[k], 0.72); }
  } else {
    lab('🐢 再連一次'); gap('tight'); await wait(280);
    for(let k=0;k<parts.length;k++){ if(!alive()) return; lit(k); await playPh(parts[k]); await wait(500); }
  }
  if(!alive()) return;
  lit(-1);
  const ts=document.getElementById('pktiles'), wr=document.getElementById('pkword');
  if(ts) ts.classList.add('merge');
  if(wr) wr.classList.add('on');
  lab('🗣️ 整個字');
  await wait(350); if(!alive()) return;
  await spP(it.w, {rate:slow?0.5:0.7}); if(!alive()) return;
  await wait(220); if(!alive()) return;
  await spP(it.w, {rate:slow?0.65:undefined}); if(!alive()) return;
  const mean=document.getElementById('pkmean');
  if(mean) mean.innerHTML=`<div class="card bmeaning pk-mean center"><div class="emoji-big">${it.emoji}</div><div class="en-big">${esc(it.w)}</div><div class="zh big">${esc(it.zh)} ${it.emoji}</div><p class="pk-py">👉 ${esc(it.py)}</p></div>`;
  await bkSay(it.w+' 就是「'+it.zh+'」'); if(!alive()) return;
  await bkSay(it.py); if(!alive()) return;
  if((P.bkI||0)<i+1){ P.bkI=i+1; save(); }
  playBtns(i, items);
  window.scrollTo(0, document.body.scrollHeight);
}
function blocksDone(just){
  BKT++; stopSpeak();
  const items=BK();
  if(just){ P.bkI=items.length; save(); }
  const m=items.length+' 個字都拼完了，好棒喔！你已經會把字母的音連成一個字了';
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:100%"></i></div></div>
    <div class="center intro"><div class="emoji-big bounce">🎉</div><h1>都拼完了！</h1>${tbub(m,'happy')}
    <div class="card mini">${items.map(x=>x.emoji+' '+esc(x.w)).join('　')}</div>
    <button class="btn primary huge" id="pkagain">🔁 再練一次</button>
    <button class="btn soft" id="hm">🏠 回首頁</button>
    </div></main>`;
  const leave=()=>{ BKT++; stopSpeak(); go('home'); };
  document.getElementById('quit').onclick=leave;
  document.getElementById('hm').onclick=leave;
  document.getElementById('pkagain').onclick=()=>{ unlock(); acx(); P.bkI=0; save(); showBrick(0,{auto:true}); };
  speakT(m);
  try{ sfx('win'); confetti(28); }catch(e){}
}

/* ---------- 🧠 怎麼看懂英文：10 個小課＋拆句子小工具 ---------- */
const ROLE={S:'主語',V:'動詞',O:'受詞',C:'樣子',P:'哪裡',T:'什麼時候',Q:'問句字',X:'其他',N:'名詞',A:'形容詞'};
const UHINT={V:'動作的字，會告訴你「在做什麼」',S:'主語是「誰」，通常在動作的前面',O:'受詞是動作做的「東西」',P:'要找「在哪裡」的那一塊',T:'要找「什麼時候」的那一塊',Q:'問句字像 Where、What，在最前面喔',C:'這塊在說「怎麼樣」',X:'再看看小字喔',N:'名詞是「東西」',A:'形容詞是「樣子」'};
const pDSL = s => [...String(s).matchAll(/\[(\w):([^\]=~]*)(?:=([^\]~]*))?(?:~([^\]]*))?\]([,.?!]*)/g)].map(m=>({r:m[1], t:m[2], z:m[3]||'', g:m[4]?m[4].split('/'):null, p:m[5]||''}));
const fromRow = c => ({r:c[0], t:c[1], z:c[2], g:String(c[3]||'').split('/'), p:c[4]||''});
const plainOf = cs => cs.map(c=>c.t+(c.p||'')).join(' ').replace(/ '/g,"'");
const wgOf = c => c.g || glossOf(c.t);
function blkHTML(c, o){ o=o||{}; const g=(o.gl&&c.t.trim().includes(' '))?wgOf(c):null;
  return `<span class="blk k-${c.r}${c.t[0]==="'"?' ct':''}${o.cls?' '+o.cls:''}" ${o.attr||''}><b>${esc(c.t)}${esc(c.p||'')}</b>${c.z?`<i>${esc(c.z)}</i>`:''}${o.tag?`<u>${ROLE[c.r]||''}</u>`:''}${g?`<s>${c.t.split(' ').map((w,j)=>`<em><q>${esc(w)}</q>${esc(g[j]||'·')}</em>`).join('')}</s>`:''}</span>`; }
function cardHTML(c){ let h='<div class="card ucard">'; if(c.h) h+=`<h3>${esc(c.h)}</h3>`;
  if(c.list) h+='<div class="ulist">'+c.list.map(r=>`<div class="ur">${r.map((x,i)=>`<span class="u${i}">${esc(x)}</span>`).join('')}</div>`).join('')+'</div>';
  (c.rows||[]).forEach(r=>{ const d=r[1], dsl=/\[/.test(d), cs=dsl?pDSL(d):[]; h+=`<div class="urow">${r[0]?`<span class="ulab">${esc(r[0])}</span>`:''}<div class="ublks">${dsl?cs.map(x=>blkHTML(x,{tag:c.tag})).join(''):`<span class="utxt">${esc(d)}</span>`}</div>${dsl&&!/[\u4e00-\u9fff]/.test(plainOf(cs))?`<button class="mini" data-say="${esc(plainOf(cs))}">🔊</button>`:''}</div>`; });
  if(c.slash){ const cs=pDSL(c.slash); h+=`<div class="slash">${cs.map(x=>`<span class="k k-${x.r}">${esc(x.t)}</span>`).join('<em> / </em>')}</div>`; }
  if(c.zh) h+=`<div class="uzh">${esc(c.zh)}</div>`; return h+'</div>'; }
function stepChunks(s){ if(s.keys){ let cs=[], zh=[]; s.keys.forEach(k=>{ const e=(D.chunked||[]).find(x=>x[0]===k); if(e){ cs=cs.concat(e[3].map(fromRow)); zh.push(e[1]); } }); return {cs, zh:zh.join(' '), en:s.keys.join(' ')}; }
  const cs=pDSL(s.s); return {cs, zh:s.zh||'', en:plainOf(cs)}; }
let U=null;
function uframe(inner){ const pct=Math.round(U.i/(U.steps.length-1)*100);
  app.innerHTML=`<main class="page run"><div class="runtop"><button class="x" id="quit" aria-label="離開">✕</button><div class="bar"><i style="width:${pct}%"></i></div></div>${inner}</main>`;
  document.getElementById('quit').onclick=()=>{ stopSpeak(); U=null; FLOW=false; go('home'); }; window.scrollTo(0,0); }
function uNext(){ stopSpeak(); U.i++; uStep(); }
function uCount(ok){ U.total++; if(ok) U.right++; sfx(ok?'ok':'no'); }
function startUnit(id){ const n=path().find(x=>x.id===id); if(!n||!n.U) return go('under'); stopSpeak(); active=true;
  U={n, u:n.U, i:0, right:0, total:0, steps:[{k:'intro'}].concat(n.U.steps, [{k:'say'},{k:'done'}])}; uStep(); }
function uStep(){ const s=U.steps[U.i], n=U.n, nx='<button class="btn primary huge" id="nx">下一步 ▶</button>', bindNx=()=>{ const b=document.getElementById('nx'); if(b) b.onclick=uNext; };
  if(s.k==='intro'){ const pv=path()[n.i-1]; let t=pv?pv.title:''; if(t.length>9) t=t.slice(0,8)+'…'; const b1=pv?'上次學了「'+t+'」喔，今天學怎麼看懂英文 🧠':'今天開始學怎麼看懂英文喔 🧠';
    uframe(`${sceneHTML(n)}${tbub(b1)}<p class="small center">🧠 怎麼看懂英文・第 ${U.u.id.slice(1)} / ${D.under.length} 課</p><button class="btn primary huge" id="nx">開始學 ▶</button>`);
    const play=bindScene(n); document.getElementById('nx').onclick=()=>{ unlock(); acx(); uNext(); };
    if(P.s.tauto) speakT(b1, false, ()=>{ if(P.s.auto && U && U.steps[U.i]===s) setTimeout(play,300); }); else if(P.s.auto) play(); }
  else if(s.k==='tb'){ uframe(`<h1 class="uh">${esc(U.u.t)}</h1>${s.b.map(b=>tbub(b)).join('')}${(s.v||[]).map(cardHTML).join('')}${nx}`); bindNx(); autoT(s.b); }
  else if(s.k==='read'){ const {cs,zh,en}=stepChunks(s);
    uframe(`<h1 class="uh">一塊一塊讀</h1>${tbub('先聽整句，再一塊一塊聽喔')}<div class="card ucard"><div class="slash">${cs.map(x=>`<span class="k k-${x.r}">${esc(x.t)}</span>`).join('<em> / </em>')}</div><div class="ublks big">${cs.map((x,i)=>blkHTML(x,{gl:1,tag:1,attr:'data-ci="'+i+'"'})).join('')}</div><div class="uzh">${esc(zh)}</div>
      <div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 整句</button><button class="btn sound slow" id="byb">🐢 一塊一塊聽</button></div></div>${nx}`); bindNx();
    const bl=[...app.querySelectorAll('.blk')]; let tk=0; const mark=i=>bl.forEach((b,j)=>b.classList.toggle('now',j===i));
    bl.forEach((b,i)=>b.onclick=()=>{ tk++; mark(i); speak(cs[i].t.replace(/^'/,"'"), {rate:0.7, onend:()=>mark(-1)}); });
    document.getElementById('byb').onclick=()=>{ unlock(); const my=++tk; let i=0; const st=()=>{ if(my!==tk||!document.getElementById('byb')) return; if(i>=cs.length){ mark(-1); setTimeout(()=>{ if(my===tk) speak(en,{rate:0.8}); },300); return; } mark(i); speak(cs[i].t, {rate:0.7, onend:()=>{ i++; setTimeout(st,350); }}); }; st(); };
    autoT(['先聽整句，再一塊一塊聽喔']); }
  else if(s.k==='mc'){ const opts=shuffle(s.o.map((t,i)=>({t,ok:i===s.a})));
    uframe(`<h1 class="uh">小測驗</h1><div class="card ucard"><div class="uq">${esc(s.q)}</div>${s.sp?`<button class="btn sound" data-say="${esc(s.sp)}">🔊 聽</button>`:''}</div><div class="opts">${opts.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('')}</div><div id="fb"></div>`);
    let miss=false; const fb=document.getElementById('fb');
    app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.i]; if(o.ok){ app.querySelectorAll('.opt').forEach(y=>y.disabled=true); b.classList.add('right'); uCount(!miss); confetti(10); const m=rnd(D.cheers); fb.innerHTML=tbub(m,'happy')+`<div class="card mini">${esc(s.w||'')}</div>${nx}`; speakT(m.replace(/[!！]/g,'')); bindNx(); }
      else { b.disabled=true; b.classList.add('soft-miss'); if(!miss){ miss=true; sfx('no'); } fb.innerHTML=tbub('差一點點耶，再想想看喔 😊'); } }); }
  else if(s.k==='tap'){ const {cs,zh,en}=stepChunks(s); let q=0, miss=false;
    uframe(`<h1 class="uh">點點看</h1><div id="tp">${tbub(s.asks[0][1])}</div><div class="card ucard"><div class="ublks big taps">${cs.map((x,i)=>`<button class="blk tapb" data-ci="${i}"><b>${esc(x.t)}${esc(x.p)}</b></button>`).join('')}</div><div id="tz" class="uzh"></div></div><div id="tfb"></div>`);
    const tp=document.getElementById('tp'), fb=document.getElementById('tfb');
    app.querySelectorAll('.tapb').forEach(b=>b.onclick=()=>{ const i=+b.dataset.ci, want=s.asks[q][0]; if(i===want){ const c=cs[i]; b.outerHTML=blkHTML(c,{tag:1,cls:'got'}); uCount(!miss); miss=false; q++; fb.innerHTML=''; if(q<s.asks.length){ tp.innerHTML=tbub(s.asks[q][1]); speakT(s.asks[q][1].replace(/^[①②③④] /,'')); } else { tp.innerHTML=tbub(rnd(D.cheers),'happy'); confetti(14); document.getElementById('tz').textContent=zh; fb.innerHTML=`<div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 聽整句</button></div>${nx}`; app.querySelectorAll('.tapb').forEach(x=>x.disabled=true); bindNx(); speak(en,{rate:0.8}); } }
      else { if(!miss){ miss=true; sfx('no'); } b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),400); const w=cs[want].r, m='不是這塊喔，再找找看～'+(UHINT[w]||''); fb.innerHTML=`<div class="fb soft">${esc(m)}</div>`; speakT('再找找看喔，'+(UHINT[w]||'')); } });
    speakT(s.asks[0][1].replace(/^[①②③④] /,'')); }
  else if(s.k==='build'){ const {cs,zh,en}=stepChunks(s), order=shuffle(cs.map((c,i)=>i)); let cur=[], miss=false;
    uframe(`<h1 class="uh">${esc(s.prompt||'排積木')}</h1>${tbub(s.prompt?'一塊一塊點，排出正確的順序':'把積木排成一句話喔')}<div class="card ucard"><div id="built" class="ublks big built"></div><div class="uzh">${esc(zh)}</div></div><div class="ublks big tiles2">${order.map(i=>`<button class="blk tile2 k-${cs[i].r}" data-k="${i}"><b>${esc(cs[i].t)}</b>${cs[i].z?`<i>${esc(cs[i].z)}</i>`:''}</button>`).join('')}</div><div id="bfb"></div><div class="actions"><button class="btn soft" id="undo">↩ 重來</button></div>`);
    const built=document.getElementById('built'), tl=[...app.querySelectorAll('.tile2')], fb=document.getElementById('bfb');
    const draw=()=>{ built.innerHTML=cur.map(k=>`<span class="blk k-${cs[k].r}"><b>${esc(cs[k].t)}${esc(cs[k].p)}</b></span>`).join(''); };
    tl.forEach(t=>t.onclick=()=>{ if(t.classList.contains('used')) return; const k=+t.dataset.k; t.classList.add('used'); cur.push(k); sfx('ok'); draw();
      if(cur.length===cs.length){ const ok=cur.every((k,j)=>k===j); if(ok){ uCount(!miss); confetti(14); tl.forEach(x=>x.disabled=true); fb.innerHTML=tbub(rnd(D.cheers),'happy')+`<div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 聽整句</button></div>${nx}`; document.getElementById('undo').style.display='none'; bindNx(); if(!/[\u4e00-\u9fff]/.test(en)) speak(en,{rate:0.8}); }
        else { if(!miss){ miss=true; sfx('no'); } fb.innerHTML='<div class="fb soft">順序有一點點不同喔，我們再排一次 😊</div>'; setTimeout(()=>{ cur=[]; tl.forEach(x=>x.classList.remove('used')); draw(); },900); } } });
    document.getElementById('undo').onclick=()=>{ cur=[]; tl.forEach(x=>x.classList.remove('used')); draw(); fb.innerHTML=''; }; }
  else if(s.k==='chunkit'){ const {cs,zh,en}=stepChunks(s); const toks=[], bounds=new Set();
    cs.forEach((c,ci)=>{ const ws=c.t.split(' '); ws.forEach((w,j)=>{ toks.push(w+(j===ws.length-1?c.p:'')); if(j===ws.length-1 && ci<cs.length-1) bounds.add(toks.length-1); }); });
    const cut=new Set(); let done=false;
    uframe(`<h1 class="uh">換你切切看</h1>${tbub('點字和字中間的 ｜，把句子切成塊')}<div class="card ucard"><div class="cutline">${toks.map((w,i)=>`<span class="cw">${esc(w)}</span>${i<toks.length-1?`<button class="gap" data-i="${i}" aria-label="切">｜</button>`:''}`).join('')}</div><div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 聽</button><button class="btn soft" id="hint">💡 提示</button></div></div><div id="cfb"></div><button class="btn primary huge" id="chk">✂️ 對答案</button>`);
    const gaps=[...app.querySelectorAll('.gap')], fb=document.getElementById('cfb');
    gaps.forEach(g=>g.onclick=()=>{ if(done) return; const i=+g.dataset.i; if(cut.has(i)){ cut.delete(i); g.classList.remove('on'); } else { cut.add(i); g.classList.add('on'); sfx('ok'); } });
    document.getElementById('hint').onclick=()=>{ const v=cs.find(c=>c.r==='V'); fb.innerHTML=`<div class="fb soft">先找動作（動詞）：${v?'它是「'+esc(v.t)+'」':''}。動詞通常自己一塊，或和助動詞一起喔</div>`; };
    document.getElementById('chk').onclick=()=>{ if(done){ uNext(); return; } done=true; const ok=cut.size===bounds.size&&[...cut].every(i=>bounds.has(i)); uCount(ok); if(ok) confetti(16);
      gaps.forEach(g=>{ const i=+g.dataset.i; g.disabled=true; g.classList.toggle('on',bounds.has(i)); g.classList.toggle('bad',cut.has(i)&&!bounds.has(i)); });
      const m=ok?rnd(D.cheers):'差一點點耶，老師的切法在下面，一起看看喔 😊';
      fb.innerHTML=tbub(m,ok?'happy':'')+`<div class="card ucard"><div class="ublks big">${cs.map(x=>blkHTML(x,{gl:1,tag:1})).join('')}</div><div class="uzh">${esc(zh)}</div><div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 聽整句</button></div></div>`;
      document.getElementById('chk').textContent='下一步 ▶'; speakT(m.replace(/[!！]/g,'')); }; }
  else if(s.k==='say'){ uframe(sayHTML(n)+'<div class="actions"><button class="btn primary" id="nx">我會說了 ▶</button></div>'); autoT(['這兩句今天就能用喔']); document.getElementById('nx').onclick=()=>{ sceneOf(n).s.say.forEach(p=>learnCard(p.id)); uNext(); }; }
  else if(s.k==='done'){ const acc=U.total?U.right/U.total:1, stars=acc>=0.9?3:acc>=0.6?2:1; const first=!P.done[n.id]; P.done[n.id]=Math.max(P.done[n.id]||0, stars); if(first) P.dayLesson=dayStr(); markStudy(); save();
    const m=rnd(PRAISE); uframe(`<div class="center intro"><div class="emoji-big bounce">🧠</div><h1>完成了！</h1><div class="stars">${'⭐'.repeat(stars)}</div>${tbub(m,'happy')}${endBtns('<a class="more" href="#/splitter">🔧 試試「拆句子小工具」</a><a class="more" id="again" href="javascript:void 0">🔁 再做一次</a>')}</div>`);
    speakT(m); sfx('win'); confetti(28); bindEnd(); document.getElementById('again').onclick=()=>startUnit(n.id); } }
/* 🧠 課程清單 */
function viewUnder(){ const ps=path().filter(n=>n.U), nn=ps.find(n=>!nodeDone(n)), d=ps.filter(nodeDone).length;
  page('course', `<h1>🧠 怎麼看懂英文</h1><p class="lead">10 個很短的小課：學會拆開一句英文，就看得懂囉 😊</p>
   <div class="card today"><div class="trow ${d===ps.length?'ok':''}"><span>${d===ps.length?'✅':'🧠'}</span><b>${d} / ${ps.length} 課完成</b></div><div class="bar"><i style="width:${Math.round(d/ps.length*100)}%"></i></div></div>
   ${nn?`<button class="btn primary huge" id="ugo">${d?'▶ 繼續：':'▶ 開始：'}${esc(nn.title)}</button>`:''}
   <div class="lrows">${ps.map(n=>{ const ok=nodeDone(n); return `<a class="lrow ${ok?'ok':''} ${n===nn?'nextup':''}" href="#/under/${n.id}"><span class="ln">${ok?'✅':n.U.id.slice(1)}</span><span class="lt">${esc(n.title)}</span>${n===nn?'<em>下一課</em>':''}</a>`; }).join('')}</div>
   <a class="ucta tool" href="#/splitter"><span>🔧</span><b>拆句子小工具</b><small>選一句學過的句子，看它怎麼拆</small></a>`);
  const g=document.getElementById('ugo'); if(g) g.onclick=()=>{ unlock(); acx(); FLOW=false; go('under/'+nn.id); }; }
/* 🔧 拆句子小工具 */
function learnedEn(){ const s=new Set(); LESSONS.forEach(L=>{ if(P.done[L.id]) L.items.forEach(id=>{ const it=ITEMS[id]; if(it) s.add(it.en); }); }); Object.keys(P.cards).forEach(id=>{ const it=ITEMS[id]; if(it) s.add(it.en); }); return s; }
let SPQ={q:'', all:null};
function viewSplitter(a){ const CH=D.chunked||[]; if(a!=null && a!=='' && CH[+a]) return splitDetail(+a);
  const L=learnedEn(), nl=CH.filter(e=>L.has(e[0])).length; if(SPQ.all===null) SPQ.all=nl===0;
  page('course', `<h1>🔧 拆句子小工具</h1><p class="lead">選一句，看它怎麼拆成 <span class="k k-S">主語</span> <span class="k k-V">動詞</span> <span class="k k-O">受詞</span> <span class="k k-P">其他</span></p>
   <input id="sq" class="sq" type="search" placeholder="🔍 找句子（英文或中文）" value="${esc(SPQ.q)}">
   <div class="chips"><button class="chip ${SPQ.all?'':'on'}" data-f="0">學過的（${nl}）</button><button class="chip ${SPQ.all?'on':''}" data-f="1">全部（${CH.length}）</button></div><div id="slist"></div>`);
  const draw=()=>{ const q=SPQ.q.trim().toLowerCase(); let rowsH=CH.map((e,i)=>[e,i]).filter(([e])=>(SPQ.all||L.has(e[0])) && (!q||e[0].toLowerCase().includes(q)||e[1].includes(q)));
    document.getElementById('slist').innerHTML = rowsH.length ? rowsH.slice(0,80).map(([e,i])=>`<a class="lrow ${L.has(e[0])?'ok':''}" href="#/splitter/${i}"><span class="ln">${L.has(e[0])?'✅':'💬'}</span><span class="lt">${esc(e[0])}<small>${esc(e[1])}</small></span></a>`).join('')+(rowsH.length>80?`<p class="small center">只顯示前 80 句，用上面的搜尋找找看 🔍</p>`:'') : `<p class="lead center">${SPQ.all?'找不到這句耶':'還沒有學過的句子，先學一課，或按「全部」看看 😊'}</p>`; };
  draw(); document.getElementById('sq').oninput=e=>{ SPQ.q=e.target.value; draw(); };
  app.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{ SPQ.all=b.dataset.f==='1'; app.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b)); draw(); }); }
function splitDetail(i){ const e=D.chunked[i], cs=e[3].map(fromRow), en=e[0];
  page('course', `<a class="back" href="#/splitter">‹ 回到清單</a><h1 class="uh">${esc(en)}</h1><p class="small center">${esc(e[2])}</p>
   <div class="card ucard"><div class="slash">${cs.map(x=>`<span class="k k-${x.r}">${esc(x.t)}</span>`).join('<em> / </em>')}</div><div class="ublks big">${cs.map((x,j)=>blkHTML(x,{gl:1,tag:1,attr:'data-ci="'+j+'"'})).join('')}</div><div class="uzh">${esc(e[1])}</div>
   <div class="row-c"><button class="btn sound" data-say="${esc(en)}">🔊 整句</button><button class="btn sound slow" data-say="${esc(en)}" data-rate="0.55">🐢 慢慢聽</button><button class="btn sound" id="byb">🔊 一塊一塊</button></div></div>
   <div class="card ucard legend"><b>顏色說明</b><div class="ublks"><span class="blk k-S"><b>主語</b><i>誰</i></span><span class="blk k-V"><b>動詞</b><i>做什麼</i></span><span class="blk k-O"><b>受詞</b><i>什麼</i></span><span class="blk k-P"><b>其他</b><i>哪裡／時間／樣子／問句字</i></span></div></div>
   <div class="actions"><button class="btn soft" id="pv">‹ 上一句</button><button class="btn primary" id="nxs">下一句 ›</button></div>`);
  const bl=[...app.querySelectorAll('.ublks.big .blk')]; let tk=0; const mark=j=>bl.forEach((b,k)=>b.classList.toggle('now',k===j));
  bl.forEach((b,j)=>b.onclick=()=>{ tk++; mark(j); speak(cs[j].t,{rate:0.7,onend:()=>mark(-1)}); });
  document.getElementById('byb').onclick=()=>{ unlock(); const my=++tk; let j=0; const st=()=>{ if(my!==tk||!document.getElementById('byb')) return; if(j>=cs.length){ mark(-1); return; } mark(j); speak(cs[j].t,{rate:0.7,onend:()=>{ j++; setTimeout(st,350); }}); }; st(); };
  const L=learnedEn(), CH=D.chunked, step=d=>{ let k=i; do{ k=(k+d+CH.length)%CH.length; }while(!SPQ.all && !L.has(CH[k][0]) && k!==i); go('splitter/'+k); };
  document.getElementById('pv').onclick=()=>step(-1); document.getElementById('nxs').onclick=()=>step(1); }

/* ---------- 啟動 ---------- */
window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); window.__BIP=e; if(route().v==='settings') render(); });
window.__APP = {LESSONS, ITEMS, STAGES, SPLIT:()=>D.chunked, blocks:()=>D.blocks, scenes:()=>path().map(n=>({id:n.id, title:n.title, kind:n.U?'unit':n.L?n.L.kind:'blend', s:sceneOf(n).s}))};
render();
if('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !window.INLINE_BUILD){ window.addEventListener('load', ()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  const had=!!navigator.serviceWorker.controller; let reloaded=false; navigator.serviceWorker.addEventListener('controllerchange', ()=>{ if(had && !reloaded){ reloaded=true; location.reload(); } }); }
})();
