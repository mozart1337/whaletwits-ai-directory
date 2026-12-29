import { SECTIONS } from '../data/sections';
import type { Offer } from '../data/types';
import { bySection, isCounted } from '../lib/offers';
import { ACTIVE_SOCIAL } from '../config/social';
import type { StepId } from '../lib/community';
import { Dialog } from './Dialog';
import { CommunitySteps } from './CommunitySteps';

/** Directory-level panel from the floating bar: access settings + category shortcuts. Opens no external tab by itself. */
export function DirectoryPanel({ offers, now, onClose, onJump, visited, onVisit }: {
  offers: Offer[]; now: number; onClose: () => void; onJump: (sectionId: string) => void; visited: StepId[]; onVisit: (id: StepId) => void;
}) {
  const community = ACTIVE_SOCIAL.mode === 'community';
  return (
    <Dialog labelId="dir-h" onClose={onClose}>
      <h2 id="dir-h">The directory</h2>
      <p className="provider">
        {community
          ? 'Every offer opens directly. If you like what WhaleTwits does, these steps are a voluntary way to say so.'
          : 'Direct access: each offer’s official page opens from its own dialog. No sign-up, no email.'}
      </p>
      {community && (
        <>
          <h3 className="panel-h">Optional: support WhaleTwits</h3>
          <CommunitySteps visited={visited} onVisit={onVisit} />
        </>
      )}
      <h3 className="panel-h">{community ? 'Continue directly to a category' : 'Jump to a category'}</h3>
      <ul className="cat-list">
        {SECTIONS.map((s, i) => {
          const n = bySection(offers, s.id).filter((o) => isCounted(o, now)).length;
          return (
            <li key={s.id}>
              <button type="button" data-autofocus={i === 0 ? '' : undefined} onClick={() => onJump(s.id)}>
                <span>{s.title}</span><span className="mono" aria-label={`${n} confirmed`}>{n}</span>
              </button>
            </li>
          );
        })}
        <li><button type="button" onClick={() => onJump('calculator')}><span>Your annual AI bill</span><span aria-hidden="true">→</span></button></li>
      </ul>
    </Dialog>
  );
}
