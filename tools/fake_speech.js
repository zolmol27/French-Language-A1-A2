/* ==========================================================================
   A pretend device for the browser tests: speech recognition and a voice that
   behave like a real browser, with its faults. tools/testkit.py puts it into
   the page before anything else runs, and fills in the two values in capitals.

   A test sets these on the page:
     SAY     the texts the learner "says", one for each start()
     PLAN    what happens at each start(): 'ok' (or nothing) says the next text of SAY; 'think' is silence;
             'refuse' (a person closes the question), 'flake' (an instant refusal), 'slow' (a slow Allow),
             'flop' (ends at once), 'empty' (a result without words), 'never' (start() does nothing),
             or an error code of the browser: 'network', 'audio-capture', 'language-not-supported' ...
     QUIRKS  the faults of this device (see DEVICES in testkit.py):
             repeats         each result repeats the words before it
             short           silence ends it after half a second
             noOnce, noContinuous   this mode gives no words
             abortsOnStop    stop() before any word is reported as "aborted"
             noEnd           abort() never reports an end
             deafAfterSound  made before the page made a sound: it hears nothing
     PACE    milliseconds for each spoken word; READ for each text read aloud

   It counts what the page did: MADE recognisers, STARTS, LIVE now, PEAK at once,
   and SPOKEN, every text that was read aloud with its voice and pitch.
   ========================================================================== */
(() => {
const LIST = a => { const o = { length: a.length, item: i => a[i] }; a.forEach((x, i) => { o[i] = x; }); return o; };   // not iterable, as in some browsers
Object.assign(window, { PLAN: [], SAY: [], MADE: 0, STARTS: 0, LIVE: 0, PEAK: 0, SPOKE: 0, SPOKEN: [], PACE: 15, READ: 120, QUIRKS: __QUIRKS__, STORED: 'prompt' });
Object.defineProperty(navigator, 'maxTouchPoints', { get: () => __TOUCH__ });
navigator.permissions.query = async () => ({ state: STORED });
const is = q => QUIRKS.includes(q);

class SR {
  constructor() { MADE++; this.born = SPOKE; this.busy = false; SR.last = this; }
  at(ms, f) { const session = this.session; this.timers.push(setTimeout(() => { if (this.busy && this.session === session) f(); }, ms)); }   // never reaches into the next session
  fire(name, e) { if (this['on' + name]) this['on' + name](e || {}); }
  end(report = true) { if (!this.busy) return; this.busy = false; LIVE--; this.timers.forEach(clearTimeout); if (report) setTimeout(() => this.fire('end'), 10); }
  fail(code) { this.fire('error', { error: code, message: 'fake ' + code }); this.end(); }
  start() {
    if (this.busy) throw new DOMException('already started', 'InvalidStateError');
    this.busy = true; this.session = STARTS; this.timers = []; STARTS++; LIVE++; PEAK = Math.max(PEAK, LIVE); this.said = '';
    const how = PLAN.shift() || 'ok';
    if (how === 'never') return;
    if (is('deafAfterSound') && this.born !== SPOKE && how === 'ok') return this.at(20, () => { this.fire('start'); this.fire('audiostart'); });
    if (how === 'refuse') return this.at(500, () => this.fail('not-allowed'));
    if (how === 'flake') return this.at(20, () => this.fail('not-allowed'));
    if (how === 'flop') return this.at(10, () => { this.fire('start'); this.end(); });
    if (how === 'language-not-supported' && this.lang === 'fr') return this.talk();
    if (/-|^network$|^aborted$/.test(how) && how !== 'no-speech') return this.at(40, () => this.fail(how));
    this.at(how === 'slow' ? 1200 : 20, () => {
      this.fire('start'); this.fire('audiostart');
      if (how === 'no-speech') return this.at(60, () => this.fail('no-speech'));
      if (how === 'empty') return this.fire('result', { results: LIST([LIST([{ transcript: '' }])]) });
      if (how === 'think' || how === 'slow' && !SAY.length) return is('short') && this.at(500, () => this.end());
      this.talk();
    });
  }
  talk() {
    if (this.continuous ? is('noContinuous') : is('noOnce')) return;
    const words = (SAY.shift() || '').split(' ').filter(Boolean); let parts = [];
    words.forEach((w, i) => this.at(30 + i * PACE, () => {
      this.fire('speechstart');
      const text = words.slice(0, i + 1).join(' ');
      parts = is('repeats') ? [...parts, text] : [text];
      this.fire('result', { results: LIST(parts.map(x => LIST([{ transcript: x }]))) });
      if (i === words.length - 1 && !this.continuous) this.at(60, () => this.end());
    }));
  }
  stop() { if (!this.busy) return; if (is('abortsOnStop') && !this.said) return this.fail('aborted'); this.end(); }
  abort() { this.end(!is('noEnd')); }
}
window.SpeechRecognition = window.webkitSpeechRecognition = SR;

// The voice: texts wait in a queue, as in a real browser
const VOICES = [{ name: 'Amélie', lang: 'fr-FR' }, { name: 'Thomas', lang: 'fr-FR' }];
let queue = [], now = null;
const next = () => {
  const u = now = queue.shift() || null; if (!u) return;
  SPOKE++; SPOKEN.push({ text: u.text, voice: u.voice && u.voice.name, pitch: u.pitch });
  if (u.onstart) u.onstart();
  setTimeout(() => { if (now !== u) return; SPOKE++; now = null; if (u.onend) u.onend(); if (!now) next(); }, READ);
};
window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.pitch = 1; this.rate = 1; } };
Object.defineProperty(window, 'speechSynthesis', { value: {
  onvoiceschanged: null, getVoices: () => VOICES,
  get speaking() { return !!now; }, get pending() { return queue.length > 0; },
  speak(u) { queue.push(u); if (!now) next(); },
  cancel() { const all = [now, ...queue].filter(Boolean); now = null; queue = []; all.forEach(u => u.onerror && setTimeout(() => u.onerror({ error: 'canceled' }), 5)); }
} });
})();
