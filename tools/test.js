/* ==========================================================================
   One command for all tests. Start here.

       node tools/test.js                 what your changes touch (compared with main)
       node tools/test.js quick           everything that needs no browser: 3 seconds
       node tools/test.js night crossword only the tests with one of these words in the name
       node tools/test.js ch47            one chapter: its content, then played for real
       node tools/test.js all             everything, before publishing: about 3 minutes
       node tools/test.js --list          the names of all tests

   It runs the suites below side by side and prints only what failed. Each one
   also runs alone, as shown. The browser suites need Python with Playwright and
   Chrome; everything they share is in tools/testkit.py.
   Exit code 0: nothing failed.
   ========================================================================== */
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const PYTHON = process.platform === 'win32' ? 'python' : 'python3';
const chapters = () => fs.readdirSync(path.join(ROOT, 'chapters')).filter(f => /^ch\d\d\.js$/.test(f)).map(f => f.slice(0, 4)).sort();
const SAMPLE = ['ch01', 'ch14', 'ch46'];   // A1, A2 with listening, C1 with every tab: enough when the engine changes

/* name: what it is for. run(what): the command; "what" is a list of chapters or words, empty for everything */
const SUITES = {
  content: { about: 'each chapter against its plan', quick: 1, run: ids => ['node', 'tools/check.js', ...(ids.length ? ids : ['all'])] },
  plan: { about: 'the 50 chapters cover every goal', quick: 1, run: () => ['node', 'tools/coverage.js'] },
  answers: { about: 'which answers count', quick: 1, run: () => ['node', 'tools/answers_test.js'] },
  units: { about: 'speaking, the parts without a browser', quick: 1, run: () => ['node', 'tools/speech_unit_test.js'] },
  site: { about: 'every feature, on a sample chapter', words: 1, run: words => [PYTHON, 'tools/site_test.py', ...words] },
  speech: { about: 'speaking on eight simulated devices', words: 1, run: words => [PYTHON, 'tools/speech_test.py', ...words] },
  chapters: { about: 'each chapter played to full marks', words: 1, run: ids => [PYTHON, 'tools/browser_test.py', ...ids] }
};
/* Which suites a changed file needs. The first line that fits counts. */
const NEEDS = [
  [/^chapters\/(ch\d\d)\./, m => ({ content: [m[1]], chapters: [m[1]], plan: [] })],
  [/^shared\/(mic|recorder|net|platform|transcript|speech_text|speaking|speech_check)\.js/, () => ({ units: [], speech: [], site: [] })],
  [/^shared\/voice\.js/, () => ({ speech: [], site: [], chapters: SAMPLE })],
  [/^shared\/(answers|talk|workbook)\.(js|css)/, () => ({ answers: [], content: [], site: [], chapters: SAMPLE })],
  [/^shared\/(plan_|syllabus|roadmap\.js|levels|grammar_levels|prompts)/, () => ({ plan: [], content: [], site: ['roadmap'] })],
  [/^(shared\/|index\.html)/, () => ({ site: [], content: [] })],
  [/^tools\/(check|coverage|pages|plan)\.js/, () => ({ plan: [], content: [] })],
  [/^tools\/(testkit\.py|fake_speech\.js)/, () => ({ site: [], speech: [], chapters: SAMPLE })],
  [/^tools\/site_test/, () => ({ site: [] })], [/^tools\/speech_test/, () => ({ speech: [] })], [/^tools\/browser_test/, () => ({ chapters: SAMPLE })],
  [/^tools\/speech_unit/, () => ({ units: [] })], [/^tools\/answers_test/, () => ({ answers: [] })]
];

