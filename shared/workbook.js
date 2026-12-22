/* ==========================================================================
   Français A1–C1: the workbook engine, shared by every chapter page.

   A chapter page (chapters/chNN.html) loads, in this order:
     ../shared/core.js      FR: small helpers and saved data
     ../shared/log.js       FR.log: the problem log
     ../shared/voice.js     FR.voice: text to speech
     ../shared/mic.js       FR.mic: speech to text
     ../shared/recorder.js  FR.recorder: record and listen back, the fallback
     ../shared/workbook.js  this file: draws the page and runs every exercise
     chNN.js                the chapter's content: Workbook.chapter({...})

   No server and no internet connection are needed. Progress is kept in this
   browser (localStorage), separately for English and Hungarian, and a short
   summary is written for the roadmap page (index.html) to show.

   Contents
     1.  Helpers: text, French typography, answer checking
     2.  Language: the English / Magyar switch and interface wording
     3.  Saving progress
     4.  Checking a chapter's data before drawing it
     5.  Page frame and the clothesline of tabs
     6.  Story: hover translations and reading aloud
     7.  Typed answers, shared by grammar drills, words, gaps and translations
     8.  Tabs: grammar, words, games, gaps, build, translate, crossword, write
     9.  Speaking answers (speech to text)
     10. Events
     11. Start-up: Workbook.chapter()

   Tests: tools/browser_test.py plays every tab through Workbook._test.
   ========================================================================== */
