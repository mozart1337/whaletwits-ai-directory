// Renders tools/brand/og.html to public/og.png (1200x630). Original artwork: brand mark, type and abstract tiles; no count, no third-party marks.
import { chromium } from 'playwright'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.goto('file://' + path.join(here, 'og.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.locator('.og').screenshot({ path: path.join(here, '../../public/og.png') }); await b.close();
console.log('wrote public/og.png');
