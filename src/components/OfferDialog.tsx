import type { Offer } from '../data/types';
import { CARD_LABEL, STATUS_LABEL, TYPE_LABEL, deadlineText, effectiveStatus, formatDate } from '../lib/offers';
import { ACTIVE_SOCIAL } from '../config/social';
import type { StepId } from '../lib/community';
import { Dialog } from './Dialog';
import { LogoTile } from './Logo';
import { ArrowOut } from './icons';
import { CommunitySteps } from './CommunitySteps';

/** "Get" dialog. Reads the offer fresh from the catalog by id, so the destination is never stale. */
export function OfferDialog({ offer, now, onClose, visited, onVisit }: {
  offer: Offer; now: number; onClose: () => void; visited: StepId[]; onVisit: (id: StepId) => void;
}) {
  const status = effectiveStatus(offer, now);
  const open = (status === 'active' || status === 'application') && offer.applyUrl;
  const labelId = `dlg-${offer.id}`;
  const footer = open ? (
    <>
      <a className="btn-strong" data-autofocus href={offer.applyUrl!} target="_blank" rel="noopener noreferrer">
        View official offer<span className="sr-only"> on the {offer.provider} website (opens in a new tab)</span><ArrowOut />
      </a>
      <small>Opens {new URL(offer.applyUrl!).hostname} in a new tab.</small>
    </>
  ) : (
    <small>No link is offered because this listing is {STATUS_LABEL[status].toLowerCase()}.</small>
  );

  return (
    <Dialog labelId={labelId} onClose={onClose} footer={footer}>
      <span className="icon-lg"><LogoTile logoKey={offer.logo} provider={offer.provider} className="" /></span>
      <h2 id={labelId}>{offer.name}</h2>
      <p className="provider">{offer.provider}</p>
      <p className="value-line">
        {offer.value && <strong>{offer.value.upTo ? 'Up to ' : ''}{offer.value.label}</strong>}
        <span className={`badge ${status === 'application' ? 'app' : 'unv'}`}>{status === 'active' ? TYPE_LABEL[offer.type] : STATUS_LABEL[status]}</span>
      </p>
      {offer.summary && <p style={{ margin: '0 0 14px' }}>{offer.summary}</p>}
      <dl className="dl">
        {offer.duration && <div><dt>Duration</dt><dd>{offer.duration}</dd></div>}
        {offer.limits && <div><dt>Limits</dt><dd>{offer.limits}</dd></div>}
        <div><dt>Who qualifies</dt><dd>{offer.audience ?? 'Not stated by the provider'}</dd></div>
        {offer.geography && <div><dt>Where</dt><dd>{offer.geography}</dd></div>}
        <div><dt>Payment method</dt><dd>{CARD_LABEL[offer.card]}</dd></div>
        <div><dt>Deadline</dt><dd>{deadlineText(offer, now)}</dd></div>
        {offer.lastChecked && <div><dt>Last checked</dt><dd className="mono">{formatDate(offer.lastChecked)}</dd></div>}
      </dl>
      {offer.renewal && <div className="warnbox"><strong>What happens after: </strong>{offer.renewal}</div>}
      {status === 'application' && <div className="warnbox">This is an application. The provider decides who is accepted; applying does not guarantee access.</div>}
      {ACTIVE_SOCIAL.mode === 'community' && open && (
        <>
          <h3 className="panel-h">Optional: support WhaleTwits</h3>
          <CommunitySteps visited={visited} onVisit={onVisit} />
        </>
      )}
    </Dialog>
  );
}
