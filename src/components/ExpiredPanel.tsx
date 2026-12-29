import type { Offer } from '../data/types';
import { formatDate } from '../lib/offers';

const KIND: Record<NonNullable<Offer['change']>['kind'], string> = {
  'application-closed': 'Applications closed',
  discontinued: 'Product discontinued',
  paused: 'Paused',
  ended: 'Offer ended',
};

export function ExpiredPanel({ items }: { items: Offer[] }) {
  return (
    <section className="panel" aria-labelledby="exp-h" id="expired">
      <h2 id="exp-h">Expired or paused</h2>
      {items.length === 0 ? (
        <p className="lede" style={{ margin: 0 }}>No confirmed offer has expired or paused since the last review.</p>
      ) : (
        <>
          <p className="lede">Kept here so you know why they left the list.</p>
          <ul className="changed">
            {items.map((o) => (
              <li key={o.id}>
                <strong>{o.name}</strong>{' · '}
                <span className="mono">{o.change?.date ? formatDate(o.change.date) : o.deadline ? formatDate(o.deadline.date) : 'Date not published'}</span>
                <br /><span>{o.change ? `${KIND[o.change.kind]}. ${o.change.note}` : 'The published deadline has passed.'}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
