/* ==========================================================================
   The roadmap page (index.html).

   1. Draws the plan from roadmap.js as two métro lines, A1 and A2.
   2. Finds out which chapters exist: it loads chapters/chNN.js for every
      planned chapter. A file that loads is a built chapter; one that fails
      simply isn't there yet. This works offline and on a web host.
   3. Shows each built chapter's progress from what the chapter page saved.
   4. For every chapter, makes the prompt that builds it (shared/prompts.js).
   ========================================================================== */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const typo=s=>String(s).replace(/'/g,'’');
const LS={get(k){try{return JSON.parse(localStorage.getItem('frA:'+k))}catch(e){return null}},set(k,v){try{localStorage.setItem('frA:'+k,JSON.stringify(v))}catch(e){}}};
let L=LS.get('lang')==='hu'?'hu':'en';
const HU={'Mon voyage en français':'Mon voyage en français','A French roadmap from A1 to A2: twenty stories, each with its grammar, games and exercises. Chapters 10 and 20 bring the whole level back with harder tasks.':'Francia útiterv A1-től A2-ig: húsz történet, mindegyikhez nyelvtan, játékok és feladatok. A 10. és a 20. fejezet az egész szintet ismétli, nehezebb feladatokkal.',
'Translations in':'Fordítás nyelve','Continue with chapter {n}':'Folytatás: {n}. fejezet','Start with chapter 1':'Kezdés: 1. fejezet',
'chapters ready':'fejezet kész','done in the ready chapters':'megoldva a kész fejezetekben',
'Line A1':'A1-es vonal','Line A2':'A2-es vonal','Beginner: chapters 1 to 10':'Kezdő: 1–10. fejezet','Elementary: chapters 11 to 20':'Alapfok: 11–20. fejezet','Challenge':'Kihívás',
'What you can do after {l}':'Amit az {l} után tudsz','Ticked when the chapters that teach it are finished.':'Kipipálva, ha az ezt tanító fejezeteket befejezted.','Chapter':'Fejezet',
'Not built yet':'Még nincs kész','Ready':'Kész','{p}% done':'{p}% kész','Open chapter {n}':'A(z) {n}. fejezet megnyitása','Grammar':'Nyelvtan','Theme':'Téma','Your progress':'Haladásod',
'Make the prompt to build it':'Készítsd el a promptot','Make the prompt to rebuild it':'Prompt az újraépítéshez',
'Story idea (leave empty to use the one above)':'Történetötlet (ha üres, a fenti marad)','Words you want among the 40 (optional)':'Szavak, amelyek legyenek a 40 között (nem kötelező)',
'Other wishes (optional)':'Egyéb kívánságok (nem kötelező)','Review words from earlier chapters':'Korábbi fejezetek szavainak ismétlése','The prompt':'A prompt',
'Copy the prompt':'Prompt másolása','Copied. Paste it into a new Claude chat and attach this folder as a zip.':'Kimásolva. Illeszd be egy új Claude-csevegésbe, és csatold ezt a mappát zipként.',
'Select the text and copy it.':'Jelöld ki a szöveget, és másold ki.',
'How to add a chapter':'Új fejezet hozzáadása','Open the chapter on its line and make the prompt.':'Nyisd meg a fejezetet a vonalon, és készítsd el a promptot.',
'Start a new Claude chat, paste the prompt and attach this whole folder as a zip.':'Indíts új Claude-csevegést, illeszd be a promptot, és csatold az egész mappát zipként.',
'Put the two files you get back (chNN.js and chNN.html) into the chapters folder. This page finds them by itself.':'A kapott két fájlt (chNN.js és chNN.html) tedd a chapters mappába. Ez az oldal magától megtalálja őket.',
'Story':'Történet','Words':'Szavak','Games':'Játékok','Gaps':'Pótlás','Build':'Építés','Translate':'Fordítás','Crossword':'Rejtvény','Write':'Írás',
'e.g. a small mystery at a train station':'pl. egy kis rejtély egy vasútállomáson','e.g. more speaking practice, a funny ending':'pl. több beszédgyakorlás, vicces befejezés'};
const t=(s,v)=>{let o=L==='hu'&&HU[s]||s;if(v)for(const k in v)o=o.split('{'+k+'}').join(v[k]);return o};
const X=v=>v==null?'':typeof v==='string'?v:(L==='hu'&&v.hu||v.en||'');
const TABS=['Story','Grammar','Words','Games','Gaps','Build','Translate','Crossword','Write'];
const R=window.ROADMAP,built={},open=new Set(),asked=new Set(),wish={};

// Each chapter file calls Workbook.chapter(); on this page that only registers it
window.Workbook={chapter(c){built[c.id]=c}};
let pending=R.length;
R.forEach(c=>{const s=document.createElement('script');s.src='chapters/'+c.id+'.js';
  s.onload=s.onerror=()=>{s.remove();if(--pending===0)draw()};document.head.appendChild(s)});

const sum=c=>LS.get('s:'+c.id+':'+L);                 // saved by the chapter page
const pct=c=>{const s=sum(c);return s&&s.n?Math.round(s.d/s.n*100):0};

function station(c){
  const b=!!built[c.id],p=pct(c),s=sum(c),isOpen=open.has(c.id);
  return`<li class="st${b?'':' todo'}${c.review?' star':''}" style="--p:${p}">
  <button type="button" class="stb" aria-expanded="${isOpen}" aria-controls="d-${c.id}" data-st="${c.id}">
    <span class="dot" aria-hidden="true"><b>${c.n}</b></span>
    <span class="txt">${c.review?`<em class="badge">${t('Challenge')}</em>`:''}<strong lang="fr">${esc(typo(c.title))}</strong><span>${esc(X(c.titles))}</span><small>${esc(X(c.focus))}</small></span>
    <span class="tag">${b?(p?t('{p}% done',{p}):t('Ready')):t('Not built yet')}</span></button>
  <div class="det" id="d-${c.id}" ${isOpen?'':'hidden'}>
    <p class="idea">${esc(X(c.idea))}</p>
    <h4>${t('Grammar')}</h4><ul>${c.grammar.map(g=>`<li>${esc(X(g))}</li>`).join('')}</ul>
    <h4>${t('Theme')}</h4><p>${esc(X(c.theme))}</p>
    ${b&&s?`<h4>${t('Your progress')}</h4><div class="bars">${TABS.map(n=>{const[a,z]=(s.tabs||{})[n.toLowerCase()]||[0,0];return`<div><span>${t(n)}</span><i style="--w:${z?a/z*100:0}%"></i><em>${a}/${z}</em></div>`}).join('')}</div>`:''}
    <div class="btns">${b?`<a class="btn" href="chapters/${c.id}.html">${t('Open chapter {n}',{n:c.n})}</a>`:''}<button type="button" class="${b?'alt':''}" data-ask="${c.id}" aria-expanded="${asked.has(c.id)}">${t(b?'Make the prompt to rebuild it':'Make the prompt to build it')}</button></div>
    ${asked.has(c.id)?promptBox(c):''}
  </div></li>`}

function promptBox(c){const w=wish[c.id]||(wish[c.id]={idea:'',words:'',wishes:'',review:true});
  return`<form class="pg" data-pg="${c.id}" onsubmit="return false">
    <label><span>${t('Story idea (leave empty to use the one above)')}</span><textarea id="idea-${c.id}" data-f="idea" rows="2">${esc(w.idea)}</textarea></label>
    <label><span>${t('Words you want among the 40 (optional)')}</span><input id="words-${c.id}" data-f="words" value="${esc(w.words)}"></label>
    <label><span>${t('Other wishes (optional)')}</span><input id="wishes-${c.id}" data-f="wishes" value="${esc(w.wishes)}" placeholder="${esc(t('e.g. more speaking practice, a funny ending'))}"></label>
    <label class="chk"><input type="checkbox" id="review-${c.id}" data-f="review" ${w.review?'checked':''}><span>${t('Review words from earlier chapters')}</span></label>
    <label><span>${t('The prompt')}</span><textarea class="out" id="out-${c.id}" rows="12" readonly>${esc(Prompts.chapter(c.n,w,built))}</textarea></label>
    <div class="btns"><button type="button" data-copy="${c.id}">${t('Copy the prompt')}</button><p class="note" role="status"></p></div></form>`}

// The level's "can do" list: ticked when every chapter that covers it is 80% done
function cando(lv){const items=(window.SYLLABUS[lv]||[]).filter(x=>x.k==='C');
  return`<details class="cando"><summary>${t('What you can do after {l}',{l:lv})}</summary><p class="lead">${t('Ticked when the chapters that teach it are finished.')}</p><ul>${items.map(x=>{const ch=R.filter(c=>(c.covers||[]).includes(x.id)),done=ch.length&&ch.every(c=>built[c.id]&&pct(c)>=80);
    return`<li class="${done?'yes':''}"><span aria-hidden="true">${done?'✓':''}</span>${esc(X(x))} <small>${ch.map(c=>c.n).join(', ')}</small></li>`}).join('')}</ul></details>`}

function draw(){
  document.documentElement.lang=L;
  const ready=R.filter(c=>built[c.id]),done=ready.length?Math.round(ready.reduce((n,c)=>n+pct(c),0)/ready.length):0;
  const last=R.find(c=>c.id===LS.get('last')&&built[c.id])||ready.find(c=>pct(c)<100)||ready[0];
  $('#app').innerHTML=`
<header class="hero"><div class="wrap"><div class="top">
  <div><h1 lang="fr">Mon voyage en français</h1><p class="sub">${t('A French roadmap from A1 to A2: twenty stories, each with its grammar, games and exercises. Chapters 10 and 20 bring the whole level back with harder tasks.')}</p></div>
  <div class="acts2"><div class="langs" role="group" aria-label="${t('Translations in')}"><button type="button" data-lang="en" lang="en" aria-pressed="${L==='en'}">English</button><button type="button" data-lang="hu" lang="hu" aria-pressed="${L==='hu'}">Magyar</button></div></div></div>
  <div class="stats"><p><b>${ready.length}/${R.length}</b> ${t('chapters ready')}</p><p><b>${done}%</b> ${t('done in the ready chapters')}</p>
  ${last?`<a class="btn big" href="chapters/${last.id}.html">${t(pct(last)?'Continue with chapter {n}':'Start with chapter 1',{n:last.n})}</a>`:''}</div></div></header>
<main class="wrap map">
  ${[['A1','Line A1','Beginner: chapters 1 to 10'],['A2','Line A2','Elementary: chapters 11 to 20']].map(([lv,name,sub])=>`<section class="lineCard ${lv.toLowerCase()}"><h2><span class="pill">${lv}</span>${t(name)}</h2><p class="lead">${t(sub)}</p><ol class="stations">${R.filter(c=>c.level===lv).map(station).join('')}</ol>${cando(lv)}</section>`).join('')}
</main>
<footer class="wrap how"><h2>${t('How to add a chapter')}</h2><ol>${['Open the chapter on its line and make the prompt.','Start a new Claude chat, paste the prompt and attach this whole folder as a zip.','Put the two files you get back (chNN.js and chNN.html) into the chapters folder. This page finds them by itself.'].map(s=>`<li>${t(s)}</li>`).join('')}</ol></footer>`}

document.addEventListener('click',e=>{
  const lang=e.target.closest('[data-lang]');if(lang){L=lang.dataset.lang;LS.set('lang',L);draw();return}
  const st=e.target.closest('[data-st]');if(st){const id=st.dataset.st;open.has(id)?open.delete(id):open.add(id);redraw(id);return}
  const ask=e.target.closest('[data-ask]');if(ask){const id=ask.dataset.ask;asked.has(id)?asked.delete(id):asked.add(id);redraw(id);const f=$(`#idea-${id}`);if(f)f.focus();return}
  const cp=e.target.closest('[data-copy]');if(cp){const id=cp.dataset.copy,out=$('#out-'+id),note=$('.note',cp.parentNode);
    const ok=()=>{note.textContent=t('Copied. Paste it into a new Claude chat and attach this folder as a zip.')};
    const manual=()=>{out.focus();out.select();try{if(document.execCommand('copy'))return ok()}catch(x){}note.textContent=t('Select the text and copy it.')};
    if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(out.value).then(ok,manual);else manual()}});
// Keeps the prompt in step with the wishes typed into it
document.addEventListener('input',e=>{const f=e.target.dataset.f,form=e.target.closest('[data-pg]');if(!f||!form)return;const id=form.dataset.pg,w=wish[id];
  w[f]=f==='review'?e.target.checked:e.target.value;$('#out-'+id).value=Prompts.chapter(R.find(c=>c.id===id).n,w,built)});
function redraw(id){const li=$(`[data-st="${id}"]`).closest('li'),c=R.find(x=>x.id===id);li.outerHTML=station(c)}
// Coming back from a chapter: show its new progress
addEventListener('pageshow',e=>{if(e.persisted&&pending===0)draw()});
})();
