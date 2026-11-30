// Gopal Tiwari Nohar AI — plain Node server (no Cloudflare needed).
// Runs the SAME worker.js logic and serves the www/ website from one URL.
// API keys come from environment variables (GEMINI_API_KEY, GROQ_API_KEY, ...), never from the app.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const wwwDir = fs.existsSync(path.join(root, 'www', 'index.html')) ? path.join(root, 'www') : root;
const PORT = Number(process.env.PORT) || 8787;

// Load worker.js (ES module syntax) regardless of package.json "type".
const src = fs.readFileSync(path.join(root, 'worker.js'), 'utf8');
const worker = (await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'))).default;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const SERVE = new Set(['index.html', 'app.js', 'backend-config.js', 'forex-data.js', 'tools-data.js', 'service-worker.js',
  'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png']);

// Stand-in for Cloudflare's ASSETS binding: only whitelisted website files are public.
const ASSETS = { async fetch(request) {
  let name = decodeURIComponent(new URL(request.url).pathname).replace(/^\/+/, '') || 'index.html';
  if (!SERVE.has(name)) name = 'index.html';
  const file = path.join(wwwDir, name);
  try {
    const body = await fs.promises.readFile(file);
    const h = { 'Content-Type': TYPES[path.extname(name)] || 'application/octet-stream' };
    h['Cache-Control'] = name === 'service-worker.js' || name === 'index.html' ? 'no-cache' : 'public, max-age=300';
    return new Response(body, { headers: h });
  } catch { return new Response('Not found', { status: 404 }); }
} };

const env = { ...process.env, ASSETS };

http.createServer(async (req, res) => {
  try {
    const proto = req.headers['x-forwarded-proto'] || 'http';
    const url = proto + '://' + (req.headers.host || 'localhost') + req.url;
    const init = { method: req.method, headers: req.headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') { init.body = req; init.duplex = 'half'; }
    const ac = new AbortController(); res.on('close', () => ac.abort()); init.signal = ac.signal;
    const r = await worker.fetch(new Request(url, init), env);
    res.statusCode = r.status;
    r.headers.forEach((v, k) => res.setHeader(k, v));
    if (!r.body) return res.end();
    const reader = r.body.getReader();
    for (;;) { const { done, value } = await reader.read(); if (done) break; res.write(value); }
    res.end();
  } catch (e) {
    if (!res.headersSent) { res.statusCode = 500; res.setHeader('Content-Type', 'application/json'); }
    console.error('HTTP handler error:', e && e.message || e); res.end(JSON.stringify({ error: 'Server error' }));
  }
}).listen(PORT, () => console.log('Nohar AI server chal raha hai: port ' + PORT));
