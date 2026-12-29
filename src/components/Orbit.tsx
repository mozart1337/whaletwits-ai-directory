import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import type { Offer } from '../data/types';
import { Logo } from './Logo';

const PERIOD_S = 72;        // one slow revolution
const TILE = 64;            // tile box (px) before depth scaling
const CAPTION = 18;         // caption height below the box
const KEEP_OUT = 14;        // clear margin around the hero copy (px)

/** Short brand captions for the orbit; falls back to the provider name. */
const CAPTIONS: Record<string, string> = {
  claude: 'Claude', githubcopilot: 'Copilot', googlegemini: 'Gemini', googlecloud: 'Google Cloud', elevenlabs: 'ElevenLabs',
  figma: 'Figma', firecrawl: 'Firecrawl', deepgram: 'Deepgram', bolt: 'Bolt', openai: 'ChatGPT', kiro: 'Kiro', azure: 'Azure',
  v0: 'v0', suno: 'Suno', huggingface: 'Hugging Face', notion: 'Notion', exa: 'Exa', modal: 'Modal',
};
export const orbitCaption = (o: Offer) => CAPTIONS[o.logo] ?? o.provider;

export function usePrefersReducedMotion() {
  const [r, setR] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (typeof matchMedia === 'undefined') return;
    const m = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setR(m.matches); m.addEventListener('change', on); return () => m.removeEventListener('change', on);
  }, []);
  return r;
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Provider tiles travel on a shallow ellipse around the outer edges of the hero. The far (upper) side is smaller
 * and fainter. Any tile that would touch the hero copy fades to zero, so the headline always stays clear.
 * Silent, no intro. Pauses on hover/focus and via the control; static under reduced motion.
 */
