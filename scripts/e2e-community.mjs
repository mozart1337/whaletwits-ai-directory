// Community-mode QA against a mock build (VITE_SOCIAL_MOCK=1 → dist-mock/). Every request that leaves the local test
// server is aborted, so no follow, join, like or page view ever reaches X, Telegram or anyone else.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.env.DIST || 'dist-mock');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const srv = http.createServer((q, s) => { let p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (fs.statSync(p, { throwIfNoEntry: false })?.isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}/`;
let fails = 0; const ok = (c, m) => { console.log(`${c ? '  ok  ' : '  FAIL'} ${m}`); if (!c) fails++; };
const blocked = [];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(base)) return r.continue(); blocked.push(u); return r.abort(); });
const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', (e) => errors.push(e.message));
await pg.goto(base); await pg.waitForTimeout(600);
await pg.locator('.btn-get').first().click(); await pg.waitForTimeout(200);
const steps = await pg.$$eval('[role="dialog"] .steps li', (li) => li.map((l) => ({ text: l.textContent.trim(), href: l.querySelector('a').href, rel: l.querySelector('a').rel, target: l.querySelector('a').target })));
ok(steps.length === 3, `3 community steps in the dialog: ${steps.map((s) => s.text.replace(/Open.*$/, '').trim()).join(' | ')}`);
ok(steps.every((s) => s.href.startsWith('https://') && s.rel.includes('noopener') && s.target === '_blank'), 'step links are HTTPS, new tab, noopener');
ok(await pg.locator('[role="dialog"] a', { hasText: 'View official offer' }).count() === 1, 'the official offer link stays available (continue directly)');
const popup = pg.waitForEvent('popup'); await pg.locator('[role="dialog"] .steps a').first().click(); const pop = await popup; await pop.close();
await pg.waitForTimeout(150);
ok((await pg.$$eval('[role="dialog"] .steps li.done', (e) => e.length)) === 1, 'opened step is marked locally (no verification claimed)');
await pg.keyboard.press('Escape'); await pg.reload(); await pg.waitForTimeout(500);
await pg.locator('.btn-get').first().click(); await pg.waitForTimeout(200);
ok((await pg.$$eval('[role="dialog"] .steps li.done', (e) => e.length)) === 1, 'progress kept for the session (sessionStorage only)');
ok(blocked.every((u) => !u.startsWith(base)), `external requests aborted: ${blocked.length} (${[...new Set(blocked.map((u) => new URL(u).host))].join(', ') || 'none'})`);
ok(errors.length === 0, 'no page errors');
await b.close(); srv.close(); console.log(fails ? `${fails} FAILED` : 'community mode checks passed'); process.exit(fails ? 1 : 0);
