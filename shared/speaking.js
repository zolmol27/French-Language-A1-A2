/* ==========================================================================
   The Speak buttons of a chapter page: FR.speaking.

   Two ways to speak, on the same button:
     FR.mic       the browser writes down the words and the page checks them
     FR.recorder  the learner records the sentence, compares it with the French
                  voice and decides. For browsers without speech recognition,
                  without internet, when it fails, or when the learner prefers it.
   A problem never hides the buttons: the next press always tries again.

   This file draws the buttons, notes and messages. What an answer is worth is
   the page's business: it passes these functions to FR.speaking.init():
     root                element that holds the buttons ([data-mic="KEY"])
     language()          'en' or 'hu'
     show(key, html)     shows a message under the sentence
     field(key)          the sentence's text box
     matches(key, text)  is this the right sentence?
     judge(key, text)    check what was heard
     accept(key)         the learner says the recording was right
     done(key)           is it already right?
     sentence(key), hear(key)   HTML of the French sentence and its Listen button
     hush()              stop reading aloud
   ========================================================================== */
FR.speaking = (function () {
'use strict';
const { $, $$, esc, store, mic, recorder, net } = FR;
const available = mic.supported || recorder.supported;
/** The learner's choice, kept for every chapter on this device. */
const recording = () => !mic.supported || recorder.supported && !!store.get('record');
const HINT = 2500;    // milliseconds of waiting before the page mentions the permission question

let page = null;      // the functions passed to init()
let now = null;       // {key, by, state, hint}: the sentence being spoken; by is mic or recorder
const t = (key, values) => FR.speechText(key, page.language(), values);
const button = (attribute, key, text, cls = 'txt') => ` <button type="button" class="${cls}" data-${attribute}="${esc(key)}">${t(text)}</button>`;
const instead = key => recorder.supported && !recording() ? button('rec', key, 'instead') : '';
const testLink = () => ` <a class="txt" href="../index.html#speech">${t('test')}</a>`;
const HARD = /^(service|dictation|interrupted|failed|silent|nomic)$/;   // problems worth a microphone test

function label(key) {
  if (!now || now.key !== key) return recording() ? 'record' : 'speak';
  if (now.state === 'asking') return now.hint ? 'allow' : 'starting';
  if (now.state === 'closing') return 'closing';
  return now.by === recorder ? 'recording' : 'listening';
}
function draw() {
  $$('[data-mic]').forEach(b => {
    b.hidden = !available;
    b.classList.toggle('live', !!now && now.key === b.dataset.mic && now.state !== 'closing');
    $('span', b).textContent = t(label(b.dataset.mic));
  });
  note();
}
/** The note above the sentences: speech recognition needs the internet. */
function note() {
  const box = $('#micNote'); if (!box) return;
  const off = net.offline();
  const key = !available ? 'nothing' : !mic.supported ? 'unsupported' : off ? 'offline' : 'online';
  box.classList.toggle('warn', off && mic.supported);
  box.innerHTML = `${esc(t(key))}${mic.supported && location.protocol === 'file:' ? ' ' + esc(t('file')) : ''}${available ? testLink() : ''}`;
}
/** HTML of the note and the checkbox, for the top of the exercise. */
const header = () => `<p class="note micNote" id="micNote" role="status"></p>${mic.supported && recorder.supported ? `<label class="chk"><input type="checkbox" id="record" ${recording() ? 'checked' : ''}>${t('choice')}</label>` : ''}`;

/** Turns off whatever is listening, recording or playing a recording. */
function cancel() { mic.cancel(); recorder.cancel(); recorder.quiet(); }

function press(key, by = recording() ? recorder : mic) {
  if (now && now.key === key && now.state !== 'closing') return now.by.stop();   // a second press means "I'm done"
  cancel(); page.hush();
  const me = { key, by };
  const hint = setTimeout(() => { me.hint = true; if (now === me) draw(); }, HINT);
  by.start({
    onState(state) { me.state = state; now = me; draw(); },
    onText(text) {
      const el = page.field(key); if (el && !el.readOnly) el.value = text;
      if (page.matches(key, text)) { me.right = text; mic.finish(); }   // complete: no need to press again
    },
    onDone({ text, url, error, cancelled, unheard }) {
      clearTimeout(hint);
      if (now === me) now = null;
      draw();
      if (cancelled) return;
      if (error) page.show(key, esc(t('err-' + error)) + (/blocked|refused|nomic/.test(error) ? '' : instead(key)) + (HARD.test(error) ? testLink() : ''));
      else if (by === recorder) compare(key, url);
      else if (me.right || text) page.judge(key, me.right || text);
      else page.show(key, esc(t(unheard >= 2 ? 'unheard2' : 'unheard')) + instead(key) + (unheard >= 2 ? testLink() : ''));
    }
  });
}
/** After a recording: listen to yourself and to the French, then decide. */
function compare(key, url) {
  page.show(key, `<span lang="fr">${page.sentence(key)}</span><span class="tip">${t('compare')}</span>
    ${button('mine', url, 'mine')}${page.hear(key)}${page.done(key) ? '' : button('right', key, 'right', 'alt')}`);
}
function init(functions) {
  page = functions;
  page.root.addEventListener('click', e => {
    const b = e.target.closest('[data-mic],[data-rec],[data-mine],[data-right]'); if (!b) return;
    const { mic: speak, rec, mine, right } = b.dataset;
    if (speak) press(speak);
    if (rec) press(rec, recorder);
    if (mine) { page.hush(); recorder.play(mine); }
    if (right) { recorder.quiet(); page.accept(right); }
  });
  page.root.addEventListener('change', e => { if (e.target.id === 'record') { cancel(); store.set('record', e.target.checked); draw(); } });
  net.onchange(note);
}
return { available, init, header, draw, cancel, active: () => !!now };
})();
