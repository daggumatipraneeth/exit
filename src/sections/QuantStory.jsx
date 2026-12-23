import { useEffect, useRef, useState } from 'react';
import { Box, Container, Typography, Stack } from '@mui/material';
import { m, useInView } from 'framer-motion';
import { ink, navy } from '../theme';

const blue = '#3567AA', gold = '#B8913F';
const N = 500, PICKS = 18, COLS = 25, ROWS = N / COLS, W = COLS * 10, H = ROWS * 10;
const TOTAL = '4,500+'; // the real market the model reads; the picture shows a sample of it (N dots)
const SCORE = [['Momentum', '#3567AA'], ['Value', '#7FA6DA'], ['Quality', '#12284A']];

// Sample market from a fixed seed, so every visitor sees the same picks: three scores per stock,
// the 18 strongest on all three are picked, and each pick's size is its weight.
const DOTS = (() => {
  let s = 2026; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const dots = Array.from({ length: N }, (_, i) => {
    const sc = [r(), r(), r()];
    return { x: (i % COLS) * 10 + 5, y: Math.floor(i / COLS) * 10 + 5, col: i % COLS, top: sc.indexOf(Math.max(...sc)), min: Math.min(...sc) };
  });
  const picks = [...dots].sort((a, b) => b.min - a.min).slice(0, PICKS);
  const lo = picks[PICKS - 1].min, hi = picks[0].min;
  picks.forEach((d, k) => {
    d.pick = true; d.size = 3.4 + 3.4 * ((d.min - lo) / (hi - lo || 1));
    const a = (k / PICKS) * Math.PI * 2 - Math.PI / 2; d.rx = W / 2 + Math.cos(a) * 68; d.ry = H / 2 + Math.sin(a) * 68;
  });
  return dots;
})();

const steps = [
  { title: 'Every trading morning, our models read the whole market.', body: `${TOTAL} active stocks: prices, results, fund flows and news, before the market opens.`, cap: `${TOTAL} stocks read` },
  { title: 'Each stock gets three scores.', body: 'Momentum: is it moving the right way? Value: is it cheap for what it earns? Quality: is the business sound?', cap: 'Scored on three things' },
  { title: 'Only the strongest on all three make the list.', body: `Strong on one or two isn't enough. Today, ${PICKS} of ${TOTAL} clear every rule.`, cap: `${PICKS} of ${TOTAL} clear every rule` },
  { title: 'Then the model sizes each one to your risk.', body: 'More where the model is surer, less where it isn\'t, and never more than your plan allows.', cap: 'Bigger dot, bigger share' },
  { title: 'A person signs off. And we invest alongside you.', body: 'Your advisor walks you through every change before it happens. Our own desk trades the same list with its own capital.', cap: 'Your portfolio, checked by your advisor' },
];

// The market as dots; `step` (-1 before it's seen) moves it through the story.
function Market({ step }) {
  const look = (d) => {
    if (step < 0) return { o: 0, r: 2.6, c: blue, x: d.x, y: d.y };
    if (step === 0) return { o: 0.55, r: 2.6, c: blue, x: d.x, y: d.y };
    if (step === 1) return { o: 0.85, r: 2.6, c: SCORE[d.top][1], x: d.x, y: d.y };
    if (!d.pick) return { o: step === 4 ? 0.06 : 0.12, r: 2.4, c: '#9AAFC9', x: d.x, y: d.y };
    const r = step === 2 ? 4.2 : d.size;
    return step === 4 ? { o: 1, r, c: gold, x: d.rx, y: d.ry } : { o: 1, r, c: gold, x: d.x, y: d.y };
  };
  const delay = (d) => (step === 0 ? d.col * 14 : step === 1 ? d.col * 28 : d.pick ? 200 : 0);

  return (
    <Box sx={{ bgcolor: '#F6F8FB', borderRadius: 4, p: { xs: 2, md: 4 }, boxShadow: { md: '0 30px 60px -40px rgba(10,24,48,.35)' } }}>
      <Box component="svg" viewBox={`0 0 ${W} ${H}`} aria-hidden sx={{ width: '100%', maxHeight: { md: 'calc(100vh - 300px)' }, display: 'block', overflow: 'visible',
        '& circle': { transition: 'transform .8s cubic-bezier(.2,.8,.2,1), r .6s ease, fill .5s ease, opacity .6s ease' },
        '& .scan': { animation: 'scan 1s ease-in-out forwards' },
        '@keyframes scan': { from: { transform: 'translateX(-30px)', opacity: 1 }, '85%': { opacity: 1 }, to: { transform: `translateX(${W + 10}px)`, opacity: 0 } },
        '@media (prefers-reduced-motion: reduce)': { '& circle, & .ring': { transition: 'none' }, '& .scan': { display: 'none' } } }}>
        <defs>
          <linearGradient id="scan" x1="0" x2="1"><stop offset="0" stopColor={blue} stopOpacity="0" /><stop offset="1" stopColor={blue} stopOpacity=".25" /></linearGradient>
        </defs>
        {step === 1 && <rect className="scan" x="0" y="-4" width="24" height={H + 8} rx="4" fill="url(#scan)" />}
        <circle className="ring" cx={W / 2} cy={H / 2} r="68" fill="none" stroke={gold} strokeDasharray="3 4"
          style={{ opacity: step === 4 ? 0.45 : 0, transition: 'opacity .6s .4s' }} />
        {DOTS.map((d, i) => {
          const s = look(d);
          return <circle key={i} cx="0" cy="0" r={s.r} fill={s.c} style={{ opacity: s.o, transform: `translate(${s.x}px, ${s.y}px)`, transitionDelay: `${delay(d)}ms` }} />;
        })}
        <g style={{ opacity: step === 4 ? 1 : 0, transition: 'opacity .5s .7s' }}>
          <text x={W / 2} y={H / 2 - 2} textAnchor="middle" fontSize="11" fontWeight="700" fill={ink}>Your portfolio</text>
          <text x={W / 2} y={H / 2 + 12} textAnchor="middle" fontSize="8.5" fill={navy} opacity=".7">✓ advisor approved</text>
        </g>
      </Box>

      {/* one line under the dots: the step's caption, or on the scoring step the key to the three colours */}
      <Box sx={{ mt: 2, minHeight: 24, display: 'flex', alignItems: 'center' }}>
        {step === 1 ? (
          <Stack key="key" component={m.div} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} direction="row" spacing={2}>
            {SCORE.map(([t, c]) => (
              <Stack key={t} direction="row" spacing={0.7} sx={{ alignItems: 'center' }}>
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: c }} />
                <Typography sx={{ fontSize: 13.5, fontWeight: 600, color: ink }}>{t}</Typography>
              </Stack>
            ))}
          </Stack>
        ) : (
          <Typography key={step} component={m.p} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} sx={{ fontSize: 14, fontWeight: 600, color: step >= 2 ? gold : ink }}>
            {steps[Math.max(0, step)].cap}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

