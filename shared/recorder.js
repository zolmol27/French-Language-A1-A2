/* ==========================================================================
   Records the learner's voice so they can listen back: FR.recorder.
   The fallback for days when speech recognition (mic.js) doesn't work: it
   needs no recogniser and no internet. The recording stays in this page's
   memory; it is never saved or sent anywhere.

     FR.recorder.supported
     FR.recorder.start({onState, onDone})
        onState('asking' | 'listening' | 'closing')   the same names as FR.mic
        onDone({url, error, cancelled})               called exactly once
     FR.recorder.stop()      end the recording and keep it
     FR.recorder.cancel()    forget it
     FR.recorder.play(url)   play a recording; FR.recorder.quiet() stops it

   url is the sound to play; error is '', 'refused' (no permission) or 'failed'.
   ========================================================================== */
FR.recorder = (function () {
'use strict';
const LIMITS = { talk: 15000, close: 1500 };   // milliseconds: the longest recording; the wait for its end
let cur = null, last = null;                   // the recording in progress; the last one's url
const player = new Audio();

function finish(me, error = '', cancelled = false) {
  if (me.done) return;
  me.done = true; clearTimeout(me.timer);
  if (cur === me) cur = null;
  if (me.stream) me.stream.getTracks().forEach(track => track.stop());   // turns the microphone off
  let url = '';
  if (!error && !cancelled) {
    if (me.parts.length) { if (last) URL.revokeObjectURL(last); url = last = URL.createObjectURL(new Blob(me.parts, { type: me.rec.mimeType })); }
    else error = 'failed';
  }
  if (error) FR.log('recorder-error', { error, detail: me.detail });
  me.onDone({ url, error, cancelled });
}
async function start(handlers) {
  if (cur) finish(cur, '', true);
  const me = cur = Object.assign({ parts: [] }, handlers);
  me.onState('asking');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (me.done) return stream.getTracks().forEach(track => track.stop());   // left while the browser was asking
    me.stream = stream;
    me.rec = new MediaRecorder(stream);
    me.rec.ondataavailable = e => { if (e.data.size) me.parts.push(e.data); };
    me.rec.onstop = () => finish(me);
    me.rec.onerror = e => { me.detail = e.error && e.error.name; finish(me, 'failed'); };
    me.rec.start();
  } catch (e) {
    me.detail = e.name;
    return finish(me, e.name === 'NotAllowedError' ? 'refused' : 'failed');
  }
  me.onState('listening');
  me.timer = setTimeout(stop, LIMITS.talk);
}
function stop() {
  const me = cur; if (!me || me.closing) return;
  if (!me.rec) return finish(me, '', true);
  me.closing = true; me.onState('closing');
  clearTimeout(me.timer); me.timer = setTimeout(() => finish(me), LIMITS.close);   // in case no end is reported
  try { me.rec.stop(); } catch (e) { finish(me); }
}
const quiet = () => player.pause();
return {
  supported: !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  LIMITS, start, stop, quiet, player,
  cancel() { if (cur) finish(cur, '', true); },
  play(url) { player.src = url; player.play().catch(e => FR.log('recorder-error', { error: 'playback', detail: e.name })); }
};
})();
addEventListener('pagehide', () => FR.recorder.cancel());
