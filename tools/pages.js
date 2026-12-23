/* ==========================================================================
   Writes the page of every chapter: chapters/chNN.html, one small file for
   each chNN.js, all from the template below. It also puts the version into
   index.html.

       node tools/pages.js

   Run it after adding a chapter or a shared script, and after changing VERSION
   in shared/core.js. tools/check.js reports a page that differs.

   Every address carries the version: src="../shared/theme.js?v=7.0". Browsers
   keep files for a while; without it, the first visit after an update could mix
   an old page with new scripts and stay at "Loading".
   ========================================================================== */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'chapters'), INDEX = path.join(ROOT, 'index.html');
const VERSION = /VERSION: '([^']+)'/.exec(fs.readFileSync(path.join(ROOT, 'shared', 'core.js'), 'utf8'))[1];

// In <head>: what must run before the page is drawn. The rest in the order they need each other.
const FIRST = ['core', 'theme'];
const SCRIPTS = ['log', 'platform', 'net', 'transcript', 'speech_text', 'voice', 'mic', 'recorder', 'speaking', 'answers', 'talk', 'workbook'];
const tag = name => `<script src="../shared/${name}.js?v=${VERSION}"></script>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '’');

const page = ({ id, n, title }) => `<!DOCTYPE html>
<!-- Chapter ${n}. Every chapter page is this same small file (written by tools/pages.js).
     The page is drawn by ../shared/workbook.js from the content in ${id}.js. -->
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${n}. ${esc(title)}</title>
<link rel="stylesheet" href="../shared/fonts.css?v=${VERSION}">
<link rel="stylesheet" href="../shared/workbook.css?v=${VERSION}">
${FIRST.map(tag).join('\n')}
</head><body>
<p style="padding:24px">Loading the chapter…</p>
${SCRIPTS.map(tag).join('\n')}
<script src="${id}.js?v=${VERSION}"></script>
</body></html>
`;
/** index.html, with this version in the address of every script and style sheet. */
const index = () => fs.readFileSync(INDEX, 'utf8').replace(/((?:src|href)="shared\/[^"?]+)(?:\?v=[^"]*)?"/g, `$1?v=${VERSION}"`);
const indexIsCurrent = () => fs.readFileSync(INDEX, 'utf8') === index();
module.exports = { VERSION, page, indexIsCurrent };

if (require.main === module) {
  let n = 0;
  for (const f of fs.readdirSync(DIR).filter(f => /^ch\d\d\.js$/.test(f))) {
    global.Workbook = { chapter(c) { fs.writeFileSync(path.join(DIR, c.id + '.html'), page(c)); n++; } };
    (0, eval)(fs.readFileSync(path.join(DIR, f), 'utf8'));
  }
  fs.writeFileSync(INDEX, index());
  console.log(`${n} chapter pages and index.html written for version ${VERSION}.`);
}
