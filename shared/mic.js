/* ==========================================================================
   French speech to text with the browser's own, online recogniser: FR.mic.
   It knows nothing about exercises or wording: speaking.js draws the buttons,
   speech_text.js holds the messages, platform.js knows the browsers.

     FR.mic.supported                      false in browsers without it
     FR.mic.start({onState, onText, onDone})
        onState('asking' | 'listening' | 'closing')
        onText(words so far)
        onDone({text, error, cancelled, unheard})   called exactly once
     FR.mic.stop()      "I'm done": wait a moment for the last words
     FR.mic.finish()    the answer is complete: end at once
     FR.mic.cancel()    leave: forget what was heard
     FR.mic.mode()      the way of listening (see 2 below); start({continuous}) sets it

   unheard: how many answers in a row brought no words, this one included.
   error is '' or one of
     offline      there is no internet connection
     service      the speech service does not answer
     browser      this browser may not use the device's speech service
     dictation    Dictation is turned off (Apple)
     language     the service has no French
     blocked      the browser refuses the microphone without asking
     refused      the permission question was closed or refused this time
     nomic        no microphone was found
     interrupted  the browser stopped listening and would not go on
     failed       anything else

   An answer is one press of Speak. It may need several SESSIONS of the
   browser's recogniser, because browsers stop by themselves; the learner sees
   one long listening. It ends with stop(), finish(), or after two minutes
   without a new word. Being quiet never ends it: thinking takes time.

   What we learned the hard way (each has a test in tools/speech_test.py):
   1. Apple's recogniser can go deaf after the page has played sound: no words,
      no error, no end. After any sound (event "fr:sound") a new one is made.
   2. In "continuous" mode an iPad may never give any words, and Android
      repeats them. They start in single-sentence mode. When a while brings
      no words, or two answers in a row, the other mode is tried. The one that
      works is remembered on this device.
   3. A recogniser may never report its end. Nothing waits for that for long.
   4. A recogniser that has given no word for a while is replaced, unseen.
   5. One refusal or drop-out is never final: it is tried again, and the next
      press always starts afresh.
   6. Apart from these cases ONE recogniser is kept: on a page opened as a
      file, a new one can make the browser ask for the microphone again.
   ========================================================================== */
