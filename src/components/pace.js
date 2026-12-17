// Shared pacing for the canvas animations. Both are slow drifts, so they never need more than 60 frames a second.
// On a device where a frame takes too long to draw they drop to 30, and while the page is being scrolled they drop
// to about 20, so the phone's time goes to the scroll itself.
export const pixelRatio = (w) => Math.min(w < 900 ? 1.5 : 2, window.devicePixelRatio || 1);

let scrollAt = -1e9;
if (typeof window !== 'undefined') window.addEventListener('scroll', () => { scrollAt = performance.now(); }, { passive: true });

// phones with few cores or little memory start at 30 instead of finding out the hard way; they can still climb to 60
const weak = typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4);

export function pacer() {
  let cost = weak ? 6 : 0, slow = weak;
  return {
    // is it time to draw again?
    due: (now, last) => !last || now - last >= (now - scrollAt < 200 ? 48 : slow ? 31 : 15),
    // how long the last draw took, in ms; averaged so one slow frame doesn't flip it
    took(ms) {
      cost = cost * 0.9 + ms * 0.1;
      slow = cost > 6 ? true : cost < 3 ? false : slow;
    },
  };
}
