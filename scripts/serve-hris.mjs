// Local HRIS with the server: the pages in server-ui and the HRIS API on one address, http://127.0.0.1:3200.
// Only this computer can open it. Only /hris-api is passed on to Laravel; its other addresses stay closed.
// HRIS_UAT=1 starts the temporary UAT mode (docs/BACKEND-UAT-3200-KOLOM.md): other screens, and only its part of the API.
// UAT (port 3100) does not use this program. Started by `Mulai HRIS Server Lokal.cmd`; stop with Ctrl+C.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HOST = '127.0.0.1', PORT = +(process.env.HRIS_PORT || 3200), API = +(process.env.HRIS_API_PORT || PORT + 1);
const ENV = process.env.HRIS_ENV || 'hrislocal', BACKEND = process.env.HRIS_BACKEND || path.join(root, '../hris-backend');
const PHP = process.env.HRIS_PHP || path.join(root, '../hris-tools/php/php.exe');
const ORIGIN = `http://${HOST}:${PORT}`, MB = 1024 * 1024, UAT = process.env.HRIS_UAT === '1';
// Several PHP processes answer at the same time (the built-in PHP server answers one request at a time, and on Windows it has no
// workers): HRIS_PHP_WORKERS, else 8 or fewer on a small computer. They listen on the ports API, API+1, ... Each request goes to the
// least busy one, so a long payroll or report does not make the other users wait. The temporary UAT mode keeps one.
const WORKERS = UAT ? 1 : Math.max(1, Math.min(32, +process.env.HRIS_PHP_WORKERS || Math.min(8, Math.max(2, os.cpus().length - 2))));
const busy = Array(WORKERS).fill(0);

if (!['hrislocal', 'hrisfull', 'hristest', 'hrisapi'].includes(ENV)) stop('HRIS_ENV must be hrislocal, hrisfull, hristest or hrisapi.');
if (!existsSync(path.join(BACKEND, '.env.' + ENV))) stop(`The settings file .env.${ENV} is missing in ${BACKEND}.`);
if (existsSync(path.join(BACKEND, '.env'))) stop('A general .env file was found in the backend folder. Nothing was started.');
function stop(text) { console.error(text); process.exit(1); }

const FILES = {
  '/': ['server-ui/index.html', 'text/html'], '/app.js': ['server-ui/app.js', 'text/javascript'], '/app.css': ['server-ui/app.css', 'text/css'],
  '/hris': ['server-ui/hris.html', 'text/html'], '/hris/app.js': [UAT ? 'dist-server/uat.js' : 'dist-server/hris.js', 'text/javascript'], '/hris/app.css': ['dist-server/hris.css', 'text/css'],
};
const SAFE = {
  'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'no-referrer', 'cross-origin-resource-policy': 'same-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};
// The HRIS screens use style attributes and small images in the code. Scripts in a page stay blocked.
const SCREENS = { ...SAFE, 'content-security-policy': SAFE['content-security-policy'].replace("style-src 'self'", "style-src 'self' 'unsafe-inline'").replace("img-src 'self'", "img-src 'self' data: blob:") + "; frame-src blob:" };
// frame-src blob: the CV preview of the Shortlist shows the PDF the screen itself downloaded (an object URL), never another site (QA B24)
// Some forms of the screens (for example the items of a salary decision) use small handlers inside the page. They are only
// allowed in the temporary UAT mode on this computer, and must be replaced before production.
if (UAT) SCREENS['content-security-policy'] += "; script-src-attr 'unsafe-inline'";
const answer = (res, status, message) => { if (res.headersSent) { res.destroy(); return; } res.writeHead(status, { ...SAFE, 'content-type': 'application/json' }); res.end(JSON.stringify({ success: false, code: 'SERVER', message })); };

