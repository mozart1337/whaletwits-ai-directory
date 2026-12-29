import type { Offer, OfferStatus, SectionId } from '../data/types';

/** Statuses that a visitor can act on and that count toward every live total. */
export const COUNTED: OfferStatus[] = ['active', 'application'];

/** Expiry derived from dates: an offer whose deadline has passed is treated as expired, whatever its stored status. */
export function deadlineInstant(o: Offer): number | null {
  if (!o.deadline) return null;
  const d = o.deadline.date;
  // A bare date means "through the end of that day". Use the end of the day in UTC−12 (latest wall clock) when the zone is unspecified, UTC otherwise.
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const offset = o.deadline.timezone === 'unspecified' ? 12 : 0;
    return Date.parse(`${d}T23:59:59Z`) + offset * 3600_000;
  }
  return Date.parse(d);
}

export function effectiveStatus(o: Offer, now: number): OfferStatus {
  if (COUNTED.includes(o.status)) {
    const t = deadlineInstant(o);
    if (t !== null && t < now) return 'expired';
  }
  return o.status;
}

export const isCounted = (o: Offer, now: number) => COUNTED.includes(effectiveStatus(o, now));

export function countedOffers(list: Offer[], now: number): Offer[] {
  return list.filter((o) => isCounted(o, now));
}

export function bySection(list: Offer[], section: SectionId): Offer[] {
  return list.filter((o) => o.section === section).sort((a, b) => a.order - b.order);
}

/** "64 free plans", "1 free plan", "No free plans" … */
export function plural(n: number, one: string, many: string): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
}

export function heroCountLine(n: number): string {
  if (n === 0) return 'No confirmed free plans, credits or trials right now.';
  if (n === 1) return 'Explore 1 free plan, credit or trial.';
  return `Explore ${n.toLocaleString('en-US')} free plans, credits and trials.`;
}

/** Days until a deadline, by calendar date in UTC. null when none. */
export function daysLeft(o: Offer, now: number): number | null {
  const t = deadlineInstant(o);
  if (t === null) return null;
  return Math.ceil((t - now) / 86_400_000);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

/** Plain deadline text; no countdown pressure. */
export function deadlineText(o: Offer, now: number): string {
  if (!o.deadline) return 'No deadline published';
  const verb = o.deadline.kind === 'apply-by' ? 'Apply by' : o.deadline.kind === 'redeem-by' ? 'Redeem by' : 'Offer ends';
  const t = deadlineInstant(o);
  if (t !== null && t < now) return `Ended ${formatDate(o.deadline.date)}`;
  const tz = o.deadline.timezone === 'unspecified' ? '' : ` (${o.deadline.timezone})`;
  return `${verb} ${formatDate(o.deadline.date)}${tz}`;
}

export const TYPE_LABEL: Record<Offer['type'], string> = {
  'free-tier': 'Free plan',
  trial: 'Trial',
  'promo-subscription': 'Free period, then paid',
  credits: 'Credits',
  grant: 'Application program',
  education: 'Education benefit',
};

export const CARD_LABEL: Record<Offer['card'], string> = {
  required: 'Payment method required',
  'not-required': 'No credit card required',
  'not-stated': 'Card requirement not stated by the provider',
};

export const CARD_SHORT: Record<Offer['card'], string> = {
  required: 'Card required',
  'not-required': 'No card required',
  'not-stated': 'Card: not stated',
};

export const STATUS_LABEL: Record<OfferStatus, string> = {
  active: 'Open',
  application: 'Application required',
  paused: 'Paused',
  expired: 'Expired',
  unverified: 'Not yet verified',
};