function run(name, what = []) {
  const [cmd, ...args] = SUITES[name].run(what), began = Date.now();
  return new Promise(resolve => {
    let out = '';
    const p = spawn(cmd, args, { cwd: ROOT, env: { ...process.env, PYTHONIOENCODING: 'utf8' } });
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    p.on('error', e => { out += e.message; resolve({ name, code: 1, out, s: 0 }); });
    p.on('close', code => resolve({ name, code, out, s: (Date.now() - began) / 1000 }));
  });
}
/** Runs several suites; the browser ones one after the other, because each already uses the whole computer. */
async function all(plan) {
  const list = Object.entries(plan), light = list.filter(([n]) => SUITES[n].quick), heavy = list.filter(([n]) => !SUITES[n].quick);
  let failed = 0;
  const report = r => {
    const lines = r.out.trimEnd().split('\n'), last = lines[lines.length - 1] || '';
    if (r.code === 2 && /no case with/.test(r.out)) return;   // none of these words in this suite
    if (r.code) { failed++; console.log(`\n✗ ${r.name}: ${SUITES[r.name].about} (${r.s.toFixed(0)} s)`); console.log(lines.filter(l => !/: OK( \(.*\))?$/.test(l)).join('\n')); }
    else console.log(`✓ ${r.name}: ${SUITES[r.name].about} (${/passed/.test(last) ? last.replace(/^\w+: /, '') : r.s.toFixed(1) + ' s'})`);
    r.shown = true;
  };
  const results = await Promise.all(light.map(async ([n, w]) => { const r = await run(n, w); report(r); return r; }));
  for (const [n, w] of heavy) { const r = await run(n, w); report(r); results.push(r); }
  if (!results.some(r => r.shown)) { console.log('No test has these words in its name. See: node tools/test.js --list'); return 1; }
  console.log(failed ? `\n${failed} of ${results.length} suites failed.` : '\nAll passed.');
  return failed ? 1 : 0;
}
function changed() {
  const git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean); } catch (e) { return []; } };
  const base = git('merge-base', 'HEAD', 'origin/main')[0] || 'HEAD';
  const files = [...new Set([...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')])], plan = {};
  const bumped = files.includes('index.html') && !git('diff', base, '--', 'index.html').some(l => /^[+-](?![+-])/.test(l) && !/\?v=/.test(l));
  for (const f of files) {
    if (/^chapters\/.*\.html$/.test(f) || f === 'index.html' && bumped) continue;   // only the version in the address; content checks it
    const hit = NEEDS.map(([re, need]) => { const m = re.exec(f); return m && need(m); }).find(Boolean) || {};
    for (const n in hit) plan[n] = !plan[n] ? hit[n] : plan[n].length && hit[n].length ? [...new Set([...plan[n], ...hit[n]])] : [];
  }
  if (Object.keys(plan).length) { plan.content = plan.content || []; console.log(`${files.length} changed files need: ${Object.entries(plan).map(([n, w]) => n + (w.length ? ` (${w.join(', ')})` : '')).join(', ')}\n`); }
  return plan;
}

process.stdout.on('error', () => process.exit());   // the reader has gone, as in  ... --list | head
(async () => {
  const words = process.argv.slice(2), only = f => Object.fromEntries(Object.keys(SUITES).filter(n => f(SUITES[n], n)).map(n => [n, []]));
  if (words[0] === '--help') return console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]);
  if (words[0] === '--list') {
    for (const [n, s] of Object.entries(SUITES)) { console.log(`\n${n}: ${s.about}   (${s.run([]).join(' ')})`); if (s.words) console.log((await run(n, ['--list'])).out.trimEnd().replace(/^/gm, '    ')); }
    return;
  }
  let plan;
  if (words[0] === 'all') plan = only(() => true);
  else if (words[0] === 'quick') plan = only(s => s.quick);
  else if (!words.length) { plan = changed(); if (!Object.keys(plan).length) return console.log('Nothing has changed since main. To run everything: node tools/test.js all'); }
  else {
    const ids = words.filter(w => chapters().includes(w)), names = words.filter(w => SUITES[w]), rest = words.filter(w => !ids.includes(w));
    plan = { ...(ids.length && { content: ids, chapters: ids }), ...(rest.length && { site: rest, speech: rest }), ...only((s, n) => names.includes(n)) };
  }
  process.exitCode = await all(plan);
})();
