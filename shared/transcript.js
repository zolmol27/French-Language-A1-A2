/* ==========================================================================
   Turns the browser's list of speech results into one line of text:
   FR.transcript. Pure functions, tested by tools/speech_unit_test.js.

     read(results, cumulative)       the words of one listening session
     join(before, after, cumulative) adds the words of the next session

   Browsers differ: Chrome on a computer gives each piece once. Android and
   Apple may repeat the earlier words in every new piece ("je", "je suis",
   "je suis là"); for them (cumulative) a repeat replaces what it repeats.
   ========================================================================== */
FR.transcript = (function () {
'use strict';
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
/** For comparing: no capitals or punctuation, which change from one result to the next. */
const plain = s => clean(s.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?;:…]/g, ' '));
const startsWith = (long, short) => (plain(long) + ' ').startsWith(plain(short) + ' ');

function join(before, after, cumulative) {
  const a = clean(before), b = clean(after);
  if (!a || !b) return a || b;
  if (cumulative && startsWith(b, a)) return b;
  if (cumulative && startsWith(a, b)) return a;
  return a + ' ' + b;
}
function read(results, cumulative) {
  let text = '';
  for (let i = 0; i < results.length; i++) {   // not for…of: the list is not iterable everywhere
    const best = results[i] && results[i][0];
    if (best) text = join(text, best.transcript, cumulative);
  }
  return text;
}
return { read, join };
})();
