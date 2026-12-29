import { describe, expect, it } from 'vitest';
import type { Offer } from '../data/types';
import { OFFERS } from '../data/catalog';
import { SECTIONS } from '../data/sections';
import { countedOffers, deadlineText, effectiveStatus, heroCountLine, isCounted } from '../lib/offers';

const NOW = Date.parse('2026-12-29T12:00:00Z');
const base: Offer = { id: 'x', provider: 'P', name: 'N', section: 'free', order: 1, logo: 'claude', type: 'trial', status: 'active', card: 'not-stated',
  applyUrl: 'https://example.com', evidenceUrl: 'https://example.com', lastChecked: '2026-12-29', audit: 'test' };

describe('counts', () => {
  it('hero line handles zero, one and many', () => {
    expect(heroCountLine(0)).toMatch(/^No confirmed/);
    expect(heroCountLine(1)).toBe('Explore 1 free plan, credit or trial.');
    expect(heroCountLine(64)).toBe('Explore 64 free plans, credits and trials.');
  });
  it('unverified, paused and expired items never count', () => {
    const list: Offer[] = [base, { ...base, id: 'u', status: 'unverified' }, { ...base, id: 'p', status: 'paused' }, { ...base, id: 'e', status: 'expired' }, { ...base, id: 'a', status: 'application' }];
    expect(countedOffers(list, NOW).map((o) => o.id)).toEqual(['x', 'a']);
  });
  it('the real catalog total equals the per-section sum (no hardcoded totals)', () => {
    const total = countedOffers(OFFERS, NOW).length;
    const sum = SECTIONS.reduce((n, s) => n + OFFERS.filter((o) => o.section === s.id && isCounted(o, NOW)).length, 0);
    expect(total).toBe(sum);
  });
});

describe('deadlines', () => {
  it('an active offer past its deadline becomes expired and leaves the count', () => {
    const o: Offer = { ...base, deadline: { date: '2026-12-28', timezone: 'UTC', kind: 'redeem-by' } };
    expect(effectiveStatus(o, NOW)).toBe('expired'); expect(isCounted(o, NOW)).toBe(false);
    expect(deadlineText(o, NOW)).toBe('Ended Dec 28, 2026');
  });
  it('a deadline later today still counts', () => {
    const o: Offer = { ...base, deadline: { date: '2026-12-29', timezone: 'UTC', kind: 'apply-by' } };
    expect(isCounted(o, NOW)).toBe(true); expect(deadlineText(o, NOW)).toBe('Apply by Dec 29, 2026 (UTC)');
  });
  it('no deadline says so plainly, no urgency', () => { expect(deadlineText(base, NOW)).toBe('No deadline published'); });
});
