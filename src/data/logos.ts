import { LOGO_FILES } from './logos.generated';

/** Text fallbacks for providers without a local permitted mark: initials on a neutral tile + the name in text. */
const FALLBACK: Record<string, { initials: string; label: string }> = {
  openai: { initials: 'OA', label: 'OpenAI' },
  kiro: { initials: 'K', label: 'Kiro' },
  granola: { initials: 'G', label: 'Granola' },
  lovable: { initials: 'L', label: 'Lovable' },
  runway: { initials: 'R', label: 'Runway' },
  heygen: { initials: 'H', label: 'HeyGen' },
  grok: { initials: 'G', label: 'Grok' },
  kilocode: { initials: 'K', label: 'Kilo Code' },
  cartesia: { initials: 'C', label: 'Cartesia' },
  azure: { initials: 'Az', label: 'Microsoft Azure' },
  exa: { initials: 'E', label: 'Exa' },
  e2b: { initials: 'E2B', label: 'E2B' },
  assemblyai: { initials: 'A', label: 'AssemblyAI' },
  groq: { initials: 'G', label: 'Groq' },
  zai: { initials: 'Z', label: 'Z.ai' },
  voyage: { initials: 'V', label: 'Voyage AI' },
  jina: { initials: 'J', label: 'Jina AI' },
  tavily: { initials: 'T', label: 'Tavily' },
  firecrawl: { initials: 'F', label: 'Firecrawl' },
  cohere: { initials: 'C', label: 'Cohere' },
  cerebras: { initials: 'C', label: 'Cerebras' },
  aws: { initials: 'AWS', label: 'Amazon Web Services' },
};

export type LogoInfo = { kind: 'file'; src: string; title: string } | { kind: 'initials'; initials: string; title: string };

export function logoFor(key: string, provider: string): LogoInfo {
  const f = LOGO_FILES[key];
  if (f) return { kind: 'file', src: f.file, title: f.title };
  const fb = FALLBACK[key];
  return { kind: 'initials', initials: fb?.initials ?? provider.slice(0, 1).toUpperCase(), title: fb?.label ?? provider };
}

export function hasLogoKey(key: string): boolean { return key in LOGO_FILES || key in FALLBACK; }