export default function QuantStory() {
  const [active, setActive] = useState(0), list = useRef(null);
  // the step being read is the one nearest a line just under the picture on phones (60% down) and mid-screen on desktop;
  // worked out from the scroll position every frame, so a fast swipe can't skip a step
  useEffect(() => {
    let raf = 0;
    const pick = () => {
      raf = 0;
      const line = innerHeight * (innerWidth < 900 ? 0.6 : 0.5), rows = [...list.current.children].slice(0, steps.length);
      const d = rows.map((r) => { const b = r.getBoundingClientRect(); return Math.abs(b.top + b.height / 2 - line); });
      setActive(d.indexOf(Math.min(...d)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(pick); };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  const panel = useRef(null), seen = useInView(panel, { once: true, amount: 0.3 });
  const [step, setStep] = useState(-1);
  useEffect(() => { if (seen) setStep(active); }, [seen, active]);

  return (
    <Box id="model" component="section" aria-label="How our model picks stocks" sx={{ py: { xs: 9, md: 14 }, bgcolor: '#fff' }}>
      <Container maxWidth="xl">
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: blue, mb: 1.5 }}>How our model picks</Typography>
        <Typography component="h2" sx={{ fontSize: { xs: '1.9rem', md: '2.75rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.025em', color: ink, maxWidth: 640 }}>
          {TOTAL} stocks in. {PICKS} out. Every morning.
        </Typography>

        <Box sx={{ mt: { xs: 4, md: 7 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.15fr 1fr' }, gap: { xs: 3, md: 8 }, alignItems: 'start' }}>
          {/* the picture stays in view while the steps scroll past it (plain sticky: the page scrolls as normal) */}
          {/* phones: a full-width white backing with a short fade below, so the steps scrolling up never show around it */}
          <Box ref={panel} sx={{ position: 'sticky', top: { xs: 64, md: 110 }, zIndex: 1, bgcolor: '#fff', mx: { xs: -2, sm: -3, md: 0 }, px: { xs: 2, sm: 3, md: 0 }, pt: { xs: 1, md: 0 },
            '&::after': { content: '""', display: { md: 'none' }, position: 'absolute', left: 0, right: 0, top: '100%', height: 28, background: 'linear-gradient(#fff, rgba(255,255,255,0))' } }}>
            <Market step={step} />
          </Box>

          <Box ref={list} sx={{ pb: { xs: 4, md: '35vh' } }}>
            {steps.map((s, i) => (
              <Stack key={i} direction="row" spacing={2}
                sx={{ py: { xs: 4, md: 7 }, opacity: active === i ? 1 : 0.35, transition: 'opacity .4s' }}>
                <Box sx={{ flexShrink: 0, width: 32, height: 32, borderRadius: '50%', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700,
                  color: '#fff', bgcolor: i >= 2 ? gold : blue, transform: active === i ? 'scale(1.1)' : 'none', transition: 'transform .3s' }}>{i + 1}</Box>
                <Box>
                  <Typography sx={{ fontSize: { xs: '1.15rem', md: '1.4rem' }, fontWeight: 700, lineHeight: 1.3, color: ink }}>{s.title}</Typography>
                  <Typography sx={{ mt: 0.75, fontSize: '1rem', lineHeight: 1.6, color: 'text.secondary', maxWidth: 460 }}>{s.body}</Typography>
                </Box>
              </Stack>
            ))}

            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', pl: { sm: 6 } }}>
              {[['A', 'Your advisor', 'Checks every change with you'], ['₹', 'Our desk', 'Same list, our own capital']].map(([c, t, d]) => (
                <Stack key={t} direction="row" spacing={1.2}
                  sx={{ alignItems: 'center', bgcolor: '#fff', borderRadius: 3, px: 1.5, py: 1.2, boxShadow: '0 18px 36px -20px rgba(10,24,48,.35)', border: '1px solid rgba(18,40,74,.06)' }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: t === 'Our desk' ? gold : navy, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>{c}</Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink, lineHeight: 1.2 }}>{t}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{d}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
            <Typography sx={{ mt: 3, fontSize: 12, color: 'text.secondary' }}>Sample market, for illustration only. Model scores don't guarantee returns.</Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
