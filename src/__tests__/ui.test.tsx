import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { Offer } from '../data/types';
import { App } from '../App';

const NOW = Date.parse('2026-12-29T12:00:00Z');
const mk = (section: Offer['section'], i: number, extra: Partial<Offer> = {}): Offer => ({
  id: `${section}-${i}`, provider: `Provider ${i}`, name: `Offer ${section} ${i}`, section, order: i, logo: 'claude', type: 'free-tier',
  status: 'active', card: 'not-required', applyUrl: `https://example.com/${section}/${i}`, evidenceUrl: 'https://example.com', lastChecked: '2026-12-29',
  audit: 'fixture', ...extra,
});
// Fixture at the reference's full size: 12 + 13 + 11 + 7 + 15 + 6 = 64.
const FIXTURE: Offer[] = [
  ...Array.from({ length: 12 }, (_, i) => mk('featured', i + 1)),
  ...Array.from({ length: 13 }, (_, i) => mk('free', i + 1)),
  ...Array.from({ length: 11 }, (_, i) => mk('coding', i + 1)),
  ...Array.from({ length: 7 }, (_, i) => mk('education', i + 1)),
  ...Array.from({ length: 15 }, (_, i) => mk('api', i + 1)),
  ...Array.from({ length: 6 }, (_, i) => mk('startup', i + 1)),
];

beforeAll(() => {
  // jsdom lacks these browser APIs
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  window.scrollTo = (() => {}) as never; window.scrollBy = (() => {}) as never;
  (globalThis as never as { ResizeObserver: unknown }).ResizeObserver = class { observe() {} disconnect() {} };
  (globalThis as never as { requestAnimationFrame: unknown }).requestAnimationFrame = () => 0;
});
afterEach(() => { cleanup(); sessionStorage.clear(); });

describe('directory UI with a full-size fixture', () => {
  it('shows 64 in the hero and correct "Show N more" counts (7 / 5 / 9)', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    expect(screen.getByText('64', { selector: '.count-chip' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show 7 more' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show 5 more' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Show 9 more' })).toBeTruthy();
    expect(screen.queryAllByRole('button', { name: /^Show \d+ more$/ })).toHaveLength(3); // D and F show all
  });
  it('expands inline, independently, with aria-expanded and Show less', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    const free = document.getElementById('free')!;
    const btn = within(free).getByRole('button', { name: 'Show 7 more' });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(free.querySelectorAll('.card')).toHaveLength(6);
    fireEvent.click(btn);
    expect(free.querySelectorAll('.card')).toHaveLength(13);
    expect(within(free).getByRole('button', { name: 'Show less' }).getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById('coding')!.querySelectorAll('.card')).toHaveLength(6); // independent
    fireEvent.click(within(free).getByRole('button', { name: 'Show less' }));
    expect(free.querySelectorAll('.card')).toHaveLength(6);
  });
  it('opens the Get dialog with the official link, closes on Esc and returns focus', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    const trigger = screen.getAllByRole('button', { name: /^Get Offer featured 1/ })[0];
    trigger.focus(); fireEvent.click(trigger);
    const dlg = screen.getByRole('dialog');
    const link = within(dlg).getByRole('link', { name: /View official offer/ });
    expect(link.getAttribute('href')).toBe('https://example.com/featured/1');
    expect(link.getAttribute('target')).toBe('_blank'); expect(link.getAttribute('rel')).toContain('noopener');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
  it('zero state: no confirmed offers', () => {
    render(<App offers={FIXTURE.map((o) => ({ ...o, status: 'unverified' as const, applyUrl: null }))} now={NOW} />);
    expect(screen.getByText('No confirmed free plans, credits or trials right now.')).toBeTruthy();
    expect(screen.queryAllByRole('button', { name: /^Show \d+ more$/ })).toHaveLength(0);
    expect(screen.queryAllByRole('button', { name: /^Get / })).toHaveLength(0);
  });
  it('expired deadlines leave the count and appear in Expired or paused', () => {
    const list = FIXTURE.map((o, i) => (i === 0 ? { ...o, deadline: { date: '2026-12-01', timezone: 'UTC', kind: 'redeem-by' as const } } : o));
    render(<App offers={list} now={NOW} />);
    expect(screen.getByText('63', { selector: '.count-chip' })).toBeTruthy();
    expect(within(document.getElementById('expired')!).getByText('Offer featured 1')).toBeTruthy();
  });
  it('calculator: defaults, add $19.99, clear', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    const total = () => document.querySelector('[data-total]')!.textContent;
    expect(total()).toBe('$480');
    fireEvent.click(document.querySelector('[data-sub="google-ai-pro"]')!);
    expect(total()).toBe('$720');
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(total()).toBe('$0');
    const share = document.querySelector<HTMLAnchorElement>('[data-share]')!;
    expect(new URL(share.href).searchParams.get('text')).toContain('$0');
  });
  it('floating bar: hidden at top, appears after scrolling, dismissal lasts the session', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    expect(screen.queryByRole('complementary', { name: 'Directory shortcuts' })).toBeNull();
    act(() => { Object.defineProperty(window, 'scrollY', { value: 600, configurable: true }); window.dispatchEvent(new Event('scroll')); });
    expect(screen.getByRole('complementary', { name: 'Directory shortcuts' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog', { name: 'The directory' })).toBeTruthy();
    expect(screen.queryByRole('complementary', { name: 'Directory shortcuts' })).toBeNull(); // hidden while a dialog is open
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Hide this bar for this visit' }));
    expect(sessionStorage.getItem('wt-dir-bar-hidden')).toBe('1');
    cleanup(); render(<App offers={FIXTURE} now={NOW} />);
    act(() => { window.dispatchEvent(new Event('scroll')); });
    expect(screen.queryByRole('complementary', { name: 'Directory shortcuts' })).toBeNull();
  });
  it('direct mode hides missing Telegram and post actions', () => {
    render(<App offers={FIXTURE} now={NOW} />);
    act(() => { Object.defineProperty(window, 'scrollY', { value: 600, configurable: true }); window.dispatchEvent(new Event('scroll')); });
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    const dlg = screen.getByRole('dialog');
    expect(within(dlg).queryByText(/Join Telegram/)).toBeNull();
    expect(within(dlg).queryByText(/View the post/)).toBeNull();
    expect(within(dlg).getByRole('button', { name: /Featured/ })).toBeTruthy();
  });
});
