// Delivery screenshots of the production build: node scripts/screens.mjs <outDir>
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const OUT = path.resolve(process.argv[2] || 'screens'); fs.mkdirSync(OUT, { recursive: true });
const ROOT = path.resolve('dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const srv = http.createServer((q, s) => { let p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.statSync(p, { throwIfNoEntry: false })?.isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch();
async function shot(name, vp, fn) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 2 }); const pg = await ctx.newPage();
  await pg.goto(U); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(900);
  await fn(pg); await ctx.close(); console.log('wrote', name);
}
const reveal = (pg) => pg.evaluate(() => document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')));
await shot('desktop-1440-first-screen.png', { width: 1440, height: 900 }, (pg) => pg.screenshot({ path: path.join(OUT, 'desktop-1440-first-screen.png') }));
await shot('desktop-1440-full.png', { width: 1440, height: 900 }, async (pg) => { await reveal(pg); await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(OUT, 'desktop-1440-full.png'), fullPage: true }); });
await shot('desktop-1440-dialog.png', { width: 1440, height: 900 }, async (pg) => { await pg.click('.btn-get'); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(OUT, 'desktop-1440-dialog.png') }); });
await shot('desktop-1440-tools.png', { width: 1440, height: 900 }, async (pg) => { await pg.locator('.tools').scrollIntoViewIfNeeded(); await reveal(pg); await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(OUT, 'desktop-1440-tools.png') }); });
await shot('mobile-390-first-screen.png', { width: 390, height: 844 }, (pg) => pg.screenshot({ path: path.join(OUT, 'mobile-390-first-screen.png') }));
await shot('mobile-390-dialog.png', { width: 390, height: 844 }, async (pg) => { await pg.click('.btn-get'); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(OUT, 'mobile-390-dialog.png') }); });
await shot('mobile-390-full.png', { width: 390, height: 844 }, async (pg) => { await reveal(pg); await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(OUT, 'mobile-390-full.png'), fullPage: true }); });
await b.close(); srv.close();
