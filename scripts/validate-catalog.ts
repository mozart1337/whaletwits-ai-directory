/**
 * Catalog validation. Run: npm run validate  (add --links to test every outbound URL over the network).
 * Checks: duplicate ids, section/order integrity, logo keys, status vs evidence, HTTPS + official-host links,
 * date formats and consistency, stale checks (> 30 days), expired deadlines still marked active, calculator prices.
 * Exit code 1 on any ERROR. WARN lines are review items.
 */
import { execFile } from 'node:child_process';
import { OFFERS } from '../src/data/catalog';
import { SECTIONS } from '../src/data/sections';
import { SUBSCRIPTIONS } from '../src/data/subscriptions';
import { hasLogoKey } from '../src/data/logos';
import { deadlineInstant } from '../src/lib/offers';

const NOW = Date.now();
const STALE_DAYS = 30;
const errors: string[] = [], warns: string[] = [];
const E = (id: string, m: string) => errors.push(`ERROR ${id}: ${m}`);
const W = (id: string, m: string) => warns.push(`WARN  ${id}: ${m}`);
const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Official provider domains per logo key / provider; outbound links must stay on these. */
const OFFICIAL: Record<string, string[]> = {
  Anthropic: ['claude.com', 'anthropic.com', 'claude.ai'], 'Google Cloud': ['cloud.google.com'], GitHub: ['github.com', 'docs.github.com', 'education.github.com'],
  Google: ['google.com', 'google', 'blog.google', 'one.google.com', 'gemini.google', 'ai.google.dev', 'labs.google', 'notebooklm.google', 'antigravity.google', 'startup.google.com', 'cloud.google.com'],
  OpenAI: ['openai.com', 'chatgpt.com'], Modal: ['modal.com'], Deepgram: ['deepgram.com'], Kiro: ['kiro.dev'], Vercel: ['v0.app', 'vercel.com'],
  Granola: ['granola.ai'], Suno: ['suno.com'], Lovable: ['lovable.dev'], StackBlitz: ['bolt.new', 'stackblitz.com'], ElevenLabs: ['elevenlabs.io'],
  Runway: ['runwayml.com', 'runway.com'], HeyGen: ['heygen.com'], OpenCode: ['opencode.ai'], xAI: ['x.ai', 'grok.com'], 'Kilo Code': ['kilo.ai', 'kilocode.ai'],
  'Zed Industries': ['zed.dev'], 'Mistral AI': ['mistral.ai'], Cartesia: ['cartesia.ai'], 'Hugging Face': ['huggingface.co'], Microsoft: ['azure.microsoft.com', 'microsoft.com'],
  Notion: ['notion.com', 'notion.so'], Figma: ['figma.com'], Exa: ['exa.ai'], E2B: ['e2b.dev'], AssemblyAI: ['assemblyai.com'], OpenRouter: ['openrouter.ai'],
  Groq: ['groq.com'], Cloudflare: ['cloudflare.com'], NVIDIA: ['nvidia.com'], 'Z.ai': ['z.ai'], 'Voyage AI': ['voyageai.com'], 'Jina AI': ['jina.ai'],
  Tavily: ['tavily.com'], Firecrawl: ['firecrawl.dev'], Cohere: ['cohere.com'], Cerebras: ['cerebras.ai'], 'Amazon Web Services': ['aws.amazon.com', 'amazon.com'],
};
const onOfficial = (provider: string, url: string) => {
  const h = new URL(url).hostname.replace(/^www\./, '');
  return (OFFICIAL[provider] ?? []).some((d) => h === d || h.endsWith('.' + d));
};
const validUrl = (u: string) => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };

// ── ids, sections, order
const ids = new Map<string, number>();
OFFERS.forEach((o) => ids.set(o.id, (ids.get(o.id) ?? 0) + 1));
ids.forEach((n, id) => { if (n > 1) E(id, `duplicate id (${n}×)`); });
const sectionIds = new Set(SECTIONS.map((s) => s.id));
for (const s of SECTIONS) {
  const orders = OFFERS.filter((o) => o.section === s.id).map((o) => o.order);
  if (new Set(orders).size !== orders.length) E(s.id, 'duplicate order values in section');
}

