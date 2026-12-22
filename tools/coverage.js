/* ==========================================================================
   Level coverage: does the plan cover everything A1 and A2 should?

       node tools/coverage.js

   Reads shared/syllabus.js (the level checklist) and shared/roadmap.js (the
   chapters and what each "covers"), then lists every checklist item with the
   chapters that cover it, marking the ones already built. It fails if an item
   is covered by no chapter, or a chapter names an item that doesn't exist.
   ========================================================================== */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = {};
for (const f of ['syllabus.js', 'roadmap.js']) eval(fs.readFileSync(path.join(ROOT, 'shared', f), 'utf8'));
const { SYLLABUS, ROADMAP } = window;
const built = new Set(fs.readdirSync(path.join(ROOT, 'chapters')).filter(f => /^ch\d\d\.js$/.test(f)).map(f => f.slice(0, 4)));
const kinds = { G: 'Grammar', V: 'Words', C: 'Can do' };
let bad = 0;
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
