# WhaleTwits AI Directory

Single-page directory of free AI plans, credits, trials and application programs. React 19 + TypeScript + Vite, plain CSS, static build. No accounts, database, analytics, email capture or paid APIs.

## Run

```bash
npm ci
npm run dev            # local dev server
npm run build          # type-check + production build into dist/
npm test               # unit + UI tests (vitest, jsdom)
npm run validate       # catalog rules; add --links (or npm run validate:links) to test every outbound URL
npm run e2e            # (needs Playwright + Chromium: npm i -D playwright && npx playwright install chromium)
                       # browser QA of dist/ at 1440, 1366, 1280, 768, 390 and 360 px widths
npm run e2e:community  # community mode with local mocks; every external request is aborted
npm run og             # re-render public/og.png from tools/brand/og.html
```

## Where to edit

| What | File |
|---|---|
| Offers (status, value, terms, links, audit notes) | `src/data/catalog.ts` |
| Section order, titles, initial counts, blurbs | `src/data/sections.ts` |
| Calculator chips and prices (integer cents) | `src/data/subscriptions.ts` |
| X handle, Telegram URL, featured post URL | `src/config/social.ts` |
| Canonical URL, preview flag, last-reviewed date | `src/config/site.ts` |
| Colours, fonts, grid, radii, shadows | `src/styles/theme.css` |

### Catalog rules
- Status: `active`, `application` (both counted), `paused`, `expired` (shown in "Expired or paused"), `unverified` (never counted, never linked; listed under "Not yet verified").
- A counted offer whose deadline has passed is treated as expired automatically.
- Strike-through prices need `value.compare` with an evidence URL for the same plan and period.
- `card: 'not-required'` only when the provider page says so; quote it in `audit`.
- Every total on the page is computed from the catalog. Nothing is hardcoded.

### Social settings
`telegramUrl` and `featuredPostUrl` are `null`, so the site runs in direct mode (offers open straight to the provider). When both are set to trusted HTTPS URLs (x.com, twitter.com, t.me), community mode shows three optional steps. Opening a link is tracked only in the visitor's own session; nothing is verified or posted.

### Publishing
Every push to `main` runs `.github/workflows/pages.yml`: install, unit tests, catalog validation, a public build with
`VITE_PUBLIC_URL=https://mozart1337.github.io/whaletwits-ai-directory/`, then deploy to GitHub Pages.
The public build adds the canonical link and absolute social-image URLs and allows indexing; builds without
`VITE_PUBLIC_URL` stay `noindex` previews. For a custom domain, change that URL in the workflow and set the domain in
the repository's Pages settings.

Re-check offers regularly with `npm run validate:links`: records last checked more than 30 days ago are flagged as
stale (`STALE_DAYS` in `scripts/validate-catalog.ts`).

## Brand assets
- `public/brand/whaletwits-mark-*.png|webp`: transparent renders of the approved WhaleTwits 3D mark (`tools/brand/render_mark.mjs`, reads the approved GLB read-only).
- `public/og.png`: original 1200×630 social card without a count (`tools/brand/og.html`).
- `public/logos/*.svg`: provider marks from the CC0 Simple Icons data set, stored locally (`tools/build_logos.mjs`); other providers use text initials.
