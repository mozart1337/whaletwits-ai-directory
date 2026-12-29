import { useCallback, useState } from 'react';
import { ACTIVE_SOCIAL } from '../config/social';

export type StepId = 'follow' | 'telegram' | 'post';
export interface Step { id: StepId; label: string; url: string }

/** Steps that exist with the current settings. Missing destinations are hidden, never guessed. */
export function communitySteps(s = ACTIVE_SOCIAL): Step[] {
  const steps: Step[] = [{ id: 'follow', label: `Follow ${s.handle} on X`, url: s.profileUrl }];
  if (s.telegramUrl) steps.push({ id: 'telegram', label: 'Join Telegram', url: s.telegramUrl });
  if (s.featuredPostUrl) steps.push({ id: 'post', label: 'View the post on X', url: s.featuredPostUrl });
  return steps;
}

const KEY = 'wt-dir-visited';
function read(): StepId[] { try { return JSON.parse(sessionStorage.getItem(KEY) ?? '[]'); } catch { return []; } }

/** Local progress = which links this visitor opened in this tab session. It proves nothing and gates nothing. */
export function useVisited() {
  const [visited, setVisited] = useState<StepId[]>(read);
  const mark = useCallback((id: StepId) => {
    setVisited((v) => { const n = v.includes(id) ? v : [...v, id]; try { sessionStorage.setItem(KEY, JSON.stringify(n)); } catch { /* storage off */ } return n; });
  }, []);
  return { visited, mark };
}
