import { useEffect } from 'react';
import SipCalculator from './SipCalculator';
import RiskQuiz from './RiskQuiz';
import Offices from './Offices';
import Contact from './Contact';

// The lower half of the home page, loaded on its own (see App). A link like exitstocks.com/#contact arrives before
// these sections exist, so once they're in, go to the section the link asked for.
export default function Lower() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id && !id.startsWith('/')) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);
  return (
    <>
      <SipCalculator />
      <RiskQuiz />
      <Offices />
      <Contact />
    </>
  );
}
