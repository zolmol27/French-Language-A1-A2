/* ==========================================================================
   French speech to text with the browser's own recogniser (Chrome, Edge,
   Safari): FR.mic. It knows nothing about exercises; the page that calls it
   decides what to do with the words.

     FR.mic.supported                      false in browsers without it
     FR.mic.start({onState, onText, onDone})
        onState('asking' | 'listening' | 'closing')
        onText(words so far)
        onDone({text, error, cancelled})   called exactly once
     FR.mic.stop()                         "I'm done": keep what was heard
     FR.mic.cancel()                       leave: forget what was heard

   error is '' or: 'blocked' (the browser refuses without asking), 'refused'
   (the permission question was closed or refused this time), 'dictation'
   (Dictation is off, iPad), 'network', 'interrupted' or 'failed'.

   It never ends an answer because the learner is quiet: thinking takes time.
   Browsers do stop by themselves after some silence; then listening is started
   again, unseen, and the words so far are kept. An answer ends with stop(), or
   after two minutes without a new word.

   Lessons built into this file, so they are not lost again:
   1. ONE recogniser is kept and used for every answer. A new one for each
      press can make the browser ask for the microphone again each time.
   2. iPad Safari may never report that a recogniser has ended. So nothing
      waits for that for long, and a recogniser that doesn't end is replaced.
   3. The two minutes start when the microphone is really on, not while the
      browser is still asking for permission.
   4. A refusal is never final here: the next press simply tries again.
   5. The browser's speech service sometimes drops out for a moment. A problem
      right after the press is tried once more, unseen; after two answers in a
      row with nothing heard, the recogniser is replaced.
   6. Don't loop over the list of results with for…of: not every browser allows it.
   ========================================================================== */
