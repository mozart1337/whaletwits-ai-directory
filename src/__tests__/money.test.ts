import { describe, expect, it } from 'vitest';
import { annualCents, formatCents, formatWholeDollars, sumCents } from '../lib/money';
import { parseDollarsToCents } from '../lib/parse';

describe('calculator math (integer cents)', () => {
  it('$20 + $20 → $480 a year', () => {
    const a = annualCents(sumCents([2000, 2000]));
    expect(a).toBe(48000); expect(formatWholeDollars(a)).toBe('$480');
  });
  it('+ $19.99 → $719.88, displayed as $720', () => {
    const a = annualCents(sumCents([2000, 2000, 1999]));
    expect(a).toBe(71988); expect(formatCents(a)).toBe('$719.88'); expect(formatWholeDollars(a)).toBe('$720');
  });
  it('clear → $0', () => { expect(formatWholeDollars(annualCents(sumCents([])))).toBe('$0'); });
  it('rejects fractional cents', () => { expect(() => sumCents([19.99])).toThrow(); });
  it('parses typed prices without float drift', () => {
    expect(parseDollarsToCents('19.99')).toBe(1999); expect(parseDollarsToCents('$20')).toBe(2000);
    expect(parseDollarsToCents('0.1')).toBe(10); expect(parseDollarsToCents('')).toBe(0);
    expect(parseDollarsToCents('abc')).toBeNull(); expect(parseDollarsToCents('1.999')).toBeNull();
  });
  it('a long list sums exactly', () => {
    const vals = Array.from({ length: 1000 }, () => 1999);
    expect(sumCents(vals)).toBe(1_999_000);
  });
});
