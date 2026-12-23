/* ==========================================================================
   Records the learner's voice so they can listen back: FR.recorder.
   The way to practise speaking without speech recognition: it needs no
   internet. The recording stays in this page's memory; it is never saved or
   sent anywhere.

     FR.recorder.supported
     FR.recorder.start({onState, onLevel, onDone})
        onState('asking' | 'listening' | 'closing')   the same names as FR.mic
        onLevel(0 to 1)                               how loud it is, ten times a second
        onDone({url, error, cancelled, level})        called exactly once
     FR.recorder.stop()      end the recording and keep it
     FR.recorder.cancel()    forget it
     FR.recorder.play(url)   play a recording; FR.recorder.quiet() stops it

   url is the sound to play; level the loudest moment, or undefined if unknown.
   error is '', 'refused' (no permission), 'nomic' (no microphone), 'silent'
   (the microphone is on but no sound arrives) or 'failed'.

   Two recorders run side by side: the browser's MediaRecorder, and the raw
   sound collected here. Safari's MediaRecorder sometimes ends with nothing;
   then the raw sound becomes a WAV file, which every browser can play.
   ========================================================================== */
FR.recorder = (function () {
'use strict';
const LIMITS = { talk: 120000, close: 4000, silent: 1000 };   // milliseconds: the longest recording; the wait for its end; too short to judge silence
const Context = window.AudioContext || window.webkitAudioContext;
let cur = null, last = null;                   // the recording in progress; the last one's url
const player = new Audio();
player.addEventListener('play', () => document.dispatchEvent(new Event('fr:sound')));   // see mic.js

/** Collects the raw sound (16 bit) and measures how loud it is. */
function tape(me) {
  try {
    const node = me.ctx.createScriptProcessor(4096, 1, 1);
    me.ctx.createMediaStreamSource(me.stream).connect(node); node.connect(me.ctx.destination);
    node.onaudioprocess = e => {
      const x = e.inputBuffer.getChannelData(0), out = new Int16Array(x.length); let top = 0;
      for (let i = 0; i < x.length; i++) { const v = Math.max(-1, Math.min(1, x[i])); out[i] = v * 32767; if (Math.abs(v) > top) top = Math.abs(v); }
      me.tape.push(out); me.level = Math.max(me.level || 0, top);
      if (me.onLevel && !me.done) me.onLevel(top);
    };
    me.ctx.resume().catch(() => {});
  } catch (e) { /* no tape: me.level stays undefined and nothing is concluded from it */ }
}
/** 16 bit samples as a WAV file. */
function wav(chunks, rate) {
  const n = chunks.reduce((sum, c) => sum + c.length, 0) * 2, head = new DataView(new ArrayBuffer(44));
  const word = (at, s) => [...s].forEach((c, i) => head.setUint8(at + i, c.charCodeAt(0)));
  word(0, 'RIFF'); head.setUint32(4, 36 + n, true); word(8, 'WAVEfmt '); head.setUint32(16, 16, true);
  head.setUint16(20, 1, true); head.setUint16(22, 1, true); head.setUint32(24, rate, true); head.setUint32(28, rate * 2, true);
  head.setUint16(32, 2, true); head.setUint16(34, 16, true); word(36, 'data'); head.setUint32(40, n, true);
  return new Blob([head, ...chunks], { type: 'audio/wav' });
}

function finish(me, error = '', cancelled = false) {
  if (me.done) return;
  me.done = true; clearTimeout(me.timer);
  if (cur === me) cur = null;
  const rate = me.ctx ? me.ctx.sampleRate : 0;
  if (me.ctx) me.ctx.close().catch(() => {});
  if (me.stream) me.stream.getTracks().forEach(track => track.stop());   // turns the microphone off
  const ms = me.began ? Date.now() - me.began : 0;
  let url = '';
  if (!error && !cancelled) {
    const sound = me.parts.length ? new Blob(me.parts, { type: me.rec.mimeType }) : me.level ? wav(me.tape, rate) : null;
    if (ms >= LIMITS.silent && (me.level === 0 || !sound)) error = 'silent';
    else if (sound) { if (last) URL.revokeObjectURL(last); url = last = URL.createObjectURL(sound); }
    else error = 'failed';
  }
  if (error || !cancelled && !me.parts.length) FR.log(error ? 'recorder-error' : 'recorder-backup', { error: error || undefined, detail: me.detail, ms, level: me.level && +me.level.toFixed(3), parts: me.parts.length, tape: me.tape.length });
  me.onDone({ url, error, cancelled, level: me.level });
}
async function start(handlers) {
  if (cur) finish(cur, '', true);
  const me = cur = Object.assign({ onState() {}, onDone() {} }, handlers, { parts: [], tape: [] });
  me.onState('asking');
  try {
    if (Context) me.ctx = new Context();       // now, while the press still counts: later it may stay silent
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (me.done) return stream.getTracks().forEach(track => track.stop());   // left while the browser was asking
    me.stream = stream;
    if (me.ctx) tape(me);
    me.began = Date.now();
    try {
      me.rec = new MediaRecorder(stream);
      me.rec.ondataavailable = e => { if (e.data.size) me.parts.push(e.data); };
      me.rec.onstop = () => finish(me);
      me.rec.onerror = e => { me.detail = e.error && e.error.name; };
      me.rec.start();
    } catch (e) { me.detail = e.name; me.rec = null; }   // the raw sound is enough
  } catch (e) {
    me.detail = e.name;
    return finish(me, e.name === 'NotAllowedError' ? 'refused' : e.name === 'NotFoundError' ? 'nomic' : 'failed');
  }
  me.onState('listening');
  me.timer = setTimeout(stop, LIMITS.talk);
}
function stop() {
  const me = cur; if (!me || me.closing) return;
  if (!me.stream) return finish(me, '', true);
  me.closing = true; me.onState('closing');
  if (!me.rec || me.rec.state === 'inactive') return finish(me);
  clearTimeout(me.timer); me.timer = setTimeout(() => finish(me), LIMITS.close);   // in case no end is reported
  try { me.rec.stop(); } catch (e) { finish(me); }
}
const quiet = () => player.pause();
return {
  supported: !!((window.MediaRecorder || Context) && navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
  LIMITS, start, stop, quiet, player,
  cancel() { if (cur) finish(cur, '', true); },
  play(url) { player.src = url; player.play().catch(e => FR.log('recorder-error', { error: 'playback', detail: e.name })); }
};
})();
addEventListener('pagehide', () => FR.recorder.cancel());
