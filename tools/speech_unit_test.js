/* ==========================================================================
   Tests the parts of speaking that need no browser:
       node tools/speech_unit_test.js
     shared/platform.js      every browser and device is recognised
     shared/transcript.js    results become text, also from browsers that repeat
     shared/speech_text.js   every message exists in both languages and is used
   ========================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'shared', f), 'utf8');
const page = { FR: {}, navigator: { userAgent: '', maxTouchPoints: 0 } };
page.window = page; vm.createContext(page);
['platform.js', 'transcript.js', 'speech_text.js'].forEach(f => vm.runInContext(read(f), page, f));
const { platform, transcript, speechText } = page.FR;
let n = 0, bad = 0;
const test = (name, f) => { n++; try { f(); } catch (e) { bad++; console.log(`${name}: ${e.message}`); } };

/* ---------- platforms ---------- */
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/', KIT = '605.1.15 (KHTML, like Gecko) ', BLINK = '537.36 (KHTML, like Gecko) Chrome/160.0.0.0 ';
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/', DROID = 'Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/';
[ // user agent, touch points, browser, device, maker, continuous first
  [MAC + KIT + 'Version/27.2 Safari/605.1.15', 0, 'Safari', 'Mac', 'Apple', false],
  [MAC + KIT + 'Version/27.2 Safari/605.1.15', 5, 'Safari', 'iPad', 'Apple', false],
  ['Mozilla/5.0 (iPad; CPU OS 27_2_1 like Mac OS X) AppleWebKit/' + KIT + 'CriOS/160.0.8195.43 Mobile/15E148 Safari/604.1', 5, 'Chrome', 'iPad', 'Apple', false],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/' + KIT + 'Version/27.2 Mobile/15E148 Safari/604.1', 5, 'Safari', 'iPhone', 'Apple', false],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/' + KIT + 'EdgiOS/150.0 Version/27.0 Mobile/15E148 Safari/605.1.15', 5, 'Edge', 'iPhone', 'Apple', false],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/' + KIT + 'FxiOS/150.0 Mobile/15E148 Safari/605.1.15', 5, 'Firefox', 'iPhone', 'Apple', false],
  [MAC + BLINK + 'Safari/537.36', 0, 'Chrome', 'Mac', 'Google', true],
  [WIN + BLINK + 'Safari/537.36', 0, 'Chrome', 'Windows', 'Google', true],
  [WIN + BLINK + 'Safari/537.36 Edg/160.0.0.0', 10, 'Edge', 'Windows', 'Microsoft', true],
  [WIN + BLINK + 'Safari/537.36 OPR/120.0.0.0', 0, 'Opera', 'Windows', 'Google', true],
  ['Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/' + BLINK + 'Safari/537.36', 0, 'Chrome', 'ChromeOS', 'Google', true],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:150.0) Gecko/20100101 Firefox/150.0', 0, 'Firefox', 'Windows', '', true],
  [DROID + BLINK + 'Mobile Safari/537.36', 5, 'Chrome', 'Android', 'Google', false],
  [DROID + '537.36 (KHTML, like Gecko) SamsungBrowser/29.0 Chrome/136.0.0.0 Mobile Safari/537.36', 5, 'Samsung Internet', 'Android', 'Google', false]
].forEach(([ua, touch, browser, device, maker, continuous]) => test(`${browser} on ${device}`, () => {
  const p = platform.detect(ua, touch);
  assert.deepStrictEqual([p.browser, p.device, p.maker, p.continuous], [browser, device, maker, continuous]);
  assert.strictEqual(p.apple, maker === 'Apple');
}));

/* ---------- results to text ---------- */
const list = (...texts) => { const o = { length: texts.length }; texts.forEach((x, i) => { o[i] = { length: 1, 0: { transcript: x } }; }); return o; };   // not iterable, like some browsers' lists
[ // name, results, repeats, text
  ['one result', list(' je suis là '), false, 'je suis là'],
  ['pieces', list('je suis', ' là'), false, 'je suis là'],
  ['a word said twice', list('non', ' non'), false, 'non non'],
  ['growing results', list('je', 'je suis', 'Je suis, là'), true, 'Je suis, là'],
  ['a shorter repeat', list('je suis là', 'je suis'), true, 'je suis là'],
  ['new words after growing ones', list('je', 'je suis', 'là'), true, 'je suis là'],
  ['part of a word is no repeat', list('il', 'ils sont'), true, 'il ils sont'],
  ['nothing', list(), true, ''], ['empty results', list('', ' '), false, '']
].forEach(([name, results, repeats, text]) => test('transcript: ' + name, () => assert.strictEqual(transcript.read(results, repeats), text)));
test('transcript: joining sessions', () => {
  assert.strictEqual(transcript.join('je voudrais', 'un café', true), 'je voudrais un café');
  assert.strictEqual(transcript.join('je voudrais', 'je voudrais un café', true), 'je voudrais un café');
  assert.strictEqual(transcript.join('', 'un café', false), 'un café');
});

/* ---------- messages ---------- */
speechText.keys.forEach(key => test('text ' + key, () => {
  const [base] = key.split('@'), en = speechText(base, 'en'), hu = speechText(base, 'hu');
  assert.ok(en && hu && en !== hu || base === 's2', 'is missing or the same in both languages');
  assert.ok(!/[{}]/.test(en + hu), 'has a value that was not filled in');
}));
const code = ['mic.js', 'recorder.js'].map(read).join('\n');
const errors = new Set([...code.matchAll(/(?:settle|again|finish)\(me, (.*)\)/g)].flatMap(m => [...m[1].matchAll(/'([a-z]+)'/g)].map(x => x[1])).concat(['silent']));
['words', 'left', 'denied', 'closing', 'aborted', 'offline'].forEach(x => errors.delete(x)); errors.add('offline');
['NotAllowedError'].forEach(x => errors.delete(x));
errors.forEach(e => test('error ' + e, () => assert.ok(speechText.keys.includes('err-' + e), 'has no message')));
console.log(bad ? `${bad} of ${n} failed` : `speech units: OK (${n} checks)`);
process.exit(bad ? 1 : 0);
