/* ==========================================================================
   Level coverage: does the plan cover everything each level should, A1 to C1?

       node tools/coverage.js

   Reads the plan (tools/plan.js): each level's checklist and what each chapter
   "covers". It lists every checklist item with the
   chapters that cover it, marking the ones already built. It fails if an item
   is covered by no chapter, or a chapter names an item that doesn't exist.
   ========================================================================== */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const { SYLLABUS, ROADMAP, LEVELS, GRAMMAR_LEVELS } = require('./plan.js');
const built = new Set(fs.readdirSync(path.join(ROOT, 'chapters')).filter(f => /^ch\d\d\.js$/.test(f)).map(f => f.slice(0, 4)));
const kinds = { G: 'Grammar', V: 'Words', C: 'Can do' };
let bad = 0;
const fail = m => { bad++; console.log('! ' + m); };
// The plan itself: 50 chapters in order, each in its level, complete in both languages
const two = v => v && v.en && v.hu;
ROADMAP.forEach((r, i) => {
  if (r.n !== i + 1 || r.id !== 'ch' + String(r.n).padStart(2, '0')) fail(`${r.id}: chapter number or id out of order`);
  const l = LEVELS.find(x => x.id === r.level);
  if (!l || r.n < l.chapters[0] || r.n > l.chapters[1]) fail(`${r.id}: not in the chapters of ${r.level} (levels.js)`);
  else if (!!r.review !== (r.n === l.chapters[1])) fail(`${r.id}: only the last chapter of a level is a review chapter`);
  if (!r.title || !r.sort || ![r.titles, r.focus, r.theme, r.idea, ...r.grammar].every(two)) fail(`${r.id}: a field is missing in English or Hungarian`);
});
for (const l of LEVELS) if (ROADMAP.filter(r => r.level === l.id).length !== l.chapters[1] - l.chapters[0] + 1) fail(`${l.id}: chapters are missing`);
// The grammar view points each item at a chapter of the same level
for (const l of GRAMMAR_LEVELS) for (const i of l.groups.flatMap(g => g.items)) for (const n of i.ch || [0])
  if ((ROADMAP[n - 1] || {}).level !== l.level) fail(`grammar_levels.js: "${i.en}" points to chapter ${n}, which is not in ${l.level}`);
const ids = new Set(Object.values(SYLLABUS).flat().map(x => x.id));
for (const r of ROADMAP) for (const c of r.covers || []) if (!ids.has(c)) { bad++; console.log(`! ${r.id} covers "${c}", which is not in syllabus.js`); }
for (const level of Object.keys(SYLLABUS)) {
  console.log(`\n${level}`);
  for (const k of 'GVC') {
    console.log(`  ${kinds[k]}`);
    for (const item of SYLLABUS[level].filter(x => x.k === k)) {
      // grammar is also covered by the chapter whose grammar list names it (the "covers" list is the official map)
      const ch = ROADMAP.filter(r => (r.covers || []).includes(item.id));
      if (!ch.length) bad++;
      console.log(`    ${ch.length ? 'ok ' : 'MISSING'} ${item.en}  ${ch.map(r => r.n + (built.has(r.id) ? '*' : '')).join(', ')}`);
    }
  }
}
console.log(`\n* = chapter built. ${bad ? bad + ' problem(s).' : 'Every item is covered.'}`);
process.exit(bad ? 1 : 0);
