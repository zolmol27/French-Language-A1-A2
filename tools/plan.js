/* ==========================================================================
   Loads the plan of the course for the Node tools (check.js, coverage.js):

       const { LEVELS, SYLLABUS, ROADMAP, GRAMMAR_LEVELS } = require('./plan.js');

   It reads the same files as the roadmap page, in the order index.html loads
   them, so a new plan file only has to be added there.
   ========================================================================== */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
global.window = {};
const page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const [, file] of page.matchAll(/src="(shared\/(?:levels|syllabus|roadmap|grammar_levels|plan_\w+)\.js)(?:\?[^"]*)?"/g)) {
  (0, eval)(fs.readFileSync(path.join(ROOT, file), 'utf8'));
}
module.exports = global.window;
