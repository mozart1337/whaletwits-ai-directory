// Studio tool: renders the approved WhaleTwits GLB (kept in the VideoLab studio repo, not here) to a transparent PNG.
// Usage: VIDEOLAB_ROOT=/path/to/VideoLab node render_mark.mjs out.png   (run from tools/brand inside that checkout)
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(process.env.VIDEOLAB_ROOT || '.'), OUT = process.argv[2];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1600, height: 1600 } }); pg.on('pageerror', e => console.error(e.message));
await pg.goto(`http://127.0.0.1:${srv.address().port}${path.relative(ROOT, path.resolve('render_mark.html')).replace(/^/, '/')}`);
await pg.waitForFunction(() => window.done, null, { timeout: 120000 });
const data = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png'));
fs.writeFileSync(OUT, Buffer.from(data.split(',')[1], 'base64')); await b.close(); srv.close(); console.log('wrote', OUT);
