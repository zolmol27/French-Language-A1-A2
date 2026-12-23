/* ==========================================================================
   The roadmap page (index.html).

   1. Draws the plan as five métro lines, A1 to C1 (levels.js, roadmap.js, plan_*.js).
   2. Finds out which chapters exist: it loads chapters/chNN.js for every
      planned chapter. A file that loads is a built chapter; one that fails
      simply isn't there yet. This works offline and on a web host.
   3. Shows each built chapter's progress from what the chapter page saved.
   4. For every chapter, makes the prompt that builds it (shared/prompts.js).
   5. Two more views: grammar by level, A1 to C1 (shared/grammar_levels.js),
      and every word of the built chapters, by chapter, with a word counter.
   6. The microphone test (shared/speech_check.js).
   7. At the bottom: the version and the problem log (shared/log.js), with the
      problems in words and the full log below them.
   ========================================================================== */
(function(){
'use strict';
// A page kept by the browser from an earlier version loads no theme.js, or an old one: fetch the page again, once
if (!FR.theme || !FR.theme.html) {
  let tried = true; try { tried = sessionStorage.getItem('frA:fresh'); sessionStorage.setItem('frA:fresh', '1'); } catch (e) { /* private mode */ }
  if (!tried && window.fetch) {
    const again = () => location.reload(); fetch(location.href.split('#')[0], { cache: 'reload' }).then(again, again); return;
  }
  FR.theme = { html: () => '' };
}
const {$,$$,esc,store:LS}=FR;
const typo=s=>String(s).replace(/'/g,'’');
let L=LS.get('lang')==='hu'?'hu':'en';
const HU={'Mon voyage en français':'Mon voyage en français','A French roadmap from A1 to C1: ten stories per level, each with its grammar, games and exercises. The last chapter of each level brings the whole level back with harder tasks.':'Francia útiterv A1-től C1-ig: szintenként tíz történet, mindegyikhez nyelvtan, játékok és feladatok. Minden szint utolsó fejezete az egész szintet ismétli, nehezebb feladatokkal.',
'Translations in':'Fordítás nyelve','Continue with chapter {n}':'Folytatás: {n}. fejezet','Start with chapter 1':'Kezdés: 1. fejezet',
'chapters ready':'fejezet kész','done in the ready chapters':'megoldva a kész fejezetekben',
'Line {l}':'{l}-es vonal','{name}: chapters {a} to {b}':'{name}: {a}–{b}. fejezet','Levels':'Szintek','Challenge':'Kihívás',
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
'Story':'Történet','Words':'Szavak','Games':'Játékok','Gaps':'Pótlás','Build':'Építés','Translate':'Fordítás','Crossword':'Rejtvény','Write':'Írás','Connect':'Kapcsolás','Listening':'Hallás','Talk':'Beszéd',
'Roadmap':'Útiterv','Grammar A1–C1':'Nyelvtan A1–C1','Vocabulary':'Szókincs','Microphone test':'Mikrofonteszt','Views':'Nézetek',
'Grammar by level':'Nyelvtan szintenként','What each level adds, from beginner to advanced. The chapter numbers open the chapter that teaches each point; grey ones are planned.':'Mit adnak hozzá az egyes szintek, a kezdőtől a felsőfokig. A fejezetszámok megnyitják azt a fejezetet, amely az adott pontot tanítja; a szürkék még csak tervben vannak.',
'Ready to study':'Tanulható','Planned':'Tervben','You can':'Amit tudsz','chapter {n}':'{n}. fejezet','not built yet':'még nincs kész',
'All the words':'Az összes szó','The 40 words of every built chapter, and from B2 the phrases for work. Tap the French to hear it.':'Minden kész fejezet 40 szava, B2-től a munkához való kifejezésekkel. Koppints a franciára, és meghallod.',
'words to learn':'tanulandó szó','phrases for work':'kifejezés a munkához','in {n} chapters':'{n} fejezetben','words you got right in a test':'szó helyes a tesztben','Search in French, English or Hungarian':'Keresés franciául, angolul vagy magyarul',
'No word matches.':'Nincs találat.','{a} of {b} right in the test':'{a}/{b} helyes a tesztben','from chapter {n}':'a(z) {n}. fejezetből','Build a chapter to see its words here.':'Készíts el egy fejezetet, és itt megjelennek a szavai.',
'Version {v}':'{v} verzió','What changed':'Mi változott','Problem log':'Hibanapló',
'If something goes wrong, such as the microphone, the details are written here. They stay on this device and never contain your answers.':'Ha valami nem működik, például a mikrofon, a részletek ide kerülnek. Ezen az eszközön maradnak, és soha nem tartalmazzák a válaszaidat.',
'Nothing has gone wrong so far.':'Eddig nem volt hiba.','no problems':'nincs hiba','{n} to look at':'{n} megnéznivaló','No problems in this version.':'Ebben a verzióban nincs hiba.','({n} times)':'({n} alkalommal)','It has worked again since then.':'Azóta újra működött.',
'Notes: {n}. Something was put right without you noticing, or a browser extension reported an error of its own.':'Megjegyzések: {n}. Valami magától helyreállt, vagy egy böngészőbővítmény jelezte a saját hibáját.','From an earlier version of this site: {n}. These no longer count.':'A webhely korábbi verziójából: {n}. Ezek már nem számítanak.','The full log':'A teljes napló','Download the log':'Napló letöltése','Copy the log':'Napló másolása','Clear the log':'Napló törlése','Copied.':'Kimásolva.',
'e.g. a small mystery at a train station':'pl. egy kis rejtély egy vasútállomáson','e.g. more speaking practice, a funny ending':'pl. több beszédgyakorlás, vicces befejezés'};
const t=(s,v)=>{let o=L==='hu'&&HU[s]||s;if(v)for(const k in v)o=o.split('{'+k+'}').join(v[k]);return o};
const X=v=>v==null?'':typeof v==='string'?v:(L==='hu'&&v.hu||v.en||'');
const TABS=[['story','Story'],['grammar','Grammar'],['words','Words'],['games','Games'],['gaps','Gaps'],['build','Build'],['connect','Connect'],['translate','Translate'],['listen','Listening'],['talk','Talk'],['crossword','Crossword'],['write','Write']];
const REPO='https://github.com/zolmol27/French-Language-A1-A2';
const R=window.ROADMAP,built={},open=new Set(),asked=new Set(),wish={};
const VIEWS=[['map','Roadmap'],['grammar','Grammar A1–C1'],['words','Vocabulary'],['speech','Microphone test']];
let view=VIEWS.some(v=>v[0]===location.hash.slice(1))?location.hash.slice(1):'map',query='';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,"'");

// Each chapter file calls Workbook.chapter(); on this page that only registers it
window.Workbook={chapter(c){built[c.id]=c}};
let pending=R.length;
R.forEach(c=>{const s=document.createElement('script');s.src='chapters/'+c.id+'.js?v='+FR.VERSION;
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
    ${b&&s?`<h4>${t('Your progress')}</h4><div class="bars">${TABS.filter(([k])=>(s.tabs||{})[k]).map(([k,n])=>{const[a,z]=s.tabs[k];return`<div><span>${t(n)}</span><i style="--w:${z?a/z*100:0}%"></i><em>${a}/${z}</em></div>`}).join('')}</div>`:''}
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
  FR.speechCheck.close();
  document.documentElement.lang=L;
  setTimeout(()=>{if(view==='words'&&query)filter()});
  const ready=R.filter(c=>built[c.id]),done=ready.length?Math.round(ready.reduce((n,c)=>n+pct(c),0)/ready.length):0;
  const last=R.find(c=>c.id===LS.get('last')&&built[c.id])||ready.find(c=>pct(c)<100)||ready[0];
  $('#app').innerHTML=`
<header class="hero"><div class="wrap"><div class="top">
  <div><h1 lang="fr">Mon voyage en français</h1><p class="sub">${t('A French roadmap from A1 to C1: ten stories per level, each with its grammar, games and exercises. The last chapter of each level brings the whole level back with harder tasks.')}</p></div>
  <div class="acts2">${FR.theme.html(L)}<div class="langs" role="group" aria-label="${t('Translations in')}"><button type="button" data-lang="en" lang="en" aria-pressed="${L==='en'}">English</button><button type="button" data-lang="hu" lang="hu" aria-pressed="${L==='hu'}">Magyar</button></div></div></div>
  <div class="stats"><p><b>${ready.length}/${R.length}</b> ${t('chapters ready')}</p><p><b>${done}%</b> ${t('done in the ready chapters')}</p>
  ${last?`<a class="btn big" href="chapters/${last.id}.html">${t(pct(last)?'Continue with chapter {n}':'Start with chapter 1',{n:last.n})}</a>`:''}</div></div></header>
<nav class="wrap views" role="tablist" aria-label="${t('Views')}">${VIEWS.map(([k,n])=>`<button type="button" role="tab" data-view="${k}" aria-selected="${view===k}">${t(n)}</button>`).join('')}</nav>
${view==='grammar'?grammarView():view==='words'?wordsView():view==='speech'?`<main class="wrap mt"><div class="sheet sc" id="speechCheck"></div></main><footer class="wrap how">${about()}</footer>`:`<nav class="wrap jump" aria-label="${t('Levels')}">${LEVELS.map(({id})=>`<a href="#line-${id}" class="pill lv-${id.toLowerCase()}">${id}</a>`).join('')}</nav>
<main class="wrap map">${LEVELS.map(line).join('')}</main>
<footer class="wrap how"><h2>${t('How to add a chapter')}</h2><ol>${['Open the chapter on its line and make the prompt.','Start a new Claude chat, paste the prompt and attach this whole folder as a zip.','Put the two files you get back (chNN.js and chNN.html) into the chapters folder. This page finds them by itself.'].map(s=>`<li>${t(s)}</li>`).join('')}</ol>${about()}</footer>`}`;
  if(view==='speech')FR.speechCheck.open($('#speechCheck'),L)}

/** One métro line: a level with its ten stations. */
function line({id,name,chapters:[a,b]}){
  return`<section class="lineCard lv-${id.toLowerCase()}" id="line-${id}"><h2><span class="pill">${id}</span>${t('Line {l}',{l:id})}</h2><p class="lead">${t('{name}: chapters {a} to {b}',{name:X(name),a,b})}</p><ol class="stations">${R.filter(c=>c.level===id).map(station).join('')}</ol>${cando(id)}</section>`}

/* ---------- Version and problem log ---------- */
function about(){const n=FR.log.all().length,{problems,notes,earlier}=FR.log.summary(),day=at=>new Date(at).toLocaleString(L==='hu'?'hu-HU':'en-GB',{dateStyle:'medium',timeStyle:'short'});
  return`<p class="ver">${t('Version {v}',{v:FR.VERSION})} · <a href="${REPO}/blob/main/CHANGELOG.md">${t('What changed')}</a></p>
  <details class="logbox"><summary>${t('Problem log')}: ${problems.length?t('{n} to look at',{n:problems.length}):t('no problems')}</summary><p class="lead">${t('If something goes wrong, such as the microphone, the details are written here. They stay on this device and never contain your answers.')}</p>
  ${n?`${problems.length?`<ul class="found">${problems.map(p=>`<li>${esc(X(p))}${p.times>1?' '+t('({n} times)',{n:p.times}):''} <small>${esc(day(p.last))}</small>${p.solved?` <b>${t('It has worked again since then.')}</b>`:''}</li>`).join('')}</ul>`:`<p><b>${t('No problems in this version.')}</b></p>`}
  ${notes?`<p>${t('Notes: {n}. Something was put right without you noticing, or a browser extension reported an error of its own.',{n:notes})}</p>`:''}${earlier?`<p>${t('From an earlier version of this site: {n}. These no longer count.',{n:earlier})}</p>`:''}
  <h3>${t('The full log')}</h3><pre tabindex="0">${esc(FR.log.text())}</pre><div class="btns"><button type="button" data-log="download">${t('Download the log')}</button><button type="button" class="alt" data-log="copy">${t('Copy the log')}</button><button type="button" class="alt" data-log="clear">${t('Clear the log')}</button><p class="note" role="status"></p></div>`:`<p>${t('Nothing has gone wrong so far.')}</p>`}</details>`}
function logAction(b){const box=b.closest('.logbox'),note=$('.note',box);
  if(b.dataset.log==='download')FR.log.download();
  if(b.dataset.log==='copy')copy($('pre',box),FR.log.text(),note,'Copied.');
  if(b.dataset.log==='clear'){FR.log.clear();draw();$('.logbox').open=true}}

/** Copies text; if the browser refuses, selects it on the page so it can be copied by hand. */
function copy(el,text,note,done){
  const manual=()=>{getSelection().selectAllChildren(el);if(el.select){el.focus();el.select()}note.textContent=t('Select the text and copy it.')};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(()=>{note.textContent=t(done)},manual);else manual()}

/* ---------- Grammar by level, A1 to C1 ---------- */
function grammarView(){
  const chip=n=>{const c=R.find(x=>x.n===n);return c&&built[c.id]?`<a class="chch" href="chapters/${c.id}.html">${t('chapter {n}',{n})}</a>`:`<span class="chch off" title="${t('not built yet')}">${t('chapter {n}',{n})}</span>`};
  return`<main class="wrap gl"><h2>${t('Grammar by level')}</h2><p class="lead">${t('What each level adds, from beginner to advanced. The chapter numbers open the chapter that teaches each point; grey ones are planned.')}</p>
  <p class="jump">${GRAMMAR_LEVELS.map(l=>`<a href="#lv-${l.level}" class="pill lv-${l.level.toLowerCase()}">${l.level}</a>`).join('')}</p>
  ${GRAMMAR_LEVELS.map(l=>{const here=R.some(c=>c.level===l.level&&built[c.id]);
    return`<section class="lvCard lv-${l.level.toLowerCase()}" id="lv-${l.level}"><h3><span class="pill">${l.level}</span>${esc(X(l.name))}<small>${t(here?'Ready to study':'Planned')}</small></h3>
    <p class="can"><b>${t('You can')}:</b> ${esc(X(l.can))}</p>
    <div class="ggrid">${l.groups.map(g=>`<div><h4>${esc(X(g.title))}</h4><ul>${g.items.map(i=>`<li><span>${esc(X(i))}</span><i lang="fr">${esc(typo(i.ex))}</i>${i.ch?`<span class="chs">${i.ch.map(chip).join('')}</span>`:''}</li>`).join('')}</ul></div>`).join('')}</div></section>`}).join('')}</main>`}

/* ---------- Vocabulary: every word of the built chapters ---------- */
function vocabData(){
  const first=new Map();let total=0,right=0;
  const ch=R.filter(c=>built[c.id]).map(c=>{
    const P=LS.get('p:'+c.id+':'+L)||{},ok=P.words||{};let i=0,got=0;
    const groups=built[c.id].vocab.map(g=>({name:g.name,words:g.words.map(w=>{const k=norm(w.fr),from=first.has(k)?first.get(k):(first.set(k,c.n),null),r=!!(ok[i++]||{}).ok;
      if(r)got++;if(from==null){total++;if(r)right++}return{w,from,r}})}));
    const said=P.phrases||{};let j=0;
    const phrases=(built[c.id].phrases||[]).map(g=>({name:g.name,words:g.items.map(w=>({w,from:null,r:!!(said[j++]||{}).ok}))}));
    return{c,groups:[...groups,...phrases],got,n:i,phrases:j}});
  return{ch,total,right}}
function wordsView(){
  const{ch,total,right}=vocabData();
  if(!ch.length)return`<main class="wrap vw"><p>${t('Build a chapter to see its words here.')}</p></main>`;
  return`<main class="wrap vw"><h2>${t('All the words')}</h2>
  <div class="stats wc"><p><b>${total}</b> ${t('words to learn')} ${t('in {n} chapters',{n:ch.length})}</p>${ch.some(x=>x.phrases)?`<p><b>${ch.reduce((n,x)=>n+x.phrases,0)}</b> ${t('phrases for work')}</p>`:''}<p><b>${right}</b> ${t('words you got right in a test')}</p></div>
  <p class="lead">${t('The 40 words of every built chapter, and from B2 the phrases for work. Tap the French to hear it.')}</p>
  <label class="search"><span class="sr">${t('Search in French, English or Hungarian')}</span><input type="search" id="wq" placeholder="${t('Search in French, English or Hungarian')}" value="${esc(query)}" autocomplete="off"></label>
  <p class="none" hidden>${t('No word matches.')}</p>
  ${ch.map(({c,groups,got,n})=>`<details class="vch" data-ch="${c.n}"><summary><span class="pill lv-${c.level.toLowerCase()}">${c.n}</span><strong lang="fr">${esc(typo(c.title))}</strong><span>${esc(X(c.titles))}</span><em>${t('{a} of {b} right in the test',{a:got,b:n})}</em></summary>
    ${groups.map(g=>`<h4>${esc(X(g.name))}</h4><ul class="wl">${g.words.map(({w,from,r})=>`<li class="${r?'ok':''}" data-s="${esc(norm([w.fr,w.en,w.hu].join(' ')))}"><button type="button" class="wfr" lang="fr" data-hear="${esc(w.fr)}">${esc(typo(w.fr))}</button><span>${esc(L==='hu'&&w.hu||w.en)}</span>${from?`<small>${t('from chapter {n}',{n:from})}</small>`:''}${r?'<b aria-label="✓">✓</b>':''}</li>`).join('')}</ul>`).join('')}</details>`).join('')}</main>`}
/** Shows only the words that match the search, and opens the chapters that hold them. */
function filter(){const q=norm(query.trim()),boxes=$$('.vch');let any=false;
  boxes.forEach(b=>{let n=0;$$('li',b).forEach(li=>{const m=!q||li.dataset.s.includes(q);li.hidden=!m;if(m)n++});
    b.hidden=!n;if(q)b.open=n>0;$$('h4',b).forEach(h=>{h.hidden=!$$('li:not([hidden])',h.nextElementSibling).length});if(n)any=true});
  const none=$('.vw .none');if(none)none.hidden=any}
document.addEventListener('click',e=>{
  const vw=e.target.closest('[data-view]');if(vw){view=vw.dataset.view;try{history.replaceState(null,'','#'+view)}catch(x){}draw();const b=$(`[data-view="${view}"]`);if(b)b.focus();return}
  const hr=e.target.closest('[data-hear]');if(hr){FR.voice.stop();FR.voice.speak(hr.dataset.hear);return}
  const lg=e.target.closest('[data-log]');if(lg){logAction(lg);return}
  const lang=e.target.closest('[data-lang]');if(lang){L=lang.dataset.lang;LS.set('lang',L);draw();return}
  const st=e.target.closest('[data-st]');if(st){const id=st.dataset.st;open.has(id)?open.delete(id):open.add(id);redraw(id);return}
  const ask=e.target.closest('[data-ask]');if(ask){const id=ask.dataset.ask;asked.has(id)?asked.delete(id):asked.add(id);redraw(id);const f=$(`#idea-${id}`);if(f)f.focus();return}
  const cp=e.target.closest('[data-copy]');if(cp){const out=$('#out-'+cp.dataset.copy);
    copy(out,out.value,$('.note',cp.parentNode),'Copied. Paste it into a new Claude chat and attach this folder as a zip.')}});
// Keeps the prompt in step with the wishes typed into it
document.addEventListener('input',e=>{if(e.target.id==='wq'){query=e.target.value;filter();return}const f=e.target.dataset.f,form=e.target.closest('[data-pg]');if(!f||!form)return;const id=form.dataset.pg,w=wish[id];
  w[f]=f==='review'?e.target.checked:e.target.value;$('#out-'+id).value=Prompts.chapter(R.find(c=>c.id===id).n,w,built)});
function redraw(id){const li=$(`[data-st="${id}"]`).closest('li'),c=R.find(x=>x.id===id);li.outerHTML=station(c)}
// A link or the back button can change the view
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(VIEWS.some(v=>v[0]===h)&&h!==view){view=h;draw()}});
// Coming back from a chapter: show its new progress
addEventListener('pageshow',e=>{if(e.persisted&&pending===0)draw()});
})();
