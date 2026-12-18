import { useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useReducedMotion } from 'framer-motion';
import { runLoop, pixelRatio } from './pace';

// The market as the model sees it. One scene, driven by `progress` (a ref holding 0..1):
//   0.0  the whole market as a loose constellation over a floor grid
//   0.2  each stock flies to its scores on momentum, value and quality; the camera orbits to show the axes
//   0.4  the few strong on all three light up in gold; the camera moves in on them
//   0.6  the picks leave the cube and form a portfolio ring, sized by weight; the camera pulls back
// Sample data from a fixed seed, so every visitor sees the same market.
export const N = 500;
export const PICKS = 18;
const SPAN = 2.6, F = 5.5;
const ink = '18,40,74', goldRGB = '184,145,63';
const ringColors = ['#3567AA', '#3E72B6', '#4A7EC0', '#6390CA', '#86AAD8', '#B8913F'];

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

function universe() {
  const r = rng(2026);
  const g = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
  const all = Array.from({ length: N }, () => {
    const m = g(), v = -0.25 * m + 0.97 * g(), q = 0.2 * m + 0.98 * g();
    const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = Math.cbrt(r()) * 1.1;
    return { m, v, q, cap: Math.exp(g() * 0.7), score: Math.min(m, v, q), seed: r() * Math.PI * 2,
      cloud: [rad * Math.sin(ph) * Math.cos(th), rad * Math.cos(ph) * 0.75, rad * Math.sin(ph) * Math.sin(th)],
      p: [clamp(v / SPAN, -1, 1), clamp(m / SPAN, -1, 1), clamp(q / SPAN, -1, 1)] };
  });
  // each stock's two closest neighbours on the three scores: the faint web that shows how stocks move together
  all.forEach((d, i) => {
    let a = -1, b = -1, da = 1e9, db = 1e9;
    all.forEach((e, j) => {
      if (i === j) return;
      const dd = (d.p[0] - e.p[0]) ** 2 + (d.p[1] - e.p[1]) ** 2 + (d.p[2] - e.p[2]) ** 2;
      if (dd < da) { b = a; db = da; a = j; da = dd; } else if (dd < db) { b = j; db = dd; }
    });
    d.near = [a, b].filter((j) => j > i);
  });
  const picks = [...all].sort((a, b) => b.score - a.score).slice(0, PICKS);
  const total = picks.reduce((t, d) => t + 0.6 + d.score, 0);
  let acc = 0;
  picks.forEach((d, i) => { d.pick = i + 1; d.w = (0.6 + d.score) / total; d.a0 = acc; acc += d.w; });
  const zone = [0, 1, 2].map((k) => [Math.min(...picks.map((d) => d.p[k])) - 0.05, 1.02]);
  const center = zone.map(([a, b]) => (a + b) / 2);
  return { all, picks, zone, center, pickIdx: picks.map((d) => all.indexOf(d)) };
}

const cube = (lo, hi) => {
  const c = [];
  for (let i = 0; i < 8; i++) c.push([i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]]);
  const e = [];
  for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) e.push([c[i], c[i | b]]);
  return e;
};
const FRAME = cube([-1, -1, -1], [1, 1, 1]);

// lit spheres (and a soft halo), drawn once and stamped for every stock
function sprite(stops, glow) {
  const s = 24, c = document.createElement('canvas'); c.width = c.height = s; // drawn a few px wide, so small is cheap and enough
  const x = c.getContext('2d');
  if (glow) {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, glow); g.addColorStop(1, 'rgba(231,201,127,0)');
    x.fillStyle = g; x.fillRect(0, 0, s, s);
    return c;
  }
  const g = x.createRadialGradient(s * 0.36, s * 0.32, s * 0.02, s / 2, s / 2, s / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = g; x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 0.5, 0, Math.PI * 2); x.fill();
  return c;
}

