import type { Section } from './types';

/** Display order is the array order. `initial` = confirmed items shown before "Show N more". */
export const SECTIONS: Section[] = [
  { id: 'featured', title: 'Featured', initial: null, layout: 'featured', blurb: 'Programs with the largest confirmed value, including application-based ones.' },
  { id: 'free', title: 'Free to use', initial: 6, layout: 'cards', blurb: 'Free plans you can start with today.' },
  { id: 'coding', title: 'Coding, audio & notes', initial: 6, layout: 'cards', blurb: 'Free plans and trials for builders, voice and meeting notes.' },
  { id: 'education', title: 'Education benefits', initial: null, layout: 'rows', blurb: 'For verified students and educators.' },
  { id: 'api', title: 'API credits', initial: 6, layout: 'rows', blurb: 'Free tiers and credits for developers.' },
  { id: 'startup', title: 'Startup programs', initial: null, layout: 'rows', blurb: 'Application-based credits for early-stage companies.' },
];
