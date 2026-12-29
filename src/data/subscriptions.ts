import type { Subscription } from './types';

/**
 * Calculator chips: US list prices when billed monthly, in integer cents. Editable estimates.
 * Each price was read on the provider's own pricing page on lastChecked.
 */
const C = '2026-12-29';
export const SUBSCRIPTIONS: Subscription[] = [
  { id: 'chatgpt-plus', name: 'ChatGPT Plus', provider: 'OpenAI', monthly: { cents: 2000, currency: 'USD' }, verified: true, evidenceUrl: 'https://chatgpt.com/pricing', lastChecked: C, note: 'Plus "$20 / month".' },
  { id: 'claude-pro', name: 'Claude Pro', provider: 'Anthropic', monthly: { cents: 2000, currency: 'USD' }, verified: true, evidenceUrl: 'https://claude.com/pricing', lastChecked: C, note: '"$20 if billed monthly".' },
  { id: 'google-ai-pro', name: 'Google AI Pro', provider: 'Google', monthly: { cents: 1999, currency: 'USD' }, verified: true, evidenceUrl: 'https://gemini.google/subscriptions/', lastChecked: C, note: '"$19.99 per month" (United States).' },
  { id: 'grok-premium', name: 'Grok Premium', provider: 'xAI', monthly: { cents: 3000, currency: 'USD' }, verified: true, evidenceUrl: 'https://grok.com/product/grok', lastChecked: C, note: 'Premium "$30 /month" (X subscription lineup).' },
  { id: 'copilot-pro', name: 'Copilot Pro', provider: 'GitHub', monthly: { cents: 1000, currency: 'USD' }, verified: true, evidenceUrl: 'https://github.com/features/copilot/plans', lastChecked: C, note: '"$10USD per user / month".' },
  { id: 'elevenlabs-creator', name: 'ElevenLabs Creator', provider: 'ElevenLabs', monthly: { cents: 2200, currency: 'USD' }, verified: true, evidenceUrl: 'https://elevenlabs.io/pricing', lastChecked: C, note: '"$11 first month, Then $22 per month": the regular price is used.' },
  { id: 'runway-standard', name: 'Runway Standard', provider: 'Runway', monthly: { cents: 1500, currency: 'USD' }, verified: true, evidenceUrl: 'https://runway.com/pricing', lastChecked: C, note: '"$15" monthly ($12 billed yearly).' },
  { id: 'v0-plus', name: 'v0 Plus', provider: 'Vercel', monthly: { cents: 3000, currency: 'USD' }, verified: true, evidenceUrl: 'https://v0.app/pricing', lastChecked: C, note: 'Plus "$30 /user/month".' },
  { id: 'suno-pro', name: 'Suno Pro', provider: 'Suno', monthly: { cents: 1000, currency: 'USD' }, verified: true, evidenceUrl: 'https://suno.com/pricing', lastChecked: C, note: 'Pro "$10" monthly ($8 billed yearly).' },
];

export const DEFAULT_SELECTED = ['chatgpt-plus', 'claude-pro'];