(function () {
'use strict';

/* ---------- 1. Helpers ---------- */

const { $, $$, esc, store: LS } = FR;

/** French typography on screen: curly apostrophes, no-break spaces before ? ! : ; » and after «. */
const typo = s => String(s).replace(/'/g, '’').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const fr = s => esc(typo(s));

/** Removes accents: "étage" → "etage". */
const bare = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Answers are compared without capitals, punctuation, apostrophe style or extra spaces. */
const norm = s => String(s).normalize('NFC').toLowerCase()
  .replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe')
  .replace(/[.,!?;:«»"“”…()]/g, ' ').replace(/[-‐–—]/g, ' ')
  .replace(/\s*'\s*/g, "'").replace(/\s+/g, ' ').trim();

/** Expands an accepted variant: [a/b] means either, (a) means optional. */
function expand(pattern) {
  const m = pattern.match(/\(([^()]*)\)|\[([^\[\]]*)\]/);
  if (!m) return [pattern];
  const options = m[1] != null ? [m[1], ''] : m[2].split('/');
  return options.flatMap(x => expand(pattern.slice(0, m.index) + x + pattern.slice(m.index + m[0].length)));
}
const answers = q => [q.a || q.fr, ...(q.ok || []).flatMap(expand)];
const toks = s => norm(s).replace(/'/g, "' ").split(' ').filter(Boolean);

/** Longest common run of words between two answers, to underline only the words that are wrong. */
function lcs(a, b) {
  const memo = a.map(() => []);
  const g = (i, j) => {
    if (i < 0 || j < 0) return 0;
    if (memo[i][j] != null) return memo[i][j];
    return (memo[i][j] = a[i] === b[j] ? g(i - 1, j - 1) + 1 : Math.max(g(i - 1, j), g(i, j - 1)));
  };
  const n = g(a.length - 1, b.length - 1), hit = new Set();
  let i = a.length - 1, j = b.length - 1;
  while (i >= 0 && j >= 0) {
    if (a[i] === b[j]) { hit.add(i); i--; j--; }
    else if (g(i - 1, j) >= g(i, j - 1)) i--;
    else j--;
  }
  return { n, hit };
}

/**
 * Checks a typed answer against an item.
 * Returns {s:'ok'}, {s:'accent', near} (right except accents) or
 * {s:'no', a: learner's words, hit: indexes of the right words, miss: words missing}.
 */
function check(value, q) {
  const list = answers(q), n = norm(value);
  if (list.some(a => norm(a) === n)) return { s: 'ok' };
  const near = list.find(a => bare(norm(a)) === bare(n));
  if (near) return { s: 'accent', near };
  const a = toks(value);
  let best = null;
  for (const x of list) {
    const b = toks(x), r = lcs(a, b);
    if (!best || r.n - b.length / 99 > best.n - best.len / 99) best = Object.assign({}, r, { len: b.length });
  }
  return { s: 'no', a, hit: best.hit, miss: best.len - best.n };
}

/** A shuffle that gives the same order every visit, so a reload doesn't reorder things. */
const rnd = seed => () => {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
function shuffle(list, seed) {
  const r = rnd(seed), out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const pad = n => String(n).padStart(2, '0');
const icon = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>'
};

/* ---------- 2. Language ---------- */
// Everything the learner reads is in English or Hungarian; the French is the same in both.
// Interface wording is written in English in the code and looked up in HU here.

let L = LS.get('lang') === 'hu' ? 'hu' : 'en';

const HU = {
  'Story': 'Történet', 'Grammar': 'Nyelvtan', 'Words': 'Szavak', 'Games': 'Játékok', 'Gaps': 'Pótlás', 'Build': 'Építés', 'Translate': 'Fordítás', 'Crossword': 'Rejtvény', 'Write': 'Írás',
  '{n}, {a} of {b} done': '{n}: {a}/{b} kész', '{a} of {b} right': '{a}/{b} helyes', '{a} of {b} words used': '{a}/{b} szó felhasználva', '{a} of {b} solved': '{a}/{b} megfejtve',
  'Back to the roadmap': 'Vissza a térképhez', 'Chapter {n}, level {l}': '{n}. fejezet, {l} szint', 'Challenge and review': 'Kihívás és ismétlés',
  'Next chapter': 'Következő fejezet', 'Translations in': 'Fordítás nyelve', 'Exercises': 'Feladatok',
  'Hover over a word to see it in English. On a phone or iPad, tap it.': 'Vidd az egeret egy szóra, és megjelenik magyarul. Telefonon vagy iPaden koppints rá.',
  'Underline the {n} words to learn': 'A {n} tanulandó szó aláhúzása',
  'Redo the {n} I missed': 'A hibásak újra ({n})', 'I have read this page': 'Elolvastam ezt az oldalt', 'Listen to this page': 'Meghallgatom az oldalt', 'Stop': 'Leállítás',
  '(no translation)': '(nincs fordítás)', 'French for:': 'Franciául:', 'Give me a letter': 'Kérek egy betűt', 'Show the answer': 'Mutasd a választ',
  'Check': 'Ellenőrzés', 'Speak': 'Kimondom', 'Listen': 'Meghallgatom', 'Right. Watch the accents: ': 'Helyes. Figyelj az ékezetekre: ', 'Right. ': 'Helyes. ', 'Right.': 'Helyes.',
  'Write your answer first. “Give me a letter” helps if you are stuck.': 'Előbb írd be a választ. Ha elakadsz, segít a „Kérek egy betűt”.',
  'The word is right. Check the article: le, la, l’ or les?': 'A szó jó. Nézd meg a névelőt: le, la, l’ vagy les?', 'Not yet:': 'Még nem jó:',
  'One word is missing or different.': 'Egy szó hiányzik vagy más.', '{n} words are missing or different.': '{n} szó hiányzik vagy más.',
  'There is a word too many, or the order is different.': 'Egy szóval több van, vagy más a sorrend.', 'Not yet. Try again, or ask for a letter.': 'Még nem jó. Próbáld újra, vagy kérj egy betűt.',
  'Now say it or type it yourself.': 'Most mondd ki vagy írd be te magad.', 'Now type it yourself.': 'Most írd be te magad.', 'Start again': 'Újrakezdés', 'Insert': 'Beszúrás:',
  'Read the rule and the examples, then do the short exercise under each one.': 'Olvasd el a szabályt és a példákat, aztán csináld meg az alattuk lévő rövid feladatot.',
  'The {n} words': 'A {n} szó',
  'Write the French for each word, with its article. Press Enter to check and move on.': 'Írd le minden szó francia megfelelőjét, a névelővel együtt. Enterrel ellenőrzöd, és továbblépsz.',
  'Read through the list, then switch to the test and write them yourself.': 'Olvasd át a listát, aztán válts a tesztre, és írd le őket te magad.', 'Study': 'Tanulás', 'Test yourself': 'Teszt', 'Listen to': 'Meghallgatom:',
  'Games on the grammar, the words and the story.': 'Játékok a nyelvtanról, a szavakról és a történetről.',
  'Tap a word, then tap the box where it belongs.': 'Koppints egy szóra, aztán arra a dobozra, ahová tartozik.', 'All sorted.': 'Minden a helyén.',
  'Not this box. Try another one.': 'Nem ez a doboz. Próbálj egy másikat.', 'Tap a word first.': 'Előbb koppints egy szóra.',
  'Memory': 'Memória', 'Turn over two cards. Find each French word and its meaning.': 'Fordíts fel két kártyát. Találd meg minden francia szó jelentését.',
  'All pairs found.': 'Minden pár megvan.', 'New cards': 'Új kártyák', '{n} turns': '{n} lépés', 'Card': 'Kártya',
  'Put the dialogue in order': 'Tedd sorba a párbeszédet', 'Tap the lines in the order people say them.': 'Koppints a mondatokra abban a sorrendben, ahogy elhangzanak.',
  'Not this line yet. Try another.': 'Még nem ez a mondat jön. Próbálj egy másikat.', 'Well done, the dialogue is complete.': 'Ügyes, kész a párbeszéd.',
  'Spot the mistake': 'Keresd a hibát', 'Each sentence has one wrong word. Tap it.': 'Minden mondatban van egy rossz szó. Koppints rá.', 'Look again.': 'Nézd meg újra.',
  'True or false?': 'Igaz vagy hamis?', 'Is this what happens in the story?': 'Ez történik a történetben?', 'True': 'Igaz', 'False': 'Hamis', 'Not quite. It is {x}.': 'Nem egészen. A helyes válasz: {x}.',
  'Fill the gaps': 'Pótold a hiányzó szót', 'The English sentence tells you what to say. Complete the French one.': 'A magyar mondat megmondja, mit kell mondani. Egészítsd ki a franciát.',
  'Words that go together': 'Összetartozó szavak', 'Use each word from the box once. Tap a word to put it in the next empty gap, or type it.': 'Minden szót egyszer használj. Koppints egy szóra, és a következő üres helyre kerül, vagy írd be.',
  'New situations': 'Új helyzetek', 'The same words as in the story, in everyday sentences. Think about the ending.': 'A történet szavai hétköznapi mondatokban. Figyelj a szóvégekre.',
  'Build the sentence': 'Építsd fel a mondatot', 'Tap the French words in the right order. Tap a word on the line to take it back.': 'Koppints a francia szavakra a helyes sorrendben. A vonalon lévő szóra koppintva visszaveszed.',
  'Your sentence': 'A mondatod', 'Not yet. The underlined words are in the wrong place.': 'Még nem jó. Az aláhúzott szavak rossz helyen vannak.', 'Say it in French': 'Mondd franciául',
  'Translate each sentence. Type it, or press Speak and say it in French. Capital letters and full stops do not matter.': 'Fordítsd le a mondatokat. Írd be, vagy nyomd meg a Kimondom gombot, és mondd franciául. A nagybetű és a pont nem számít.',
  'Translate each sentence. Capital letters and full stops do not matter.': 'Fordítsd le a mondatokat. A nagybetű és a pont nem számít.',
  'Everyday sentences': 'Hétköznapi mondatok', 'From the story': 'A történetből', 'You have read these sentences. Can you write them without looking?': 'Ezeket a mondatokat már olvastad. Le tudod írni őket visszalapozás nélkül?',
  'Listening… take your time. Press when you are done': 'Hallgatlak… ráérsz. Nyomd meg, ha kész vagy', 'Starting…': 'Indul…',
  'The microphone is blocked for this page. Allow it in the browser settings, then press Speak again. You can also type.': 'A mikrofon le van tiltva ezen az oldalon. Engedélyezd a böngésző beállításaiban, aztán nyomd meg újra a Kimondom gombot. Gépelni is lehet.',
  'The microphone was not allowed this time. Press Speak again and choose Allow. You can also type.': 'A mikrofon most nem kapott engedélyt. Nyomd meg újra a Kimondom gombot, és válaszd az Engedélyezést. Gépelni is lehet.',
  'Record': 'Felvétel', 'Recording… press again to stop': 'Felvétel… nyomd meg újra, ha kész', 'Record myself instead': 'Inkább felveszem a hangom', 'My recording': 'Az én felvételem', 'I said it right': 'Jól mondtam',
  'Compare your recording with the French sentence.': 'Hasonlítsd össze a felvételedet a francia mondattal.',
  'Record myself and compare (use this when speech recognition does not work)': 'Felveszem a hangom, és összehasonlítom (ha a beszédfelismerés nem működik)',
  'The microphone is on, but no sound reaches the page.': 'A mikrofon be van kapcsolva, de nem érkezik hang az oldalra.',
  'Check the microphone: 1. On a Mac, open System Settings, Sound, Input, choose your microphone and see if the level moves when you speak. 2. Disconnect Bluetooth headphones and close other apps or tabs that use the microphone. 3. Quit the browser completely and open it again.': 'Ellenőrizd a mikrofont: 1. Macen nyisd meg: Rendszerbeállítások, Hang, Bemenet, válaszd ki a mikrofonodat, és nézd meg, mozog-e a jelszint, amikor beszélsz. 2. Válaszd le a Bluetooth-fejhallgatót, és zárd be a mikrofont használó többi alkalmazást vagy lapot. 3. Lépj ki teljesen a böngészőből, és nyisd meg újra.',
  'The microphone was interrupted. Press Speak and try again.': 'A mikrofon megszakadt. Nyomd meg a Kimondom gombot, és próbáld újra.',
  'This page was opened as a file, so the browser may ask for the microphone every time. Open the web address instead and it can remember your answer.': 'Ezt az oldalt fájlként nyitottad meg, ezért a böngésző minden alkalommal kérheti a mikrofont. Nyisd meg inkább a webcímet, ott meg tudja jegyezni a válaszod.',
  'Speaking needs Dictation. On an iPad, turn it on in Settings, General, Keyboard. You can still type.': 'A kimondáshoz diktálás kell. iPaden kapcsold be: Beállítások, Általános, Billentyűzet. Gépelni továbbra is lehet.',
  'The speech recognition service did not answer. Check your internet connection, or try again later. You can still type.': 'A beszédfelismerő szolgáltatás nem válaszolt. Ellenőrizd az internetet, vagy próbáld újra később. Gépelni továbbra is lehet.',
  'The microphone did not start. Try again, or type your answer.': 'A mikrofon nem indult el. Próbáld újra, vagy gépeld be a választ.', 'I did not hear anything. Press Speak and try again.': 'Nem hallottam semmit. Nyomd meg a Kimondom gombot, és próbáld újra.',
  'Right, I understood every word.': 'Helyes, minden szót értettem.', 'I heard:': 'Ezt hallottam:', 'Say it again, or correct it by typing.': 'Mondd el újra, vagy javítsd ki gépeléssel.',
  'This chapter has too few single words for a crossword.': 'Ebben a fejezetben túl kevés az egyszavas kifejezés egy rejtvényhez.', 'Row {r}, column {c}': '{r}. sor, {c}. oszlop',
  'Write the French words without le or la. You can leave out the accents. Verbs are in the basic form, like “marcher”.': 'A francia szavakat le és la nélkül írd. Az ékezetek elhagyhatók. Az igék szótári alakban vannak, például „marcher”.',
  'Check letters': 'Betűk ellenőrzése', 'Show this word': 'Mutasd ezt a szót', 'New crossword': 'Új rejtvény', 'Across': 'Vízszintes', 'Down': 'Függőleges', 'Write your own': 'Írj te is',
  'Use all the words under each task. They turn green when you have used them. Five or six short sentences are enough.': 'Használd fel a feladat alatti összes szót. Zöldre váltanak, amikor felhasználtad őket. Öt-hat rövid mondat elég.',
  'Your text': 'A szöveged', 'Show an example': 'Mutass egy példát', 'Hide the example': 'Példa elrejtése',
  'This chapter file has problems, so it can’t be shown:': 'Ebben a fejezetfájlban hibák vannak, ezért nem jeleníthető meg:',
  'Something went wrong on this page. Reload it; your answers are saved.': 'Hiba történt ezen az oldalon. Töltsd újra; a válaszaid el vannak mentve.',
  'Progress can’t be saved in this browser (private mode or full storage).': 'Ebben a böngészőben nem menthető a haladás (privát mód vagy megtelt tárhely).',
  'Listening': 'Hallás', 'Exam practice: listen to each document twice, then answer the questions in French. The transcript opens when you have answered.': 'Vizsgagyakorlás: minden hanganyagot kétszer hallgass meg, aztán válaszolj a francia kérdésekre. A leirat a válaszok után nyílik meg.',
  'This device has no French voice, so you can read the transcripts instead. On an iPad, add one in Settings, Accessibility, Spoken Content, Voices.': 'Ezen az eszközön nincs francia hang, ezért a leiratokat olvashatod. iPaden itt adhatsz hozzá: Beállítások, Kisegítő lehetőségek, Felolvasott tartalom, Hangok.',
  'Slower speech': 'Lassabb beszéd', 'Dictation': 'Diktálás', 'Listen to each sentence and write it in French. You can listen as often as you like.': 'Hallgasd meg a mondatokat, és írd le őket franciául. Akárhányszor meghallgathatod.',
  'Document {n}': '{n}. hanganyag', 'Listen ({n} of {m})': 'Meghallgatom ({n}/{m})', 'Listen again': 'Újra meghallgatom', 'Listen first, then answer.': 'Előbb hallgasd meg, aztán válaszolj.',
  'Not quite. The answer is:': 'Nem egészen. A helyes válasz:', 'Transcript': 'Leirat'
};

/** Interface wording in the chosen language, with {placeholders}. */
function t(s, vars) {
  let out = L === 'hu' && HU[s] || s;
  if (vars) for (const k in vars) out = out.split('{' + k + '}').join(vars[k]);
  return out;
}
/** A bilingual value {en, hu} (or a plain string) in the chosen language. */
const X = v => v == null ? '' : typeof v === 'string' ? v : (L === 'hu' && v.hu || v.en || '');
/** The English or Hungarian side of an exercise item {en, hu, fr, ...}. */
const E = q => L === 'hu' && q.hu || q.en;

/* ---------- 3. Saving progress ---------- */

const VERSION = 2;                 // shape of the saved answers; bump and migrate if it changes
const BASE_TABS = [['story', 'Story'], ['grammar', 'Grammar'], ['words', 'Words'], ['games', 'Games'], ['gaps', 'Gaps'], ['build', 'Build'], ['translate', 'Translate'], ['crossword', 'Crossword'], ['write', 'Write']];
let TABS = BASE_TABS;              // A2 chapters add a Listening tab after Translate (see start-up)
let S, P, V, tab = 'story', mode = 'study', saveFailed = false;

const pkey = () => 'p:' + S.id + ':' + L;          // this chapter's answers, per language

/** Fills in anything missing from saved progress, and upgrades older saves. */
function blank(p) {
  const base = { v: VERSION, story: {}, drill: {}, words: {}, sort: {}, spot: {}, tf: {}, dlg: {}, listen: {}, heard: {}, dictation: {}, match: { seed: 1, found: [], turns: 0 }, pairs: {}, gaps: {}, build: {}, translate: {}, fromStory: {}, cw: { seed: 1, l: {}, ok: [] }, write: {} };
  if (!p || typeof p !== 'object') return base;
  for (const k in base) if (p[k] == null || typeof p[k] !== typeof base[k]) p[k] = base[k];
  p.v = VERSION;
  return p;
}
const okCount = o => Object.values(o).filter(x => x && x.ok).length;

function save() {
  P.at = Date.now();
  if (!LS.set(pkey(), P) && !saveFailed) { saveFailed = true; banner(t('Progress can’t be saved in this browser (private mode or full storage).')); }
  summary();
  progress();
}
/** The roadmap reads this summary to fill its stations. */
function summary() {
  const tabs = {}; let done = 0, total = 0;
  for (const [k] of TABS) { const [a, b] = score(k); tabs[k] = [a, b]; done += a; total += b; }
  LS.set('s:' + S.id + ':' + L, { d: done, n: total, tabs, at: Date.now() });
}
/** [done, total] for one tab. */
function score(k) {
  switch (k) {
    case 'story': return [okCount(P.story), S.pages.length];
    case 'grammar': return [okCount(P.drill), S.drills.length];
    case 'words': return [okCount(P.words), V.length];
    case 'games': return [
      okCount(P.sort) + okCount(P.spot) + okCount(P.tf) + okCount(P.dlg) + Math.min(P.match.found.length, MATCH),
      S.sort.reduce((n, g) => n + g.items.length, 0) + S.spot.length + S.truefalse.length + S.dialogues.length + MATCH];
    case 'gaps': return [okCount(P.pairs) + okCount(P.gaps), S.pairs.length + S.gaps.length];
    case 'build': return [okCount(P.build), S.build.length];
    case 'translate': return [okCount(P.translate) + okCount(P.fromStory), S.translate.length + S.fromStory.length];
    case 'listen': return [okCount(P.listen) + okCount(P.dictation), S.listening.reduce((n, d) => n + d.questions.length, 0) + S.dictation.length];
    case 'crossword': return [P.cw.ok.length, CW ? CW.words.length : 0];
    case 'write': return [
      S.write.reduce((n, w, i) => n + w.words.filter(x => used(x, (P.write[i] || {}).v || '')).length, 0),
      S.write.reduce((n, w) => n + w.words.length, 0)];
  }
  return [0, 0];
}

/* ---------- 4. Checking a chapter's data ---------- */
// The full content check is tools/check.js. This quick one stops the page from
// drawing half a chapter when a file is broken, and says what is wrong.

function validate(c) {
  const errs = [];
  const need = (ok, msg) => { if (!ok) errs.push(msg); };
  need(c && typeof c === 'object', 'Workbook.chapter() needs an object.');
  if (errs.length) return errs;
  need(/^ch\d\d$/.test(c.id || ''), 'id must look like "ch01".');
  need(Number.isInteger(c.n), 'n must be the chapter number.');
  need(Array.isArray(c.pages) && c.pages.length && c.pages.every(Array.isArray), 'pages must be a list of pages, each a list of paragraphs.');
  need(c.dict && typeof c.dict === 'object', 'dict is missing.');
  need(Array.isArray(c.vocab) && c.vocab.every(g => Array.isArray(g.words)), 'vocab must be a list of groups with words.');
  const lists = ['grammar', 'sort', 'spot', 'truefalse', 'dialogues', 'pairs', 'gaps', 'build', 'translate', 'fromStory', 'write'];
  for (const k of lists) need(c[k] == null || Array.isArray(c[k]), `${k} must be a list.`);
  (c.pairs || []).concat(c.gaps || []).forEach((q, i) => need(q.fr && q.fr.split('___').length === 2 && q.a, `gap item ${i + 1} needs one ___ and an answer "a".`));
  (c.write || []).forEach((w, i) => need(Array.isArray(w.words), `write ${i + 1} needs a word list.`));
  (c.listening || []).forEach((d, i) => need(Array.isArray(d.lines) && d.lines.length && Array.isArray(d.questions) &&
    d.questions.every(q => Array.isArray(q.options) && q.options[q.a] != null), `listening document ${i + 1} needs lines, and questions with options and the index "a" of the right one.`));
  need(c.dictation == null || Array.isArray(c.dictation), 'dictation must be a list.');
  return errs;
}
function banner(msg, list) {
  let b = $('#banner');
  if (!b) { b = document.createElement('div'); b.id = 'banner'; b.setAttribute('role', 'alert'); document.body.prepend(b); }
  b.innerHTML = esc(msg) + (list ? '<ul>' + list.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '');
}

/* ---------- 5. Page frame and the clothesline of tabs ---------- */

function frame() {
  document.body.innerHTML = `
<header><div class="wrap"><div class="top"><div><a class="crumb" href="../index.html" data-t="Back to the roadmap"></a><h1 id="title" lang="fr"></h1></div>
  <div class="acts2"><div class="langs" id="langs" role="group" data-ta="Translations in"><button type="button" data-lang="en" lang="en">English</button><button type="button" data-lang="hu" lang="hu">Magyar</button></div><button type="button" id="next" data-t="Next chapter" hidden></button></div></div>
  <p class="sub" id="sub"></p></div>
  <div class="wrap line"><div class="rope" role="tablist" id="rope" data-ta="Exercises" style="--n:${TABS.length}"></div></div></header>
<main class="wrap" id="main">
  <section id="p-story" role="tabpanel" aria-labelledby="t-story"><div class="bar"><p data-t="Hover over a word to see it in English. On a phone or iPad, tap it."></p><label class="chk"><input type="checkbox" id="showKeys" checked><span id="keysLabel"></span></label></div><div class="pages keys-on" id="pages" lang="fr"></div></section>
  ${TABS.slice(1).map(([k]) => `<section id="p-${k}" role="tabpanel" aria-labelledby="t-${k}" hidden></section>`).join('')}
</main>
<div id="tip" hidden></div><div id="accents" hidden></div>`;
  rope();
}

/** A pegged postcard per tab, hanging on a sagging line; red fills it from the bottom as that tab is done. */
function rope() {
  const n = TABS.length;
  $('#rope').innerHTML = '<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 -8 Q50 66 140 -8" fill="none" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>' +
    TABS.map(([k], i) => {
      const x = ((i + .5) / n * 100 + 40) / 180, y = -8 + 148 * x * (1 - x), tilt = i % 2 ? 3 : -4;
      return `<button type="button" role="tab" id="t-${k}" aria-controls="p-${k}" data-tab="${k}" style="--y:${(y - 5).toFixed(1)}px"><svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(${tilt} 32 14)"><clipPath id="c-${k}"><rect x="6" y="12" width="52" height="40" rx="2"/></clipPath><g clip-path="url(#c-${k})"><rect x="0" y="0" width="64" height="64" fill="#fff"/><rect class="fillr" x="0" y="52" width="64" height="0" fill="var(--fill)"/><path d="M12 30h20M12 37h20M12 44h14" stroke="#1a2350" stroke-opacity=".3" stroke-width="2"/><rect x="40" y="17" width="12" height="14" fill="none" stroke="#1a2350" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="2 1.5"/></g><rect x="6" y="12" width="52" height="40" rx="2" fill="none" stroke="#1a2350" stroke-width="2.2"/></g><rect x="28.5" y="2" width="7" height="18" rx="2" fill="#e8b98a" stroke="#1a2350" stroke-width="1.8"/></svg><span></span></button>`;
    }).join('');
}

/** Updates the postcards, scores and "redo" buttons after every answer. */
function progress() {
  for (const [k, name] of TABS) {
    const [a, b] = score(k), f = b ? a / b : 0, h = a ? 6 + f * 34 : 0, fill = $('#t-' + k + ' .fillr');
    fill.setAttribute('y', 52 - h); fill.setAttribute('height', h);
    $('#t-' + k + ' span').textContent = t(name);
    $('#t-' + k).setAttribute('aria-label', t('{n}, {a} of {b} done', { n: t(name), a, b }));
    const s = $('#p-' + k + ' .score');
    if (s) s.textContent = t(k === 'write' ? '{a} of {b} words used' : k === 'crossword' ? '{a} of {b} solved' : '{a} of {b} right', { a, b });
  }
  $$('[data-redo]').forEach(b => {
    const n = b.dataset.redo.split(',').reduce((n, k) => n + Object.values(P[k]).filter(x => x && x.m).length, 0);
    b.hidden = !n; b.textContent = t('Redo the {n} I missed', { n });
  });
}

function go(k) {
  hush();
  if (!TABS.some(x => x[0] === k)) k = 'story';
  tab = k;
  for (const [x] of TABS) {
    $('#p-' + x).hidden = x !== k;
    const b = $('#t-' + x); b.setAttribute('aria-selected', x === k); b.tabIndex = x === k ? 0 : -1;
  }
  hideTip(); $('#accents').hidden = true;
  const b = $('#t-' + k), line = $('.line');
  if (line.scrollWidth > line.clientWidth) line.scrollLeft = b.offsetLeft - line.clientWidth / 2 + b.offsetWidth / 2;
  if (location.hash.slice(1) !== k) try { history.replaceState(null, '', '#' + k); } catch (e) { /* file:// in some browsers */ }
}

/** Fixed wording on the page (marked data-t / data-ta) in the chosen language. */
function statics() {
  document.documentElement.lang = L;
  for (const e of $$('[data-t]')) e.textContent = t(e.dataset.t);
  for (const e of $$('[data-ta]')) e.setAttribute('aria-label', t(e.dataset.ta));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === L));
}

function render() {
  $('#title').textContent = typo(S.title);
  const label = S.review ? t('Challenge and review') + '. ' : '';
  $('#sub').textContent = `${t('Chapter {n}, level {l}', { n: S.n, l: S.level })}. ${label}${X(S.titles)}${/[.!?]$/.test(X(S.titles)) ? '' : '.'} ${X(S.blurb)}`;
  $('#keysLabel').textContent = t('Underline the {n} words to learn', { n: V.length });
  document.title = `${S.n}. ${S.title}`;
  story(); grammar(); words(); games(); gaps(); build(); translate(); if (S.listening.length) listen(); crossword(); write();
  progress(); summary();
}

/* ---------- 6. Story ---------- */

let forms;     // French word form → vocab word, for underlining
const core = w => w.fr.replace(/^(la|le|les|un|une|des) |^l'/i, '');

/**
 * Splits a paragraph into words. [French|English|Hungarian] marks a phrase translated
 * as one unit; every other word is looked up in the chapter's dict: {"maison":["house","ház"]}.
 */
/** A story paragraph written as a chat message: "Name, 20 h 15 : text". */
const CHAT = /^([A-ZÀ-Ý][\p{L}-]{0,19}), (\d{1,2} h \d{2}) : /u;
function chunks(p) {
  const out = [];
  for (const m of p.matchAll(/\[([^|\]]+)\|([^\]]+)\]|([\p{L}\d]+'?)|([^\p{L}\d\[]+|\[)/gu)) {
    if (m[4] != null) { out.push({ t: m[4] }); continue; }
    let gloss;
    if (m[2]) { const x = m[2].split('|'); gloss = L === 'hu' && x[1] || x[0]; }
    else { const d = S.dict[m[3].toLowerCase()]; gloss = Array.isArray(d) ? (L === 'hu' && d[1] || d[0]) : (d || ''); }
    out.push({ t: m[1] || m[3], g: gloss, w: 1 });
  }
  return out;
}
function story() {
  // Words marked quiet (être, avoir: on almost every line) are taught but not underlined
  forms = new Map();
  V.filter(w => !w.quiet).forEach(w => [core(w), ...(w.forms || [])].forEach(f => forms.set(norm(f), w)));
  $('#pages').innerHTML = S.pages.map((pg, i) => `<article class="sheet page" lang="fr">${i ? '' : `<h2>${fr(S.title)}</h2>`}${pg.map((p, j) => {
      // A chat message ("Lina, 20 h 15 : text") shows the sender and the time apart from the text
      const m = p.match(CHAT), body = m ? p.slice(m[0].length) : p;
      return `<p id="s${i}-${j}"${m ? ' class="chat"' : ''}>${m ? `<b class="who">${fr(m[1])}</b> <span class="time">${fr(m[2])}</span> ` : ''}${chunks(body).map(c => {
      if (!c.w) return fr(c.t);
      const k = forms.get(norm(c.t));
      return `<span class="w${k ? ' k' : ''}"${k ? ' tabindex="0"' : ''} data-g="${esc(c.g)}"${k ? ` data-b="${fr(k.fr)}"` : ''}>${fr(c.t)}</span>`;
    }).join('')}</p>`; }).join('')}
    <div class="foot" lang="${L}"><label class="chk"><input type="checkbox" data-read="${i}" ${(P.story[i] || {}).ok ? 'checked' : ''}>${t('I have read this page')}</label><button type="button" class="txt say" data-page="${i}" hidden>${t('Listen to this page')}</button><span>${i + 1}</span></div></article>`).join('');
  voice();
}
const plain = p => chunks(p).map(c => c.t).join('');

let tip, on;   // the translation box and the word it belongs to
function showTip(w) {
  if (on === w) return;
  hideTip(); on = w; w.classList.add('on');
  tip.innerHTML = esc(w.dataset.g || t('(no translation)')) + (w.dataset.b ? `<small lang="fr">${esc(w.dataset.b)}</small>` : '');
  tip.hidden = false;
  const r = w.getClientRects()[0], b = tip.getBoundingClientRect();
  let y = r.top - b.height - 8; if (y < 4) y = r.bottom + 8;
  tip.style.left = Math.max(6, Math.min(innerWidth - b.width - 6, r.left + r.width / 2 - b.width / 2)) + 'px';
  tip.style.top = y + 'px';
}
function hideTip() { if (on) on.classList.remove('on'); on = null; if (tip) tip.hidden = true; }

// Reading aloud with the device's own French voice (FR.voice)
let speaking = null;
const canSay = FR.voice.available;
function voice() { const ok = canSay(); $$('.say').forEach(b => b.hidden = !ok); }
function mark(id) { $$('.now').forEach(x => x.classList.remove('now')); if (id) { const e = document.getElementById(id); if (e) e.classList.add('now'); } }
/** Reads lines {text, id, voice, pitch, rate}, marking each on the page as it is read. */
async function say(lines) {
  stopSay();
  const me = speaking = {};
  await Promise.all(lines.map(l => FR.voice.speak(l.text, { voice: l.voice, pitch: l.pitch, rate: l.rate, onstart: () => { if (speaking === me) mark(l.id); } })));
  if (speaking === me) { speaking = null; mark(); btns(); }
}
function stopSay() { speaking = null; mark(); FR.voice.stop(); btns(); }
function btns() { $$('[data-page]').forEach(b => b.textContent = t('Listen to this page')); }

/* ---------- 7. Typed answers ---------- */
// One row type serves grammar drills, words, gaps and translations.
// An item with "a" has one gap (___) in its French; one without is translated whole.

const bankOf = k => k === 'words' ? V : k === 'drill' ? S.drills : S[k];
const st = (k, i) => P[k][i] || (P[k][i] = {});
const speakable = k => k === 'translate' || k === 'fromStory';

function inputHTML(k, i, q, cls) {
  const s = P[k][i] || {};
  return `<input class="t ${cls}" id="${k}-${i}" data-k="${k}" data-i="${i}" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${t('French for:')} ${esc(E(q))}" value="${esc(s.v || '')}" ${cls === 'gap' ? `style="--n:${Math.max(6, (q.a || '').length + 1)}"` : ''} ${s.ok ? 'readonly' : ''}>`;
}
const acts = (k, i) => `<div class="acts"><button type="button" class="txt" data-act="hint" data-k="${k}" data-i="${i}">${t('Give me a letter')}</button><button type="button" class="txt" data-act="show" data-k="${k}" data-i="${i}">${t('Show the answer')}</button></div>`;

function row(k, i, q, prompt) {
  const s = P[k][i] || {};
  let body;
  if (q.a) { const [x, y] = q.fr.split('___'); body = `<div class="f" lang="fr"><span>${fr(x)}</span>${inputHTML(k, i, q, 'gap')}<span>${fr(y || '')}</span></div>`; }
  else body = `<div class="f">${inputHTML(k, i, q, '')}</div>`;
  return `<li class="${s.ok ? 'ok' : ''}" data-row="${k}-${i}"><b>${i + 1}</b><div><div class="en" lang="${L}">${prompt || esc(E(q))}</div><div class="ans">${body}<button type="button" class="alt" data-act="check" data-k="${k}" data-i="${i}" ${s.ok ? 'hidden' : ''}>${t('Check')}</button>${speakable(k) ? `<button type="button" class="mic" data-mic="${k}-${i}" hidden>${icon.mic}<span>${t('Speak')}</span></button>` : ''}</div>${acts(k, i)}<p class="msg" role="status">${s.ok ? okMsg(q, s) : ''}</p></div></li>`;
}
const hear = q => S.translate.includes(q) || S.fromStory.includes(q) || S.dictation.includes(q) ? `<button type="button" class="txt say" data-say="${fr(q.fr)}" ${canSay() ? '' : 'hidden'}>${t('Listen')}</button>` : '';
const okMsg = (q, s) => `${t(s.near ? 'Right. Watch the accents: ' : 'Right. ')}${s.near ? `<span lang="fr">${fr(s.near)}</span>` : ''}${X(q.tip) ? `<span class="tip">${esc(X(q.tip))}</span>` : X(q.note) ? `<span class="tip">${esc(X(q.note))}</span>` : ''}${hear(q)}`;

function setRow(k, i, html, cls) {
  if (k === 'words' && html === t('Right. ')) html = '';
  const li = $(`[data-row="${k}-${i}"]`);
  li.className = cls; $('.msg', li).innerHTML = html;
  const ok = cls === 'ok'; $('input.t', li).readOnly = ok;
  const c = $('[data-act=check]', li); if (c) c.hidden = ok;
}
function win(k, i, extra) {
  const s = st(k, i); Object.assign(s, { ok: 1 }, extra);
  setRow(k, i, okMsg(bankOf(k)[i], s), 'ok');
  if (k === 'pairs') bank();
  save();
}
/** Checks one typed answer; returns true when it is right. */
function tryIt(k, i) {
  const q = bankOf(k)[i], el = $(`#${k}-${i}`), v = el.value.trim(), s = st(k, i);
  if (s.ok) return true;
  if (!v) { setRow(k, i, t('Write your answer first. “Give me a letter” helps if you are stuck.'), 'no'); return false; }
  s.v = v;
  const r = check(v, q);
  if (r.s === 'ok') { win(k, i, { near: '' }); return true; }
  if (r.s === 'accent') { win(k, i, { near: r.near }); return true; }
  s.m = 1;
  let m;
  if (k === 'words' && /^(l[ae]s? |l')/.test(q.fr) && bare(norm(v)).replace(/^(l[ae]s?|une?|des) |^l'/, '') === bare(norm(core(q)))) m = t('The word is right. Check the article: le, la, l’ or les?');
  else if (r.hit.size) m = `${t('Not yet:')} <span lang="fr">${marked(r)}</span><span class="tip">${r.miss > 0 ? (r.miss === 1 ? t('One word is missing or different.') : t('{n} words are missing or different.', { n: r.miss })) : t('There is a word too many, or the order is different.')}</span>`;
  else m = t('Not yet. Try again, or ask for a letter.');
  setRow(k, i, m, 'no'); save();
  return false;
}
const marked = r => r.a.map((x, j) => r.hit.has(j) ? esc(x) : `<mark>${esc(x)}</mark>`).join(' ').replace(/(&#39;)(<\/mark>)? /g, '$1$2');
function hint(k, i) {
  const q = bankOf(k)[i], s = st(k, i); s.h = (s.h || 0) + 1; s.m = 1;
  const shown = esc(typo(q.a || q.fr)).split(/([ \u00a0’-])/).map(w => /^[\p{L}\d]/u.test(w) ? [...w].map((c, j) => j < s.h || !/[\p{L}\d]/u.test(c) ? c : '_').join('\u200a') : w).join('');
  setRow(k, i, `<span lang="fr">${shown}</span>`, 'no'); save(); $(`#${k}-${i}`).focus();
}
function show(k, i) {
  const q = bankOf(k)[i], s = st(k, i); s.m = 1;
  setRow(k, i, `<span lang="fr">${fr(q.a || q.fr)}</span>${hear(q)}<span class="tip">${t(speakable(k) && canSpeak ? 'Now say it or type it yourself.' : 'Now type it yourself.')}</span>`, 'no');
  save(); $(`#${k}-${i}`).focus();
}
const foot = k => `<div class="end"><button type="button" data-act="redo" data-k="${k}" data-redo="${k}" hidden></button><button type="button" class="alt" data-act="reset" data-k="${k}">${t('Start again')}</button></div>`;
const head = (h, l) => `<div class="head"><h2>${h}</h2><p class="score" role="status"></p></div><p class="lead">${l}</p>`;

/* ---------- 8. The tabs ---------- */

/** Grammar: a card per rule with a table and examples, then a short gap exercise. */
function grammar() {
  let n = 0;
  const cell = c => typeof c === 'string' ? fr(c).replace(/\*([^*]+)\*/g, '<b>$1</b>') : esc(X(c));   // *suis* is shown in red
  const table = r => `<div class="scroll"><table class="gt" lang="fr"><thead><tr>${r[0].map(c => `<th>${cell(c)}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x => `<tr>${x.map(c => `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  $('#p-grammar').innerHTML = `<div class="sheet">${head(t('Grammar'), t('Read the rule and the examples, then do the short exercise under each one.'))}${S.grammar.map(g => `<section class="rule"><h3>${esc(X(g.title))}</h3><p>${esc(X(g.text))}</p>${g.table ? table(g.table) : ''}${g.examples ? `<ul class="ex">${g.examples.map(e => `<li><span lang="fr">${fr(e.fr)}</span><span lang="${L}">${esc(E(e))}</span></li>`).join('')}</ul>` : ''}<ol class="q">${(g.drill || []).map(q => row('drill', n++, q)).join('')}</ol></section>`).join('')}${foot('drill')}</div>`;
}

/** Words: a study list, then a typed test. */
function words() {
  let n = 0;
  const test = mode === 'test';
  $('#p-words').innerHTML = `<div class="sheet">${head(t('The {n} words', { n: V.length }), t(test ? 'Write the French for each word, with its article. Press Enter to check and move on.' : 'Read through the list, then switch to the test and write them yourself.'))}<div class="seg"><button type="button" data-mode="study" aria-pressed="${!test}">${t('Study')}</button><button type="button" data-mode="test" aria-pressed="${test}">${t('Test yourself')}</button></div><div class="groups">${S.vocab.map(g => `<div><h3>${esc(X(g.name))}</h3><ul class="voc">${g.words.map(w => {
    const i = n++, s = P.words[i] || {};
    return test
      ? `<li class="${s.ok ? 'ok' : ''}" data-row="words-${i}"><span lang="${L}">${esc(E(w))}</span>${inputHTML('words', i, w, '')}<button type="button" class="ico say" data-say="${fr(w.fr)}" aria-label="${t('Listen')}" ${s.ok && canSay() ? '' : 'hidden'}>${icon.speaker}</button>${acts('words', i)}<p class="msg" role="status">${s.ok ? (x => x === t('Right. ') ? '' : x)(okMsg(w, s)) : ''}</p></li>`
      : `<li><span lang="${L}">${esc(E(w))}</span><strong lang="fr">${fr(w.fr)}</strong><button type="button" class="ico say" data-say="${fr(w.fr)}" aria-label="${t('Listen to')} ${fr(w.fr)}" hidden>${icon.speaker}</button>${X(w.note) ? `<p class="msg">${esc(X(w.note))}</p>` : ''}</li>`;
  }).join('')}</ul></div>`).join('')}</div>${foot('words')}</div>`;
  if (!test) voice();
}

/* Games: sort into boxes, memory pairs, dialogue in order, spot the mistake, true or false */
const SEL = {};          // the word picked up in each sorting game
const MATCH = 6;         // pairs per memory round
let flipped = [];        // memory cards turned over this turn

function games() {
  $('#p-games').innerHTML = `<div class="sheet">${head(t('Games'), t('Games on the grammar, the words and the story.'))}
  <div id="sorts">${S.sort.map((g, gi) => sortHTML(gi)).join('')}</div>
  <div id="memory"></div>
  <div id="dialogues">${S.dialogues.map((d, i) => dialogueHTML(i)).join('')}</div>
  <h3>${t('Spot the mistake')}</h3><p class="lead">${t('Each sentence has one wrong word. Tap it.')}</p><ol class="q">${S.spot.map(spotRow).join('')}</ol>
  <h3>${t('True or false?')}</h3><p class="lead">${t('Is this what happens in the story?')}</p><ol class="q">${S.truefalse.map(tfRow).join('')}</ol>${foot('sort,spot,tf,dlg')}</div>`;
  memory();
}

function sortHTML(gi) {
  const g = S.sort[gi], left = g.items.map((it, ii) => ii).filter(ii => !(P.sort[gi + '-' + ii] || {}).ok);
  return `<div class="sortbox" data-g="${gi}"><h3>${esc(X(g.title))}</h3><p class="lead">${t('Tap a word, then tap the box where it belongs.')}</p>
  <div class="tray" lang="fr">${left.length ? shuffle(left, gi * 7 + 3).map(ii => `<button type="button" class="chip${SEL[gi] === ii ? ' sel' : ''}" data-si="${ii}" aria-pressed="${SEL[gi] === ii}">${fr(g.items[ii][0])}</button>`).join('') : `<p class="done">${t('All sorted.')}</p>`}</div>
  <div class="bins">${g.buckets.map((b, bi) => `<button type="button" class="bin" data-bi="${bi}"><b lang="fr">${typeof b === 'string' ? fr(b) : esc(X(b))}</b><span lang="fr">${g.items.map((it, ii) => it[1] === bi && (P.sort[gi + '-' + ii] || {}).ok ? `<i>${fr(it[0])}</i>` : '').join('')}</span></button>`).join('')}</div>
  <p class="msg" role="status"></p></div>`;
}

/** Memory: six words from the chapter, each as a French card and a meaning card. */
function memoryCards() {
  const pool = shuffle(V.map((w, i) => i), P.match.seed * 13 + S.n).slice(0, MATCH);
  const cards = pool.flatMap(i => [{ w: i, side: 'fr' }, { w: i, side: 'en' }]);
  return shuffle(cards, P.match.seed * 7 + 1);
}
function memory() {
  const box = $('#memory'); if (!box) return;
  const cards = memoryCards(), found = P.match.found, done = found.length >= MATCH;
  box.innerHTML = `<h3>${t('Memory')}</h3><p class="lead">${t('Turn over two cards. Find each French word and its meaning.')}</p>
  <div class="mem">${cards.map((c, i) => {
    const open = found.includes(c.w) || flipped.includes(i), w = V[c.w];
    return `<button type="button" class="card${open ? ' open' : ''}${found.includes(c.w) ? ' got' : ''}" data-card="${i}" aria-label="${t('Card')} ${i + 1}" ${found.includes(c.w) ? 'disabled' : ''}><span ${c.side === 'fr' ? 'lang="fr"' : `lang="${L}"`}>${open ? (c.side === 'fr' ? fr(w.fr) : esc(E(w))) : ''}</span></button>`;
  }).join('')}</div>
  <div class="btns"><p class="msg" role="status">${done ? t('All pairs found.') + ' ' : ''}${t('{n} turns', { n: P.match.turns })}</p><button type="button" class="alt" id="memNew">${t('New cards')}</button></div>`;
}

/** Dialogue: the lines are shuffled; tap them in the order they are said. */
function dialogueHTML(i) {
  const d = S.dialogues[i], s = P.dlg[i] || {}, got = s.o || [];
  const left = shuffle(d.lines.map((l, j) => j), i * 11 + 5).filter(j => !got.includes(j));
  return `<div class="dlg" data-d="${i}"><h3>${t('Put the dialogue in order')}: ${esc(X(d.title))}</h3><p class="lead">${t('Tap the lines in the order people say them.')}</p>
  <ol class="said" lang="fr">${got.map(j => `<li><b>${esc(d.lines[j].who || '')}</b> ${fr(d.lines[j].fr)}<span lang="${L}">${esc(E(d.lines[j]))}</span></li>`).join('')}</ol>
  ${s.ok ? `<p class="msg ok">${t('Well done, the dialogue is complete.')}</p>` : `<div class="tiles lines" lang="fr">${left.map(j => `<button type="button" data-line="${j}">${fr(d.lines[j].fr)}</button>`).join('')}</div><p class="msg" role="status"></p>`}</div>`;
}

// Words of a spot-the-mistake sentence; ? ! : ; stay attached to the word before them
const spotWords = q => q.fr.replace(/ ([?!:;»])/g, '\u00a0$1').split(' ');
function spotRow(q, i) {
  const s = P.spot[i] || {}, w = spotWords(q), bad = w.findIndex(x => norm(x) === norm(q.bad));
  return `<li class="${s.ok ? 'ok' : ''}" data-row="spot-${i}"><b>${i + 1}</b><div><div class="words" lang="fr">${w.map((x, j) => `<button type="button" class="wd${s.ok && j === bad ? ' bad' : ''}${(s.tried || []).includes(j) ? ' miss' : ''}" data-sp="${i}" data-j="${j}" ${s.ok ? 'disabled' : ''}>${fr(x)}</button>`).join('')}</div><p class="msg" role="status">${s.ok ? `${t('Right.')} <span lang="fr">${fr(q.fix)}</span><span class="tip">${esc(E(q))}</span>${X(q.why) ? `<span class="tip">${esc(X(q.why))}.</span>` : ''}` : (s.tried || []).length ? t('Look again.') : ''}</p></div></li>`;
}
function tfRow(q, i) {
  const s = P.tf[i] || {}, done = 'a' in s;
  return `<li class="${s.ok ? 'ok' : done ? 'no' : ''}" data-row="tf-${i}"><b>${i + 1}</b><div><div class="fr" lang="fr">${fr(q.fr)}</div><div class="tf">${[true, false].map(v => `<button type="button" class="alt${done && s.a === v ? ' pick' : ''}" data-tf="${i}" data-v="${v}" ${done ? 'disabled' : ''}>${t(v ? 'True' : 'False')}</button>`).join('')}</div><p class="msg" role="status">${done ? `${s.ok ? t('Right.') : t('Not quite. It is {x}.', { x: t(q.ok ? 'True' : 'False').toLowerCase() })} <span class="tip">${esc(E(q))}</span>${X(q.why) ? `<span class="tip">${esc(X(q.why))}.</span>` : ''}` : ''}</p></div></li>`;
}

/** Gaps: a word bank of verb partners, then everyday sentences. */
function gaps() {
  $('#p-gaps').innerHTML = `<div class="sheet">${head(t('Fill the gaps'), t('The English sentence tells you what to say. Complete the French one.'))}<h3>${t('Words that go together')}</h3><p class="lead">${t('Use each word from the box once. Tap a word to put it in the next empty gap, or type it.')}</p><div class="bank" id="bank" lang="fr"></div><ol class="q">${S.pairs.map((q, i) => row('pairs', i, q)).join('')}</ol><h3>${t('New situations')}</h3><p class="lead">${t('The same words as in the story, in everyday sentences. Think about the ending.')}</p><ol class="q">${S.gaps.map((q, i) => row('gaps', i, q)).join('')}</ol>${foot('pairs,gaps')}</div>`;
  bank();
}
function bank() {
  $('#bank').innerHTML = shuffle(S.pairs.map((q, i) => i), 7).map(i => `<button type="button" data-w="${i}" class="${(P.pairs[i] || {}).ok ? 'used' : ''}" ${(P.pairs[i] || {}).ok ? 'disabled' : ''}>${fr(S.pairs[i].a)}</button>`).join('');
}

/** Build: tap shuffled words into order. Tiles start in lower case so the capital doesn't give the first word away. */
function tilesOf(q) {
  const w = q.fr.replace(/[.,!?;:«»]/g, '').trim().split(/\s+/);
  if (!(S.names || []).includes(w[0])) w[0] = w[0][0].toLowerCase() + w[0].slice(1);
  return w;
}
function build() {
  $('#p-build').innerHTML = `<div class="sheet">${head(t('Build the sentence'), t('Tap the French words in the right order. Tap a word on the line to take it back.'))}<ol class="q">${S.build.map((q, i) => `<li data-b="${i}"></li>`).join('')}</ol>${foot('build')}</div>`;
  S.build.forEach((q, i) => brow(i));
}
function brow(i) {
  const q = S.build[i], s = st('build', i), w = tilesOf(q), li = $(`[data-b="${i}"]`);
  s.o = (s.o || []).filter(x => x < w.length);
  let order = shuffle(w.map((_, j) => j), i * 31 + 5);
  if (order.every((x, j) => x === j)) order.reverse();
  const full = s.o.length === w.length, ok = !!s.ok;
  li.className = ok ? 'ok' : full ? 'no' : '';
  li.innerHTML = `<b>${i + 1}</b><div><div class="en" lang="${L}">${esc(E(q))}</div><div class="tiles put" lang="fr" aria-label="${t('Your sentence')}">${s.o.map((x, p) => `<button type="button" data-t="${x}" data-p="${p}" class="${full && !ok && w[x] !== w[p] ? 'bad' : ''}" ${ok ? 'disabled' : ''}>${fr(w[x])}</button>`).join('')}</div>${ok ? '' : `<div class="tiles" lang="fr">${order.filter(x => !s.o.includes(x)).map(x => `<button type="button" data-t="${x}">${fr(w[x])}</button>`).join('')}</div>`}<p class="msg" role="status">${ok ? `${t('Right. ')}<span lang="fr">${fr(q.fr)}</span>${X(q.tip) ? `<span class="tip">${esc(X(q.tip))}</span>` : ''}` : full ? t('Not yet. The underlined words are in the wrong place.') : ''}</p></div>`;
}

/** Translate: whole sentences from English or Hungarian into French, typed or spoken. */
function translate() {
  $('#p-translate').innerHTML = `<div class="sheet">${head(t('Say it in French'), t(canSpeak ? 'Translate each sentence. Type it, or press Speak and say it in French. Capital letters and full stops do not matter.' : 'Translate each sentence. Capital letters and full stops do not matter.'))}<p class="lead" id="micNote" role="status" hidden></p>${FR.mic.supported && FR.recorder.supported ? `<label class="chk"><input type="checkbox" id="record" ${recording() ? 'checked' : ''}>${t('Record myself and compare (use this when speech recognition does not work)')}</label>` : ''}<h3>${t('Everyday sentences')}</h3><ol class="q">${S.translate.map((q, i) => row('translate', i, q)).join('')}</ol><h3>${t('From the story')}</h3><p class="lead">${t('You have read these sentences. Can you write them without looking?')}</p><ol class="q">${S.fromStory.map((q, i) => row('fromStory', i, q)).join('')}</ol>${foot('translate,fromStory')}</div>`;
  mics();
}

/** Crossword built from the chapter's single words, with English or Hungarian clues. */
let CW = null, cur = null;
function makeCW(seed) {
  const list = shuffle(V.map(w => ({ w: bare(core(w).replace(/œ/g, 'oe')).toUpperCase(), clue: L === 'hu' && w.hu || w.en.replace(/^the /, ''), fr: core(w) })).filter(x => /^[A-Z]{3,11}$/.test(x.w)), seed);
  let best = null;
  for (let tries = 0; tries < 40; tries++) {
    const r = shuffle(list, seed * 100 + tries).slice(0, 22).sort((a, b) => b.w.length - a.w.length), grid = {}, put = [], N = 13;
    const at = (x, y) => grid[x + ',' + y];
    // How many letters a word would share with the grid at x,y (or -1 if it doesn't fit)
    const fits = (w, x, y, d) => {
      const dx = d ? 0 : 1, dy = d ? 1 : 0;
      if (x < 0 || y < 0 || x + dx * (w.length - 1) >= N || y + dy * (w.length - 1) >= N) return -1;
      if (at(x - dx, y - dy) || at(x + dx * w.length, y + dy * w.length)) return -1;
      let shared = 0;
      for (let i = 0; i < w.length; i++) {
        const X = x + dx * i, Y = y + dy * i, h = at(X, Y);
        if (h) { if (h !== w[i]) return -1; shared++; }
        else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1;
      }
      return shared;
    };
    const place = (e, x, y, d) => { for (let i = 0; i < e.w.length; i++) grid[(x + (d ? 0 : i)) + ',' + (y + (d ? i : 0))] = e.w[i]; put.push(Object.assign({}, e, { x, y, d })); };
    place(r[0], Math.floor((N - r[0].w.length) / 2), 6, 0);
    for (let pass = 0; pass < 2; pass++) for (const e of r) {
      if (put.length >= 14) break;
      if (put.some(p => p.w === e.w)) continue;
      let b = null;
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (const d of [0, 1]) {
        const c = fits(e.w, x, y, d);
        if (c > 0) { const sc = c * 10 - Math.abs(x - 6) - Math.abs(y - 6); if (!b || sc > b.sc) b = { x, y, d, sc }; }
      }
      if (b) place(e, b.x, b.y, b.d);
    }
    if (!best || put.length > best.length) best = put;
  }
  const mx = Math.min(...best.map(p => p.x)), my = Math.min(...best.map(p => p.y));
  best.forEach(p => { p.x -= mx; p.y -= my; });
  const cells = {};
  best.forEach((p, k) => { for (let i = 0; i < p.w.length; i++) { const id = (p.x + (p.d ? 0 : i)) + ',' + (p.y + (p.d ? i : 0)); (cells[id] = cells[id] || { c: p.w[i], in: [] }).in.push(k); } });
  let n = 0; const num = {};
  [...best].sort((a, b) => a.y - b.y || a.x - b.x).forEach(p => { const id = p.x + ',' + p.y; p.n = num[id] = num[id] || ++n; });
  return { words: best, cells, num, w: Math.max(...Object.keys(cells).map(k => +k.split(',')[0])) + 1, h: Math.max(...Object.keys(cells).map(k => +k.split(',')[1])) + 1 };
}
const path = p => [...p.w].map((_, i) => (p.x + (p.d ? 0 : i)) + ',' + (p.y + (p.d ? i : 0)));
function crossword() {
  if (V.filter(w => /^\p{L}{3,11}$/u.test(core(w))).length < 4) { CW = null; $('#p-crossword').innerHTML = `<div class="sheet"><h2>${t('Crossword')}</h2><p class="lead">${t('This chapter has too few single words for a crossword.')}</p></div>`; return; }
  CW = makeCW(P.cw.seed); cur = null;
  let h = '';
  for (let y = 0; y < CW.h; y++) for (let x = 0; x < CW.w; x++) {
    const id = x + ',' + y, c = CW.cells[id];
    h += c ? `<div class="cell" data-c="${id}">${CW.num[id] ? `<i>${CW.num[id]}</i>` : ''}<input id="cw-${x}-${y}" maxlength="2" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" aria-label="${t('Row {r}, column {c}', { r: y + 1, c: x + 1 })}" value="${esc(P.cw.l[id] || '')}"></div>` : '<div></div>';
  }
  const list = d => CW.words.map((p, k) => ({ p, k })).filter(o => o.p.d === d).sort((a, b) => a.p.n - b.p.n).map(({ p, k }) => `<li><button type="button" data-clue="${k}"><b>${p.n}</b><span>${esc(p.clue)} (${p.w.length})</span></button></li>`).join('');
  $('#p-crossword').innerHTML = `<div class="sheet">${head(t('Crossword'), t('Write the French words without le or la. You can leave out the accents. Verbs are in the basic form, like “marcher”.'))}<div class="cw"><div><div class="grid" style="--c:${CW.w}">${h}</div><div class="btns" style="margin-top:18px"><button type="button" id="cwCheck">${t('Check letters')}</button><button type="button" class="alt" id="cwWord">${t('Show this word')}</button><button type="button" class="alt" id="cwNew">${t('New crossword')}</button></div></div><div class="clues"><h3>${t('Across')}</h3><ul>${list(0)}</ul><h3>${t('Down')}</h3><ul>${list(1)}</ul></div></div></div>`;
  cwDone();
}
function cwDone() {
  P.cw.ok = CW.words.map((p, k) => path(p).every(id => (P.cw.l[id] || '') === CW.cells[id].c) ? k : -1).filter(k => k >= 0);
  CW.words.forEach((p, k) => { const ok = P.cw.ok.includes(k), b = $(`[data-clue="${k}"]`); b.classList.toggle('done', ok); $('span', b).textContent = `${p.clue} (${p.w.length})` + (ok ? ` ${typo(p.fr)}` : ''); });
  for (const id in CW.cells) $(`[data-c="${id}"]`).classList.toggle('good', CW.cells[id].in.some(k => P.cw.ok.includes(k)));
}
function sel(k, id, focus) {
  cur = { k, id };
  const a = path(CW.words[k]);
  $$('.cell.hl').forEach(c => c.classList.remove('hl'));
  a.forEach(i => $(`[data-c="${i}"]`).classList.add('hl'));
  $$('[data-clue]').forEach(b => b.classList.toggle('on', +b.dataset.clue === k));
  if (focus !== false) { const n = $(`[data-c="${id}"] input`); n.focus(); n.select(); }
}
const step = n => { const a = path(CW.words[cur.k]), j = a.indexOf(cur.id) + n; if (a[j]) sel(cur.k, a[j]); };

/** Write: free writing with six words to use, which turn green as they appear.
 *  A word counts when the text holds it in any normal form:
 *  - an author-listed form (w.forms) always counts;
 *  - a phrase (il y a, d'abord, à l'heure) must appear word for word, the last word may take -s/-e/-es;
 *  - a verb counts by its stem (tourner: tourne, tournez), with the rest of the phrase after it,
 *    and a reflexive verb (se lever) counts with any pronoun (je me lève, nous nous levons). */
function matchWord(w, word, text) {
  const sep = s => bare(norm(s)).replace(/'/g, "' ");
  const T = ' ' + sep(text) + ' ';
  if ((w && w.forms || []).some(f => T.includes(' ' + sep(f) + ' '))) return true;
  const isVerb = /^to /.test(w && w.en || '');
  let toks = sep(String(word).replace(/^(la|le|les|un|une|des) |^l['’]/i, '')).split(' ').filter(Boolean);
  if (isVerb && /^(se|s')$/.test(toks[0])) toks = toks.slice(1);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), list = T.trim().split(' ');
  if (!isVerb) {
    const last = toks[toks.length - 1];
    return new RegExp(' ' + toks.slice(0, -1).map(x => esc(x) + ' ').join('') + esc(last) + "[a-z]{0,2}(?= )").test(T);
  }
  const stem = toks[0].replace(/(er|ir|re)$/, ''), rest = toks.slice(1).join(' ');
  return list.some((x, i) => (stem.length < 3 ? x === toks[0] : x.startsWith(stem)) &&
    (!rest || (' ' + list.slice(i + 1).join(' ') + ' ').startsWith(' ' + rest + ' ')));
}
const used = (word, text) => matchWord(V.find(v => norm(v.fr) === norm(word)), word, text);
const chips = (w, text) => w.words.map(y => `<span class="${used(y, text) ? 'y' : ''}" lang="fr">${fr(y)}</span>`).join('');
function write() {
  $('#p-write').innerHTML = `<div class="sheet">${head(t('Write your own'), t('Use all the words under each task. They turn green when you have used them. Five or six short sentences are enough.'))}${S.write.map((w, i) => `<div class="task"><p class="en" lang="${L}">${esc(X(w.task))}</p><div class="chips" id="chips-${i}">${chips(w, (P.write[i] || {}).v || '')}</div><textarea class="ruled" id="write-${i}" data-n="${i}" lang="fr" spellcheck="false" aria-label="${t('Your text')}">${esc((P.write[i] || {}).v || '')}</textarea><div class="btns" style="margin-top:12px"><button type="button" class="alt" data-model="${i}">${t('Show an example')}</button></div><div class="out" id="model-${i}" lang="fr" hidden>${fr(w.model)}</div></div>`).join('')}</div>`;
}


/* ---------- 8b. Listening (A2 chapters and up): exam-style audio and dictation ---------- */
// Like the listening part of the DELF A2: short documents (an announcement, a voicemail,
// a conversation), each heard twice, then multiple-choice questions in French.
// The browser's French voices read them; a second speaker gets a second voice if the
// device has one, otherwise a higher or lower pitch. The transcript opens after you
// have answered every question, or after the two listenings.

const PLAYS = 2;   // listenings per document, as in the exam (you can always listen again for practice)
let voiceFor = []; // the speakers' voices of the last document played, for the test

/** What a document's lines sound like: each speaker keeps one voice through the document. */
function docLines(d, i, only) {
  const vs = FR.voice.all(), who = [...new Set(d.lines.map(l => l.who || ''))];
  voiceFor = who.map((w, j) => vs.length ? vs[j % vs.length].name : '');
  return d.lines.map((l, j) => {
    const n = who.indexOf(l.who || ''), many = vs.length > 1;
    return { text: l.fr, id: `ls${i}-${j}`, voice: vs.length ? vs[n % vs.length] : null, pitch: !many && n % 2 ? 1.25 : 1, rate: P.slow ? .7 : .9 };
  }).filter((l, j) => only == null || j === only);
}
const qDone = (i, d) => d.questions.every((q, j) => 'p' in (P.listen[i + '-' + j] || {}));
const openScript = (i, d) => qDone(i, d) || (P.heard[i] || 0) >= PLAYS || !canSay();

function listen() {
  $('#p-listen').innerHTML = `<div class="sheet">${head(t('Listening'), t('Exam practice: listen to each document twice, then answer the questions in French. The transcript opens when you have answered.'))}
  ${canSay() ? '' : `<p class="note">${t('This device has no French voice, so you can read the transcripts instead. On an iPad, add one in Settings, Accessibility, Spoken Content, Voices.')}</p>`}
  <label class="chk"><input type="checkbox" id="slow" ${P.slow ? 'checked' : ''}>${t('Slower speech')}</label>
  ${S.listening.map(docHTML).join('')}
  ${S.dictation.length ? `<h3>${t('Dictation')}</h3><p class="lead">${t('Listen to each sentence and write it in French. You can listen as often as you like.')}</p>
  <ol class="q">${S.dictation.map((q, i) => row('dictation', i, q, `<button type="button" class="txt say" data-say="${fr(q.fr)}" ${canSay() ? '' : 'hidden'}>${icon.speaker} ${t('Listen')}</button>${canSay() ? '' : `<span lang="fr">${fr(q.fr)}</span>`}`)).join('')}</ol>` : ''}
  ${foot('listen,heard,dictation')}</div>`;
}
function docHTML(d, i) {
  const n = P.heard[i] || 0, locked = canSay() && !n;
  return `<div class="doc" data-doc="${i}"><h3>${t('Document {n}', { n: i + 1 })}: ${esc(X(d.kind))}</h3><p class="lead">${esc(X(d.setting))}</p>
  <div class="btns"><button type="button" class="play" data-play="${i}" ${canSay() ? '' : 'hidden'}>${icon.speaker}<span>${t(n >= PLAYS ? 'Listen again' : 'Listen ({n} of {m})', { n: Math.min(n + 1, PLAYS), m: PLAYS })}</span></button>${locked ? `<span class="trq">${t('Listen first, then answer.')}</span>` : ''}</div>
  <ol class="q">${d.questions.map((q, j) => {
    const s = P.listen[i + '-' + j] || {}, done = 'p' in s;
    return `<li class="${s.ok ? 'ok' : done ? 'no' : ''}" data-row="listen-${i}-${j}"><b>${j + 1}</b><div><div class="fr" lang="fr">${fr(q.q)}</div><div class="trq" lang="${L}">${esc(E(q))}</div>
    <div class="opts" lang="fr">${q.options.map((o, k) => `<button type="button" class="alt${done && s.p === k ? ' pick' : ''}${done && k === q.a ? ' right' : ''}" data-lq="${i}-${j}" data-o="${k}" ${done || locked ? 'disabled' : ''}>${fr(o)}</button>`).join('')}</div>
    <p class="msg" role="status">${done ? (s.ok ? t('Right.') : `${t('Not quite. The answer is:')} <span lang="fr">${fr(q.options[q.a])}</span>`) : ''}</p></div></li>`;
  }).join('')}</ol>
  <details class="script"${openScript(i, d) ? '' : ' hidden'}><summary>${t('Transcript')}</summary>
  ${d.lines.map((l, j) => `<p id="ls${i}-${j}"><button type="button" class="txt" data-line-say="${i}-${j}" ${canSay() ? '' : 'hidden'} aria-label="${t('Listen')}">${icon.speaker}</button> ${l.who ? `<b lang="fr">${fr(l.who)}</b> ` : ''}<span lang="fr">${fr(l.fr)}</span><span class="trq" lang="${L}">${esc(E(l))}</span></p>`).join('')}</details></div>`;
}
/** Plays a whole document, counting the listening; a second press stops it. */
function playDoc(i) {
  const b = $(`[data-play="${i}"]`);
  if (speaking && b.classList.contains('on')) { stopSay(); b.classList.remove('on'); return; }
  $$('.play.on').forEach(x => x.classList.remove('on'));
  P.heard[i] = (P.heard[i] || 0) + 1; save();
  b.classList.add('on'); $('span', b).textContent = t('Stop');
  say(docLines(S.listening[i], i)).then(() => { b.classList.remove('on'); redrawDoc(i); });
  redrawDoc(i, true);
}
/** Redraws one document; while it plays, only the questions and transcript change. */
function redrawDoc(i, playing) {
  const box = $(`.doc[data-doc="${i}"]`), open = $('details', box) && $('details', box).open;
  const tmp = document.createElement('div'); tmp.innerHTML = docHTML(S.listening[i], i);
  const fresh = tmp.firstElementChild;
  if (playing) { $('.q', box).replaceWith($('.q', fresh)); $('.trq', $('.btns', box)) && $('.trq', $('.btns', box)).remove(); }
  else box.replaceWith(fresh);
  const det = $(`.doc[data-doc="${i}"] details`); if (det && open) det.open = true;
}
/** One answer per question, as in the exam; "Redo the ones I missed" gives another try. */
function pickOption(key, k) {
  const [i, j] = key.split('-').map(Number), q = S.listening[i].questions[j], s = P.listen[key] = { p: k, ok: +(k === q.a) };
  if (!s.ok) s.m = 1;
  save(); redrawDoc(i, !!speaking);
}

/* ---------- 9. Speaking answers ---------- */
// Two ways to speak, on the same button:
//   FR.mic       the browser writes down the words and judge() checks them
//   FR.recorder  the fallback: the learner records the sentence, compares it with
//                the French voice and decides. For browsers without speech
//                recognition, when it fails, or when the learner prefers it.
// A problem never hides the buttons: the next press always tries again.

let talking = null;      // {k, i, by, state}: the sentence being spoken; by is FR.mic or FR.recorder
const canSpeak = FR.mic.supported || FR.recorder.supported;
/** The learner's choice, kept for every chapter on this device. */
const recording = () => !FR.mic.supported || FR.recorder.supported && !!LS.get('record');
const MIC_ERRORS = {
  blocked: 'The microphone is blocked for this page. Allow it in the browser settings, then press Speak again. You can also type.',
  refused: 'The microphone was not allowed this time. Press Speak again and choose Allow. You can also type.',
  dictation: 'Speaking needs Dictation. On an iPad, turn it on in Settings, General, Keyboard. You can still type.',
  network: 'The speech recognition service did not answer. Check your internet connection, or try again later. You can still type.',
  interrupted: 'The microphone was interrupted. Press Speak and try again.',
  failed: 'The microphone did not start. Try again, or type your answer.',
  silent: 'The microphone is on, but no sound reaches the page.'
};
/** After a silent recording: what to check on the device. */
const checkMic = error => error === 'silent' ? `<span class="tip">${t('Check the microphone: 1. On a Mac, open System Settings, Sound, Input, choose your microphone and see if the level moves when you speak. 2. Disconnect Bluetooth headphones and close other apps or tabs that use the microphone. 3. Quit the browser completely and open it again.')}</span>` : '';

function mics() {
  $$('[data-mic]').forEach(b => {
    const me = talking && talking.state !== 'closing' && b.dataset.mic === talking.k + '-' + talking.i;
    b.hidden = !canSpeak;
    b.classList.toggle('live', !!me);
    $('span', b).textContent = t(!me ? (recording() ? 'Record' : 'Speak') : talking.state !== 'listening' ? 'Starting…' : talking.by === FR.recorder ? 'Recording… press again to stop' : 'Listening… take your time. Press when you are done');
  });
  // Opened straight from a folder, a browser can't remember that the microphone is allowed
  const n = $('#micNote');
  if (n) {
    n.hidden = !FR.mic.supported || location.protocol !== 'file:';
    n.textContent = t('This page was opened as a file, so the browser may ask for the microphone every time. Open the web address instead and it can remember your answer.');
  }
}
function talkMsg(k, i, html) {
  const li = $(`[data-row="${k}-${i}"]`); if (!li) return;
  if (li.classList.contains('ok')) $('.msg', li).innerHTML = html; else setRow(k, i, html, 'no');
}
/** Turns off whatever is listening or playing. */
function hush() { FR.mic.cancel(); FR.recorder.cancel(); FR.recorder.quiet(); stopSay(); }
function talk(k, i, by = recording() ? FR.recorder : FR.mic) {
  if (talking && talking.state !== 'closing' && talking.k === k && talking.i === i) return talking.by.stop();   // a second press on the same button means "I'm done"
  hush();
  const me = { k, i, by };
  by.start({
    onState(state) { me.state = state; talking = me; mics(); },
    onText(text) {
      const el = $(`#${k}-${i}`); if (el && !el.readOnly) el.value = text;
      // The right sentence is complete: no need to press the button again
      if (!me.right && rightSound(k, i, text)) { me.right = text; by.stop(); }
    },
    onDone({ text, url, error, cancelled }) {
      if (talking === me) talking = null;
      mics();
      if (cancelled) return;
      if (error) talkMsg(k, i, t(MIC_ERRORS[error]) + (/blocked|refused/.test(error) ? '' : instead(k, i)) + checkMic(error));
      else if (by === FR.recorder) compare(k, i, url);
      else judge(k, i, me.right || text);
    }
  });
}
/** Offers the recorder when speech recognition didn't work. */
const instead = (k, i) => FR.recorder.supported && !recording() ? ` <button type="button" class="txt" data-rec="${k}-${i}">${t('Record myself instead')}</button>` : '';
/** After a recording: listen to yourself and to the French, then decide. */
function compare(k, i, url) {
  const q = bankOf(k)[i];
  talkMsg(k, i, `<span lang="fr">${fr(q.fr)}</span><span class="tip">${t('Compare your recording with the French sentence.')}</span>
    <button type="button" class="txt" data-mine="${esc(url)}">${t('My recording')}</button>${hear(q)}${st(k, i).ok ? '' : `<button type="button" class="alt" data-right="${k}-${i}">${t('I said it right')}</button>`}`);
}
/** The learner's own verdict on a recording. */
function selfRight(k, i) {
  const q = bankOf(k)[i], s = st(k, i);
  FR.recorder.quiet(); $(`#${k}-${i}`).value = s.v = typo(q.fr); win(k, i, { near: '', self: 1 });
}
// Words that sound the same count as the same: fatigué, fatiguée, fatigués
const NUM = { 1: 'un', 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six', 7: 'sept', 8: 'huit', 9: 'neuf', 10: 'dix', 11: 'onze', 12: 'douze', 15: 'quinze', 20: 'vingt', 26: 'vingt six', 30: 'trente', 50: 'cinquante', 80: 'quatre vingts', 100: 'cent' };
const ALIKE = { ces: 'ses', sont: 'son', ont: 'on', cet: 'sept', cette: 'sept', clef: 'cle', et: 'est', es: 'est', ai: 'est' };
const sound = s => toks(String(s).replace(/(\d+)\s*h\b/gi, '$1 heures').replace(/\d+/g, n => NUM[n] || n))
  .map(x => { let b = bare(x.replace(/(ées|ée|és|er|ez)$/, 'é')); b = ALIKE[b] || b; return b.length > 3 ? b.replace(/[sx]$/, '') : b; }).join(' ');
/** The accepted answer that sounds like the text, if there is one. */
const rightSound = (k, i, text) => answers(bankOf(k)[i]).find(a => sound(a) === sound(text));
function judge(k, i, text) {
  const q = bankOf(k)[i], v = text.trim(), el = $(`#${k}-${i}`);
  if (!el) return;
  if (!v) return talkMsg(k, i, t('I did not hear anything. Press Speak and try again.') + instead(k, i));
  const hit = rightSound(k, i, v), s = st(k, i);
  if (s.ok) return talkMsg(k, i, hit ? `${t('Right, I understood every word.')}${hear(q)}` : `${t('I heard:')} <span lang="fr">${fr(v)}</span>${hear(q)}`);
  if (hit) { const x = typo(hit); el.value = s.v = x[0].toUpperCase() + x.slice(1); return win(k, i, { near: '' }); }
  el.value = s.v = v;
  const r = check(v, q);
  setRow(k, i, `${t('I heard:')} <span lang="fr">${marked(r)}</span><span class="tip">${t('Say it again, or correct it by typing.')}</span>`, 'no');
  save();
}

/* ---------- 10. Events ---------- */

function events() {
  tip = $('#tip');
  const pages = $('#pages');
  // Story: hover with a mouse, tap or keyboard focus on touch screens
  pages.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const w = e.target.closest('.w'); w ? showTip(w) : hideTip(); });
  pages.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
  pages.addEventListener('click', e => { const w = e.target.closest('.w'); if (w) showTip(w); });
  pages.addEventListener('focusin', e => { const w = e.target.closest('.w'); if (w) showTip(w); });
  pages.addEventListener('focusout', hideTip);
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.w')) hideTip(); });   // tapping anywhere else closes it
  addEventListener('scroll', hideTip, { passive: true });
  pages.addEventListener('change', e => { const i = e.target.dataset.read; if (i != null) { P.story[i] = { ok: +e.target.checked }; save(); } });
  $('#showKeys').onchange = e => pages.classList.toggle('keys-on', e.target.checked);
  FR.voice.onchange(voice);
  document.addEventListener('click', e => {
    const b = e.target.closest('.say'); if (!b) return;
    FR.recorder.quiet();
    if (b.dataset.page != null) {
      if (speaking && b.textContent === t('Stop')) return stopSay();
      const i = +b.dataset.page;
      say(S.pages[i].map((p, j) => ({ text: plain(p), id: `s${i}-${j}` })));
      b.textContent = t('Stop');
    } else say([{ text: b.dataset.say }]);
  });

  // Listening: play a document or one line, pick an answer, slower speech
  $('#main').addEventListener('click', e => {
    const p = e.target.closest('[data-play]'); if (p) return playDoc(+p.dataset.play);
    const l = e.target.closest('[data-line-say]');
    if (l) { const [i, j] = l.dataset.lineSay.split('-').map(Number); return say(docLines(S.listening[i], i, j)); }
    const o = e.target.closest('[data-lq]'); if (o) pickOption(o.dataset.lq, +o.dataset.o);
  });
  $('#main').addEventListener('change', e => { if (e.target.id === 'slow') { P.slow = e.target.checked; save(); } if (e.target.id === 'record') { hush(); LS.set('record', e.target.checked); mics(); } });

  // Typed answers in every tab
  const main = $('#main');
  main.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, k, i } = b.dataset;
    if (act === 'check') tryIt(k, +i);
    if (act === 'hint') hint(k, +i);
    if (act === 'show') show(k, +i);
    if (act === 'reset') { k.split(',').forEach(x => P[x] = {}); save(); render(); go(tab); }
    if (act === 'redo') {
      k.split(',').forEach(x => { for (const j in P[x]) if (P[x][j] && P[x][j].m) delete P[x][j]; });
      if (k === 'words') mode = 'test';
      save(); render(); go(tab);
      const f = $(`#p-${tab} input.t:not([readonly])`); if (f) f.focus();
    }
  });
  let typing;
  main.addEventListener('input', e => {
    const { k, i } = e.target.dataset;
    if (!k || !e.target.matches('input.t')) return;
    st(k, i).v = e.target.value;
    clearTimeout(typing); typing = setTimeout(() => LS.set(pkey(), P), 400);
    const li = e.target.closest('li');
    if (li.className === 'no' && !/_/.test($('.msg', li).textContent) && !talking) { li.className = ''; $('.msg', li).textContent = ''; }
  });
  main.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('input.t')) return;
    e.preventDefault();
    const { k, i } = e.target.dataset;
    if (tryIt(k, +i)) {   // jump to the next open field
      const open = $$('input.t', e.target.closest('section')).filter(x => !x.readOnly);
      const next = open.find(x => e.target.compareDocumentPosition(x) & 4) || open[0];
      if (next) next.focus();
    }
  });

  // Accent keys for keyboards that lack é, è, ç …
  $('#accents').innerHTML = [...'éèêàâçùûîôœ'].map(c => `<button type="button" aria-label="${t('Insert')} ${c}">${c}</button>`).join('');
  let field;
  document.addEventListener('focusin', e => { const ok = e.target.matches('input.t,textarea.ruled'); if (ok) field = e.target; $('#accents').hidden = !ok; });
  $('#accents').addEventListener('pointerdown', e => {
    e.preventDefault();
    const b = e.target.closest('button'); if (!b || !field || field.readOnly) return;
    field.focus(); field.setRangeText(b.textContent, field.selectionStart, field.selectionEnd, 'end');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });

  $('#p-words').addEventListener('click', e => {
    const m = e.target.closest('[data-mode]'); if (!m) return;
    stopSay(); mode = m.dataset.mode; words(); progress();
    if (mode === 'test') { const f = $('#p-words input.t:not([readonly])'); if (f) f.focus(); }
  });

  // Games
  const pg = $('#p-games');
  pg.addEventListener('click', e => {
    const chip = e.target.closest('[data-si]'), bin = e.target.closest('[data-bi]'), sp = e.target.closest('[data-sp]'), tf = e.target.closest('[data-tf]');
    const card = e.target.closest('[data-card]'), line = e.target.closest('[data-line]');
    if (chip || bin) {
      const box = e.target.closest('.sortbox'), gi = +box.dataset.g;
      const msg = () => $('.msg', $(`.sortbox[data-g="${gi}"]`));
      if (chip) { SEL[gi] = +chip.dataset.si === SEL[gi] ? undefined : +chip.dataset.si; box.outerHTML = sortHTML(gi); return; }
      if (SEL[gi] == null) { msg().textContent = t('Tap a word first.'); return; }
      const ii = SEL[gi], bi = +bin.dataset.bi, s = st('sort', gi + '-' + ii);
      if (S.sort[gi].items[ii][1] === bi) { s.ok = 1; SEL[gi] = undefined; box.outerHTML = sortHTML(gi); save(); }
      else { s.m = 1; bin.classList.remove('shake'); void bin.offsetWidth; bin.classList.add('shake'); msg().textContent = t('Not this box. Try another one.'); save(); }
    }
    if (card) {
      const i = +card.dataset.card, cards = memoryCards();
      if (flipped.length === 2 || flipped.includes(i)) return;
      flipped.push(i); memory();
      if (flipped.length === 2) {
        P.match.turns++;
        const [a, b] = flipped.map(j => cards[j]);
        if (a.w === b.w && a.side !== b.side) { P.match.found.push(a.w); flipped = []; save(); memory(); }
        else setTimeout(() => { flipped = []; memory(); }, 1100);
        save();
      }
    }
    if (e.target.id === 'memNew') { P.match = { seed: P.match.seed + 1, found: [], turns: 0 }; flipped = []; save(); memory(); }
    if (line) {
      const box = line.closest('.dlg'), i = +box.dataset.d, d = S.dialogues[i], s = st('dlg', i), j = +line.dataset.line;
      s.o = s.o || [];
      if (j === s.o.length || norm(d.lines[j].fr) === norm(d.lines[s.o.length].fr)) {   // the right next line (or one identical to it)
        s.o.push(j); if (s.o.length === d.lines.length) s.ok = 1;
        box.outerHTML = dialogueHTML(i); save();
      } else {
        s.m = 1; line.classList.remove('shake'); void line.offsetWidth; line.classList.add('shake');
        $('.msg', box).textContent = t('Not this line yet. Try another.'); save();
      }
    }
    if (sp) {
      const i = +sp.dataset.sp, j = +sp.dataset.j, q = S.spot[i], s = st('spot', i);
      const bad = spotWords(q).findIndex(x => norm(x) === norm(q.bad));
      if (j === bad) s.ok = 1; else { s.m = 1; s.tried = [...(s.tried || []), j]; }
      sp.closest('li').outerHTML = spotRow(q, i); save();
    }
    if (tf) {
      const i = +tf.dataset.tf, v = tf.dataset.v === 'true', q = S.truefalse[i], s = st('tf', i);
      s.a = v; if (v === q.ok) s.ok = 1; else s.m = 1;
      tf.closest('li').outerHTML = tfRow(q, i); save();
    }
  });

  const gp = $('#p-gaps');
  gp.addEventListener('pointerdown', e => { if (e.target.closest('#bank button')) e.preventDefault(); });   // keep the keyboard focus in the gap
  gp.addEventListener('click', e => {
    const b = e.target.closest('#bank button'); if (!b) return;
    const open = $$('input[data-k=pairs]').filter(x => !x.readOnly);
    let f = document.activeElement;
    if (!open.includes(f)) f = open.find(x => !x.value) || open[0];
    if (!f) return;
    f.value = S.pairs[+b.dataset.w].a;
    if (tryIt('pairs', +f.dataset.i)) {
      const rest = open.filter(x => !x.readOnly), next = rest.find(x => f.compareDocumentPosition(x) & 4) || rest[0];
      if (next) next.focus({ preventScroll: true });
    } else f.focus({ preventScroll: true });
  });

  $('#p-build').addEventListener('click', e => {
    const b = e.target.closest('[data-t]'); if (!b || !b.closest('[data-b]')) return;
    const i = +b.closest('li').dataset.b, s = st('build', i), q = S.build[i], w = tilesOf(q), x = +b.dataset.t;
    if (b.dataset.p != null) s.o.splice(+b.dataset.p, 1); else s.o.push(x);
    if (s.o.length === w.length) { if (check(s.o.map(j => w[j]).join(' '), q).s === 'ok') s.ok = 1; else s.m = 1; }
    brow(i);
    const n = $('.tiles:not(.put) button', $(`[data-b="${i}"]`)); if (n) n.focus({ preventScroll: true });
    save();
  });

  $('#p-translate').addEventListener('click', e => { const b = e.target.closest('[data-mic]'); if (b) { const [k, i] = b.dataset.mic.split('-'); return talk(k, +i); }
    const r = e.target.closest('[data-rec]'); if (r) { const [k, i] = r.dataset.rec.split('-'); return talk(k, +i, FR.recorder); }
    const m = e.target.closest('[data-mine]'); if (m) { stopSay(); return FR.recorder.play(m.dataset.mine); }
    const y = e.target.closest('[data-right]'); if (y) { const [k, i] = y.dataset.right.split('-'); selfRight(k, +i); } });

  const pc = $('#p-crossword');
  pc.addEventListener('pointerdown', e => {
    const c = e.target.closest('.cell'); if (!c) return;
    const id = c.dataset.c, w = CW.cells[id].in;
    if (cur && cur.id === id && document.activeElement === $('input', c) && w.length > 1) sel(w.find(k => k !== cur.k), id);   // second tap switches direction
  });
  pc.addEventListener('focusin', e => {
    const c = e.target.closest('.cell'); if (!c) return;
    const id = c.dataset.c, w = CW.cells[id].in;
    if (!cur || cur.id !== id) sel(cur && w.includes(cur.k) ? cur.k : w[0], id, false);
    e.target.select();
  });
  pc.addEventListener('input', e => {
    const c = e.target.closest('.cell'); if (!c) return;
    const ch = bare(e.target.value).toUpperCase().replace(/[^A-Z]/g, '').slice(-1), id = c.dataset.c;
    e.target.value = ch; c.classList.remove('bad');
    if (ch) P.cw.l[id] = ch; else delete P.cw.l[id];
    cwDone(); save();
    if (ch) step(1);
  });
  pc.addEventListener('keydown', e => {
    const c = e.target.closest('.cell'); if (!c) return;
    const [x, y] = c.dataset.c.split(',').map(Number);
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (m) {
      e.preventDefault();
      const id = (x + m[0]) + ',' + (y + m[1]), q = CW.cells[id];
      if (q) { const k = q.in.find(k => CW.words[k].d === (m[1] ? 1 : 0)); sel(k != null ? k : q.in[0], id); }
    } else if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); step(-1); }
  });
  pc.addEventListener('click', e => {
    const q = e.target.closest('[data-clue]');
    if (q) { const k = +q.dataset.clue, a = path(CW.words[k]); sel(k, a.find(i => !P.cw.l[i]) || a[0]); }
    if (e.target.id === 'cwCheck') for (const id in CW.cells) { const l = P.cw.l[id]; $(`[data-c="${id}"]`).classList.toggle('bad', !!l && l !== CW.cells[id].c); }
    if (e.target.id === 'cwWord') {
      const k = cur ? cur.k : CW.words.findIndex((_, k) => !P.cw.ok.includes(k)); if (k < 0) return;
      path(CW.words[k]).forEach(id => { P.cw.l[id] = CW.cells[id].c; const c = $(`[data-c="${id}"]`); c.classList.remove('bad'); $('input', c).value = CW.cells[id].c; });
      cwDone(); save();
    }
    if (e.target.id === 'cwNew') { P.cw = { seed: P.cw.seed + 1, l: {}, ok: [] }; crossword(); save(); }
  });

  const pw = $('#p-write');
  pw.addEventListener('input', e => { const i = e.target.dataset.n; if (i == null) return; st('write', i).v = e.target.value; $('#chips-' + i).innerHTML = chips(S.write[i], e.target.value); save(); });
  pw.addEventListener('click', e => { const m = e.target.dataset.model; if (m != null) { const o = $('#model-' + m); o.hidden = !o.hidden; e.target.textContent = t(o.hidden ? 'Show an example' : 'Hide the example'); } });

  // Tabs, keyboard arrows on the clothesline, links with #tab, language switch
  $('#rope').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  $('#rope').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const i = TABS.findIndex(x => x[0] === tab), n = TABS[(i + d + TABS.length) % TABS.length][0];
    e.preventDefault(); go(n); $('#t-' + n).focus();
  });
  addEventListener('hashchange', () => go(location.hash.slice(1) || 'story'));
  $('#langs').addEventListener('click', e => {
    const b = e.target.closest('[data-lang]'); if (!b || b.dataset.lang === L) return;
    hush();
    L = b.dataset.lang; LS.set('lang', L);
    P = blank(LS.get(pkey())); mode = 'study'; flipped = [];
    statics(); render(); go(tab);
  });
}

/* ---------- 11. Start-up ---------- */

const known = {};   // chapters seen by this page: the one shown, plus the next one if it exists
window.Workbook = {
  /** Called by each chapter file. The first call draws the page; later calls only register. */
  chapter(c) {
    if (c && c.id) known[c.id] = c;
    if (S) return;
    const errs = validate(c);
    const boot = () => {
      if (errs.length) { document.body.innerHTML = ''; banner(t('This chapter file has problems, so it can’t be shown:'), errs); return; }
      frame(); events(); statics(); render(); go(location.hash.slice(1) || 'story'); findNext();
    };
    if (!errs.length) {
      S = c;
      ['sort', 'spot', 'truefalse', 'dialogues', 'pairs', 'gaps', 'build', 'translate', 'fromStory', 'write', 'grammar', 'names', 'listening', 'dictation'].forEach(k => S[k] = S[k] || []);
      S.dictation.forEach(q => { q.tip = q.tip || { en: q.en, hu: q.hu }; });   // the meaning shows once the sentence is right
      if (S.listening.length) { const i = BASE_TABS.findIndex(x => x[0] === 'translate') + 1; TABS = [...BASE_TABS.slice(0, i), ['listen', 'Listening'], ...BASE_TABS.slice(i)]; }
      S.drills = S.grammar.flatMap(g => g.drill || []);
      V = S.vocab.flatMap(g => g.words);
      P = blank(LS.get(pkey()));
      LS.set('last', S.id);
    }
    if (document.body) boot(); else addEventListener('DOMContentLoaded', boot);
  },
  version: 2,
  // For tools/browser_test.py: the pure functions, and the current state
  _test: { check, expand, norm, bare, sound, used: (w, x) => used(w, x), match: matchWord, state: () => ({ S, P, L, tab, rec: !!talking }), cards: () => memoryCards(), voices: () => voiceFor }
};
// Any script error of the site (not of a browser extension) shows a short message instead of a page that silently stops working
addEventListener('error', e => { if (S && FR.ownError(e)) banner(t('Something went wrong on this page. Reload it; your answers are saved.'), e.message ? [`${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno}, ${FR.VERSION})`] : null); });

/** Shows "Next chapter" if chNN+1.js is in the chapters folder. */
function findNext() {
  const id = 'ch' + pad(S.n + 1), s = document.createElement('script');
  s.src = id + '.js';
  s.onload = () => { if (known[id]) { const b = $('#next'); b.hidden = false; b.onclick = () => { location.href = id + '.html'; }; } };
  s.onerror = () => s.remove();
  document.head.appendChild(s);
}
})();
