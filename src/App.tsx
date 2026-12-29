import { useEffect, useMemo, useState } from 'react';
import { OFFERS } from './data/catalog';
import { SECTIONS } from './data/sections';
import type { Offer } from './data/types';
import { countedOffers, effectiveStatus } from './lib/offers';
import { ACTIVE_SOCIAL } from './config/social';
import { useVisited } from './lib/community';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SectionBlock } from './components/SectionBlock';
import { OfferDialog } from './components/OfferDialog';
import { Calculator } from './components/Calculator';
import { ExpiredPanel } from './components/ExpiredPanel';
import { FloatingBar } from './components/FloatingBar';
import { DirectoryPanel } from './components/DirectoryPanel';
import { Footer } from './components/Footer';

const BAR_KEY = 'wt-dir-bar-hidden';

export function App({ offers = OFFERS, now: nowProp }: { offers?: Offer[]; now?: number }) {
  const [now] = useState(() => nowProp ?? Date.now());
  const counted = useMemo(() => countedOffers(offers, now), [offers, now]);
  const review = offers.filter((o) => o.status === 'unverified').length;
  const changed = offers.filter((o) => { const s = effectiveStatus(o, now); return s === 'expired' || s === 'paused'; });

  const [openId, setOpenId] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [barHidden, setBarHidden] = useState(() => { try { return sessionStorage.getItem(BAR_KEY) === '1'; } catch { return false; } });
  const { visited, mark } = useVisited();
  const openOffer = openId ? offers.find((o) => o.id === openId) ?? null : null;
  const dialogOpen = Boolean(openOffer) || panel;
  // The bar appears once the visitor starts scrolling, so it never covers the first row of offers.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 240);
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on);
  }, []);
  const barVisible = !barHidden && !dialogOpen && scrolled;

  useEffect(() => { document.body.classList.toggle('has-bar', !barHidden); }, [barHidden]);

  // Subtle staggered entry. Content is visible without JS; html.anim is only set once observers exist.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
    const els = document.querySelectorAll('.reveal');
    document.documentElement.classList.add('anim');
    els.forEach((el) => io.observe(el));
    const failsafe = setTimeout(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in')), 2500);
    return () => { io.disconnect(); clearTimeout(failsafe); };
  }, []);

  const dismissBar = () => { setBarHidden(true); try { sessionStorage.setItem(BAR_KEY, '1'); } catch { /* storage off */ } };
  const jump = (id: string) => {
    setPanel(false);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      const h = el.querySelector<HTMLElement>('h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }));
  };

  return (
    <>
      <a className="skip" href="#featured">Skip to offers</a>
      <Header />
      <main id="top">
        <Hero counted={counted} reviewCount={review} onOpen={setOpenId} />
        <div className="wrap">
          {SECTIONS.map((s) => <SectionBlock key={s.id} section={s} offers={offers} now={now} onGet={setOpenId} />)}
          <div className="tools">
            <Calculator />
            <ExpiredPanel items={changed} />
          </div>
        </div>
      </main>
      <Footer />
      {barVisible && <FloatingBar count={counted.length} mode={ACTIVE_SOCIAL.mode} onOpen={() => setPanel(true)} onDismiss={dismissBar} />}
      {openOffer && <OfferDialog offer={openOffer} now={now} onClose={() => setOpenId(null)} visited={visited} onVisit={mark} />}
      {panel && <DirectoryPanel offers={offers} now={now} onClose={() => setPanel(false)} onJump={jump} visited={visited} onVisit={mark} />}
    </>
  );
}
