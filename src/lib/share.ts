import { formatWholeDollars } from './money';

/**
 * X compose draft for the calculator. Carries only the total and WhaleTwits attribution.
 * Never includes the selected services, a localhost / private preview address, or personal data.
 */
export function shareText(totalAnnualCents: number, handle: string): string {
  return `My AI subscriptions add up to about ${formatWholeDollars(totalAnnualCents)} a year. Worked out with the WhaleTwits AI Directory by @${handle}.`;
}

export function isPublicCanonical(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    const h = u.hostname;
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.localhost') || /^[\d.]+$/.test(h) || h.includes(':')) return false;
    if (/(^|\.)claude\.ai$/.test(h) || /(^|\.)claudeusercontent\.com$/.test(h)) return false; // private previews
    return true;
  } catch { return false; }
}

export function shareUrl(totalAnnualCents: number, handle: string, canonical: string | null): string {
  const p = new URLSearchParams({ text: shareText(totalAnnualCents, handle) });
  if (isPublicCanonical(canonical)) p.set('url', canonical);
  return `https://x.com/intent/post?${p.toString()}`;
}
