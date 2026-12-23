/* ==========================================================================
   Core helpers, shared by the roadmap page and every chapter page.

   Everything shared lives on one global, FR. The other modules add to it:
     core.js          FR.VERSION, FR.$, FR.$$, FR.esc, FR.store   (this file, first)
     theme.js         FR.theme       day and night colours (second, also in <head>)
     log.js           FR.log         a small error log, kept in this browser
     platform.js      FR.platform    which browser and device, and how it behaves
     net.js           FR.net         is there an internet connection?
     transcript.js    FR.transcript  speech results to text (pure functions)
     speech_text.js   FR.speechText  every message about speaking, in two languages
     voice.js         FR.voice       French text to speech
     mic.js           FR.mic         French speech to text
     recorder.js      FR.recorder    records a voice to listen back
     speaking.js      FR.speaking    the Speak buttons of a chapter
     speech_check.js  FR.speechCheck the microphone test on the roadmap
     answers.js       FR.answers     is an answer right? (pure functions)
     talk.js          FR.talk        the Talk tab: speaking against the clock
   They are plain scripts, not ES modules, because browsers refuse to load
   modules when index.html is opened straight from a folder (file://).
   ========================================================================== */
window.FR = {
  /** Shown on the roadmap and written into every log. Bump it with CHANGELOG.md. */
  VERSION: '6.0',

  $: (sel, root = document) => root.querySelector(sel),
  $$: (sel, root = document) => [...root.querySelectorAll(sel)],

  /** Escapes text for use inside HTML. Every value from data goes through this. */
  esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),

  /**
   * Did this script error come from the site itself? Browser extensions run in the
   * page too; the browser reports their errors without a file, or with another address.
   */
  ownError(e) {
    if (location.protocol === 'file:') return true;   // here browsers hide the file of every error
    try { return new URL(e.filename).origin === location.origin; } catch (x) { return false; }
  },

  /** localStorage that never throws (private browsing, full storage, corrupt data). */
  store: {
    get(k) { try { return JSON.parse(localStorage.getItem('frA:' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('frA:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  }
};