// the camera for each moment of the story
const shot = (p) => {
  const k1 = smooth((p - 0.1) / 0.18), k2 = smooth((p - 0.34) / 0.12), k3 = smooth((p - 0.56) / 0.16);
  return { k1, k2, k3, pitch: lerp(lerp(0.12, 0.34, k1), 0.05, k3), zoom: lerp(lerp(lerp(0.92, 1, k1), 1.42, k2 * (1 - k3)), 1, k3), focus: k2 * (1 - k3) };
};

// fill: on phones the first cloud and the ring are drawn bigger, growing upward so their lowest edge stays put
export default function MarketUniverse({ progress, label = true, parallax = false, scale = 1, cyAt = 0.5, fill = null, anchor = null }) {
  const wrap = useRef(null), canvas = useRef(null);
  const st = useRef({ yaw: -0.75, last: 0, seen: true, t: 0, cam: null, mx: 0, my: 0 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const reduce = useReducedMotion();
  const { all: dots, picks, zone, center, pickIdx } = useMemo(universe, []);
  const ZONE = useMemo(() => cube(zone.map((z) => z[0]), zone.map((z) => z[1])), [zone]);
  const sprites = useMemo(() => ({
    ink: sprite([[0, '#C3CEDF'], [0.35, '#4A6189'], [1, '#12284A']]),
    gold: sprite([[0, '#FFF6DC'], [0.35, '#E3C57C'], [1, '#8A6A22']]),
    halo: sprite(null, 'rgba(231,201,127,.55)'),
  }), []);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(wrap.current);
    const io = new IntersectionObserver(([e]) => { st.current.seen = e.isIntersecting; if (e.isIntersecting) st.current.wake?.(); });
    io.observe(wrap.current);
    const onMove = (e) => { st.current.mx = e.clientX / window.innerWidth - 0.5; st.current.my = e.clientY / window.innerHeight - 0.5; };
    if (parallax) window.addEventListener('pointermove', onMove);
    return () => { ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); };
  }, [parallax]);

  useEffect(() => {
    if (!size.w) return;
    const c = canvas.current, x = c.getContext('2d'), s = st.current;
    const dpr = pixelRatio(size.w);
    c.width = Math.round(size.w * dpr); c.height = Math.round(size.h * dpr);
    const cx = size.w / 2, R0 = Math.min(size.w * 0.22, size.h * 0.26) * scale;
    // anchor: put the centre so the cube and the ring (which reach ~1.15 radii below it) end this many px above the bottom
    const cy0 = anchor == null ? size.h * cyAt : size.h - anchor - 1.15 * R0;

    // phones show every other stock (all the picks stay): half the dots to draw, and the cloud still reads as a market
    const shown = dots.map((d, i) => size.w >= 900 || !!d.pick || i % 2 === 0);

    const draw = (now) => {
      const dt = Math.min(0.05, (now - (s.last || now)) / 1000); s.last = now;
      s.t += dt;
      const tgt = shot(progress?.current ?? 0.45);
      // ease the camera toward this moment's shot, so scrolling feels like a camera move, not a jump
      const e = reduce ? 1 : 1 - Math.exp(-dt * 5);
      s.cam = s.cam ? Object.fromEntries(Object.keys(tgt).map((k) => [k, lerp(s.cam[k], tgt[k], e)])) : tgt;
      const { k1, k2, k3, pitch, zoom, focus } = s.cam;
      const intro = reduce ? 1 : smooth(s.t / 1.6);
      if (!reduce) s.yaw += dt * lerp(0.13, 0.04, Math.max(k3, focus));
      const yaw = s.yaw + s.mx * 0.5, pit = pitch + s.my * 0.25;
      // grow only as far as the screen allows (the cloud reaches higher above its centre than below): keep 28px clear of the scene's top and the screen's sides
      const room = (want, perR, up, halfW) => Math.max(1, Math.min(want, (cy0 + perR * R0 - 28) / ((perR + up) * R0), (size.w / 2 - 28) / (halfW * R0)));
      const f0 = fill ? room(fill.cloud, 0.54, 0.8, 1.1) : 1, f1 = fill ? room(fill.ring, 1.1, 1.1, 1.1) : 1;
      const big = lerp(f0, 1, k1), R = R0 * zoom * big, ringR = R0 * 0.98 * lerp(1, f1, k3);
      // lift by however much the bigger shape would otherwise reach down past its normal size (0.54 radii: the cloud's lowest point)
      const cy = cy0 - (1 - k1) * 0.54 * R0 * (f0 - 1) - k3 * R0 * 0.98 * (f1 - 1);
      const off = center.map((v) => v * focus);

      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      const project = ([px, py, pz]) => {
        px -= off[0]; py -= off[1]; pz -= off[2];
        const X = px * cyw + pz * syw, Z1 = -px * syw + pz * cyw;
        const Y2 = py * cp - Z1 * sp, Z2 = py * sp + Z1 * cp, k = F / (F + Z2);
        return [cx + X * R * k, cy - Y2 * R * k, Z2, k];
      };
      const seg = (a, b, style, w = 1) => {
        const p1 = project(a), p2 = project(b);
        x.strokeStyle = style; x.lineWidth = w; x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke();
      };

      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, size.w, size.h);

      // a floor under the market, fading out at the edges
      const fl = (1 - k3) * intro * 0.9;
      if (fl > 0.02) {
        for (let i = -4; i <= 4; i++) {
          const v = i * 0.4, a = (1 - Math.abs(i) / 5) * 0.12 * fl;
          seg([v, -1.3, -1.6], [v, -1.3, 1.6], `rgba(${ink},${a})`);
          seg([-1.6, -1.3, v], [1.6, -1.3, v], `rgba(${ink},${a})`);
        }
      }

      // the factor space: a faint cube and three named axes
      const fa = k1 * (1 - k3) * intro;
      if (fa > 0.01) {
        FRAME.forEach(([a, b]) => seg(a, b, `rgba(${ink},${0.08 * fa})`));
        [[1.12, -1, -1], [-1, 1.12, -1], [-1, -1, 1.12]].forEach((t) => seg([-1, -1, -1], t, `rgba(${ink},${0.5 * fa})`, 1.3));
        x.font = '600 13px Inter, system-ui, sans-serif'; x.textAlign = 'center';
        [[[1.28, -1.05, -1], 'Value'], [[-1, 1.22, -1], 'Momentum'], [[-1, -1.08, 1.3], 'Quality']].forEach(([p3, w]) => {
          const [px, py] = project(p3); x.fillStyle = `rgba(${ink},${0.75 * fa})`; x.fillText(w, px, py);
        });
      }

      // where every stock sits right now
      const pts = dots.map((d) => {
        const grow = lerp(0.05, 1, intro);
        const bob = reduce ? 0 : Math.sin(s.t * 0.8 + d.seed) * 0.015 * (1 - k1);
        const a = d.cloud.map((v, k) => (lerp(v, d.p[k], k1) + (k === 1 ? bob : 0)) * grow);
        const [sx, sy, sz, k] = project(a);
        if (!d.pick || k3 < 0.001) return [sx, sy, sz, k];
        const ang = -Math.PI / 2 + (d.a0 + d.w / 2) * Math.PI * 2;
        return [lerp(sx, cx + Math.cos(ang) * ringR, k3), lerp(sy, cy + Math.sin(ang) * ringR, k3), lerp(sz, -2, k3), lerp(k, 1, k3)];
      });

      // the web of nearest neighbours
      const wa = intro * (1 - 0.6 * k2) * (1 - k3);
      if (wa > 0.02) {
        x.lineWidth = 0.7;
        // nearer lines are darker: sort them into four depth bands and draw each band in one go, not one stroke per line
        const bands = [[], [], [], []];
        dots.forEach((d, i) => shown[i] && d.near.forEach((j) => {
          if (!shown[j]) return;
          const z = (pts[i][2] + pts[j][2]) / 2;
          bands[clamp(Math.floor((z + 1) * 1.6), 0, 3)].push(i, j);
        }));
        bands.forEach((b, k) => {
          if (!b.length) return;
          x.strokeStyle = `rgba(${ink},${clamp(0.16 - ((k + 0.5) / 1.6) * 0.05, 0.02, 0.16) * wa})`;
          x.beginPath();
          for (let n = 0; n < b.length; n += 2) { x.moveTo(pts[b[n]][0], pts[b[n]][1]); x.lineTo(pts[b[n + 1]][0], pts[b[n + 1]][1]); }
          x.stroke();
        });
      }

      // the portfolio ring the picks settle into
      if (k3 > 0.01) {
        x.lineCap = 'round';
        picks.forEach((d, i) => {
          x.strokeStyle = ringColors[i % ringColors.length];
          x.globalAlpha = k3; x.lineWidth = 12 + d.w * PICKS * 6;
          const a0 = -Math.PI / 2 + d.a0 * Math.PI * 2 * k3, a1 = -Math.PI / 2 + (d.a0 + d.w) * Math.PI * 2 * k3;
          x.beginPath(); x.arc(cx, cy, ringR, a0 + 0.03, Math.max(a0 + 0.031, a1 - 0.03)); x.stroke();
        });
        x.globalAlpha = 1; x.lineCap = 'butt';
      }

      // the picks, joined to each other once they light up
      if (k2 > 0.01 && k3 < 0.99) {
        x.lineWidth = 1;
        x.strokeStyle = `rgba(${goldRGB},${0.45 * k2 * (1 - k3)})`;
        x.beginPath();
        pickIdx.forEach((i, n) => { const [px, py] = pts[i]; if (n) x.lineTo(px, py); else x.moveTo(px, py); });
        x.stroke();
      }

      // every stock, far ones first, lit, with depth fog
      const order = pts.map((_, i) => i).filter((i) => shown[i]).sort((a, b) => pts[b][2] - pts[a][2]);
      order.forEach((i) => {
        const d = dots[i], [px, py, pz, k] = pts[i];
        const fog = clamp(1 - (pz + 1) * 0.3, 0.25, 1);
        let r = clamp(1.6 + d.cap * 1.2, 1.6, 6.5) * k * lerp(1, 1.15, zoom - 1) * Math.sqrt(big);
        if (d.pick && k2 > 0.01) {
          r += 2 * k2 + 3 * k3;
          const h = r * 5 * k2;
          x.globalAlpha = 0.9 * k2; x.drawImage(sprites.halo, px - h, py - h, h * 2, h * 2);
          x.globalAlpha = 1; x.drawImage(sprites.gold, px - r, py - r, r * 2, r * 2);
        } else {
          x.globalAlpha = lerp(0.85, 0.28, k2) * (1 - 0.95 * k3) * fog * intro;
          x.drawImage(sprites.ink, px - r, py - r, r * 2, r * 2);
        }
      });
      x.globalAlpha = 1;

      // the pick zone
      const za = k2 * (1 - k3);
      if (za > 0.01) ZONE.forEach(([a, b]) => seg(a, b, `rgba(${goldRGB},${0.9 * za})`, 1.4));

      if (label && k3 > 0.5) {
        const a = (k3 - 0.5) * 2;
        x.textAlign = 'center';
        x.fillStyle = `rgba(${ink},${a})`; x.font = '700 44px Inter, system-ui, sans-serif'; x.fillText(String(PICKS), cx, cy + 8);
        x.fillStyle = `rgba(${ink},${0.6 * a})`; x.font = '500 14px Inter, system-ui, sans-serif'; x.fillText('picks, sized to your risk', cx, cy + 34);
      }
    };
    return runLoop(s, draw);
  }, [size, reduce, dots, picks, pickIdx, ZONE, center, sprites, progress, label, scale, cyAt, anchor, fill?.cloud, fill?.ring]);

  return (
    <Box ref={wrap} sx={{ position: 'absolute', inset: 0 }}>
      <Box component="canvas" ref={canvas} role="img" aria-label={`Sample: ${N} listed stocks scored on momentum, value and quality; the ${PICKS} strong on all three are picked.`}
        sx={{ width: '100%', height: '100%', display: 'block' }} />
    </Box>
  );
}
