import { ACTIVE_SOCIAL } from '../config/social';
import { XIcon } from './icons';

export function Header() {
  return (
    <header className="hdr">
      <div className="wrap">
        <a className="brand" href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); history.replaceState(null, '', location.pathname + location.search); }}
          aria-label="WhaleTwits, back to top">
          <img src="brand/whaletwits-mark-88.webp" width={58} height={40} alt="" />
          <span>WhaleTwits</span>
        </a>
        <a className="xlink" href={ACTIVE_SOCIAL.profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`@${ACTIVE_SOCIAL.handle} on X (opens in a new tab)`}>
          <XIcon /><span className="handle">@{ACTIVE_SOCIAL.handle}</span>
        </a>
      </div>
    </header>
  );
}
