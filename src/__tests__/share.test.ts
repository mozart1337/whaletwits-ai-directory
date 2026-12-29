import { describe, expect, it } from 'vitest';
import { isPublicCanonical, shareText, shareUrl } from '../lib/share';
import { isTrustedUrl, resolveSocial, SOCIAL } from '../config/social';

describe('share draft', () => {
  it('carries only the total and attribution, URL-encoded', () => {
    const u = new URL(shareUrl(71988, 'WhaleTwits', null));
    expect(u.origin + u.pathname).toBe('https://x.com/intent/post');
    expect(u.searchParams.get('text')).toBe(shareText(71988, 'WhaleTwits'));
    expect(u.searchParams.get('text')).toContain('$720'); expect(u.searchParams.has('url')).toBe(false);
    expect(u.search).not.toMatch(/ChatGPT|Claude|localhost/);
  });
  it('never attaches localhost, IPs or private previews', () => {
    for (const bad of ['http://localhost:5173', 'https://localhost', 'https://127.0.0.1', 'https://claude.ai/artifact/x', 'http://whaletwits.example']) {
      expect(isPublicCanonical(bad)).toBe(false);
      expect(new URL(shareUrl(1, 'W', bad)).searchParams.has('url')).toBe(false);
    }
    expect(new URL(shareUrl(1, 'W', 'https://whaletwits.example/ai')).searchParams.get('url')).toBe('https://whaletwits.example/ai');
  });
});

describe('social settings', () => {
  it('stay in direct mode while Telegram or the post is missing', () => {
    const s = resolveSocial(SOCIAL);
    expect(s.mode).toBe('direct'); expect(s.missing).toEqual(['telegramUrl', 'featuredPostUrl']);
    expect(s.profileUrl).toBe('https://x.com/WhaleTwits');
  });
  it('switch to community mode only with every trusted destination', () => {
    const ok = resolveSocial({ xHandle: 'W', telegramUrl: 'https://t.me/abc', featuredPostUrl: 'https://x.com/W/status/1', mode: 'community' });
    expect(ok.mode).toBe('community');
    const bad = resolveSocial({ xHandle: 'W', telegramUrl: 'http://t.me/abc', featuredPostUrl: 'https://evil.example/x', mode: 'community' });
    expect(bad.mode).toBe('direct');
  });
  it('rejects non-HTTPS and untrusted hosts', () => {
    expect(isTrustedUrl('javascript:alert(1)')).toBe(false); expect(isTrustedUrl('https://t.me.evil.com/x')).toBe(false);
  });
});