FR.mic = (function () {
'use strict';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const { platform, transcript, net } = FR;
/** In milliseconds. The tests shorten some of them. */
const LIMITS = {
  ask: 60000,        // to answer the browser's permission question
  begin: 8000,       // to start, once permission has been given before
  patience: 120000,  // without a new word, before the microphone is turned off
  renew: platform.apple ? 20000 : 50000,   // without a word, before the recogniser is replaced
  last: 1200,        // for the last words after stop()
  late: 3500,        // the same when no word has arrived at all
  settle: 400,       // for a recogniser to report its end after being cut off
  calm: 300,         // between the page's own sound and listening (Apple)
  soon: 1500,        // a session shorter than this ended "at once"
  pause: 350,        // before trying again; twice as long each time
  instant: 400,      // a refusal faster than this was not made by a person
  unheard: 2500      // listening this long without a word counts as "nothing heard"
};
const TRIES = 3;                                   // problems in a row before giving up
const LANGS = ['fr-FR', 'fr', 'fr-CA'];            // some services only know one of them

let sr = null, idle = true;   // the recogniser, and whether it has reported its end
let owner = null;             // the answer the recogniser is working for
let cur = null;               // the answer in progress
let onFree = null;            // what to do when the recogniser has ended
let stale = '';               // why the next session needs a new recogniser
let lastSound = 0;            // when the page last played sound
let worked = false;           // the microphone has been on since the page was opened
let unheard = 0;              // answers in a row without a word
let lang = 0;                 // index in LANGS

/* ---------- which mode to listen in ---------- */
const memory = () => FR.store.get('speech') || {};
const known = () => 'continuous' in memory();      // words have arrived on this device before
let continuous = known() ? !!memory().continuous : platform.continuous;
function remember() { if (memory().continuous !== continuous) FR.store.set('speech', { continuous }); }

/** Asks the browser what it has stored about the microphone; not every browser can tell. */
async function permission() {
  try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) { return 'unknown'; }
}

/* ---------- the recogniser ---------- */
function drop(why) {
  if (!sr) return;
  FR.log('mic-replaced', { why });
  ['onstart', 'onaudiostart', 'onsoundstart', 'onspeechstart', 'onresult', 'onnomatch', 'onerror', 'onend'].forEach(k => { sr[k] = null; });
  if (!idle) try { sr.abort(); } catch (e) { /* already closed */ }
  sr = null; idle = true;
}
function recogniser() {
  if (!sr) {
    sr = new SR(); stale = '';
    sr.interimResults = true; sr.maxAlternatives = 1;
    const tell = (name, f) => () => { if (owner && !owner.done) { trace(owner, name); if (f) f(owner); } };
    sr.onstart = tell('start', opened);
    sr.onaudiostart = tell('audio'); sr.onsoundstart = tell('sound'); sr.onspeechstart = tell('speech'); sr.onnomatch = tell('nomatch');
    sr.onresult = e => { if (owner && !owner.done) heard(owner, e.results); };
    sr.onerror = e => { if (owner && !owner.done) failed(owner, e.error, e.message); };
    sr.onend = ended;
  }
  sr.lang = LANGS[lang]; sr.continuous = continuous;
  return sr;
}
function ended() {
  idle = true;
  const me = owner; owner = null;
  if (me && !me.done) trace(me, 'end');
  if (onFree) { const f = onFree; onFree = null; clearTimeout(f.timer); return f(); }
  if (me && !me.done && !me.failing) me.state === 'closing' ? settle(me) : resume(me);
}
/** Runs f when the recogniser is free; one that doesn't report its end is replaced. */
function whenFree(f) {
  if (idle) return f();
  onFree = f; owner = null;          // what it still reports no longer counts
  f.timer = setTimeout(() => { if (onFree === f) { onFree = null; drop('did not end'); f(); } }, LIMITS.settle);
  try { sr.abort(); } catch (e) { /* its end is on the way */ }
}

/* ---------- one answer ---------- */
function state(me, s) { if (me.state !== s) { me.state = s; me.onState(s); } }
function timer(me, name, ms, f) { clearTimeout(me.timers[name]); me.timers[name] = setTimeout(() => { if (!me.done) f(); }, ms); }
/** What happened and when, for the problem log: never the words themselves. */
function trace(me, what) { if (me.trace.length < 24) me.trace.push(what + ' ' + ((Date.now() - me.began) / 1000).toFixed(1)); }

function launch(me) {
  if (me.done || me.state === 'closing') return;
  const wait = platform.apple ? lastSound + LIMITS.calm - Date.now() : 0;
  if (wait > 0) return timer(me, 'go', wait, () => launch(me));
  whenFree(() => {
    if (me.done || me.state === 'closing') return;
    if (stale) drop(stale);
    me.failing = false; me.asked = Date.now(); owner = me; idle = false;
    timer(me, 'begin', me.on || worked ? LIMITS.begin : LIMITS.ask, () => notStarted(me));
    try { recogniser().start(); }
    catch (e) { idle = true; owner = null; drop('start failed: ' + e.name); again(me, 'failed'); }
  });
}
function notStarted(me) {
  drop('did not start');
  worked ? again(me, me.on ? 'interrupted' : 'failed') : settle(me, 'refused');
}
function opened(me) {
  clearTimeout(me.timers.begin);
  if (me.state === 'closing') return;
  // Deaf without saying so? Without a word for this long, start over with a new recogniser
  timer(me, 'renew', LIMITS.renew, () => {
    me.before = me.text; me.sessions++; stale = 'no words for a while';
    if (!me.text && !known()) continuous = !continuous;
    launch(me);
  });
  if (me.on) return;               // a further session of the same answer
  me.on = Date.now(); worked = true;
  state(me, 'listening');
  patience(me);
}
/** Starts the two minutes again. */
function patience(me) { timer(me, 'patience', LIMITS.patience, () => close(me)); }

function heard(me, results) {
  opened(me);
  const text = transcript.join(me.before, transcript.read(results, platform.cumulative), platform.cumulative);
  if (!text || text === me.text) return;       // some browsers send empty results
  if (!me.text) trace(me, 'words');
  me.text = text; me.tries = 0; me.quick = 0; unheard = 0; remember();
  if (me.state === 'closing') timer(me, 'close', LIMITS.last, () => settle(me)); else patience(me);
  me.onText(text);
}
/** The browser stopped by itself, usually because of silence: go on listening. */
function resume(me) {
  if (me.done || me.state === 'closing') return;
  clearTimeout(me.timers.renew);
  me.before = me.text; me.sessions++;
  me.quick = Date.now() - me.asked < LIMITS.soon ? me.quick + 1 : 0;
  if (me.quick > 4) return settle(me, me.text ? '' : 'interrupted');
  timer(me, 'go', me.quick ? LIMITS.pause * me.quick : 0, () => launch(me));
}
/** A problem: try again unseen, with a new recogniser; after a few times give up with this error. */
function again(me, error) {
  if (me.done) return;
  if (me.state === 'closing') return settle(me, me.text ? '' : error);
  if (++me.tries >= TRIES) return settle(me, me.text ? '' : error);
  me.before = me.text; me.sessions++;
  timer(me, 'go', LIMITS.pause * me.tries, () => launch(me));
}
async function failed(me, code, message) {
  trace(me, code);
  if (me.state === 'closing') return settle(me);          // Safari calls stop() before any word "aborted"
  if (code === 'no-speech' || code === 'aborted' && me.on) {   // silence is not a problem; the end follows and resumes
    return timer(me, 'go', LIMITS.settle, () => { if (!idle) drop('did not end'); resume(me); });
  }
  const ms = Date.now() - me.asked, refusal = code === 'not-allowed' || code === 'service-not-allowed';
  me.failing = true;                                      // the end that follows is not an answer
  ['begin', 'renew'].forEach(name => clearTimeout(me.timers[name]));
  const stored = refusal ? await permission() : undefined;
  FR.log('mic-error', { error: code, message: message ? String(message).slice(0, 120) : undefined, ms, on: !!me.on, permission: stored });
  if (me.done) return;
  drop(code);
  if (code === 'language-not-supported') {
    if (lang + 1 < LANGS.length) { lang++; return launch(me); }
    lang = 0; return settle(me, 'language');
  }
  if (code === 'network') {
    if (me.tries + 1 < TRIES && !net.offline()) return again(me, 'service');
    return settle(me, me.text ? '' : await net.check() === 'offline' ? 'offline' : 'service');
  }
  if (refusal) {
    if (stored === 'denied') return settle(me, 'blocked');
    if (worked && (me.on || ms < LIMITS.instant)) return again(me, 'interrupted');   // it was allowed a moment ago
    if (code === 'not-allowed') return settle(me, 'refused');
    return settle(me, !platform.apple ? 'service' : platform.browser === 'Safari' ? 'dictation' : 'browser');
  }
  again(me, code === 'audio-capture' ? 'nomic' : code === 'aborted' ? 'interrupted' : 'failed');
}
/** Asks for the last words, but never waits long for an end that may not come. */
function close(me) {
  if (me.done || me.state === 'closing') return;
  state(me, 'closing');
  ['go', 'renew', 'patience', 'begin'].forEach(name => clearTimeout(me.timers[name]));
  if (idle || owner !== me) return settle(me);
  timer(me, 'close', me.text ? LIMITS.last : LIMITS.late, () => settle(me));
  try { sr.stop(); } catch (e) { settle(me); }
}
function settle(me, error = '', cancelled = false) {
  if (me.done) return;
  me.done = true; Object.values(me.timers).forEach(clearTimeout);
  if (cur === me) cur = null;
  const long = me.on ? Date.now() - me.on : 0, deaf = !me.text && !error && !cancelled && long >= LIMITS.unheard;
  if (me.on || error) FR.log('mic-answer', { result: cancelled ? 'left' : error || (me.text ? 'words' : 'no words'), words: me.text ? me.text.split(' ').length : 0,
    seconds: Math.round(long / 1000), sessions: me.sessions, continuous, trace: me.trace.join(', ') });
  if (owner === me && !idle) { const old = sr; try { old.abort(); } catch (e) { /* already closed */ } }
  if (!cancelled && !me.text && !error) unheard++;
  if (deaf) {                        // a new recogniser for the next answer; after a few, the other mode
    drop('no words');
    if (unheard >= (known() ? 3 : 2)) continuous = !continuous;
  } else if (error) drop(error);
  me.onDone({ text: me.text, error, cancelled, unheard });
}

function start(handlers) {
  if (cur) cur.state === 'closing' ? settle(cur) : settle(cur, '', true);
  const me = cur = Object.assign({ onState() {}, onText() {}, onDone() {} }, handlers,
    { text: '', before: '', state: '', on: 0, tries: 0, quick: 0, sessions: 1, began: Date.now(), timers: {}, trace: [] });
  if (typeof me.continuous === 'boolean') continuous = me.continuous;
  state(me, 'asking');
  if (net.offline()) return settle(me, 'offline');
  launch(me);                        // at once: some browsers only listen as the direct result of a press
}

document.addEventListener('fr:sound', () => { lastSound = Date.now(); if (platform.apple) stale = 'the page played sound'; });
addEventListener('pagehide', () => { if (cur) settle(cur, '', true); });   // never leave the microphone on
document.addEventListener('visibilitychange', () => { if (document.hidden && cur && cur.on) cur.text ? close(cur) : settle(cur, '', true); });

return {
  supported: !!SR, LIMITS, start,
  mode: () => continuous,
  stop() { if (cur) cur.on ? close(cur) : settle(cur, '', true); },
  finish() { if (cur) settle(cur); },
  cancel() { if (cur) cur.state === 'closing' ? settle(cur) : settle(cur, '', true); }
};
})();
