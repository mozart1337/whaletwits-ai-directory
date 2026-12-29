import type { Offer } from '../data/types';
import { CARD_SHORT, TYPE_LABEL, deadlineText } from '../lib/offers';
import { formatPrice } from '../lib/money';
import { LogoTile } from './Logo';

export function OfferValue({ offer }: { offer: Offer }) {
  if (!offer.value) return null;
  const c = offer.value.compare;
  return (
    <div className="value">
      {c && <s aria-label={`Regular price ${formatPrice(c.cents)} ${c.period}`}>{formatPrice(c.cents)}</s>}
      <span>{offer.value.upTo ? 'Up to ' : ''}{offer.value.label}</span>
      <small>{TYPE_LABEL[offer.type]}</small>
    </div>
  );
}

export function OfferCard({ offer, now, dense, onGet, index }: { offer: Offer; now: number; dense?: boolean; onGet: (id: string) => void; index: number }) {
  const titleId = `t-${offer.id}`;
  return (
    <article className={`card reveal${dense ? ' dense' : ''}`} style={{ ['--d' as string]: `${Math.min(index, 8) * 45}ms` }} aria-labelledby={titleId} data-offer={offer.id}>
      <div className="card-top">
        <LogoTile logoKey={offer.logo} provider={offer.provider} />
        <OfferValue offer={offer} />
      </div>
      <div>
        <h3 id={titleId}>{offer.name}</h3>
        <p className="provider">{offer.provider}{offer.duration ? ` · ${offer.duration}` : ''}</p>
      </div>
      <ul className="facts">
        {(offer.eligibility ?? offer.audience) && <li>{offer.eligibility ?? offer.audience}</li>}
        {offer.limits && <li>{offer.limits}</li>}
      </ul>
      <div className="card-foot">
        <span className="foot-notes">
          {offer.deadline && <span className="deadline">{deadlineText(offer, now)}</span>}
          {offer.status === 'application' && <span className="note warn">Application reviewed by {offer.provider}</span>}
          <span className={`note${offer.card === 'required' ? ' warn' : ''}`}>{CARD_SHORT[offer.card]}</span>
        </span>
        <button type="button" className="btn-get" onClick={() => onGet(offer.id)} aria-label={`Get ${offer.name}: view details`}>Get</button>
      </div>
    </article>
  );
}
