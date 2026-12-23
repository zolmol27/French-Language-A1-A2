/* ==========================================================================
   A small problem log: FR.log(event, details).

   - Kept in this browser only (localStorage), the last 200 lines. Nothing is
     sent anywhere on the web.
   - Read it, copy it or download it at the bottom of the roadmap page.
   - When the site runs from  node tools/serve.js  on a computer, each line is
     also written to logs/ there. That folder is never committed to git.
   - Script errors are caught by themselves. Never log what the learner says
     or writes: only what happened (state, error code, length).
   ========================================================================== */
(function () {
'use strict';
const KEY = 'log', MAX = 200;
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // maybe tools/serve.js
const page = location.pathname.split('/').pop() || 'index.html';

function log(event, details) {
  const line = Object.assign({ at: new Date().toISOString(), page, event }, details);
  const all = log.all(); all.push(line);
  FR.store.set(KEY, all.slice(-MAX));
  if (LOCAL) try { fetch('/__log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(line), keepalive: true }).catch(() => {}); } catch (e) { /* another server */ }
}
log.all = () => { const a = FR.store.get(KEY); return Array.isArray(a) ? a : []; };
log.clear = () => FR.store.set(KEY, []);
/** The whole log as text, one JSON line per event, with the device on the first line. */
log.text = () => [{ version: FR.VERSION, device: FR.platform.device, on: FR.platform.browser, browser: navigator.userAgent, from: location.protocol }, ...log.all()].map(x => JSON.stringify(x)).join('\n');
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
