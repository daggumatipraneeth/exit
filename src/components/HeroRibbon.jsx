import { useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useReducedMotion } from 'framer-motion';
import { pacer, pixelRatio } from './pace';

// The first-screen object: a price line turned into a ribbon of fine threads, emerald where it starts and gold
// where it climbs, twisting slowly as it rises to the upper right like the arrow in Exit's logo.
// The model's picks are gold beads riding the ribbon. `mode` (a ref) says what it shows:
//   'cloud'  the ribbon draws itself in from the left
//   'picks'  the beads light up
//   'trade'  same as picks (the hero lays a funded card over it)
//   'invest' the ribbon wraps into a ring and the beads spread round it: a portfolio
const THREADS = 30, SEG = 150, BEADS = 18;
const emerald = [11, 122, 83], goldC = [184, 145, 63], navyC = [18, 40, 74];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// the market's path: a climb with real-looking pullbacks
const pricePath = (u, t) => {
  const x = lerp(-1.7, 1.7, u);
  const y = -0.85 + 1.55 * u ** 1.35 + 0.16 * Math.sin(u * 13 + 0.6) * (1 - u * 0.5) + 0.07 * Math.sin(u * 31 + t * 0.6);
  const z = 0.45 * Math.sin(u * 5.2 + t * 0.25);
  return [x, y, z];
};
// the portfolio: a ring, tipped toward the viewer
const ringPath = (u, t) => {
  const a = u * Math.PI * 2 + t * 0.18, r = 1.05;
  return [Math.cos(a) * r, Math.sin(a) * r * 0.42, Math.sin(a) * r * 0.9];
};

function sprite(stops, glow) {
  const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
  const x = c.getContext('2d');
  const g = glow ? x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2) : x.createRadialGradient(s * 0.36, s * 0.3, s * 0.02, s / 2, s / 2, s / 2);
  (glow ? [[0, glow], [1, 'rgba(231,201,127,0)']] : stops).forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g;
  if (glow) x.fillRect(0, 0, s, s); else { x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 0.5, 0, Math.PI * 2); x.fill(); }
  return c;
}