// only what the API needs (accept-encoding: a large report answer comes compressed); addresses claimed by a browser (X-Forwarded-…) are not passed on
const PASS = ['accept', 'accept-encoding', 'content-type', 'content-length', 'cookie', 'origin', 'sec-fetch-site', 'user-agent', 'x-csrf-token'];
// the bridge for ESS (exit clearance and exit interview) and the recruitment portal: on only with HRIS_BRIDGE=on in the backend
const BRIDGE = /^\/hris-(ess|bridge)\/[a-z0-9/_-]+(\?[^#]*)?$/i;
// the next requests go to the other PHP processes while this one works; the file is served as soon as it is done
function settle(w, port) {
  let done = false; const free = () => { if (!done) { done = true; busy[w]--; } };
  const q = http.get({ host: HOST, port, path: '/robots.txt', timeout: 300000 }, (r) => { r.resume(); r.on('close', free); });
  q.on('timeout', () => q.destroy()); q.on('error', free);
}
function proxy(req, res) {
  if (+req.headers['content-length'] > (UAT && req.url === '/hris-api/uat/save' ? 32 : /^\/hris-api\/business-trip\//.test(req.url) ? 16 : req.url === '/hris-api/attendance/taps/machine' ? 17 : 2) * MB) { answer(res, 413, 'This is too large.'); req.resume(); return; }
  if (req.headers['transfer-encoding']) { answer(res, 411, 'Send the length of the data.'); req.resume(); return; }
  // the least busy PHP process; the first one when all are equal
  const w = busy.indexOf(Math.min(...busy)), port = API + w;
  // the address of the browser as this server sees it, never one the browser claims: Laravel trusts it only from this proxy
  // (TrustProxies), so the sign-in limit and the audit see each computer apart (pen test 13-12-2026)
  const headers = { host: `${HOST}:${port}`, 'x-forwarded-for': req.socket.remoteAddress || '' };
  for (const h of PASS) if (req.headers[h] !== undefined) headers[h] = req.headers[h];
  // the apps of the other team (ESS, the recruitment portal) sign in with their own bearer token
  if (BRIDGE.test(req.url) && req.headers.authorization !== undefined) headers.authorization = req.headers.authorization;
  // the recruitment portal answering a call of HRIS: its internal key and the HRIS user's NIK (the backend checks both)
  if (/^\/hris-bridge\//.test(req.url)) for (const h of ['x-internal-key', 'x-nik']) if (req.headers[h] !== undefined) headers[h] = req.headers[h];
  // ESS asks who holds a role (who gets an OM email), server to server with its secret (the user, 10-12-2026)
  if (/^\/hris-ess\/role-holders(\?|$)/.test(req.url) && req.headers['x-service-key'] !== undefined) headers['x-service-key'] = req.headers['x-service-key'];
  // API v1 for the other applications (full-api): their key, and the tag of a cached master answer
  if (/^\/hris-api\/v1\//.test(req.url)) for (const h of ['x-service-key', 'if-none-match']) if (req.headers[h] !== undefined) headers[h] = req.headers[h];
  // after some answers PHP still sends the emails (header x-hris-working): the process stays busy here until it answers a small file
  busy[w]++; let done = false, working = false; const free = () => { if (!done) { done = true; if (working) settle(w, port); else busy[w]--; } };
  res.on('close', free);
  const up = http.request({ host: HOST, port, method: req.method, path: req.url, headers, timeout: 130000 }, (r) => {
    const out = { ...r.headers }; delete out['x-powered-by']; delete out.connection; delete out.host;
    working = out['x-hris-working'] === '1'; delete out['x-hris-working'];
    if (!out['permissions-policy']) out['permissions-policy'] = SAFE['permissions-policy'];
    res.writeHead(r.statusCode, out); r.pipe(res);
  });
  up.on('timeout', () => up.destroy(new Error('timeout')));
  up.on('error', () => answer(res, 503, 'The HRIS API does not answer. Check the HRIS server window, then try again.'));
  req.on('aborted', () => up.destroy());
  req.pipe(up);
}

const server = http.createServer(async (req, res) => {
  const host = (req.headers.host || '').toLowerCase();
  if (host === `localhost:${PORT}` && req.method === 'GET') { res.writeHead(302, { ...SAFE, location: ORIGIN + '/' }); res.end(); return; }
  if (host !== `${HOST}:${PORT}`) { answer(res, 403, 'Open ' + ORIGIN); return; }
  // a part may be an e-mail address (recruitment-portal/candidate-database/{email}); never "..", an encoded dot or slash, or a backslash (pen test 13-12-2026)
  if ((/^\/hris-api\/[a-z0-9/_.%@+-]+(\?[^#]*)?$/i.test(req.url) && !/(^|\/)\.\.?(\/|\?|$)|%2e|%2f|%5c|\\/i.test(req.url.split('?')[0])) || BRIDGE.test(req.url)) { proxy(req, res); return; }
  const f = req.method === 'GET' && FILES[req.url.split('?')[0]];
  if (!f) { answer(res, 404, 'Not found'); return; }
  try {
    const body = await readFile(path.join(root, f[0]));
    res.writeHead(200, { ...(f[0] === 'server-ui/hris.html' ? SCREENS : SAFE), 'content-type': f[1] + '; charset=utf-8' }); res.end(body);
  } catch { answer(res, 500, 'A page of HRIS is missing.'); }
});

const phps = []; let closing = false;
function startPhp(port) {
  const php = spawn(PHP, [...(UAT ? ['-d', 'post_max_size=33M', '-d', 'memory_limit=768M'] : ['-d', 'max_execution_time=120', '-d', 'memory_limit=768M', '-d', 'post_max_size=17M']), '-S', `${HOST}:${port}`, '-t', path.join(BACKEND, 'public'), path.join(BACKEND, 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')], {
    cwd: path.join(BACKEND, 'public'), stdio: ['ignore', 'ignore', 'ignore'], windowsHide: true,
    env: { ...process.env, APP_ENV: ENV, HRIS_LOCAL_ONLY: 'true', HRIS_ORIGIN: ORIGIN, HRIS_COOKIE_SECURE: 'false', HRIS_UAT_MODE: UAT ? 'true' : 'false' },
  });
  php.on('error', () => stop('PHP cannot be started: ' + PHP));
  php.on('exit', () => { if (!closing) { for (const p of phps) p.kill(); stop(`The HRIS API stopped. Port ${port} may be in use. Close the other HRIS server window and start again.`); } });
  phps.push(php);
}
function close() { if (closing) return; closing = true; for (const p of phps) p.kill(); server.close(); setTimeout(() => process.exit(0), 300); }
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, close);
process.on('exit', () => { closing = true; for (const p of phps) p.kill(); });

server.on('error', (e) => stop(e.code === 'EADDRINUSE' ? `Port ${PORT} is already in use: close the other HRIS server window.` : String(e.message)));
server.listen(PORT, HOST, () => {
  for (let i = 0; i < WORKERS; i++) startPhp(API + i);
  console.log(`HRIS server (local, only this computer${UAT ? ', temporary UAT mode' : ''}): ${ORIGIN} (${WORKERS} PHP process${WORKERS > 1 ? 'es' : ''}, ports ${API}${WORKERS > 1 ? '-' + (API + WORKERS - 1) : ''})`);
  if (!UAT) essPull();
});

// The approved requests of ESS (leave, permits, attendance corrections, medical claims) reach HRIS without a cron line or a Windows
// task (tracker U-20, the user 18-12-2026): every minute `artisan hris:ess-pull --auto`, which runs only when the interval chosen in
// Schedule Leave & Absence has passed (default 15 minutes, Off = 0) and keeps one run at a time with a database lock. Its result is
// shown on that screen (last runs). Never two processes from here at once.
let essRun = null;
function essPull() {
  const tick = () => {
    if (closing || essRun) return;
    essRun = spawn(PHP, ['-d', 'memory_limit=768M', path.join(BACKEND, 'artisan'), 'hris:ess-pull', '--auto'], {
      cwd: BACKEND, stdio: ['ignore', 'ignore', 'ignore'], windowsHide: true, env: { ...process.env, APP_ENV: ENV, HRIS_LOCAL_ONLY: 'true' },
    });
    essRun.on('error', () => { essRun = null; });
    essRun.on('exit', () => { essRun = null; });
  };
  process.on('exit', () => { if (essRun) essRun.kill(); });
  setTimeout(tick, 20000).unref();
  setInterval(tick, 60000).unref();
}
