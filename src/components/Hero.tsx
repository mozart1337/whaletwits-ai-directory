import { useRef, useState } from 'react';
import type { Offer } from '../data/types';
import { formatDate, plural } from '../lib/offers';
import { SITE } from '../config/site';
import { Orbit, usePrefersReducedMotion } from './Orbit';

/** Preferred orbit order (logo keys). Only confirmed offers appear; one tile per provider mark. */
const ORBIT_PREFERENCE = ['claude', 'githubcopilot', 'googlegemini', 'elevenlabs', 'figma', 'huggingface', 'deepgram', 'bolt', 'googlecloud', 'notion'];

export function pickOrbit(counted: Offer[], max = 8): Offer[] {
  const seen = new Set<string>(); const out: Offer[] = [];
  const add = (o: Offer) => { if (out.length < max && !seen.has(o.logo)) { seen.add(o.logo); out.push(o); } };
  ORBIT_PREFERENCE.forEach((k) => counted.filter((o) => o.logo === k).forEach(add));
  counted.forEach(add);
  return out;
}

export function Hero({ counted, reviewCount, onOpen }: { counted: Offer[]; reviewCount: number; onOpen: (id: string) => void }) {
  const n = counted.length;
  const orbit = pickOrbit(counted);
  const copyRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const [paused, setPaused] = useState(false);
  const hasOrbit = orbit.length >= 3;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-orbit-layer">
        <Orbit offers={orbit} onOpen={onOpen} copyRef={copyRef} paused={paused} />
      </div>
      <div className="wrap hero-inner">
        <div className="hero-copy" ref={copyRef}>
          <div className="hero-soft" aria-hidden="true" />
          <h1 id="hero-title">Free AI tools, all in one place.</h1>
          <p className="count-line" aria-live="polite">
            {n === 0 ? 'No confirmed free plans, credits or trials right now.'
              : <>Explore <span className="count-chip">{n}</span> free {n === 1 ? 'plan, credit or trial' : 'plans, credits and trials'}.</>}
          </p>
          <p className="sub">Check who qualifies, then go straight to the provider. No WhaleTwits account needed.</p>
          <p className="meta mono">
            <span>Last reviewed {formatDate(SITE.lastReviewed)}</span>
            {reviewCount > 0 && <span> · {plural(reviewCount, 'lead', 'leads')} still under review</span>}
            {hasOrbit && !reduced && (
              <button type="button" className="motion-btn" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
                {paused ? 'Play motion' : 'Pause motion'}
              </button>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
