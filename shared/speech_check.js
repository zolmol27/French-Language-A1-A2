/* ==========================================================================
   The microphone test on the roadmap page: FR.speechCheck.
   Finds out by itself where speaking fails, so nobody has to read a log:
     1. the browser   2. the internet   3. the microphone   4. the recognition
   The result is one plain sentence with what to do, and one line in the
   problem log ("speech-check"), which never contains the words that were said.

     FR.speechCheck.open(element, language)   draws the test and starts 1 and 2
     FR.speechCheck.close()                   turns the microphone off
   ========================================================================== */
FR.speechCheck = (function () {
'use strict';
const { $, esc, mic, recorder, net, platform } = FR;
const SAY = 'Bonjour, je m’appelle Léo.';
const LIMITS = { record: 4000, words: 15000, quiet: 1500 };   // milliseconds
const QUIET = .03;            // the loudest moment of a recording that is too quiet to use
let box = null, L = 'en', timers = [];
let result = {};              // {browser, net, mic, words}: what is known so far
const t = (key, values) => esc(FR.speechText(key, L, values));
const later = (ms, f) => timers.push(setTimeout(f, ms));

const step = (n, body) => `<li class="chkStep" id="sc-${n}"><b>${n}</b><div><h3>${t('s' + n)}</h3>${body}</div></li>`;
function open(element, language) {
  close(); box = element; L = language; result = { browser: mic.supported };
  box.innerHTML = `<h2>${t('title')}</h2><p class="lead">${t('intro')}</p><ol class="checks">
  ${step(1, `<p class="res" role="status">${mic.supported ? t('browser-ok') : t('unsupported')}</p>`)}
  ${step(2, `<p class="res" role="status">${t('net-asking')}</p>`)}
  ${step(3, recorder.supported ? `<p>${t('mic-do')} <b lang="fr">${SAY}</b></p><button type="button" data-sc="mic">${t('mic-go')}</button><div class="level" hidden><i></i></div><p class="res" role="status"></p>` : `<p class="res">${t('nothing')}</p>`)}
  ${step(4, mic.supported ? `<p>${t('mic-do')} <b lang="fr">${SAY}</b></p><button type="button" data-sc="words">${t('rec-go')}</button><p class="res" role="status"></p>` : `<p class="res">${t('unsupported')}</p>`)}
  </ol><p class="end" role="status"></p><p class="lead">${t('private')}</p>`;
  mark(1, mic.supported);
  connection();
}
function close() { timers.forEach(clearTimeout); timers = []; mic.cancel(); recorder.cancel(); recorder.quiet(); }
function mark(n, ok) { const li = $('#sc-' + n, box); if (li) { li.classList.toggle('good', ok === true); li.classList.toggle('bad', ok === false); } }
function say(n, html) { const p = $(`#sc-${n} .res`, box); if (p) p.innerHTML = html; }
async function connection() {
  const mine = box, state = result.net = await net.check();
  if (box !== mine || !$('#sc-2', box)) return;
  say(2, t('net-' + state)); mark(2, state === 'unknown' ? undefined : state === 'online');
}

/** 3. Four seconds of sound: does any arrive, and is it loud enough? */
function microphone(b) {
  const bar = $('#sc-3 .level', box);
  close(); FR.voice.stop();
  recorder.start({
    onState(state) { b.disabled = true; if (state === 'listening') { bar.hidden = false; say(3, t('mic-now')); later(LIMITS.record, recorder.stop); } },
    onLevel(x) { $('i', bar).style.width = Math.min(100, Math.round(Math.sqrt(x) * 100)) + '%'; },
    onDone({ url, error, cancelled, level }) {
      b.disabled = false; bar.hidden = true;
      if (cancelled) return say(3, '');
      const key = error ? 'err-' + error : level == null ? 'mic-unknown' : level < QUIET ? 'mic-quiet' : 'mic-ok';
      result.mic = key; mark(3, error ? false : level == null ? undefined : level >= QUIET);
      say(3, t(key) + (url ? ` <button type="button" class="txt" data-sc-play="${esc(url)}">${t('mine')}</button>` : ''));
      if (error) finish();
    }
  });
}
/** 4. Listens for words; when none arrive, once more in the other mode. */
function words(b, second = false, first = mic.mode()) {
  close(); FR.voice.stop(); $('.end', box).textContent = '';
  let quiet;
  mic.start({
    continuous: second ? !first : first,
    onState(state) { b.disabled = true; if (state === 'asking') say(4, t(second ? 'rec-again' : 'allow')); if (state === 'listening') { say(4, t(second ? 'rec-again' : 'rec-now')); later(LIMITS.words, mic.stop); } },
    onText(text) { say(4, `${t('heard')} <span lang="fr">${esc(text)}</span>`); clearTimeout(quiet); quiet = setTimeout(mic.finish, LIMITS.quiet); },
    onDone({ text, error, cancelled }) {
      clearTimeout(quiet); b.disabled = false;
      if (cancelled) return say(4, '');
      if (!text && !error && !second) return words(b, true, first);
      result.words = text ? 'ok' : error || 'none';
      mark(4, !!text);
      say(4, text ? `${t('rec-ok')} ${t('heard')} <span lang="fr">${esc(text)}</span>` : t(error ? 'err-' + error : 'rec-none'));
      finish();
    }
  });
}
function finish() {
  const p = $('.end', box), good = /^(mic-ok|mic-quiet|mic-unknown)$/.test(result.mic);
  p.innerHTML = result.words === 'ok' ? t('end-ok') : /^(none|service|failed|interrupted)$/.test(result.words) && good && result.net !== 'offline' ? t('end-service') : '';
  FR.log('speech-check', Object.assign({ device: platform.device, on: platform.browser, continuous: mic.mode() }, result));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sc]'), play = e.target.closest('[data-sc-play]');
  if (b) b.dataset.sc === 'mic' ? microphone(b) : words(b);
  if (play) recorder.play(play.dataset.scPlay);
});
net.onchange(() => { if (box && box.isConnected) connection(); });
return { LIMITS, open, close };
})();