export function Orbit({ offers, onOpen, copyRef, paused }: { offers: Offer[]; onOpen: (id: string) => void; copyRef: RefObject<HTMLElement | null>; paused: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();
  const hover = useRef(false);
  const focus = useRef(false);
  const phase = useRef(-Math.PI / 2 + Math.PI / offers.length);
  const seek = useRef<number | null>(null);
  const shown = useRef<number[]>([]);
  const [active, setActive] = useState(0);
  const geo = useRef({ w: 0, h: 0, cx: 0, cy: 0, rx: 0, ry: 0, ex: { l: 0, t: 0, r: 0, b: 0 } });

  /** Position, scale and whether a tile at angle a would be clear of the hero copy and inside the stage. */
  const pose = (a: number) => {
    const g = geo.current;
    const depth = (Math.sin(a) + 1) / 2;                 // 0 far (top) … 1 near (bottom)
    const sc = 0.78 + depth * 0.22;
    const x = g.cx + Math.cos(a) * g.rx, y = g.cy + Math.sin(a) * g.ry;
    const half = (TILE * sc) / 2;
    const box = { l: x - half - 8, r: x + half + 8, t: y - half, b: y + half + CAPTION * sc };
    const hitsCopy = box.r > g.ex.l && box.l < g.ex.r && box.b > g.ex.t && box.t < g.ex.b;
    const outside = box.b > g.h || box.t < 0;
    return { x, y, sc, depth, clear: !hitsCopy && !outside };
  };

  useEffect(() => {
    const n = offers.length; const el = stage.current; if (!n || !el) return;
    let raf = 0, last = performance.now();

    const measure = () => {
      const s = el.getBoundingClientRect();
      const copy = copyRef.current;
      let l = s.width / 2, t = s.height, r = s.width / 2, b = s.height;
      if (copy) {
        // union of the copy's visible text blocks, relative to the stage
        Array.from(copy.children).forEach((c) => {
          if ((c as HTMLElement).getAttribute('aria-hidden') === 'true') return;
          const q = c.getBoundingClientRect(); if (!q.width) return;
          l = Math.min(l, q.left - s.left); r = Math.max(r, q.right - s.left);
          t = Math.min(t, q.top - s.top); b = Math.max(b, q.bottom - s.top);
        });
      }
      const ex = { l: l - KEEP_OUT, t: t - KEEP_OUT, r: r + KEEP_OUT, b: b + KEEP_OUT };
      const cx = s.width / 2;
      const cy = Math.max(TILE, (ex.t + ex.b) / 2 - (ex.b - ex.t) * 0.35);  // centred slightly above the copy's middle
      const rx = Math.min(s.width / 2 - TILE * 0.6, 660);
      const ry = Math.max(60, cy - TILE * 0.75);                           // the top pass stays under the header
      geo.current = { w: s.width, h: s.height, cx, cy, rx, ry, ex };
    };

    const place = (dt: number) => {
      tiles.current.forEach((t, i) => {
        if (!t) return;
        const a = phase.current + (i / n) * Math.PI * 2;
        const { x, y, sc, depth, clear } = pose(a);
        const target = clear ? 0.72 + depth * 0.28 : 0;
        const cur = shown.current[i] ?? target;
        const next = reduced || dt === 0 ? target : cur + (target - cur) * Math.min(1, dt * 9);
        shown.current[i] = next;
        t.style.transform = `translate(${(x - TILE / 2).toFixed(1)}px, ${(y - TILE / 2).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        t.style.opacity = next.toFixed(3);
        t.style.zIndex = String(1 + Math.round(depth * 10));
        const hidden = next < 0.35;
        t.style.pointerEvents = hidden ? 'none' : 'auto';
        t.dataset.hidden = hidden ? 'true' : 'false';
      });
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (seek.current != null) {
        const d = wrapAngle(seek.current - phase.current);
        if (reduced || Math.abs(d) < 0.002) { phase.current += d; seek.current = null; }
        else phase.current += d * Math.min(1, dt * 8);
      } else if (!reduced && !paused && !hover.current && !focus.current) {
        phase.current += (dt / PERIOD_S) * Math.PI * 2;
      }
      place(dt);
      raf = requestAnimationFrame(tick);
    };

    measure(); place(0);
    raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(() => { measure(); place(0); });
    ro.observe(el); if (copyRef.current) ro.observe(copyRef.current);
    document.fonts?.ready.then(() => { measure(); place(0); });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [offers, reduced, paused, copyRef]);

  /** If tile i is faded out, rotate the ring by the smallest angle that puts it in a clear spot. */
  const reveal = (i: number) => {
    const a = phase.current + (i / offers.length) * Math.PI * 2;
    if (pose(a).clear) return;
    for (let k = 1; k <= 180; k++) {
      for (const d of [k, -k]) {
        const delta = (d / 180) * Math.PI;
        if (pose(a + delta).clear) { seek.current = phase.current + delta; return; }
      }
    }
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = offers.length; if (!n) return;
    let next = active;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (active + 1) % n;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    else return;
    e.preventDefault(); setActive(next); tiles.current[next]?.focus();
  };

  if (offers.length < 3) return null;

  return (
    <>
      <div className="orbit" ref={stage} role="toolbar" aria-label="Featured providers. Use the arrow keys to move between them and Enter to open one."
        onKeyDown={onKey}
        onMouseEnter={() => (hover.current = true)} onMouseLeave={() => (hover.current = false)}
        onFocus={() => (focus.current = true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) focus.current = false; }}>
        {offers.map((o, i) => (
          <button key={o.id} type="button" className="orbit-tile" ref={(el) => { tiles.current[i] = el; }} tabIndex={i === active ? 0 : -1}
            onClick={() => onOpen(o.id)} onFocus={() => { setActive(i); reveal(i); }} aria-label={`${o.name}: view details`}>
            <span className="orbit-box"><Logo logoKey={o.logo} provider={o.provider} size={34} /></span>
            <span className="orbit-cap">{orbitCaption(o)}</span>
          </button>
        ))}
      </div>
      <ul className="orbit-row" aria-label="Featured providers">
        {offers.map((o) => (
          <li key={o.id}>
            <button type="button" className="orbit-tile" onClick={() => onOpen(o.id)} aria-label={`${o.name}: view details`}>
              <span className="orbit-box"><Logo logoKey={o.logo} provider={o.provider} size={30} /></span>
              <span className="orbit-cap">{orbitCaption(o)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
