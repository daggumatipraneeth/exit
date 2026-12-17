// Shared pacing for the canvas animations. Both are slow drifts, so they never need more than 60 frames a second,
// and on a device where a frame takes too long to draw they drop to 30 and leave the phone room to scroll smoothly.
export const pixelRatio = (w) => Math.min(w < 900 ? 1.5 : 2, window.devicePixelRatio || 1);

export function pacer() {
  let cost = 0, slow = false;
  return {
    // is it time to draw again?
    due: (now, last) => !last || now - last >= (slow ? 31 : 15),
    // how long the last draw took, in ms; averaged so one slow frame doesn't flip it
    took(ms) {
      cost = cost * 0.9 + ms * 0.1;
      slow = cost > 6 ? true : cost < 3 ? false : slow;
    },
  };
}
