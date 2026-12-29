import { useLayoutEffect, useRef, useState } from 'react';
import type { Offer, Section } from '../data/types';
import { bySection, isCounted, plural } from '../lib/offers';
import { OfferCard } from './OfferCard';
import { LogoTile } from './Logo';
import { Chevron } from './icons';

export function SectionBlock({ section, offers, now, onGet }: { section: Section; offers: Offer[]; now: number; onGet: (id: string) => void }) {
  const all = bySection(offers, section.id);
  const shown = all.filter((o) => isCounted(o, now));
  const review = all.filter((o) => o.status === 'unverified');
  const [expanded, setExpanded] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const anchorTop = useRef<number | null>(null);

  const limit = section.initial;
  const hidden = limit === null ? 0 : Math.max(0, shown.length - limit);
  const visible = expanded || limit === null ? shown : shown.slice(0, limit);
  const headId = `h-${section.id}`;
  const listId = `l-${section.id}`;

  // Keep the toggle button where it was on screen when the list grows or shrinks (stable scroll).
  useLayoutEffect(() => {
    if (anchorTop.current === null || !toggleRef.current) return;
    const delta = toggleRef.current.getBoundingClientRect().top - anchorTop.current;
    if (!expanded) window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
    anchorTop.current = null;
  }, [expanded]);

  const toggle = () => {
    anchorTop.current = toggleRef.current?.getBoundingClientRect().top ?? null;
    setExpanded((v) => !v);
  };

  return (
    <section className="section" id={section.id} aria-labelledby={headId}>
      <div className="sec-head">
        <h2 id={headId}>{section.title}</h2>
        <span className="sec-count" aria-label={plural(shown.length, 'confirmed offer', 'confirmed offers')}>{shown.length}</span>
        <p className="sec-blurb">{section.blurb}</p>
      </div>
      {shown.length > 0 ? (
        <div className={`grid${section.layout === 'rows' ? ' rows' : ''}`} id={listId}>
          {visible.map((o, i) => <OfferCard key={o.id} offer={o} now={now} dense={section.layout !== 'featured'} onGet={onGet} index={i} />)}
        </div>
      ) : (
        <p className="empty-note">No offer in this group is confirmed yet. Leads are listed below until their official terms are checked.</p>
      )}
      {hidden > 0 && (
        <div className="expander">
          <button ref={toggleRef} type="button" className="btn-line" aria-expanded={expanded} aria-controls={listId} onClick={toggle}>
            {expanded ? 'Show less' : `Show ${hidden} more`}
          </button>
        </div>
      )}
      {review.length > 0 && (
        <details className="review">
          <summary>
            <span className="badge unv">Not yet verified</span>
            <span>{plural(review.length, 'lead', 'leads')} under review, not counted above</span>
            <Chevron />
          </summary>
          <p className="why">These names came from research leads. Their terms have not been confirmed on the provider’s own page yet, so they have no link and are not part of any total.</p>
          <ul>
            {review.map((o) => (
              <li key={o.id} data-review={o.id}><LogoTile logoKey={o.logo} provider={o.provider} /><span className="n">{o.name}</span></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
