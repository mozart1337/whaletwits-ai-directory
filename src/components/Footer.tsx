import { ACTIVE_SOCIAL } from '../config/social';
import { SITE } from '../config/site';
import { formatDate } from '../lib/offers';
import { XIcon } from './icons';

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="row">
          <span>WhaleTwits AI Directory · by WhaleTwits</span>
          <a className="xlink" href={ACTIVE_SOCIAL.profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`@${ACTIVE_SOCIAL.handle} on X (opens in a new tab)`}>
            <XIcon /><span>@{ACTIVE_SOCIAL.handle}</span>
          </a>
        </div>
        <p>An independent directory, not affiliated with or endorsed by the providers listed. Logos belong to their owners and only identify each provider. Offers and terms change without notice: read the provider’s own terms before you sign up. Some free periods renew as paid plans unless you cancel.</p>
        <p className="mono">Last reviewed {formatDate(SITE.lastReviewed)} ({SITE.timezoneNote})</p>
      </div>
    </footer>
  );
}
