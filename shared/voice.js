/* ==========================================================================
   French text to speech with the device's own voice: FR.voice.
   Used to read stories, words and listening documents aloud.
   ========================================================================== */
FR.voice = (function () {
'use strict';
/** French voices on this device, those from France first. */
function all() {
  try { return speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)).sort((a, b) => /fr-FR/i.test(b.lang) - /fr-FR/i.test(a.lang)); } catch (e) { return []; }
}
const stop = () => { try { speechSynthesis.cancel(); } catch (e) { /* no speech here */ } };

/**
 * Queues one text and returns when it is over. All sentences of a page are queued
 * at once, which iPad Safari needs (it only speaks what was started from a tap).
 * o: {voice, pitch, rate, onstart}
 */
function speak(text, o = {}) {
  return new Promise(resolve => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'fr-FR'; u.rate = o.rate || .85; u.pitch = o.pitch || 1;
      const v = o.voice || all()[0]; if (v) u.voice = v;
      if (o.onstart) u.onstart = o.onstart;
      u.onend = resolve;
      u.onerror = e => { if (!/interrupted|canceled/.test(e.error)) FR.log('voice-error', { error: e.error }); resolve(); };
      speechSynthesis.speak(u);
    } catch (e) { FR.log('voice-error', { error: e.message }); resolve(); }
  });
}
return { all, speak, stop, available: () => all().length > 0, onchange(f) { try { speechSynthesis.onvoiceschanged = f; } catch (e) { /* no speech here */ } } };
})();
