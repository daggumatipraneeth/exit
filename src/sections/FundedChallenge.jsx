import { memo, useEffect, useRef, useState } from 'react';
import { Box, Container, Typography, Button } from '@mui/material';
import { m, AnimatePresence, useScroll, useSpring, useTransform, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { tradeOpen, tradeUrl } from '../config';
import FundedCard from '../components/FundedCard';
import { ink } from '../theme';

const ease = [0.22, 1, 0.36, 1];
const sapphire = '#3567AA';
const gold = '#B8913F';
const soft = '#4A5670';

// A sample funded account, told as one line across the screen: it dips toward the loss limit, holds, then climbs to the target.
const W = 1000, H = 360, TARGET = 70, START = 230, LIMIT = 300, DAYS = 20;
const days = [230, 240, 234, 252, 246, 266, 274, 260, 270, 284, 274, 256, 240, 220, 196, 178, 154, 134, 114, 92, 70];
// three sessions a day, so the chart reads like a real one: 60 candles
const ys = Array.from({ length: DAYS * 3 + 1 }, (_, k) => {
  const t = k / 3, i = Math.min(DAYS - 1, Math.floor(t)), base = days[i] + (days[i + 1] - days[i]) * (t - i);
  return k % (DAYS * 3) === 0 ? base : base + 7 * Math.sin(k * 2.3) + 4 * Math.sin(k * 5.1);
});
const P = ys.map((y, i) => [(i * W) / (ys.length - 1), y]);
const line = P.reduce((d, [x, y], i) => {
  if (!i) return `M${x} ${y}`;
  if (i === P.length - 1) return `${d} L${x} ${y}`;
  const [nx, ny] = P[i + 1];
  return `${d} Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
}, '');

// daily candles under the line: open, close and a wick, from the same sample
const candles = ys.slice(0, -1).map((o, i) => {
  const c = ys[i + 1], j = 5 + ((i * 7) % 9);
  return { x: ((i + 0.5) * W) / (ys.length - 1), o, c, hi: Math.min(o, c) - j, lo: Math.max(o, c) + j * 0.8 };
});
const pnl = (y) => ((START - y) / (START - TARGET)) * 8; // sample: the target is +8%
const area = `${line} L${W} ${H} L0 ${H} Z`;

// in order, so they are numbered
const steps = [
  ['Start with our capital', 'A fully funded account on Exit Trade. Your savings stay put.'],
  ['Hit the target', 'Reach the target and get paid on the profits you make.'],
];

// The two steps; each bar fills with the scroll straight from the motion value, with no re-render.
function Bar({ drawn, reduce, i }) {
  const scaleX = useTransform(drawn, (f) => (reduce ? 1 : Math.min(1, Math.max(0, (f - i / 2) * 2))));
  return (
    <Box sx={{ height: 2, bgcolor: 'rgba(18,40,74,.1)', borderRadius: 2, overflow: 'hidden' }}>
      <Box component={m.div} style={{ scaleX }} sx={{ height: '100%', transformOrigin: 'left', bgcolor: i === 1 ? gold : sapphire }} />
    </Box>
  );
}
const Steps = memo(function Steps({ drawn, reduce, active }) {
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: { xs: 0, md: 3.5 }, gridTemplateColumns: 'minmax(0,1fr)', mt: { xs: 3, md: 6 }, maxWidth: 460 }}>
      {steps.map(([title, body], i) => (
        <Box component="li" key={title} sx={{ display: { xs: i === active ? 'block' : 'none', md: 'block' }, opacity: { md: i <= active ? 1 : 0.4 }, transition: 'opacity .4s' }}>
          <Bar drawn={drawn} reduce={reduce} i={i} />
          <Typography sx={{ mt: 1.8, fontSize: { xs: 18, md: 20 }, fontWeight: 600, letterSpacing: '-0.015em' }}>
            <Box component="span" sx={{ color: i === 1 ? gold : sapphire, mr: 1.2, fontVariantNumeric: 'tabular-nums' }}>{i + 1}</Box>{title}
          </Typography>
          <Typography sx={{ mt: 0.6, color: soft, fontSize: 15, lineHeight: 1.6 }}>{body}</Typography>
        </Box>
      ))}
    </Box>
  );
});

// The trader riding the line, with a live readout. Points along the line are measured once; the dot then moves
// straight from the motion value every frame (no React render), blended between points, so it glides with the line.
// Only the readout re-renders, and only when its day or P&L figure changes.
const STEPS = 400;
function Rider({ drawn, reduce, pathRef }) {
  const pts = useRef(null);
  const at = (f) => {
    if (!pts.current) {
      const el = pathRef.current; if (!el) return P[0];
      const len = el.getTotalLength();
      pts.current = Array.from({ length: STEPS + 1 }, (_, k) => { const pt = el.getPointAtLength((len * k) / STEPS); return [pt.x, pt.y]; });
    }
    const t = Math.min(1, Math.max(0, f)) * STEPS, k = Math.min(STEPS - 1, Math.floor(t)), u = t - k, [x0, y0] = pts.current[k], [x1, y1] = pts.current[k + 1];
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
  };
  const f = (v) => (reduce ? 1 : v);
  const left = useTransform(drawn, (v) => `${(at(f(v))[0] / W) * 100}%`);
  const top = useTransform(drawn, (v) => `${(at(f(v))[1] / H) * 100}%`);

  const read = (v) => { v = f(v); const y = at(v)[1]; return { passed: v > 0.985, day: Math.max(1, Math.round(v * DAYS)), pnl: pnl(y), side: v > 0.85 ? 2 : v < 0.12 ? 0 : 1 }; };
  const [r, setR] = useState(() => read(drawn.get()));
  const show = (v) => { const n = read(v); setR((o) => (o.passed === n.passed && o.day === n.day && o.side === n.side && o.pnl.toFixed(1) === n.pnl.toFixed(1) ? o : n)); };
  useMotionValueEvent(drawn, 'change', show);
  useEffect(() => { show(drawn.get()); }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  const { passed } = r;
  return (
    <Box component={m.div} style={{ left, top }} sx={{ position: 'absolute', transform: 'translate(-50%, -50%)', pointerEvents: 'none', willChange: 'left, top' }}>
      <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: passed ? sapphire : '#fff', border: `3px solid ${passed ? '#fff' : sapphire}`,
        boxShadow: `0 0 0 6px ${passed ? 'rgba(53,103,170,.2)' : 'rgba(53,103,170,.12)'}, 0 8px 20px -6px rgba(53,103,170,.6)`, transition: 'background-color .3s, border-color .3s' }} />
      {/* a live readout, like a terminal */}
      <Box sx={{ position: 'absolute', bottom: 'calc(100% + 14px)', left: '50%', transform: `translateX(${['-10px', '-50%', 'calc(-100% + 10px)'][r.side]})`, whiteSpace: 'nowrap',
        px: 1.6, py: 1, borderRadius: 2.5, bgcolor: passed ? sapphire : ink, color: '#fff', fontVariantNumeric: 'tabular-nums', boxShadow: '0 16px 32px -12px rgba(10,24,48,.5)', transition: 'background-color .3s, transform .35s ease' }}>
        <Typography sx={passed ? { fontSize: 16, fontWeight: 700, lineHeight: 1.2, whiteSpace: 'nowrap' } : { fontSize: 11, opacity: 0.7, lineHeight: 1.2, whiteSpace: 'nowrap' }}>{passed ? 'Target achieved ✓' : `Day ${r.day} of ${DAYS}`}</Typography>
        <Box sx={{ display: 'flex', gap: 2.5, mt: 0.4, '& p': { whiteSpace: 'nowrap' } }}>
          <Box><Typography sx={{ fontSize: 10.5, opacity: 0.6, lineHeight: 1.2 }}>P&amp;L</Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2, color: r.pnl >= 0 ? '#7FE0B5' : '#F1DDA4' }}>{r.pnl >= 0 ? '+' : '−'}{Math.abs(r.pnl).toFixed(1)}%</Typography></Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function FundedChallenge() {
  const ref = useRef(null), path = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // the line draws through most of the scroll, then holds at the target for a beat
  const raw = useTransform(scrollYProgress, [0.04, 0.82], [0, 1], { clamp: true });
  // a light spring, so the line, the dot and the bars glide together instead of jumping with each scroll tick
  const drawn = useSpring(raw, { stiffness: 170, damping: 30, restDelta: 0.0005 });
  const clipW = useTransform(drawn, (v) => v * W);
  // the section re-renders only when the step or the passed state changes; the rider and the bars follow the scroll on their own
  const [phase, setPhase] = useState(reduce ? 2 : 0); // 0 first step, 1 second step, 2 target passed
  const toPhase = (f) => setPhase(f > 0.985 ? 2 : f < 0.5 ? 0 : 1);
  useMotionValueEvent(drawn, 'change', (f) => { if (!reduce) toPhase(f); });
  useEffect(() => { toPhase(reduce ? 1 : drawn.get()); }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  const passed = phase === 2;
  const active = phase === 0 ? 0 : 1;
  const label = { position: 'absolute', left: 0, fontSize: 12.5, fontWeight: 600, transform: 'translateY(-130%)' };

  return (
    <Box id="funded" component="section" ref={ref} sx={{ position: 'relative', height: { xs: '165vh', md: '175vh' }, bgcolor: '#fff', color: ink }}>
      <Box sx={{ position: 'sticky', top: 0, height: '100svh', minHeight: { xs: 640, md: 700 }, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* a soft sapphire light where the line ends */}
        <Box aria-hidden sx={{ position: 'absolute', right: '-10%', top: '-20%', width: '60vw', height: '60vw', borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(58,109,181,.08), transparent)' }} />

        <Container maxWidth="xl" sx={{ position: 'relative', zIndex: 2, my: 'auto', pt: { xs: 9, md: 8 }, pb: { xs: 10, md: 3 },
          display: 'grid', gap: { xs: 0, md: 8 }, alignItems: 'center', gridTemplateColumns: { xs: 'minmax(0,1fr)', md: '0.8fr 1.2fr' } }}>
          <Box>
            <Typography variant="h2" sx={{ fontSize: { xs: '2.3rem', sm: '3.6rem', md: 'clamp(3.4rem, 4.8vw, 5rem)' }, lineHeight: 0.98, letterSpacing: '-0.045em' }}>
              Your skill.<br />Our capital.
            </Typography>
            <Typography sx={{ mt: { xs: 2, md: 2.5 }, maxWidth: 420, color: soft, fontSize: { xs: 16, md: 18 }, lineHeight: 1.6, '@media (max-width: 899px) and (max-height: 760px)': { display: 'none' } }}>
              Trade a fully funded account on Exit Trade. Hit the target and get paid.
            </Typography>
            <Button size="large" variant="contained" href={tradeOpen ? tradeUrl : undefined} disabled={!tradeOpen} sx={{ mt: { xs: 2.5, md: 3.5 }, py: { xs: 1.3, md: 1.6 }, px: 3.6, fontSize: 16, bgcolor: sapphire, '&:hover': { bgcolor: '#24508E' }, '&.Mui-disabled': { bgcolor: sapphire, color: '#fff' },
              boxShadow: '0 18px 36px -14px rgba(53,103,170,.6)' }}>
              {tradeOpen ? 'Get a funded account' : 'Coming soon'}
            </Button>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
          <Steps drawn={drawn} reduce={reduce} active={active} />
            </Box>
          </Box>

          <Box sx={{ position: 'relative', minWidth: 0 }}>
            {/* the funded account, there from the start */}
            <Box component={m.div} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease }}
              sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center', height: { md: 210, lg: 230 } }}>
              <Box sx={{ position: 'relative', transform: { md: 'scale(.66)', lg: 'scale(.72)' }, transformOrigin: 'top center' }}>
                <FundedCard active />
                <AnimatePresence>
                  {passed && (
                    <Box key="ok" component={m.div} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}
                      sx={{ position: 'absolute', top: 0, right: 0, px: 2, py: 0.8, borderRadius: 99, bgcolor: gold, color: '#fff', fontWeight: 700, fontSize: 18, boxShadow: '0 14px 30px -10px rgba(184,145,63,.8)' }}>
                      Payout unlocked
                    </Box>
                  )}
                </AnimatePresence>
              </Box>
            </Box>
        {/* the account */}
          <Box sx={{ position: 'relative', mt: { xs: 7.5, md: 4 } }}>
            <Box component="svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sample funded account over 20 trading days: the balance dips but stays above the loss limit, then climbs to the profit target."
              sx={{ display: 'block', width: '100%', height: { xs: 'min(200px, 26svh)', md: '34vh' }, overflow: 'visible' }} preserveAspectRatio="none">
              <defs>
                <linearGradient id="fa-line" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#5A7099" /><stop offset=".55" stopColor={sapphire} /><stop offset="1" stopColor={gold} />
                </linearGradient>
                <linearGradient id="fa-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={sapphire} stopOpacity=".16" /><stop offset="1" stopColor={sapphire} stopOpacity="0" />
                </linearGradient>
                <clipPath id="fa-clip"><m.rect x="0" y="-40" height={H + 80} style={{ width: reduce ? W : clipW }} /></clipPath>
              </defs>
              {/* the zone you trade in, between the loss limit and the target */}
              <rect x="0" y={TARGET} width={W} height={LIMIT - TARGET} fill="rgba(53,103,170,.025)" />
              {[...Array(DAYS + 1)].map((_, i) => <line key={i} x1={(i * W) / DAYS} x2={(i * W) / DAYS} y1="0" y2={H} stroke="rgba(18,40,74,.05)" vectorEffect="non-scaling-stroke" />)}
              <line x1="0" x2={W} y1={START} y2={START} stroke="rgba(18,40,74,.22)" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
              <line x1="0" x2={W} y1={TARGET} y2={TARGET} stroke={sapphire} strokeWidth="1.5" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
              <line x1="0" x2={W} y1={LIMIT} y2={LIMIT} stroke={gold} strokeWidth="1.5" strokeDasharray="7 7" vectorEffect="non-scaling-stroke" />
              <path d={line} fill="none" stroke="rgba(18,40,74,.08)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
              {/* what has happened so far: daily candles, the filled area and a ribbon of fine threads around the balance */}
              <g clipPath="url(#fa-clip)">
                <path d={area} fill="url(#fa-area)" />
                {candles.map((k, i) => (
                  <g key={i} opacity=".55">
                    <line x1={k.x} x2={k.x} y1={k.hi} y2={k.lo} stroke={k.c < k.o ? sapphire : gold} vectorEffect="non-scaling-stroke" />
                    <rect x={k.x - 4.6} width="9.2" y={(k.o + k.c) / 2 - Math.max(8, Math.abs(k.c - k.o)) / 2} height={Math.max(8, Math.abs(k.c - k.o))} rx="1.5" fill={k.c < k.o ? sapphire : gold} opacity=".7" />
                  </g>
                ))}
                {[-14, -9, -5, 5, 9, 14].map((d) => (
                  <path key={d} d={line} transform={`translate(0 ${d})`} fill="none" stroke="url(#fa-line)" strokeOpacity={0.28 - Math.abs(d) * 0.014} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
              <m.path ref={path} d={line} fill="none" stroke="url(#fa-line)" strokeWidth="4" strokeLinecap="round" style={{ pathLength: reduce ? 1 : drawn }} />
            </Box>

            <Typography sx={{ ...label, top: `${(TARGET / H) * 100}%`, color: sapphire }}>Target</Typography>
            <Typography sx={{ ...label, top: `${(LIMIT / H) * 100}%`, color: gold }}>Stop loss</Typography>

            <Rider drawn={drawn} reduce={reduce} pathRef={path} />
          </Box>

            <Box sx={{ display: { md: 'none' } }}>
          <Steps drawn={drawn} reduce={reduce} active={active} />
            </Box>
            <Typography variant="caption" component="p" sx={{ mt: { xs: 2, md: 3 }, pr: { sm: 9, lg: 0 }, color: soft, opacity: 0.75, fontSize: 11.5 }}>
              Sample account, for illustration only. Trading involves risk. See the full rules and payouts on Exit Trade before you sign up.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
