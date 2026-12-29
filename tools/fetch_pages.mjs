// Research helper: opens official pages in headless Chromium and saves their visible text for manual verification.
// Usage: node tools/fetch_pages.mjs outDir id=url [id=url ...]
import { chromium } from 'playwright'; import fs from 'node:fs';
const [out, ...pairs] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36', locale: 'en-US' });
await Promise.all(Array.from({ length: 4 }, async (_, w) => {
  for (let i = w; i < pairs.length; i += 4) {
    const [id, ...rest] = pairs[i].split('='); const url = rest.join('=');
    const pg = await ctx.newPage();
    try {
      const r = await pg.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await pg.waitForTimeout(3500);
      const txt = await pg.evaluate(() => document.body?.innerText ?? '');
      fs.writeFileSync(`${out}/${id}.txt`, `URL: ${url}\nFINAL: ${pg.url()}\nSTATUS: ${r?.status()}\n\n${txt}`);
      console.log(id, r?.status(), pg.url(), txt.length);
    } catch (e) { console.log(id, 'FAIL', e.message.split('\n')[0]); fs.writeFileSync(`${out}/${id}.txt`, `URL: ${url}\nFAIL ${e.message}`); }
    await pg.close();
  }
}));
await b.close();
