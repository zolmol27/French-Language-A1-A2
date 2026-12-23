/* ==========================================================================
   A small problem log: FR.log(event, details).

   - Kept in this browser only (localStorage), the last 200 lines. Nothing is
     sent anywhere on the web.
   - Read it, copy it or download it at the bottom of the roadmap page.
   - When the site runs from  node tools/serve.js  on a computer, each line is
     also written to logs/ there. That folder is never committed to git.
   - Every line carries the version of the site. Lines of an earlier version
     stay in the file, but no longer count as problems of this one.
   - Most lines are notes about something that was put right unseen. summary()
     finds the real problems and says what each one means.
   - Script errors are caught by themselves. Never log what the learner says
     or writes: only what happened (state, error code, length).
   ========================================================================== */
(function () {
'use strict';
const KEY = 'log', MAX = 200;
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // maybe tools/serve.js
const page = location.pathname.split('/').pop() || 'index.html';

function log(event, details) {
  const line = Object.assign({ at: new Date().toISOString(), v: FR.VERSION, page, event }, details);
  const all = log.all(); all.push(line);
  FR.store.set(KEY, all.slice(-MAX));
  if (LOCAL) try { fetch('/__log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(line), keepalive: true }).catch(() => {}); } catch (e) { /* another server */ }
}
log.all = () => { const a = FR.store.get(KEY); return Array.isArray(a) ? a : []; };
log.clear = () => FR.store.set(KEY, []);
/** The whole log as text, one JSON line per event, with the device on the first line. */
log.text = () => [{ version: FR.VERSION, device: FR.platform.device, on: FR.platform.browser, browser: navigator.userAgent, from: location.protocol }, ...log.all()].map(x => JSON.stringify(x)).join('\n');

/* ---------- which lines are problems, in words ---------- */
const TEXT = {
  script: { en: 'A part of a page did not work ({x}). Reload the page; if it happens again, send the log.', hu: 'Egy oldal egyik része nem működött ({x}). Töltsd újra az oldalt; ha újra előfordul, küldd el a naplót.' },
  play: { en: 'A recording could not be played.', hu: 'Egy felvételt nem sikerült lejátszani.' },
  voice: { en: 'The French voice of this device did not read a text aloud. Press Listen again.', hu: 'Az eszköz francia hangja nem olvasott fel egy szöveget. Nyomd meg újra a Meghallgatom gombot.' }
};
const spoken = code => ({ en: FR.speechText('err-' + code, 'en'), hu: FR.speechText('err-' + code, 'hu') });
/** What went wrong in this line, as {kind, en, hu}; null when it is only a note. */
function problem(x) {
  const kind = (name, text) => Object.assign({ kind: name }, text);
  if (x.event === 'script-error') { const f = s => s.replace('{x}', x.message); return kind('script ' + x.message, { en: f(TEXT.script.en), hu: f(TEXT.script.hu) }); }
  if (x.event === 'mic-answer' && !/^(words|no words|left)$/.test(x.result)) return kind('mic ' + x.result, spoken(x.result));
  if (x.event === 'recorder-error') return x.error === 'playback' ? kind('play', TEXT.play) : kind('rec ' + x.error, spoken(x.error));
  if (x.event === 'voice-error') return kind('voice', TEXT.voice);
  return null;
}
/**
 * The problems of this version, one entry for each kind: {en, hu, times, last, solved}.
 * solved: speaking has worked again since. Also how many lines are only notes, and
 * how many come from an earlier version.
 */
log.summary = () => {
  const all = log.all(), here = all.filter(x => x.v === FR.VERSION), found = {};
  let notes = 0;
  for (const x of here) {
    if (x.event === 'mic-answer' && x.result === 'words') for (const k in found) if (k.startsWith('mic ')) found[k].solved = true;
    const p = problem(x);
    if (!p) { notes++; continue; }
    const f = found[p.kind] = found[p.kind] || { en: p.en, hu: p.hu, times: 0 };
    f.times++; f.last = x.at; f.solved = false;
  }
  return { problems: Object.values(found), notes, earlier: all.length - here.length };
};
log.download = () => {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([log.text()], { type: 'text/plain' }));
  a.href = url; a.download = `francais-${new Date().toISOString().slice(0, 10)}.log`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
FR.log = log;

const where = (file, line) => (file || '').split('/').pop() + ':' + (line || 0);
let outside = false;   // errors of extensions are logged once per page, or they would fill the log
addEventListener('error', e => {
  if (!e.message) return;
  const own = FR.ownError(e);
  if (own || !outside) log(own ? 'script-error' : 'outside-error', { message: e.message, where: where(e.filename, e.lineno) });
  if (!own) outside = true;
});
addEventListener('unhandledrejection', e => log('script-error', { message: String(e.reason && e.reason.message || e.reason) }));
})();
