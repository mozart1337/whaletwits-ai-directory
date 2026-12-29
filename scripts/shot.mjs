// Quick screenshot helper: serves dist/ and captures the page at a viewport. Usage: node scripts/shot.mjs W H out.png [fullPage]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [W, H, OUT, FULL] = process.argv.slice(2);
const ROOT = path.resolve(process.env.DIST || 'dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const srv = http.createServer((q, s) => { let p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: +W, height: +H } });
pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console', m.type(), m.text()); }); pg.on('pageerror', e => console.log('pageerror', e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForTimeout(2800);
const h1 = await pg.$eval('h1', e => Math.round(e.getBoundingClientRect().top));
const firstCard = await pg.$$eval('.card', es => es.slice(0, 3).map(e => Math.round(e.getBoundingClientRect().bottom)));
console.log('h1 top', h1, 'first cards bottom', firstCard);
if (process.env.PROBE) console.log(await pg.evaluate(process.env.PROBE));
await pg.screenshot({ path: OUT, fullPage: FULL === '1' }); await b.close(); srv.close();
