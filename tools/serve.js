/* ==========================================================================
   A small local web server, for using or testing the workbook on a computer:

       node tools/serve.js           then open http://localhost:8000
       node tools/serve.js 9000      another port

   Why not just open index.html? At an http://localhost address the browser can
   remember that the microphone is allowed; for a file it often can't.

   It also writes the problem log (shared/log.js) to logs/YYYY-MM-DD.log, one
   JSON line per event. The logs folder is in .gitignore, so it is never
   committed. The server only answers this computer. Needs Node.js only.
   ========================================================================== */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), LOGS = path.join(ROOT, 'logs');
const PORT = Number(process.argv[2]) || 8000, MAX_LINE = 10000;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png' };

const reply = (res, code, body = '', type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end(body); };

function writeLog(req, res) {
  let body = '';
  req.on('data', d => { body += d; if (body.length > MAX_LINE) req.destroy(); });
  req.on('end', () => {
    let line;
    try { line = JSON.stringify(JSON.parse(body)); } catch (e) { return reply(res, 400, 'not JSON'); }
    fs.mkdirSync(LOGS, { recursive: true });
    fs.appendFileSync(path.join(LOGS, new Date().toISOString().slice(0, 10) + '.log'), line + '\n');
    console.log(line);
    reply(res, 204);
  });
}

function sendFile(url, res) {
  let file;
  try { file = path.join(ROOT, decodeURIComponent(url)); } catch (e) { return reply(res, 400); }
  if (file.endsWith(path.sep)) file += 'index.html';
  const inside = path.relative(ROOT, file);
  if (inside.split(path.sep).some(part => part.startsWith('.'))) return reply(res, 404, 'Not found');   // outside the folder, or hidden (.git)
  fs.readFile(file, (err, data) => err ? reply(res, 404, 'Not found') : reply(res, 200, data, TYPES[path.extname(file)] || 'application/octet-stream'));
}

http.createServer((req, res) => {
  const { host = '', origin } = req.headers;
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || (origin && origin !== 'http://' + host)) return reply(res, 403);   // only pages from this server
  const url = req.url.split('?')[0];
  if (req.method === 'POST' && url === '/__log') return writeLog(req, res);
  if (req.method !== 'GET') return reply(res, 405);
  sendFile(url, res);
}).listen(PORT, '127.0.0.1', () => console.log(`Open http://localhost:${PORT}   (Ctrl+C stops it; problems are written to logs/)`))
  .on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is in use. Try: node tools/serve.js ${PORT + 1}` : e.message); process.exit(1); });
