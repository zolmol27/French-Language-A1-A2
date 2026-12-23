/* ==========================================================================
   Comparing answers: FR.answers. Pure functions without a page: used by the
   exercises (workbook.js), the Talk tab (talk.js) and tools/check.js.

     norm(text)        without capitals, punctuation, apostrophe style, extra spaces
     bare(text)        without accents
     expand(pattern)   "[a/b] c (d)" as the list of every answer it stands for
     answers(item)     every accepted answer of an exercise item
     check(text, item) is a typed answer right, right except accents, or wrong?
     sound(text)       spelling reduced to what can be heard: fatigué = fatiguée
     words(text)       the words of a text, as a person would count them
     matchWord(item, word, text)   does the text use this vocabulary word, in any form?
   ========================================================================== */
FR.answers = (function () {
'use strict';
/** Removes accents: "étage" → "etage". */
const bare = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Answers are compared without capitals, punctuation, apostrophe style or extra spaces. */
const norm = s => String(s).normalize('NFC').toLowerCase()
  .replace(/[’‘`´]/g, "'").replace(/œ/g, 'oe')
  .replace(/[.,!?;:«»"“”…()]/g, ' ').replace(/[-‐–—]/g, ' ')
  .replace(/\s*'\s*/g, "'").replace(/\s+/g, ' ').trim();

/** Expands an accepted variant: [a/b] means either, (a) means optional. */
function expand(pattern) {
  const m = pattern.match(/\(([^()]*)\)|\[([^\[\]]*)\]/);
  if (!m) return [pattern];
  const options = m[1] != null ? [m[1], ''] : m[2].split('/');
  return options.flatMap(x => expand(pattern.slice(0, m.index) + x + pattern.slice(m.index + m[0].length)));
}
const answers = q => [q.a || q.fr, ...(q.ok || []).flatMap(expand)];
const toks = s => norm(s).replace(/'/g, "' ").split(' ').filter(Boolean);

/** Longest common run of words between two answers, to underline only the words that are wrong. */
function lcs(a, b) {
  const memo = a.map(() => []);
  const g = (i, j) => {
    if (i < 0 || j < 0) return 0;
    if (memo[i][j] != null) return memo[i][j];
    return (memo[i][j] = a[i] === b[j] ? g(i - 1, j - 1) + 1 : Math.max(g(i - 1, j), g(i, j - 1)));
  };
  const n = g(a.length - 1, b.length - 1), hit = new Set();
  let i = a.length - 1, j = b.length - 1;
  while (i >= 0 && j >= 0) {
    if (a[i] === b[j]) { hit.add(i); i--; j--; }
    else if (g(i - 1, j) >= g(i, j - 1)) i--;
    else j--;
  }
  return { n, hit };
}

/**
 * Checks a typed answer against an item.
 * Returns {s:'ok'}, {s:'accent', near} (right except accents) or
 * {s:'no', a: learner's words, hit: indexes of the right words, miss: words missing}.
 */
function check(value, q) {
  const list = answers(q), n = norm(value);
  if (list.some(a => norm(a) === n)) return { s: 'ok' };
  const near = list.find(a => bare(norm(a)) === bare(n));
  if (near) return { s: 'accent', near };
  const a = toks(value);
  let best = null;
  for (const x of list) {
    const b = toks(x), r = lcs(a, b);
    if (!best || r.n - b.length / 99 > best.n - best.len / 99) best = Object.assign({}, r, { len: b.length });
  }
  return { s: 'no', a, hit: best.hit, miss: best.len - best.n };
}

// Words that sound the same count as the same: fatigué, fatiguée, fatigués
const NUM = { 1: 'un', 2: 'deux', 3: 'trois', 4: 'quatre', 5: 'cinq', 6: 'six', 7: 'sept', 8: 'huit', 9: 'neuf', 10: 'dix', 11: 'onze', 12: 'douze', 15: 'quinze', 20: 'vingt', 26: 'vingt six', 30: 'trente', 50: 'cinquante', 80: 'quatre vingts', 100: 'cent' };
const ALIKE = { ces: 'ses', sont: 'son', ont: 'on', cet: 'sept', cette: 'sept', clef: 'cle', et: 'est', es: 'est', ai: 'est' };
const sound = s => toks(String(s).replace(/(\d+)\s*h\b/gi, '$1 heures').replace(/\d+/g, n => NUM[n] || n))
  .map(x => { let b = bare(x.replace(/(ées|ée|és|er|ez)$/, 'é')); b = ALIKE[b] || b; return b.length > 3 ? b.replace(/[sx]$/, '') : b; }).join(' ');

/* Forms of common verbs that don't begin like their infinitive, without accents */
const FORMS = {
  etre: 'suis es est sommes etes sont etais etait etions etiez etaient ete serai seras sera serons serez seront serais serait serions seriez seraient sois soit soyons soyez soient fut furent',
  avoir: 'ai as a avons avez ont avais avait avions aviez avaient eu aurai auras aura aurons aurez auront aurais aurait aurions auriez auraient aie aies ait ayons ayez aient ayant eut eurent',
  faire: 'fais fait faisons faites font faisais faisait faisions faisiez faisaient faite faits ferai feras fera ferons ferez feront ferais ferait ferions feriez feraient fasse fasses fassions fassiez fassent faisant fit firent',
  mettre: 'mets met mis mise mises', prendre: 'prenons prenez prennent prenais prenait prenions preniez prenaient prenant pris prise prises prenne prennes',
  tenir: 'tiens tient tenons tenez tiennent tenais tenait tenu tenue tenus tiendrai tiendra tiendrons tiendrez tiendrais tiendrait tienne tenant',
  revenir: 'reviens revient reviennent reviendra reviendrai reviendrons revienne', parvenir: 'parviens parvient parviennent parviendra parviendrons parvienne',
  provenir: 'provient proviennent', convenir: 'conviens convient conviennent conviendra conviendrait convienne', promettre: 'promets promet promis', permettre: 'permets permet permis', vouloir: 'veux veut veulent voulu', pouvoir: 'peux peut peuvent pu', devoir: 'dois doit doivent du',
  savoir: 'sais sait su sache sachiez', aller: 'vais vas va vont ira irons', venir: 'viens vient viennent viendra', voir: 'vois voit voient vu', recevoir: 'recois recoit recoivent recu',
  prevoir: 'prevois prevoit prevu', conclure: 'conclus conclut conclu', resoudre: 'resous resout resolu', atteindre: 'atteins atteint atteignons atteignent', plaindre: 'plains plaint plainte plaints plaignons plaignez plaignent plaignait plaignaient',
  commettre: 'commets commet commis commise commises', remettre: 'remets remet remis remise remises', admettre: 'admets admet admis admise', reprendre: 'reprends reprend reprenons reprenez reprennent repris reprise', apprendre: 'apprends apprend apprenons apprenez apprennent appris', soutenir: 'soutiens soutient soutiennent', obtenir: 'obtiens obtient obtiennent obtiendra obtiendrons', maintenir: 'maintiens maintient maintiennent',
  joindre: 'joins joint joignez joignent', eteindre: 'eteins eteint eteinte eteignez eteignent', convaincre: 'convaincs convainc convainquons'
};
const formsOf = v => (FORMS[v] || '').split(' ').filter(Boolean);
// little words that may stand between the verb and the rest: j'ai toujours fait preuve de
const BETWEEN = '(?:(?:pas|plus|jamais|toujours|deja|souvent|bien|tres|vite|beaucoup|ete|encore|aussi|tout|surtout|enfin|vraiment|donc|vous|nous) ){0,2}';
// prendre une décision: j'ai pris cette grande décision. Any determiner will do, and one adjective may follow it
const DET = /^(un|une|le|la|les|l'|des|du)$/;
const ANY_DET = "(?:(?:un|une|le|la|les|l'|de|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|aucun|aucune|plusieurs|quelques) ){0,2}(?:[a-z]+ )?";
// mener à bien, prendre en compte, mettre en œuvre: the object may stand in between (mener le projet à bien)
const OBJECT = "(?:[a-z0-9']+ ){0,6}?";

/**
 *  Does the text use this word of the chapter (writing tasks, tools/check.js)?
 *  A word counts when the text holds it in any normal form:
 *  - an author-listed form (w.forms) always counts;
 *  - a phrase (il y a, d'abord, à l'heure) must appear word for word, the last word may take -s/-e/-es;
 *  - a verb counts by its stem (tourner: tourne, tournez), with the rest of the phrase after it,
 *    and a reflexive verb (se lever) counts with any pronoun (je me lève, nous nous levons);
 *  - irregular verbs count in the forms listed above, and small words may stand in between
 *    (être chargé de: j'ai toujours été chargée de);
 *  - à and de also count as au, aux, du, des, d';
 *  - verb and noun that belong together (prendre une décision, mener à bien) count with
 *    any determiner, an adjective, or the object in between. */
function matchWord(w, word, text) {
  // postuler à also counts in "je postule au", disposer de in "je dispose d'un": au = à le, du = de le
  const sep = s => (' ' + bare(norm(s)).replace(/'/g, "' ") + ' ').replace(/ au(?= )/g, ' a le').replace(/ aux(?= )/g, ' a les').replace(/ du(?= )/g, ' de le').replace(/ des(?= )/g, ' de les').replace(/ d'(?= )/g, ' de').trim();
  const T = ' ' + sep(text) + ' ';
  if ((w && w.forms || []).some(f => T.includes(' ' + sep(f) + ' '))) return true;
  const isVerb = /^to /.test(w && w.en || '');
  let toks = sep(String(word).replace(/^(la|le|les|un|une|des) |^l['’]/i, '')).split(' ').filter(Boolean);
  if (isVerb && /^(se|s')$/.test(toks[0])) toks = toks.slice(1);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), list = T.trim().split(' ');
  if (!isVerb) {
    const last = toks[toks.length - 1];
    // plural and feminine: tâches, professionnelles, défectueuse, imprévue, vive
    const end = /eux$/.test(last) ? esc(last.slice(0, -1)) + '(?:x|se|ses)' : /if$/.test(last) ? esc(last.slice(0, -1)) + '(?:f|fs|ve|ves)' : esc(last) + '[a-z]{0,2}';
    return new RegExp(' ' + toks.slice(0, -1).map(x => esc(x) + ' ').join('') + end + '(?= )').test(T);
  }
  const stem = toks[0].replace(/(er|ir|re)$/, ''), known = formsOf(toks[0]);
  const gap = toks.length > 2 && /^(a|en)$/.test(toks[1]) ? OBJECT : BETWEEN;
  const rest = new RegExp('^ ' + gap + toks.slice(1).map(x => DET.test(x) ? ANY_DET : esc(x) + (x.length > 3 ? '(?:e|s|es)? ' : ' ')).join(''));
  return list.some((x, i) => (known.includes(x) || (stem.length < 3 ? x === toks[0] : x.startsWith(stem))) &&
    (toks.length < 2 || rest.test(' ' + list.slice(i + 1).join(' ') + ' ')));
}

const words = s => norm(s).split(' ').filter(Boolean);

return { bare, norm, expand, answers, check, sound, words, matchWord };
})();
