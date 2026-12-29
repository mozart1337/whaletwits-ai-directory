import { communitySteps, type StepId } from '../lib/community';
import { ArrowOut } from './icons';

/** Optional support steps. Each opens only when clicked. Opening a link is recorded locally and verifies nothing. */
export function CommunitySteps({ visited, onVisit }: { visited: StepId[]; onVisit: (id: StepId) => void }) {
  const steps = communitySteps();
  return (
    <>
      <ol className="steps" aria-label="Optional ways to support WhaleTwits">
        {steps.map((s, i) => {
          const done = visited.includes(s.id);
          return (
            <li key={s.id} className={done ? 'done' : undefined}>
              <span className="num mono" aria-hidden="true">{done ? '✓' : i + 1}</span>
              <span>{s.label}{s.id === 'post' ? ' (a like is welcome, never required)' : ''}</span>
              <a className="btn-line" href={s.url} target="_blank" rel="noopener noreferrer" onClick={() => onVisit(s.id)}>
                {done ? 'Opened' : 'Open'}<span className="sr-only"> (opens in a new tab)</span><ArrowOut />
              </a>
            </li>
          );
        })}
      </ol>
      <p className="fineprint">Opening a link only marks it here, in this browser. WhaleTwits cannot see whether you followed, joined or liked, and every offer stays available either way.</p>
    </>
  );
}