export default function HeroRibbon({ mode, cyAt = 0.6, scale = 1 }) {
  const wrap = useRef(null), canvas = useRef(null);
  const st = useRef({ t: 0, last: 0, seen: true, mx: 0, my: 0, k: { pick: 0, ring: 0 } });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const reduce = useReducedMotion();
  const sp = useMemo(() => ({ gold: sprite([[0, '#FFF7E0'], [0.35, '#E6C77E'], [1, '#8A6A22']]), halo: sprite(null, 'rgba(231,201,127,.65)') }), []);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrap.current);
    const io = new IntersectionObserver(([e]) => { st.current.seen = e.isIntersecting; });
    io.observe(wrap.current);
    const mv = (e) => { st.current.mx = e.clientX / window.innerWidth - 0.5; st.current.my = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener('pointermove', mv);
    return () => { ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', mv); };
  }, []);

  useEffect(() => {
    if (!size.w) return;
    const c = canvas.current, x = c.getContext('2d'), s = st.current;
    const dpr = pixelRatio(size.w);
    c.width = Math.round(size.w * dpr); c.height = Math.round(size.h * dpr);
    const narrow = size.w < 900; // phones and portrait tablets: the ribbon is centred in the space under the text
    const cx = size.w / 2, cy = size.h * (narrow ? 0.5 : cyAt), R = (narrow ? Math.min(size.w * 0.34, size.h * 0.6) : Math.min(size.w * 0.2, size.h * 0.3)) * scale, F = 5;

    // the parts that hardly change are drawn once into their own layers and copied in each frame
    const layer = (w, h) => { const l = document.createElement('canvas'); l.width = Math.round(w * dpr); l.height = Math.round(h * dpr); const lx = l.getContext('2d'); lx.scale(dpr, dpr); return [l, lx]; };
    const step = narrow ? 56 : 72;
    // the chart grid's rows and price labels: still
    const [rows, rx] = layer(size.w, size.h);
    rx.lineWidth = 1; rx.font = '500 10px Inter, sans-serif'; rx.textAlign = 'right';
    for (let gy = size.h - step * 0.6; gy > size.h * 0.28; gy -= step) {
      const a = 0.03 + 0.07 * (gy / size.h) ** 1.5;
      rx.strokeStyle = `rgba(18,40,74,${a})`;
      rx.beginPath(); rx.moveTo(0, gy); rx.lineTo(size.w, gy); rx.stroke();
      if (gy > size.h * 0.42 && gy < size.h * 0.74) {
        rx.fillStyle = `rgba(18,40,74,${a * 4})`;
        rx.fillText((24000 + Math.round((size.h - gy) / step) * 250).toLocaleString('en-IN'), size.w - 12, gy - 5);
      }
    }
    // its columns, one step wider than the screen so the drift can slide them left
    const [cols, colx] = layer(size.w + step, size.h);
    const vg = colx.createLinearGradient(0, size.h * 0.3, 0, size.h);
    vg.addColorStop(0, 'rgba(18,40,74,0)'); vg.addColorStop(1, 'rgba(18,40,74,.07)');
    colx.strokeStyle = vg; colx.lineWidth = 1; colx.beginPath();
    for (let gx = 0; gx < size.w + step; gx += step) { colx.moveTo(gx, size.h * 0.3); colx.lineTo(gx, size.h); }
    colx.stroke();
    // the ghost ribbons move very slowly, so they are redrawn ten times a second, not every frame
    const [ghosts, gx2] = layer(size.w, size.h);
    let ghostAt = -1e9;

    let raf;
    const pace = pacer();
    const draw = (now) => {
      const dt = Math.min(0.05, (now - (s.last || now)) / 1000); s.last = now;
      s.t += dt;
      const t = reduce ? 0 : s.t;
      const md = mode?.current ?? 'picks';
      const e = reduce ? 1 : 1 - Math.exp(-dt * 2.6);
      s.k.pick = lerp(s.k.pick, md === 'cloud' ? 0 : 1, e);
      s.k.ring = lerp(s.k.ring, md === 'invest' ? 1 : 0, e);
      const grow = reduce ? 1 : ease((s.t - 0.15) / 2);
      const ring = ease(s.k.ring), pick = s.k.pick;
      const yaw = Math.sin(t * 0.15) * 0.28 + s.mx * 0.5 - 0.15, pit = 0.22 + s.my * 0.25;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pit), spt = Math.sin(pit);
      const proj = ([px, py, pz]) => {
        const X = px * cyw + pz * syw, Z1 = -px * syw + pz * cyw;
        const Y = py * cp - Z1 * spt, Z = py * spt + Z1 * cp, k = F / (F + Z);
        return [cx + X * R * k, cy - Y * R * k, Z, k];
      };

      // the centre line and a frame that twists along it
      const path = (u) => { const a = pricePath(u, t), b = ringPath(u, t); return a.map((v, i) => lerp(v, b[i], ring)); };
      const P = Array.from({ length: SEG + 1 }, (_, i) => path(i / SEG));
      const frames = P.map((p, i) => {
        const u = i / SEG, T = norm(sub(P[Math.min(SEG, i + 1)], P[Math.max(0, i - 1)]));
        let N = norm(cross(T, [0, 0, 1])); if (!isFinite(N[0])) N = [0, 1, 0];
        const B = cross(T, N);
        const th = u * Math.PI * 1.6 + t * 0.35;
        const w = lerp(0.34, 0.22, ring) * (0.55 + 0.45 * Math.sin(Math.PI * clamp(u * 1.05)));
        const dir = [0, 1, 2].map((k) => (N[k] * Math.cos(th) + B[k] * Math.sin(th)) * w);
        return { u, p, dir };
      });

      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, size.w, size.h);
      x.lineCap = 'round';

      // the surface it moves on: a chart grid that drifts left like time passing, fainter toward the headline
      const drift = (t * 8) % step;
      x.drawImage(rows, 0, 0, size.w, size.h);
      x.drawImage(cols, -drift, 0, size.w + step, size.h);

      // ghost ribbons: other markets, edge to edge behind the main one
      if (now - ghostAt > 100) {
        ghostAt = now;
        gx2.clearRect(0, 0, size.w, size.h); gx2.lineWidth = 0.8;
        [[0.62, 0.18, 1.3, 'rgba(15,122,83,'], [0.5, -0.16, 2.1, 'rgba(184,145,63,'], [0.82, 0.1, 0.4, 'rgba(18,40,74,']].forEach(([base, amp, ph, col], gi) => {
          for (let j = 0; j < 9; j++) {
            const off = (j - 4) * (narrow ? 3 : 4.5);
            gx2.strokeStyle = `${col}${(0.1 - Math.abs(j - 4) * 0.018) * grow})`;
            gx2.beginPath();
            for (let i = 0; i <= 80; i++) {
              const u = i / 80, px = lerp(-20, size.w + 20, u);
              const py = size.h * (base - 0.18 * u * (gi === 1 ? 1 : 0.5)) + size.h * amp * 0.35 * Math.sin(u * 6 + ph + t * 0.12)
                + off * (1 + Math.sin(u * 4 + ph + j * 0.2 + t * 0.2));
              if (i) gx2.lineTo(px, py); else gx2.moveTo(px, py);
            }
            gx2.stroke();
          }
        });
      }
      x.drawImage(ghosts, 0, 0, size.w, size.h);

      const shown = Math.floor(SEG * grow);
      const spine = frames.slice(0, shown + 1).map((f) => proj(f.p));
      // one colour sweep across the screen, left to right, shared by every thread: one draw call per thread
      const x0 = cx - R * 1.9, x1 = cx + R * 1.9;
      const sweep = (a) => {
        const g = x.createLinearGradient(x0, 0, x1, 0);
        const c = (rgb, o) => `rgba(${rgb.join(',')},${a * o})`;
        if (ring > 0.5) { g.addColorStop(0, c(emerald, 1)); g.addColorStop(0.5, c(goldC, 1)); g.addColorStop(1, c(emerald, 1)); }
        else { g.addColorStop(0, c(navyC, 1)); g.addColorStop(0.55, c(emerald, 1)); g.addColorStop(1, c(goldC, 1)); }
        return g;
      };
      x.strokeStyle = sweep(1);
      x.lineWidth = 0.9;
      for (let j = 0; j < THREADS; j++) {
        const v = (j / (THREADS - 1)) * 2 - 1;
        x.globalAlpha = 0.34 * (1 - Math.abs(v) * 0.55);
        x.beginPath();
        // every other point is plenty for a thread this thin; the last point is always included
        for (let i = 0; i <= shown; i = i < shown && i + 2 > shown ? shown : i + 2) {
          const f = frames[i], [px, py] = proj([f.p[0] + f.dir[0] * v, f.p[1] + f.dir[1] * v, f.p[2] + f.dir[2] * v]);
          if (i) x.lineTo(px, py); else x.moveTo(px, py);
        }
        x.stroke();
      }
      x.globalAlpha = 0.85;
      // a brighter spine down the middle
      x.lineWidth = 1.6;
      x.beginPath();
      spine.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
      x.stroke();
      x.globalAlpha = 1;

      // the picks, riding the ribbon
      if (pick > 0.02) {
        const beads = Array.from({ length: BEADS }, (_, i) => {
          const base = lerp(0.42 + 0.58 * (i / BEADS) ** 0.9, i / BEADS, ring);
          const u = (base + (ring > 0.5 ? 0 : 0.012 * Math.sin(t * 0.8 + i))) % 1;
          if (u > grow) return null;
          return proj(path(u));
        }).filter(Boolean).sort((a, b) => b[2] - a[2]);
        beads.forEach(([px, py, , k], i) => {
          const r = (3.2 + (i % 3)) * k * (0.7 + 0.3 * pick), h = r * 5.5 * pick;
          x.globalAlpha = 0.8 * pick; x.drawImage(sp.halo, px - h, py - h, h * 2, h * 2);
          x.globalAlpha = pick; x.drawImage(sp.gold, px - r, py - r, r * 2, r * 2);
        });
        x.globalAlpha = 1;
      }

      // the head of the line: where it is now
      if (grow > 0.98 && ring < 0.5) {
        const [hx, hy, , hk] = spine[spine.length - 1];
        const pulse = reduce ? 0 : (Math.sin(t * 2.4) + 1) / 2;
        x.fillStyle = `rgba(184,145,63,${0.18 + 0.12 * pulse})`; x.beginPath(); x.arc(hx, hy, (10 + 6 * pulse) * hk, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#B8913F'; x.beginPath(); x.arc(hx, hy, 4.5 * hk, 0, Math.PI * 2); x.fill();
      }
    };
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!s.seen) { s.last = 0; return; }
      if (!pace.due(now, s.last)) return;
      const t0 = performance.now();
      draw(now);
      pace.took(performance.now() - t0);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [size, reduce, sp, mode, cyAt, scale]);

  return (
    <Box ref={wrap} sx={{ position: 'absolute', inset: 0 }}>
      <Box component="canvas" ref={canvas} role="img" aria-label="Sample: the market's path as a rising gold ribbon; the model's picks ride it as gold beads." sx={{ width: '100%', height: '100%', display: 'block' }} />
    </Box>
  );
}
