// Browser QA on the production build (dist/). Run: npm run build && npm run e2e   (DIST=dist-mock for the community-mode build)
// Checks per viewport: console errors, horizontal overflow, hero geometry, orbit tiles never over the hero copy,
// 44 px targets, dialog behaviour (focus, Esc, focus return, scroll restore, bottom sheet on phones), section expand,
// calculator maths, floating bar, reduced motion. Writes screenshots when SHOTS=<dir> is set.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';

const ROOT = path.resolve(process.env.DIST || 'dist');
const SHOTS = process.env.SHOTS || '';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const srv = http.createServer((q, s) => {
  let p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/`;

const VIEWPORTS = [[1440, 900], [1366, 900], [1280, 800], [768, 1024], [390, 844], [360, 800]];
let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ok  ' : '  FAIL'} ${msg}`); if (!cond) failures++; };

// WCAG contrast of the theme pairs actually used for text
const lum = (hex) => { const c = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
console.log('contrast');
for (const [fg, bg, min, what] of [['171217', 'FFBDF6', 4.5, 'ink on page'], ['62405B', 'FFBDF6', 4.5, 'secondary on page'], ['62405B', 'FFF5FC', 4.5, 'secondary on surface'],
  ['FFF5FC', '171217', 4.5, 'inverse on dark button'], ['A42F86', 'FFF5FC', 4.5, 'accent on surface'], ['A42F86', 'FFBDF6', 3, 'accent focus ring on page (non-text)']]) {
  const r = ratio(fg, bg); ok(r >= min, `${what}: ${r.toFixed(2)}:1 (min ${min})`);
}

const browser = await chromium.launch();
for (const [W, H] of VIEWPORTS) {
  console.log(`\n${W}x${H}`);
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  pg.on('pageerror', (e) => errors.push(e.message));
  await pg.goto(URL0); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(900);

  const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(overflow <= 0, `no horizontal overflow (${overflow}px)`);
  const geo = await pg.evaluate(() => ({ h1: Math.round(document.querySelector('h1').getBoundingClientRect().top), card: Math.round(document.querySelector('.card').getBoundingClientRect().bottom), h1Size: parseFloat(getComputedStyle(document.querySelector('h1')).fontSize) }));
  console.log(`  info h1 top ${geo.h1}px, h1 ${geo.h1Size}px, first card bottom ${geo.card}px`);
  if (W === 1366 && H === 900) { ok(Math.abs(geo.h1 - 420) <= 20, 'h1 starts near y=420'); ok(geo.card <= H, 'first full row of offers above the fold'); }
  if (W >= 1024) ok(geo.h1Size >= 56 && geo.h1Size <= 68, `desktop headline 56–68px (${geo.h1Size})`);
  if (W <= 400) ok(geo.h1Size >= 32 && geo.h1Size <= 40, `mobile headline 32–40px (${geo.h1Size})`);

  // orbit: sample over a few seconds; a visible tile must never touch the hero copy
  const orbitVisible = await pg.locator('.orbit').isVisible().catch(() => false);
  if (orbitVisible) {
    let worst = 0, visibleCount = 0;
    for (let k = 0; k < 6; k++) {
      const r = await pg.evaluate(() => {
        const copy = [...document.querySelectorAll('.hero-copy > :not([aria-hidden])')].map((e) => e.getBoundingClientRect());
        let hits = 0, vis = 0;
        document.querySelectorAll('.orbit .orbit-tile').forEach((t) => {
          if (parseFloat(t.style.opacity) < 0.05) return; vis++;
          const b = t.getBoundingClientRect();
          if (copy.some((c) => b.right > c.left && b.left < c.right && b.bottom > c.top && b.top < c.bottom)) hits++;
        });
        return { hits, vis };
      });
      worst = Math.max(worst, r.hits); visibleCount = Math.max(visibleCount, r.vis);
      await pg.waitForTimeout(700);
    }
    ok(worst === 0, `orbit tiles never cover the hero copy (visible tiles: up to ${visibleCount})`);
    const caps = await pg.$$eval('.orbit .orbit-cap', (e) => e.map((x) => x.textContent));
    ok(caps.length === 8 && caps.every(Boolean), `8 orbit tiles with captions (${caps.join(', ')})`);
    // keyboard: arrows move, Enter opens
    await pg.locator('.orbit .orbit-tile[tabindex="0"]').focus();
    await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(1300);
    const f = await pg.evaluate(() => { const a = document.activeElement; return { cls: a.className, op: parseFloat(a.style.opacity) }; });
    ok(f.cls.includes('orbit-tile') && f.op > 0.5, `arrow keys move focus to a visible tile (opacity ${f.op.toFixed(2)})`);
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(250);
    ok(await pg.locator('[role="dialog"]').isVisible(), 'Enter on a tile opens its preview');
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
    ok((await pg.evaluate(() => document.activeElement.className)).includes('orbit-tile'), 'focus returns to the tile');
  } else {
    const row = await pg.$$eval('.orbit-row .orbit-tile', (e) => e.length);
    ok(row === 8, `static tappable row of ${row} tiles on small phones`);
  }

  // targets ≥ 44px for buttons and button-like links that are visible
  const small = await pg.evaluate(() => [...document.querySelectorAll('button, a.btn-get, a.btn-strong, .xlink, .brand')]
    .filter((e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && r.height && cs.visibility !== 'hidden' && !e.closest('[hidden]') && !e.closest('.orbit') && !e.classList.contains('motion-btn'); })
    .map((e) => { const r = e.getBoundingClientRect(); return { t: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 40), w: Math.round(r.width), h: Math.round(r.height) }; })
    .filter((x) => x.h < 44 || x.w < 44));
  ok(small.length === 0, `interactive targets ≥ 44px${small.length ? ': ' + JSON.stringify(small.slice(0, 6)) : ''}`);

  // dialog
  const y0 = 600; await pg.evaluate((y) => window.scrollTo(0, y), y0); await pg.waitForTimeout(150);
  const get = pg.locator('.btn-get').first(); await get.click(); await pg.waitForTimeout(250);
  const dlg = pg.locator('[role="dialog"]');
  ok(await dlg.isVisible(), 'Get opens the dialog');
  const d = await pg.evaluate(() => { const e = document.querySelector('[role="dialog"]'); const r = e.getBoundingClientRect(); return { w: Math.round(r.width), bottom: Math.round(r.bottom), inside: e.contains(document.activeElement), bar: !!document.querySelector('.fbar') }; });
  ok(d.inside, 'focus moves into the dialog');
  ok(!d.bar, 'floating bar hidden while the dialog is open');
  if (W > 680) ok(d.w >= 400 && d.w <= 480, `centred dialog ~440px (${d.w})`); else ok(Math.abs(d.bottom - H) <= 1, `bottom sheet on phones (bottom ${d.bottom}/${H})`);
  for (let i = 0; i < 12; i++) await pg.keyboard.press('Tab');
  ok(await pg.evaluate(() => document.querySelector('[role="dialog"]').contains(document.activeElement)), 'Tab stays trapped in the dialog');
  const link = await pg.$eval('[role="dialog"] a[target="_blank"]', (a) => ({ href: a.href, rel: a.rel })).catch(() => null);
  ok(!!link && link.href.startsWith('https://') && link.rel.includes('noopener'), `official link is HTTPS with safe new-tab attributes (${link?.href})`);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(200);
  ok(!(await dlg.isVisible().catch(() => false)), 'Esc closes the dialog');
  const after = await pg.evaluate(() => ({ y: Math.round(window.scrollY), focusGet: document.activeElement?.classList.contains('btn-get') }));
  ok(after.focusGet, 'focus returns to the Get button');
  ok(Math.abs(after.y - y0) <= 2, `scroll position restored (${after.y})`);
  await get.click(); await pg.waitForTimeout(200);
  const bd = await pg.$eval('.backdrop', (b) => { const r = b.getBoundingClientRect(); return { x: r.left + 6, y: r.top + 6 }; });
  await pg.mouse.click(bd.x, bd.y); await pg.waitForTimeout(200);
  ok(!(await dlg.isVisible().catch(() => false)), 'backdrop click closes the dialog');

  // expand / collapse
  const more = pg.locator('#free button[aria-expanded]').first();
  if (await more.count()) {
    const label = (await more.textContent()).trim();
    const before = await pg.$$eval('#free .card', (e) => e.length).catch(() => 0);
    await more.click(); await pg.waitForTimeout(150);
    const exp = await more.getAttribute('aria-expanded');
    const afterN = await pg.$$eval('#free .card', (e) => e.length).catch(() => 0);
    ok(exp === 'true' && afterN > before, `"${label}" expands inline (${before} → ${afterN}) with aria-expanded`);
    await more.click(); await pg.waitForTimeout(150);
    ok((await more.getAttribute('aria-expanded')) === 'false', 'Show less collapses');
  }

  // calculator
  const total = async () => (await pg.textContent('[data-total]')).trim();
  ok((await total()) === '$480', `calculator default ChatGPT Plus + Claude Pro = ${await total()}`);
  await pg.click('[data-sub="google-ai-pro"]');
  ok((await total()) === '$720', `+ Google AI Pro $19.99 → ${await total()} ($719.88 rounded)`);
  await pg.click('[data-sub="google-ai-pro"]');

  // floating bar after scrolling
  await pg.evaluate(() => window.scrollTo(0, 1400)); await pg.waitForTimeout(300);
  const fb = await pg.evaluate(() => { const e = document.querySelector('.fbar'); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), gap: Math.round(window.innerHeight - r.bottom) }; });
  ok(!!fb && fb.w <= 460 && fb.gap >= 15, `floating bar ≤460px wide, ~16px above the bottom (${JSON.stringify(fb)})`);

  if (SHOTS) {
    await pg.evaluate(() => window.scrollTo(0, 0)); await pg.waitForTimeout(400);
    await pg.screenshot({ path: path.join(SHOTS, `${W}x${H}.png`) });
  }
  ok(errors.length === 0, `no console errors${errors.length ? ': ' + errors.join(' | ') : ''}`);
  await ctx.close();
}

