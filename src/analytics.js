// Google Analytics 4, on by default; Turn off stops it and deletes its cookies. Landing page only, never the portal.
// Same GA property and web stream as Exit Trade (trade.exitstocks.com); reports split by hostname.
import { gaMeasurementId as ID } from './config';

const COOKIE = 'exit_analytics';
const MAX_AGE = 60 * 60 * 24 * 365;
export const analyticsEnabled = () => /^G-[A-Z0-9]+$/.test(ID ?? '');

export function getConsent() {
  const m = document.cookie.match(/(?:^|;\s*)exit_analytics=(granted|denied)(?:;|$)/);
  return m ? m[1] : null;
}

/** On unless the visitor chose Turn off. */
export const analyticsOn = () => getConsent() !== 'denied';

let loaded = false;
function load() {
  if (loaded || !analyticsEnabled()) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object itself, not an array.
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  // Page views (load + hash changes) come from the stream's enhanced measurement.
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
  document.head.appendChild(s);
}

export function setConsent(c) {
  document.cookie = `${COOKIE}=${c}; path=/; max-age=${MAX_AGE}; samesite=lax`;
  // GA's own opt-out switch: also stops its automatic events once gtag is loaded.
  if (analyticsEnabled()) window[`ga-disable-${ID}`] = c === 'denied';
  if (c === 'granted') load();
  else {
    // Turned off: drop GA's cookies on this host and its parents.
    for (const name of document.cookie.split(';').map((x) => x.split('=')[0].trim())) {
      if (name !== '_ga' && !name.startsWith('_ga_')) continue;
      const parts = location.hostname.split('.');
      for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; path=/; max-age=0; domain=.${parts.slice(i).join('.')}`;
      document.cookie = `${name}=; path=/; max-age=0`;
    }
  }
  window.dispatchEvent(new Event('exit:consent'));
}

/** Boot: start GA unless turned off. */
export function initAnalytics() {
  if (analyticsOn()) load();
}
