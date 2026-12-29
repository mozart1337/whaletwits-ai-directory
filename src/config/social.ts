/**
 * All social / community settings live here. Nothing else in the app hardcodes a handle or URL.
 * telegramUrl and featuredPostUrl stay null until official values are supplied: do not guess them.
 * mode 'community' only takes effect when every destination is present; otherwise the app runs in 'direct' mode.
 */
export interface SocialConfig {
  xHandle: string;
  telegramUrl: string | null;
  featuredPostUrl: string | null;
  mode: 'direct' | 'community';
}

export const SOCIAL: SocialConfig = {
  xHandle: 'WhaleTwits',
  telegramUrl: null,
  featuredPostUrl: null,
  mode: 'community',
};

/** Local mock used only by automated tests (VITE_SOCIAL_MOCK=1 builds). Never shipped as real destinations. */
export const SOCIAL_TEST_MOCK: SocialConfig = {
  xHandle: 'WhaleTwits',
  telegramUrl: 'https://example.com/mock-telegram',
  featuredPostUrl: 'https://example.com/mock-post',
  mode: 'community',
};

const TRUSTED_HOSTS = ['x.com', 'twitter.com', 't.me', 'telegram.me'];

/** Only HTTPS URLs on trusted hosts (or example.com inside test mocks) are usable. */
export function isTrustedUrl(url: string | null | undefined, allowMock = false): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.replace(/^www\./, '');
    return TRUSTED_HOSTS.includes(host) || (allowMock && host === 'example.com');
  } catch { return false; }
}

export function resolveSocial(cfg: SocialConfig, allowMock = false) {
  const profileUrl = `https://x.com/${encodeURIComponent(cfg.xHandle)}`;
  const telegram = isTrustedUrl(cfg.telegramUrl, allowMock) ? cfg.telegramUrl : null;
  const post = isTrustedUrl(cfg.featuredPostUrl, allowMock) ? cfg.featuredPostUrl : null;
  const complete = Boolean(telegram && post);
  return {
    handle: cfg.xHandle,
    profileUrl,
    telegramUrl: telegram,
    featuredPostUrl: post,
    /** Community mode only when every destination exists. */
    mode: (cfg.mode === 'community' && complete ? 'community' : 'direct') as 'direct' | 'community',
    missing: [!telegram && 'telegramUrl', !post && 'featuredPostUrl'].filter(Boolean) as string[],
  };
}

export const ACTIVE_SOCIAL = resolveSocial(import.meta.env?.VITE_SOCIAL_MOCK === '1' ? SOCIAL_TEST_MOCK : SOCIAL, import.meta.env?.VITE_SOCIAL_MOCK === '1');
