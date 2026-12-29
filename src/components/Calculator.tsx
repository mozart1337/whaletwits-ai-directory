import { useMemo, useState } from 'react';
import { SUBSCRIPTIONS, DEFAULT_SELECTED } from '../data/subscriptions';
import { annualCents, formatCents, formatPrice, formatWholeDollars, sumCents } from '../lib/money';
import { centsToInput, parseDollarsToCents } from '../lib/parse';
import { shareText, shareUrl } from '../lib/share';
import { ACTIVE_SOCIAL } from '../config/social';
import { SITE } from '../config/site';
import { ArrowOut } from './icons';

export function Calculator() {
  const [selected, setSelected] = useState<string[]>(DEFAULT_SELECTED);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<'idle' | 'ok' | 'manual'>('idle');

  const priceOf = (id: string) => {
    const base = SUBSCRIPTIONS.find((s) => s.id === id)!.monthly.cents;
    const o = overrides[id];
    if (o === undefined) return base;
    return parseDollarsToCents(o) ?? base;
  };
  const monthly = useMemo(() => sumCents(selected.map(priceOf)), [selected, overrides]); // eslint-disable-line react-hooks/exhaustive-deps
  const annual = annualCents(monthly);
  const text = shareText(annual, ACTIVE_SOCIAL.handle);
  const intent = shareUrl(annual, ACTIVE_SOCIAL.handle, SITE.canonicalUrl);

  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied('ok'); } catch { setCopied('manual'); }
  };

  return (
    <section className="panel" aria-labelledby="calc-h" id="calculator">
      <h2 id="calc-h">Your annual AI bill</h2>
      <p className="lede">Pick what you pay for. Prices are editable estimates based on US monthly list prices before tax.</p>
      <div className="chips" role="group" aria-label="Subscriptions">
        {SUBSCRIPTIONS.map((s) => {
          const on = selected.includes(s.id);
          return (
            <button key={s.id} type="button" className="chip" aria-pressed={on} onClick={() => toggle(s.id)} data-sub={s.id}>
              <span className="tick" aria-hidden="true">{on ? '✓' : ''}</span>
              {s.name} <span className="p">{formatPrice(priceOf(s.id))}/mo</span>
            </button>
          );
        })}
      </div>
      {selected.length > 0 && (
        <ul className="edit-list" aria-label="Adjust monthly prices">
          {selected.map((id) => {
            const s = SUBSCRIPTIONS.find((x) => x.id === id)!;
            const val = overrides[id] ?? centsToInput(s.monthly.cents);
            const bad = parseDollarsToCents(val) === null;
            return (
              <li key={id}>
                <label htmlFor={`p-${id}`}>{s.name}, per month</label>
                <span className="money-input"><span aria-hidden="true">$</span>
                  <input id={`p-${id}`} inputMode="decimal" value={val} aria-invalid={bad || undefined}
                    onChange={(e) => setOverrides((o) => ({ ...o, [id]: e.target.value }))} />
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <div className="total" aria-live="polite">
        <span className="lbl">Estimated per year</span>
        <span className="big" data-total>{formatWholeDollars(annual)}</span>
        <span className="math">{formatCents(monthly)} a month × 12 = {formatCents(annual)}</span>
      </div>
      <p className="fineprint">This is what these subscriptions would cost, not a saving. Free plans in this directory have their own limits.</p>
      <div className="calc-actions">
        <a className="btn-strong" href={intent} target="_blank" rel="noopener noreferrer" data-share>
          Share my AI bill on X<span className="sr-only"> (opens a draft in a new tab; nothing is posted for you)</span><ArrowOut />
        </a>
        <button type="button" className="btn-line" onClick={copy}>{copied === 'ok' ? 'Copied' : 'Copy text'}</button>
        {selected.length > 0 && <button type="button" className="btn-line" onClick={() => setSelected([])}>Clear</button>}
      </div>
      {copied === 'manual' && (
        <textarea className="copybox" readOnly value={text} aria-label="Share text to copy" onFocus={(e) => e.currentTarget.select()} />
      )}
      <p className="fineprint">The draft shows only your total and a WhaleTwits mention. It never includes the services you picked, and you decide whether to post it.</p>
    </section>
  );
}