FR.mic = (function () {
'use strict';
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
/** In milliseconds. The tests shorten some of them. */
const LIMITS = {
  ask: 60000,     // to answer the browser's permission question
  patience: 120000,   // without a new word, before the microphone is turned off
  close: 1200,    // for the last words after stop()
  settle: 400,    // for the recogniser to report its end after being cut off
  soon: 1500,     // a problem this soon after the press is tried again
  pause: 300,     // before trying again
  instant: 400    // a refusal faster than this was not made by a person
};

let sr = null, idle = true;   // the recogniser, and whether it has reported its end
let owner = null;             // the answer the recogniser is working for
let cur = null;               // the answer in progress (may still wait for the recogniser)
let cutOff = 0;               // when the recogniser was last told to stop at once
let empty = 0;                // answers in a row with nothing heard
let worked = false;           // the microphone has been on since the page was opened

/** Asks the browser what it has stored; not every browser can tell. */
async function permission() {
  try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) { return 'unknown'; }
}

function drop(why) {
  if (!sr) return;
  FR.log('mic-replaced', { why });
  sr.onstart = sr.onresult = sr.onerror = sr.onend = null;
  try { sr.abort(); } catch (e) { /* already closed */ }
  sr = null; idle = true;
}

function recogniser() {
  if (sr) return sr;
  sr = new SR();
  sr.lang = 'fr-FR'; sr.interimResults = true; sr.continuous = true; sr.maxAlternatives = 1;
  sr.onstart = () => { if (owner && !owner.done) opened(owner); };
  sr.onresult = e => { if (owner && !owner.done) heard(owner, e.results); };
  sr.onerror = e => { if (owner && !owner.done) failed(owner, e.error); };
  sr.onaudiostart = () => hears('audio'); sr.onsoundstart = () => hears('sound'); sr.onspeechstart = () => hears('speech');
  sr.onend = () => {
    idle = true;
    const me = owner; owner = null;
    if (me && !me.done && !me.failing) me.state === 'closing' ? settle(me) : resume(me);
    if (cur && cur.state === 'waiting') launch(cur);
  };
  return sr;
}

function state(me, s) { me.state = s; if (me.onState && s !== 'waiting') me.onState(s); }
function timer(me, ms, f) { clearTimeout(me.timer); me.timer = setTimeout(f, ms); }

function launch(me) {
  if (me.done) return;
  if (!idle) drop('did not end');
  if (!me.on) me.state = 'asking';
  me.failing = false; me.asked = Date.now(); owner = me; idle = false;
  timer(me, LIMITS.ask, () => settle(me, me.on ? 'interrupted' : 'refused'));
  try { recogniser().start(); }
  catch (e) {
    FR.log('mic-start-failed', { error: e.name });
    if (me.retried) { drop('start failed'); return settle(me, 'failed'); }
    me.retried = true; drop('start failed'); launch(me);   // once more, with a fresh one
  }
}
function opened(me) {
  if (me.state === 'closing') return;
  clearTimeout(me.timer);
  if (me.on) return;               // listening again after the browser stopped by itself
  me.on = worked = true;
  state(me, 'listening');
  wait(me);
}
/** Starts the two minutes again. */
function wait(me) { clearTimeout(me.patience); me.patience = setTimeout(() => close(me), LIMITS.patience); }
/** The browser stopped listening by itself, usually because of silence: carry on. */
function resume(me) {
  if (me.done || me.state === 'closing') return;
  me.before = me.text; me.resumed++;
  me.quick = Date.now() - me.asked < LIMITS.soon ? me.quick + 1 : 0;
  if (me.quick > 3) return settle(me, me.text ? '' : 'interrupted');   // it keeps stopping at once
  timer(me, me.quick ? LIMITS.pause : 0, () => launch(me));
}
/** How far the sound got: '' (nothing), 'audio' (microphone on), 'sound' (some noise), 'speech'. */
function hears(what) { if (owner && !owner.done) owner.sound = what; }
function heard(me, results) {
  opened(me);
  let s = '';
  // iPad Safari sometimes repeats earlier words in later results; keep the longest version
  for (let j = 0; j < results.length; j++) {   // not for…of, see 6
    const x = results[j][0].transcript.trim();
    s = !s || x.toLowerCase().startsWith(s.toLowerCase()) ? x : s + ' ' + x;
  }
  s = (me.before + ' ' + s).trim();
  if (!s || s === me.text) return;                        // some browsers send empty results
  me.text = s; me.quick = 0;
  if (me.state !== 'closing') wait(me);
  if (me.onText) me.onText(s);
}
async function failed(me, code) {
  const ms = Date.now() - me.asked;
  // Silence is an empty answer, not a problem. After stop(), Safari calls it "aborted".
  if (code === 'no-speech' || code === 'aborted' && me.on) {
    if (me.state === 'closing') return settle(me);
    return timer(me, LIMITS.settle, () => resume(me));      // normally its end comes first and resumes
  }
  const refusal = code === 'not-allowed' || code === 'service-not-allowed';
  // It worked before and nobody can have pressed "Don't allow" this fast: try once more
  // Any other problem right after the press: the service dropped out for a moment
  const again = !me.retried && !me.text && (refusal ? worked && ms < LIMITS.instant : ms < LIMITS.soon);
  me.failing = true;                                      // the end that follows is not an answer
  if (again) me.retried = true;
  const stored = refusal ? await permission() : undefined;
  FR.log('mic-error', { error: code, ms, on: !!me.on, sound: me.sound, again, permission: stored });
  if (me.done) return;
  if (again && stored !== 'denied') {
    drop('trying again'); me.on = false; state(me, 'asking');
    return timer(me, LIMITS.pause, () => launch(me));
  }
  if (me.text) return settle(me);                         // keep what was already heard
  if (refusal && me.resumed && stored !== 'denied') return settle(me, 'interrupted');
  settle(me, refusal ? (stored === 'denied' ? 'blocked' : code === 'service-not-allowed' ? 'dictation' : 'refused')
    : code === 'network' ? 'network' : code === 'aborted' ? 'interrupted' : 'failed');
}
/** Asks for the last words, but doesn't wait for an end the iPad may never report. */
function close(me) {
  if (me.done || me.state === 'closing') return;
  clearTimeout(me.patience); state(me, 'closing');
  if (idle) return settle(me);
  try { sr.stop(); } catch (e) { /* already stopped */ }
  timer(me, LIMITS.close, () => settle(me));
}
function settle(me, error = '', cancelled = false) {
  if (me.done) return;
  me.done = true; clearTimeout(me.timer); clearTimeout(me.patience);
  if (cur === me) cur = null;
  if (owner === me && !idle && sr) { cutOff = Date.now(); try { sr.abort(); } catch (e) { /* already closed */ } }
  if (error || (!me.text && !cancelled)) FR.log('mic-no-answer', { error: error || 'nothing heard', on: !!me.on, sound: me.sound, ms: Date.now() - me.asked, stopped: me.state === 'closing', resumed: me.resumed });
  if (!cancelled) empty = me.text || error ? 0 : empty + 1;
  if (empty >= 2) { empty = 0; drop('nothing heard twice'); }
  else if (error && !/refused|blocked/.test(error)) drop(error);   // start the next answer afresh
  me.onDone({ text: me.text, error, cancelled });
}

function start(handlers) {
  if (cur) cur.state === 'closing' ? settle(cur) : settle(cur, '', true);
  const me = cur = Object.assign({ text: '', before: '', quick: 0, resumed: 0 }, handlers);
  state(me, 'waiting');
  if (me.onState) me.onState('asking');
  if (idle) launch(me); else timer(me, Math.max(0, cutOff + LIMITS.settle - Date.now()), () => launch(me));
}
return {
  supported: !!SR, LIMITS, permission, start,
  stop() { if (cur) cur.on ? close(cur) : settle(cur, '', true); },
  cancel() { if (cur) cur.state === 'closing' ? settle(cur) : settle(cur, '', true); }
};
})();
addEventListener('pagehide', () => FR.mic.cancel());   // never leave the microphone on