// reduced motion: the orbit does not move
{
  console.log('\nreduced motion 1366x900');
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
  const pg = await ctx.newPage(); await pg.goto(URL0); await pg.waitForTimeout(600);
  const a = await pg.$$eval('.orbit .orbit-tile', (e) => e.map((t) => t.style.transform).join('|'));
  await pg.waitForTimeout(1500);
  const b = await pg.$$eval('.orbit .orbit-tile', (e) => e.map((t) => t.style.transform).join('|'));
  ok(a === b && a.length > 0, 'orbit is static with prefers-reduced-motion');
  ok((await pg.locator('.motion-btn').count()) === 0, 'no pause control needed when motion is off');
  await ctx.close();
}
// pause control
{
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const pg = await ctx.newPage(); await pg.goto(URL0); await pg.waitForTimeout(500);
  await pg.click('.motion-btn'); await pg.mouse.move(5, 890); await pg.waitForTimeout(300);
  const a = await pg.$$eval('.orbit .orbit-tile', (e) => e.map((t) => t.style.transform).join('|'));
  await pg.waitForTimeout(1200);
  const b = await pg.$$eval('.orbit .orbit-tile', (e) => e.map((t) => t.style.transform).join('|'));
  ok(a === b && (await pg.getAttribute('.motion-btn', 'aria-pressed')) === 'true', 'Pause motion stops the orbit');
  // refresh keeps a clean state
  await pg.reload(); await pg.waitForTimeout(500);
  ok((await pg.textContent('[data-total]')).trim() === '$480', 'refresh restores default calculator state');
  await ctx.close();
}

await browser.close(); srv.close();
console.log(`\n${failures ? failures + ' FAILED' : 'all checks passed'}`);
process.exit(failures ? 1 : 0);
