/* ==========================================================================
   Talking freely against the clock: FR.talk, the Talk tab of B2 and C1.

   One question, as in an interview or a meeting, in three rounds. Each round
   has less help and less time:
     1. two minutes, with a plan and ready-made phrases
     2. ninety seconds, with key words only
     3. one minute, with nothing but the question
   Saying the same thing again, faster, is what turns knowing into speaking.

     FR.talk.open(element, {talk, state, language, heading, speak, save, drawn})
        talk      {fr, en, hu, steps: [{name:{en,hu}, say:['phrase', …]}], words: […], model}
        state     an object to keep the results in: {rounds:[…], notes}
        heading(title, lead)   HTML of the page's own heading
        speak(text)            read a text aloud
        save()                 the state has changed
        drawn()                the tab has been drawn again
     FR.talk.cancel()          stop talking (also when the page changes)
     FR.talk.score(state)      [rounds done, 3]

   Three ways to talk, chosen by the learner and kept on this device:
     words    the browser writes the words down (FR.mic): phrases tick themselves off
     record   a recording to listen back (FR.recorder); tap the phrases you used
     clock    only the clock
   Silence never ends a round: only the button does, or the end of the time.
   ========================================================================== */
FR.talk = (function () {
'use strict';
const { $, $$, esc, store, mic, recorder, answers } = FR;
const typo = s => esc(String(s).replace(/'/g, '’').replace(/ ([?!:;])/g, '\u00a0$1'));
const ROUNDS = [{ sec: 120, help: 'plan' }, { sec: 90, help: 'words' }, { sec: 60, help: 'none' }];
const LIMITS = { count: 15, over: 15 };   // seconds: a round counts from this length; extra time to finish the sentence
const HU = {
  'Talk': 'Beszéd', 'Say it three times. Each round gives you less help and less time. Don’t stop to look for the perfect word: say it more simply and go on.': 'Mondd el háromszor. Minden körben kevesebb a segítség és az idő. Ne állj meg a tökéletes szót keresni: mondd egyszerűbben, és folytasd.',
  'Round {n}': '{n}. kör', 'with the plan and phrases': 'vázlattal és kifejezésekkel', 'with key words only': 'csak kulcsszavakkal', 'only the question': 'csak a kérdéssel',
  '{n} words, {w} per minute': '{n} szó, percenként {w}', '{s} seconds': '{s} másodperc', 'Not done yet': 'Még hátravan',
  'Start round {n}': '{n}. kör indítása', 'I’m done': 'Kész vagyok', 'Starting…': 'Indul…', 'Finish your sentence.': 'Fejezd be a mondatot.',
  'How do you want to talk?': 'Hogyan szeretnél beszélni?', 'Write down my words': 'Írja le a szavaimat', 'Record me': 'Vegyen fel', 'Only the clock': 'Csak az óra',
  'Writing down your words needs the internet.': 'A szavaid leírásához internet kell.', 'Tap a phrase when you have used it.': 'Koppints egy kifejezésre, ha használtad.', 'Phrases turn green when you say them.': 'A kifejezések zöldre váltanak, ha kimondod őket.',
  'My own key words': 'A saját kulcsszavaim', 'Your facts and examples: names, numbers, your project. They stay on this device and are never sent anywhere.': 'A te tényeid és példáid: nevek, számok, a projekted. Ezen az eszközön maradnak, és soha nem küldi el őket az oldal.',
  'Key words': 'Kulcsszavak', 'No help this time. You have said it twice already.': 'Most nincs segítség. Kétszer már elmondtad.', 'Show an example answer': 'Mutass egy példaválaszt', 'Listen': 'Meghallgatom',
  'You said {n} words in {s} seconds: {w} words per minute.': '{n} szót mondtál {s} másodperc alatt: percenként {w} szó.', 'You talked for {s} seconds.': '{s} másodpercig beszéltél.',
  'Faster than before: {d} more words per minute.': 'Gyorsabb, mint az előbb: percenként {d} szóval több.', 'Connectors you used:': 'Használt kötőszavak:', 'No connectors yet. Try parce que, donc or pourtant in the next round.': 'Még nem volt kötőszó. A következő körben próbáld ki: parce que, donc vagy pourtant.',
  'That was short. Keep talking for at least {s} seconds and the round counts.': 'Ez rövid volt. Beszélj legalább {s} másodpercig, és a kör beleszámít.', 'My recording': 'A felvételem',
  'The words can’t be written down now, but the clock is running: go on.': 'Most nem tudom leírni a szavaidat, de az óra megy: folytasd.', 'What I heard': 'Ezt hallottam', 'All three rounds done. Come back tomorrow and start with round 3.': 'Mindhárom kör kész. Holnap kezdd rögtön a 3. körrel.'
};
// Connectors counted after a round. "x … y" counts when both halves are said in this order.
// Left out on purpose, because they are mostly something else: aussi, lequel, d'ici.
const LINKS = ['parce que', 'car', 'comme', 'puisque', 'donc', 'alors', "c'est pourquoi", "c'est pour ça que", 'par conséquent', 'du coup', 'ainsi', 'bien que', 'même si', 'malgré', 'pourtant', 'cependant', 'toutefois', 'néanmoins', 'quand même', 'mais', 'en revanche', 'par contre', 'alors que', 'tandis que', 'au lieu de', 'quant à', 'quand', 'lorsque', 'dès que', 'pendant que', 'depuis que', 'avant de', 'avant que', 'après avoir', 'une fois que', "d'abord", 'ensuite', 'puis', 'enfin', 'finalement', 'pour que', 'afin de', 'afin que', 'grâce à', 'à cause de', 'en effet', "d'ailleurs", 'de plus', 'en plus', 'par exemple', 'notamment', "d'une part", "d'autre part", 'non seulement', 'à condition de', 'à condition que', 'au cas où', 'sauf si', 'de sorte que', 'si bien que', "c'est-à-dire", 'autrement dit', 'en somme', 'bref',
  // B2
  'à la fois', "jusqu'à ce que", 'sans que', 'au départ', 'à force de', 'faute de', 'à moins que', 'étant donné que', 'en raison de', 'contrairement à', 'en fait', "d'un côté … de l'autre", 'plutôt que', 'tant que', 'sinon', 'quitte à', 'certes … mais', 'en outre', 'par rapport à', 'en conclusion', 'pourvu que', 'dans la mesure où', 'en échange de', 'sous réserve de',
  // C1
  'compte tenu de', 'en vue de', 'à terme', 'en définitive', 'dès lors que', 'à en croire', 'à ce jour', "en l'occurrence", 'le cas échéant', 'au demeurant', 'or', "d'autant plus que", 'dès lors', 'au point que', 'pour ce qui est de', "en d'autres termes", 'à vrai dire', 'pour ne pas dire', 'sous prétexte que', 'en même temps', 'au fur et à mesure', "n'empêche que", 'de toute façon', 'quoique', 'quel que soit', 'pour autant', 'à défaut de', 'en contrepartie', 'en ce sens que', "à titre d'exemple", 'au-delà de', 'ne serait-ce que', "à l'avenir", 'avant toute chose', 'à peine … que', 'de peur que', 'à ce propos', 'pour conclure', 'avec le recul', "à l'inverse", "en l'absence de", 'autant … autant', 'somme toute', "quoi qu'il en soit"];
// The same words however they are run together: qu'il → que il, d'argent → de argent, au → à le, des → de les
const apart = s => ` ${answers.norm(s)} `.replace(/qu'/g, 'que ').replace(/ d'/g, ' de ').replace(/ au /g, ' à le ').replace(/ aux /g, ' à les ').replace(/ du /g, ' de le ').replace(/ des /g, ' de les ').replace(/ quel(le)?s? que soi(en)?t /g, ' quel que soit ');
const linksIn = text => {
  const T = apart(text), found = LINKS.filter(x => { let at = 0; return x.split(' … ').every(half => { const i = T.indexOf(apart(half), at); at = i + 1; return i >= 0; }); });
  return found.filter(x => !found.some(y => y !== x && apart(y).includes(apart(x))));   // dès lors que, not also dès lors
};

let root, o, run = null, timer = null, last = null;   // the page's part, its options, the round in progress, the last result
const t = (s, v) => { let x = o.language === 'hu' && HU[s] || s; for (const k in v || {}) x = x.split('{' + k + '}').join(v[k]); return x; };
const X = v => typeof v === 'string' ? v : o.language === 'hu' && v.hu || v.en;
const rounds = s => s && s.rounds || [];
const score = s => [ROUNDS.filter((r, i) => (rounds(s)[i] || {}).ok).length, ROUNDS.length];
const next = () => { const i = ROUNDS.findIndex((r, i) => !(rounds(o.state)[i] || {}).ok); return i < 0 ? 2 : i; };
const mode = () => { const m = store.get('talkmode') || 'words'; return m === 'words' && !mic.supported ? recorder.supported ? 'record' : 'clock' : m === 'record' && !recorder.supported ? 'clock' : m; };
const clock = s => (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');

/** Has this phrase been said? Most of its words, in order, as they sound. */
function said(phrase, text) {
  const list = s => answers.sound(s).split(' ').filter(Boolean), want = list(phrase.replace(/…/g, ' ')), T = list(text); let at = 0, n = 0;
  for (const w of want) { const i = T.indexOf(w, at); if (i >= 0) { n++; at = i + 1; } }
  return n / want.length >= .7;
}
const ticked = x => run && (run.hand.has(x) || run.text && said(x, run.text));
const chip = x => `<button type="button" class="phrase${ticked(x) ? ' y' : ''}" data-phrase="${esc(x)}" lang="fr">${typo(x)}</button>`;

function help(kind) {
  const k = o.talk;
  if (kind === 'plan') return `<ol class="plan">${k.steps.map(s => `<li><b>${esc(X(s.name))}</b><div class="phrases">${s.say.map(chip).join('')}</div></li>`).join('')}</ol><p class="trq">${t(mode() === 'words' ? 'Phrases turn green when you say them.' : 'Tap a phrase when you have used it.')}</p>`;
  if (kind === 'words') return `<h4>${t('Key words')}</h4><div class="phrases">${k.words.map(chip).join('')}</div>`;
  return `<p>${t('No help this time. You have said it twice already.')}</p>`;
}
function result(r) {
  if (!r) return '';
  const wpm = x => x.n ? Math.round(x.n / x.s * 60) : 0, before = r.i ? rounds(o.state)[r.i - 1] : null, d = before && before.n && r.n ? wpm(r) - wpm(before) : 0, links = linksIn(r.text);
  return `<div class="after" role="status"><p><b>${r.n ? t('You said {n} words in {s} seconds: {w} words per minute.', { n: r.n, s: r.s, w: wpm(r) }) : t('You talked for {s} seconds.', { s: r.s })}</b> ${d > 0 ? t('Faster than before: {d} more words per minute.', { d }) : ''}</p>
  ${r.ok ? '' : `<p>${t('That was short. Keep talking for at least {s} seconds and the round counts.', { s: LIMITS.count })}</p>`}
  ${r.text ? `<p>${links.length ? `${t('Connectors you used:')} <b lang="fr">${esc(links.join(', '))}</b>` : t('No connectors yet. Try parce que, donc or pourtant in the next round.')}</p><details><summary>${t('What I heard')}</summary><p lang="fr">${esc(r.text)}</p></details>` : ''}
  ${r.url ? `<button type="button" class="alt" data-replay="${esc(r.url)}">${t('My recording')}</button>` : ''}
  ${r.ok && score(o.state)[0] === 3 ? `<p>${t('All three rounds done. Come back tomorrow and start with round 3.')}</p>` : ''}</div>`;
}
function draw() {
  const k = o.talk, i = run ? run.i : o.pick != null ? o.pick : next(), r = ROUNDS[i], names = ['with the plan and phrases', 'with key words only', 'only the question'], m = mode();
  root.innerHTML = `<div class="sheet talk">${o.heading(t('Talk'), t('Say it three times. Each round gives you less help and less time. Don’t stop to look for the perfect word: say it more simply and go on.'))}
  <p class="ask" lang="fr">${typo(k.fr)}</p><p class="trq" lang="${o.language}">${esc(X(k))}</p>
  <div class="rounds">${ROUNDS.map((x, j) => { const d = rounds(o.state)[j]; return `<button type="button" class="round${j === i ? ' on' : ''}${d && d.ok ? ' done' : ''}" data-round="${j}" aria-pressed="${j === i}" ${run ? 'disabled' : ''}><b>${t('Round {n}', { n: j + 1 })} · ${clock(x.sec)}</b><span>${t(names[j])}</span><small>${d && d.ok ? d.n ? t('{n} words, {w} per minute', { n: d.n, w: Math.round(d.n / d.s * 60) }) : t('{s} seconds', { s: d.s }) : t('Not done yet')}</small></button>`; }).join('')}</div>
  <div class="stage${run ? ' live' : ''}"><p class="clock" role="timer">${clock(r.sec)}</p>
    <button type="button" class="go" data-go>${run ? t(run.on ? 'I’m done' : 'Starting…') : t('Start round {n}', { n: i + 1 })}</button><p class="soon" role="status"></p>
    ${run ? '<p class="heard" lang="fr"></p>' : `<fieldset class="talkhow"><legend>${t('How do you want to talk?')}</legend>${[['words', 'Write down my words', mic.supported], ['record', 'Record me', recorder.supported], ['clock', 'Only the clock', true]].filter(x => x[2]).map(([v, n]) => `<label><input type="radio" name="talkmode" value="${v}" ${v === m ? 'checked' : ''}>${t(n)}</label>`).join('')}</fieldset>${m === 'words' ? `<p class="trq">${t('Writing down your words needs the internet.')}</p>` : ''}`}</div>
  ${run ? '' : result(last)}
  <div class="help">${help(r.help)}</div>
  <label class="mine"><b>${t('My own key words')}</b><span class="trq">${t('Your facts and examples: names, numbers, your project. They stay on this device and are never sent anywhere.')}</span><textarea rows="3" data-notes lang="fr" spellcheck="false">${esc(o.state.notes || '')}</textarea></label>
  <details class="model"><summary>${t('Show an example answer')}</summary><p lang="fr">${typo(k.model)}</p><button type="button" class="txt" data-model-say ${FR.voice.available() ? '' : 'hidden'}>${t('Listen')}</button></details></div>`;
  if (o.drawn) o.drawn();
}
/** Ticks phrases and shows the last words while someone talks, without redrawing the page. */
function live() {
  $$('[data-phrase]', root).forEach(b => b.classList.toggle('y', !!ticked(b.dataset.phrase)));
  const h = $('.heard', root); if (h) h.textContent = run.text.split(' ').slice(-14).join(' ');
}
function tick() {
  if (!run || !run.on) return;
  const left = ROUNDS[run.i].sec - Math.floor((Date.now() - run.on) / 1000), c = $('.clock', root);
  if (!c) return;
  c.textContent = clock(left); c.classList.toggle('over', left <= 0);
  $('.soon', root).textContent = left <= 0 ? t('Finish your sentence.') : run.note || '';
  if (left <= -LIMITS.over) stop();
}
function start(i) {
  cancel(); FR.voice.stop(); last = null;
  const me = run = { i, m: mode(), text: '', on: 0, hand: new Set(), note: '' };
  const begin = () => { if (run === me && !me.on) { me.on = Date.now(); draw(); tick(); } };
  timer = setInterval(tick, 250);
  draw();
  if (me.m === 'clock') return begin();
  (me.m === 'words' ? mic : recorder).start({
    onState(s) { if (s === 'listening') begin(); },
    onText(x) { if (run === me) { me.text = x; live(); } },
    onDone({ text, url, error, cancelled }) {
      if (run !== me || cancelled) return;
      if (error && !me.ending) { me.m = 'clock'; me.note = FR.speechText('err-' + error, o.language) + ' ' + t('The words can’t be written down now, but the clock is running: go on.'); return me.on ? tick() : begin(); }
      if (!me.ending && Date.now() - me.on < ROUNDS[i].sec * 1000) { me.m = 'clock'; me.text = text || me.text; return; }   // the browser gave up early; the clock goes on
      finish(me, text || me.text, url);
    }
  });
}
/** "I'm done": wait for the last words or the recording, then show the result. */
function stop() {
  const me = run; if (!me || me.ending) return;
  if (!me.on) { cancel(); return draw(); }
  me.ending = true; me.s = Math.max(1, Math.round((Date.now() - me.on) / 1000));
  if (me.m === 'words') mic.stop(); else if (me.m === 'record') recorder.stop(); else finish(me, me.text);
}
function finish(me, text = '', url) {
  if (run !== me) return;
  clearInterval(timer); run = null;
  const s = me.s || Math.max(1, Math.round((Date.now() - me.on) / 1000)), n = answers.words(text).length, ok = s >= LIMITS.count;
  last = { i: me.i, s, n, text, url, ok };
  if (ok) { o.state.rounds = rounds(o.state).slice(); while (o.state.rounds.length < me.i) o.state.rounds.push(null); o.state.rounds[me.i] = { ok: 1, s, n, at: Date.now() }; }
  o.pick = ok ? null : me.i;
  o.save(); draw();
}
function cancel() { clearInterval(timer); if (run) { run = null; mic.cancel(); recorder.cancel(); draw(); } recorder.quiet(); }

function open(element, options) {
  cancel(); last = null; root = element; o = options;
  draw();
  if (root.dataset.talk) return;      // the listeners stay when the page is drawn again
  root.dataset.talk = '1';
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.go != null) return run ? stop() : start(o.pick != null ? o.pick : next());
    if (b.dataset.round != null) { o.pick = +b.dataset.round; last = null; draw(); }
    if (b.dataset.phrase != null && run) { const x = b.dataset.phrase; run.hand.has(x) ? run.hand.delete(x) : run.hand.add(x); live(); }
    if (b.dataset.phrase != null && !run) o.speak(b.dataset.phrase.replace(/…/g, ''));
    if (b.dataset.replay) recorder.play(b.dataset.replay);
    if (b.dataset.modelSay != null) o.speak(o.talk.model);
  });
  root.addEventListener('change', e => { if (e.target.name === 'talkmode') { store.set('talkmode', e.target.value); draw(); } });
  root.addEventListener('input', e => { if (e.target.dataset.notes != null) { o.state.notes = e.target.value; o.save(); } });
}
return { ROUNDS, LIMITS, open, cancel, score, linksIn, active: () => !!run };
})();
