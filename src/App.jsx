import { lazy, Suspense, useEffect, useState } from 'react';
import Nav from './sections/Nav';
import Hero from './sections/Hero';
import Services from './sections/Services';
import Why from './sections/Why';
import FundedChallenge from './sections/FundedChallenge';
import QuantStory from './sections/QuantStory';
import { tradeLive } from './config';
import Footer from './sections/Footer';
import Legal, { legalDocs } from './sections/Legal';
import FloatingActions from './components/FloatingActions';
import Intro from './sections/Intro';
import { ConsentBanner } from './components/Consent';
import { initAnalytics } from './analytics';

initAnalytics();

// The lower half of the page (calculator, quiz, offices with their maps, the contact form) is fetched in the background
// once the first screen is up, so the first load on a slow phone carries only what it shows.
const loadLower = () => import('./sections/Lower');
const Lower = lazy(loadLower);

// #/terms, #/privacy and #/risk show a legal page; any other hash is a section of the home page.
function useLegalPage() {
  const read = () => window.location.hash.replace(/^#\//, '');
  const [page, setPage] = useState(read);
  useEffect(() => {
    const onChange = () => {
      const next = read();
      setPage(next);
      if (legalDocs[next]) window.scrollTo({ top: 0, behavior: 'instant' }); // instant: a smooth scroll can be cut short when the long home page swaps for the short legal one
      // Coming back from a legal page: the section only exists after this render, so scroll to it then.
      else requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    };
    // tapping the link to the legal page you're already on changes nothing in the address, so no hashchange: go to its top
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#/"]');
      if (a && a.getAttribute('href') === window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onChange);
    document.addEventListener('click', onClick);
    return () => { window.removeEventListener('hashchange', onChange); document.removeEventListener('click', onClick); };
  }, []);
  return legalDocs[page] ? page : null;
}

export default function App() {
  const legal = useLegalPage();
  // the glass key greets each new session; a link to a section or a legal page goes straight in
  const [entered, setEntered] = useState(() => !!sessionStorage.getItem('exitEntered') || window.location.hash.length > 2);
  const [intro, setIntro] = useState(!entered);
  // fetch the lower half once the opening sequence has played (about 9s), or straight away if the visitor touches,
  // scrolls or taps first, or arrived on a link to a section
  useEffect(() => {
    if (window.location.hash.length > 2) { loadLower(); return; }
    const evs = ['pointerdown', 'scroll', 'keydown'];
    const go = () => { clearTimeout(t); evs.forEach((e) => removeEventListener(e, go)); loadLower(); };
    const t = setTimeout(go, 9000);
    evs.forEach((e) => addEventListener(e, go, { once: true, passive: true }));
    return () => { clearTimeout(t); evs.forEach((e) => removeEventListener(e, go)); };
  }, []);
  const enter = () => { sessionStorage.setItem('exitEntered', '1'); setEntered(true); };
  // the page mounts underneath at the press, so the hero's own opening plays as the curtain lifts
  return (
    <>
      {intro && <Intro onEnter={enter} onGone={() => setIntro(false)} />}
      {entered && <>
      <Nav />
      {legal ? <Legal doc={legal} /> : (
        <main>
          <Hero />
          {tradeLive && <FundedChallenge />}
          <QuantStory />
          <Services />
          <Why />
          {/* holds the space while it loads, so the page doesn't jump */}
          <Suspense fallback={<div style={{ minHeight: '300vh' }} />}><Lower /></Suspense>
        </main>
      )}
      <Footer />
      <FloatingActions />
      <ConsentBanner />
      </>}
    </>
  );
}
