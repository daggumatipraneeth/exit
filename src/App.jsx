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
      if (legalDocs[next]) window.scrollTo(0, 0);
      // Coming back from a legal page: the section only exists after this render, so scroll to it then.
      else requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return legalDocs[page] ? page : null;
}

export default function App() {
  const legal = useLegalPage();
  // start fetching the lower half as soon as the page has loaded, before anyone scrolls to it
  useEffect(() => {
    const go = () => setTimeout(loadLower, 300);
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }, []);
  return (
    <>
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
    </>
  );
}
