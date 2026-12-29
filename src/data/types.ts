/** Catalog schema. One record per candidate offer; components never hardcode totals or offer facts. */

export type SectionId = 'featured' | 'free' | 'coding' | 'education' | 'api' | 'startup';

/** active: open to anyone who qualifies · application: confirmed program that reviews applicants ·
 *  paused / expired: confirmed changes (shown in "Expired or paused") · unverified: research lead, never counted or linked. */
export type OfferStatus = 'active' | 'application' | 'paused' | 'expired' | 'unverified';

export type OfferType =
  | 'free-tier'          // limited free plan, no end date
  | 'trial'              // time-limited trial of a paid plan
  | 'promo-subscription' // paid plan at $0 for a period, may auto-renew
  | 'credits'            // usage credits (described as credits, never as cash)
  | 'grant'              // application-based program / grant
  | 'education';         // student or educator benefit

export type CardRequirement = 'required' | 'not-required' | 'not-stated';

export interface Money {
  /** integer cents */
  cents: number;
  currency: 'USD';
}

export interface OfferValue {
  /** Text shown at upper right, exactly as verified, e.g. "$0", "$300 credit", "6 months free". */
  label: string;
  /** Comparable paid price for the SAME plan over the SAME period, documented by the provider. Enables the strike-through. */
  compare?: Money & { period: string; evidenceUrl: string };
  /** Preserve "up to" wording. */
  upTo?: boolean;
}

export interface Deadline {
  /** ISO date (YYYY-MM-DD) or full ISO timestamp */
  date: string;
  /** IANA zone or 'UTC'; 'unspecified' when the provider gives no zone */
  timezone: string;
  /** what the date means */
  kind: 'apply-by' | 'redeem-by' | 'offer-ends';
}

export interface Offer {
  id: string;
  provider: string;
  /** official product / program name (verified) or the candidate label (unverified) */
  name: string;
  section: SectionId;
  order: number;
  /** key into data/logos.ts */
  logo: string;
  type: OfferType;
  status: OfferStatus;
  value?: OfferValue;
  duration?: string;
  limits?: string;
  /** full eligibility text (dialog) */
  audience?: string;
  /** one-line eligibility for the card; falls back to audience */
  eligibility?: string;
  geography?: string;
  card: CardRequirement;
  renewal?: string;
  deadline?: Deadline | null;
  /** one short practical explanation (our own words) */
  summary?: string;
  /** where the visitor goes; must be an official provider URL that was opened and checked */
  applyUrl: string | null;
  /** the page that documents the terms */
  evidenceUrl: string | null;
  /** ISO date of the last check of evidenceUrl */
  lastChecked: string | null;
  /** for paused / expired records */
  change?: { date: string | null; kind: 'application-closed' | 'discontinued' | 'paused' | 'ended'; note: string };
  /** internal audit trail: what was checked, how, and what is unresolved. Not rendered. */
  audit: string;
  /** official-domain page seen in search results but not yet opened from this environment. Never rendered or linked. */
  lead?: string | null;
}

export interface Section {
  id: SectionId;
  title: string;
  /** number of confirmed items shown before "Show N more"; null = show all */
  initial: number | null;
  layout: 'featured' | 'cards' | 'rows';
  blurb: string;
}

export interface Subscription {
  id: string;
  name: string;
  provider: string;
  monthly: Money;
  /** true only when the monthly price was read on the provider's own page */
  verified: boolean;
  evidenceUrl: string | null;
  lastChecked: string | null;
  note?: string;
}