for (const o of OFFERS) {
  if (!sectionIds.has(o.section)) E(o.id, `unknown section ${o.section}`);
  if (!hasLogoKey(o.logo)) E(o.id, `logo key "${o.logo}" has no local mark or text fallback`);
  if (!o.audit?.trim()) E(o.id, 'missing internal audit note');
  const listed = o.status === 'active' || o.status === 'application';

  if (listed) {
    if (!o.applyUrl || !validUrl(o.applyUrl)) E(o.id, 'listed offer needs an HTTPS application URL');
    if (!o.evidenceUrl || !validUrl(o.evidenceUrl)) E(o.id, 'listed offer needs an HTTPS evidence URL');
    if (o.applyUrl && validUrl(o.applyUrl) && !onOfficial(o.provider, o.applyUrl)) E(o.id, `application URL is not on an official ${o.provider} domain`);
    if (o.evidenceUrl && validUrl(o.evidenceUrl) && !onOfficial(o.provider, o.evidenceUrl)) E(o.id, `evidence URL is not on an official ${o.provider} domain`);
    if (!o.lastChecked || !ISO.test(o.lastChecked)) E(o.id, 'listed offer needs lastChecked (YYYY-MM-DD)');
    else {
      const age = (NOW - Date.parse(o.lastChecked)) / 86_400_000;
      if (age < -1) E(o.id, `lastChecked ${o.lastChecked} is in the future`);
      if (age > STALE_DAYS) W(o.id, `stale: last checked ${Math.floor(age)} days ago`);
    }
    if (!o.value?.label) E(o.id, 'listed offer needs a verified value label');
    if (o.value?.compare && !validUrl(o.value.compare.evidenceUrl)) E(o.id, 'strike-through price needs evidence');
    if (o.value?.compare && !Number.isInteger(o.value.compare.cents)) E(o.id, 'compare price must be integer cents');
    if (o.type === 'trial' && /sav/i.test(o.summary ?? '')) E(o.id, 'do not quote savings for a trial');
  } else {
    if (o.status === 'unverified' && (o.applyUrl || o.evidenceUrl)) E(o.id, 'unverified record must not carry a live link');
    if (o.status === 'unverified') W(o.id, 'unverified: excluded from totals, needs a primary-source check');
  }
  if (o.deadline) {
    if (!/^\d{4}-\d{2}-\d{2}(T.+)?$/.test(o.deadline.date) || Number.isNaN(deadlineInstant(o))) E(o.id, `bad deadline date ${o.deadline.date}`);
    else if (listed && deadlineInstant(o)! < NOW) W(o.id, `deadline ${o.deadline.date} has passed: shown as expired, update the status`);
    if (!o.deadline.timezone) E(o.id, 'deadline needs a timezone or "unspecified"');
  }
  if ((o.status === 'expired' || o.status === 'paused') && !o.change) E(o.id, 'expired/paused record needs a change note');
  if (o.change?.date && !ISO.test(o.change.date)) E(o.id, 'change.date must be YYYY-MM-DD');
  if (o.card === 'not-required' && !/card|payment method|no account/i.test(o.audit)) E(o.id, '"No card" claim needs evidence quoted in the audit');
}

for (const s of SUBSCRIPTIONS) {
  if (!Number.isInteger(s.monthly.cents) || s.monthly.cents <= 0) E(s.id, 'calculator price must be positive integer cents');
  if (s.verified && (!s.evidenceUrl || !s.lastChecked)) E(s.id, 'verified price needs evidence URL + date');
  if (!s.verified) W(s.id, `calculator price ${s.monthly.cents / 100} USD not verified on the provider page`);
}

// ── optional live link check
async function checkLinks() {
  const urls = new Set<string>();
  OFFERS.forEach((o) => { if (o.applyUrl) urls.add(o.applyUrl); if (o.evidenceUrl) urls.add(o.evidenceUrl); });
  SUBSCRIPTIONS.forEach((s) => s.evidenceUrl && urls.add(s.evidenceUrl));
  // curl honours the HTTPS proxy settings of the build machine (Node's fetch does not), so links are tested
  // through the same network path a browser would use. A GET is used because some providers reject HEAD.
  const probe = (u: string) => new Promise<{ code: number; final: string; err?: string }>((done) => {
    execFile('curl', ['-sL', '-o', '/dev/null', '--max-time', '25', '-A', 'Mozilla/5.0 (compatible; link-check)', '-w', '%{http_code} %{url_effective}', u],
      (err, out) => { const [c, f] = String(out).trim().split(' '); done({ code: Number(c) || 0, final: f ?? u, err: err ? err.message.split('\n')[0] : undefined }); });
  });
  const list = [...urls];
  const results = new Map<string, Awaited<ReturnType<typeof probe>>>();
  await Promise.all(Array.from({ length: 6 }, async (_, w) => { for (let i = w; i < list.length; i += 6) results.set(list[i], await probe(list[i])); }));
  for (const u of list) {
    const r = results.get(u)!;
    const final = r.final && r.final !== u ? ` → ${r.final}` : '';
    if (r.code >= 200 && r.code < 400) console.log(`LINK  ${r.code} ${u}${final}`);
    else if (r.code === 403 || r.code === 429 || r.code === 0) W(u, `UNCHECKED: ${r.code || r.err} (bot protection or network; open manually)${final}`);
    else E(u, `broken link: HTTP ${r.code}${final}`);
  }
}

(async () => {
  if (process.argv.includes('--links')) await checkLinks();
  const listed = OFFERS.filter((o) => o.status === 'active' || o.status === 'application').length;
  console.log(`catalog: ${OFFERS.length} records · ${listed} listed · ${OFFERS.filter((o) => o.status === 'unverified').length} unverified · ${OFFERS.filter((o) => o.status === 'expired' || o.status === 'paused').length} expired/paused`);
  if (!process.argv.includes('--quiet')) warns.forEach((w) => console.log(w));
  errors.forEach((e) => console.log(e));
  console.log(`${errors.length} error(s), ${warns.length} warning(s)`);
  process.exit(errors.length ? 1 : 0);
})();
