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

   url is the sound to play; error is '', 'refused' (no permission), 'silent' (the
   microphone is on but no sound arrives) or 'failed'.
   ========================================================================== */
FR.recorder = (function () {
'use strict';
const LIMITS = { talk: 120000, close: 4000, silent: 1000 };   // milliseconds: the longest recording; the wait for its end; too short to judge silence
let cur = null, last = null;                   // the recording in progress; the last one's url
const player = new Audio();

/** Measures the loudest sound of a recording, to tell a silent microphone from a quiet voice. */
function meter(me) {
  try {
    const ctx = me.ctx = new (window.AudioContext || window.webkitAudioContext)(), ear = ctx.createAnalyser(), wave = new Uint8Array(ear.fftSize);
    ctx.createMediaStreamSource(me.stream).connect(ear);
    me.meter = setInterval(() => {
      if (ctx.state !== 'running') return;
      ear.getByteTimeDomainData(wave);
      me.peak = Math.max(me.peak || 0, ...wave.map(x => Math.abs(x - 128)));   // 0 is silence, 128 the loudest
    }, 100);
  } catch (e) { /* no meter: me.peak stays undefined and nothing is concluded from it */ }
}

function finish(me, error = '', cancelled = false) {
  if (me.done) return;
  me.done = true; clearTimeout(me.timer); clearInterval(me.meter);
  if (me.ctx) me.ctx.close().catch(() => {});
  if (cur === me) cur = null;
  if (me.stream) me.stream.getTracks().forEach(track => track.stop());   // turns the microphone off
  const ms = me.began ? Date.now() - me.began : 0, muted = !!me.stream && me.stream.getAudioTracks().some(track => track.muted);
  let url = '';
  if (!error && !cancelled) {
    if (ms >= LIMITS.silent && (!me.parts.length || muted || me.peak === 0)) error = 'silent';
    else if (me.parts.length) { if (last) URL.revokeObjectURL(last); url = last = URL.createObjectURL(new Blob(me.parts, { type: me.rec.mimeType })); }
    else error = 'failed';
  }
  if (error) FR.log('recorder-error', { error, detail: me.detail, ms, muted, peak: me.peak, parts: me.parts.length });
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
    me.rec.start(); me.began = Date.now(); meter(me);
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
