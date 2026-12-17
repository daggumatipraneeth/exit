// Shared pacing for the canvas animations. Both are slow drifts, so they never need more than 30 frames a second.

let scrollAt = -1e9;
if (typeof window !== 'undefined') window.addEventListener('scroll', () => { scrollAt = performance.now(); }, { passive: true });

// Every device: the canvases draw at a modest pixel density (soft shapes don't need more), 30 frames a second at
// most, 20 while the page is being scrolled or when a frame is slow to draw.
export const pixelRatio = (w) => Math.min(w < 900 ? 1.25 : 1.5, window.devicePixelRatio || 1);

export function pacer() {
  let cost = 0, slow = false;
  return {
    // how long to wait between draws right now
    gap: (now) => (now - scrollAt < 200 || slow ? 48 : 31),
    // how long the last draw took, in ms; averaged so one slow frame doesn't flip it
    took(ms) {
      cost = cost * 0.9 + ms * 0.1;
      slow = cost > 10 ? true : cost < 5 ? false : slow;
    },
  };
}

// Runs draw(now) at the pacer's rate while s.seen is true. Between draws it sleeps on a timer instead of asking the
// browser for every frame, and off screen it stops entirely; s.wake() starts it again. Returns a stop function.
// One animation at a time: while something holds the stage (the headline's fade and unscramble), the canvases wait
// without drawing, then start where they left off once it's released.
let holds = 0;
const waiting = new Set();
export function hold() {
  holds++;
  let on = true;
  return () => { if (!on) return; on = false; if (--holds === 0) { waiting.forEach((w) => w()); waiting.clear(); } };
}

export function runLoop(s, draw) {
  const pace = pacer();
  let raf = 0, timer = 0, drew = 0;
  const frame = (now) => {
    raf = 0;
    if (!s.seen) { s.last = 0; drew = 0; return; }
    if (holds) { s.last = 0; drew = 0; waiting.add(s.wake); return; }
    // the timer can wake us a frame early; if so, wait for the next screen refresh
    if (drew && now - drew < pace.gap(now) - 4) { raf = requestAnimationFrame(frame); return; }
    drew = now;
    const t0 = performance.now();
    draw(now);
    const end = performance.now();
    pace.took(end - t0);
    // wake a few ms early so the next draw lands on the screen's next refresh
    const wait = pace.gap(end) - (end - now) - 10;
    if (wait > 2) timer = setTimeout(() => { timer = 0; raf = requestAnimationFrame(frame); }, wait);
    else raf = requestAnimationFrame(frame);
  };
  s.wake = () => { if (!raf && !timer) raf = requestAnimationFrame(frame); };
  s.wake();
  return () => { cancelAnimationFrame(raf); clearTimeout(timer); raf = timer = 0; waiting.delete(s.wake); s.wake = null; };
}
