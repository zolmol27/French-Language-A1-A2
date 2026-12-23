/* ==========================================================================
   Writes the page of every chapter: chapters/chNN.html, one small file for
   each chNN.js, all from the template below.

       node tools/pages.js

   Run it after adding a chapter or a shared script. tools/check.js reports a
   page that differs from the template.
   ========================================================================== */
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'chapters');

// In <head>: what must run before the page is drawn. The rest in the order they need each other.
const FIRST = ['core', 'theme'];
const SCRIPTS = ['log', 'platform', 'net', 'transcript', 'speech_text', 'voice', 'mic', 'recorder', 'speaking', 'answers', 'talk', 'workbook'];
const tag = name => `<script src="../shared/${name}.js"></script>`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '’');

const page = ({ id, n, title }) => `<!DOCTYPE html>
<!-- Chapter ${n}. Every chapter page is this same small file (written by tools/pages.js).
     The page is drawn by ../shared/workbook.js from the content in ${id}.js. -->
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${n}. ${esc(title)}</title>
<link rel="stylesheet" href="../shared/fonts.css">
<link rel="stylesheet" href="../shared/workbook.css">
${FIRST.map(tag).join('\n')}
</head><body>
<p style="padding:24px">Loading the chapter…</p>
${SCRIPTS.map(tag).join('\n')}
<script src="${id}.js"></script>
</body></html>
`;
module.exports = { page };

if (require.main === module) {
  let n = 0;
  for (const f of fs.readdirSync(DIR).filter(f => /^ch\d\d\.js$/.test(f))) {
    global.Workbook = { chapter(c) { fs.writeFileSync(path.join(DIR, c.id + '.html'), page(c)); n++; } };
    (0, eval)(fs.readFileSync(path.join(DIR, f), 'utf8'));
  }
  console.log(`${n} pages written.`);
}
