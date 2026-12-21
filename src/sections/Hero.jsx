import { useEffect, useRef, useState } from 'react';
import { Box, Container, Typography, ButtonBase, Button } from '@mui/material';
import { m, useReducedMotion } from 'framer-motion';
import { offices, stats, tradeLive, tradeOpen, tradeUrl } from '../config';
import FundedCard from '../components/FundedCard';
import HeroRibbon from '../components/HeroRibbon';
import { hold } from '../components/pace';
import { keyframes } from '@emotion/react';
import { ink } from '../theme';

const ease = [0.22, 1, 0.36, 1];
// the opening fade runs as a CSS animation on the graphics chip, so it stays smooth even while the phone is busy
// starting everything else; with reduced motion it simply isn't there
const rise = (px) => keyframes`from { opacity: 0; transform: translateY(${px}px); } to { opacity: 1; transform: none; }`;
const enter = (px, delay = 0, dur = 0.9) => ({ willChange: 'opacity, transform', animation: `${rise(px)} ${dur}s cubic-bezier(.22,1,.36,1) ${delay}s both`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } });
const blue = '#3567AA';
const gold = '#B8913F';
const rule = '1px solid rgba(18,40,74,.12)';

// Where the market scene sits for each state of the first screen.
const ORB = { cloud: 'cloud', scores: 'cloud', picks: 'picks', trade: 'picks', invest: 'invest' };
// Plays once on arrival so the two doors explain themselves without reading: market forms, it is scored,
// the picks light up, a funded account rises out of them, then they fold into a portfolio. Then it waits.
// the ribbon builds and the picks light up; after 10s the two doors take turns, forever
const LOOP_AFTER = 10000, LOOP_EVERY = 5000;

const doors = [
  { key: 'trade', dot: gold, label: 'Trade with us', href: tradeOpen ? tradeUrl : '#funded' },
  { key: 'invest', dot: blue, label: 'Invest with our models', href: '#contact' },
];

function Doors({ mode, setHover }) {
  return (
    <Box role="group" aria-label="Choose how to start"
      sx={{ display: 'inline-flex', p: { xs: 0.4, sm: 0.6 }, gap: 0.4, borderRadius: 99,
        bgcolor: 'rgba(255,255,255,.8)', backdropFilter: 'blur(14px)', boxShadow: '0 24px 60px -28px rgba(10,24,48,.45), 0 0 0 1px rgba(18,40,74,.08)' }}>
      {doors.map((d) => {
        const on = mode === d.key;
        const fill = d.key === 'trade' ? ink : blue;
        return (
          <ButtonBase key={d.key} component="a" href={d.href}
            onMouseEnter={() => setHover(d.key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(d.key)} onBlur={() => setHover(null)}
            sx={{ gap: 1.25, px: { xs: 1.6, sm: 3, md: 3.5 }, py: { xs: 0.9, sm: 1.5, md: 2 }, borderRadius: 99, justifyContent: 'center',
              fontSize: { xs: 12.5, sm: 16, md: 17 }, fontWeight: 600, whiteSpace: 'nowrap', letterSpacing: '-0.01em',
              color: on ? '#fff' : ink, bgcolor: on ? fill : 'transparent',
              transition: 'background-color .35s, color .35s', '&:hover': { bgcolor: fill, color: '#fff' } }}>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'block' }, width: 9, height: 9, borderRadius: '50%', bgcolor: d.dot, boxShadow: `0 0 0 4px ${d.dot}33`, flexShrink: 0 }} />
            {d.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

// a line that compiles: scrambled digits and symbols resolve into the words, left to right, then a cursor blinks
// symbols grouped by width, so each one roughly fills the letter it stands in for and never spills onto its neighbours
const NARROW = '1/!:|', WIDE = '%#@', MID = '0<>=+*$';
const glyphFor = (c) => { const g = /[iltfjrI.,']/.test(c) ? NARROW : /[mwMW]/.test(c) ? WIDE : MID; return g[Math.floor(Math.random() * g.length)]; };
// starts once the headline has faded in and the page has loaded, so only one thing moves at a time
function Decode({ text, go, onDone, per = 52 }) {
  const reduce = useReducedMotion();
  const [done, setDone] = useState(reduce ? text.length : 0);
  // the symbols only change on the scramble's own clock, so nothing else re-rendering the hero can shuffle them
  const [glyphs, setGlyphs] = useState(() => [...text].map(glyphFor));
  useEffect(() => {
    if (reduce || !go) return; // until the fade-in has finished, the symbols hold still
    // ...and until the page has finished loading, so the phone isn't busy with anything else when it plays.
    // About 20 updates a second: quick enough to read as a scramble, and a fraction of the work of one per screen refresh.
    let id;
    const start = () => {
      const t0 = performance.now();
      id = setInterval(() => {
        const d = Math.floor((performance.now() - t0) / per);
        setDone(d); setGlyphs([...text].map(glyphFor));
        if (d > text.length) { clearInterval(id); onDone?.(); }
      }, 50);
    };
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    return () => { clearInterval(id); removeEventListener('load', start); };
  }, [text, go, per, reduce]);
  return (
    <Box component="span" sx={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
      {/* each letter keeps its own place; until it resolves, a symbol sits centred over it, so the line never shifts */}
      {[...text].map((c, i) => (i < done || c === ' ' ? <span key={i}>{c}</span> : (
        <span key={i} style={{ position: 'relative', color: 'transparent' }}>{c}
          <span aria-hidden style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', color: ink, opacity: 0.55 }}>{glyphs[i]}</span>
        </span>
      )))}
      {/* the cursor arrives when the line is done */}
      {done > text.length && <Box component={m.span} aria-hidden animate={reduce ? {} : { opacity: [1, 1, 0, 0] }} transition={{ duration: 1.1, repeat: 5, times: [0, 0.5, 0.5, 1] }}
        sx={{ position: 'absolute', left: '100%', top: '12%', ml: '0.08em', width: '0.09em', height: '0.78em', bgcolor: '#B8913F', borderRadius: '1px' }} />}
    </Box>
  );
}

const intro = { fontSize: { xs: '2.15rem', sm: '3.2rem', md: 'clamp(3rem, 4.4vw, 4.6rem)' }, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.045em', m: 0, textWrap: 'balance' };

export default function Hero() {
  const reduce = useReducedMotion();
  const [faded, setFaded] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  // the ribbon waits until the headline has faded in and unscrambled: one animation at a time
  const [decoded, setDecoded] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (decoded) return;
    const release = hold();
    const t = setTimeout(release, 8000); // never hold the page hostage if the sequence is interrupted
    return () => { clearTimeout(t); release(); };
  }, [decoded]);
  const scene = useRef({ current: 'picks' }).current;
  const [step, setStep] = useState(reduce ? 'picks' : 'cloud');
  const [hover, setHover] = useState(null);
  // hovering a door shows it; letting go hands the scene back to the loop
  const mode = hover ?? step;
  scene.current = ORB[mode] ?? 'picks';
  const onHover = setHover;

  useEffect(() => {
    if (reduce) return;
    const pair = tradeLive ? ['trade', 'invest'] : ['invest', 'picks'];
    let i = 0, iv;
    const t1 = setTimeout(() => setStep('picks'), 2200);
    const t2 = setTimeout(() => {
      setStep(pair[0]);
      iv = setInterval(() => setStep(pair[++i % 2]), LOOP_EVERY);
    }, LOOP_AFTER);
    return () => { clearTimeout(t1); clearTimeout(t2); clearInterval(iv); };
  }, [reduce]);

  const cities = offices.map((o) => o.city).join(', ');

  return (
    <Box id="top" component="section" sx={{ position: 'relative', bgcolor: '#fff' }}>
      <Box sx={{ position: 'relative', height: '100svh', minHeight: { xs: 640, md: 720 }, overflow: 'hidden', display: { xs: 'flex', md: 'block' }, flexDirection: 'column' }}>
        {/* the market, edge to edge */}
        <Box aria-hidden sx={{ position: 'absolute', left: '50%', top: '74.5%', width: { xs: 420, md: 620 }, height: { xs: 460, md: 720 }, transform: 'translate(-50%, -50%)', borderRadius: '50%',
          background: 'radial-gradient(closest-side, rgba(201,165,75,.14), rgba(58,109,181,.05) 55%, transparent)' }} />

        {/* the words: a headline and two doors, nothing else */}
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 3, flex: 'none', pt: { xs: 13, md: '13vh' }, textAlign: 'center' }}>
          {/* an introduction, said the way a person would: who we are, then what that means for you */}
          <Box sx={{ ...enter(24, 0, 0.8), maxWidth: { xs: 360, sm: 680, md: 1200 }, mx: 'auto', textShadow: '0 0 40px #fff, 0 0 18px #fff' }}>
            <Typography variant="h1" component="h1" sx={{ ...intro, color: ink }}>The market rewards discipline.<br /><Decode text="Our AI never breaks it." go={faded} onDone={() => setTimeout(() => setDecoded(true), 300)} /></Typography>
            <Typography component="p" sx={{ mt: { xs: 2, md: 3.5 }, fontSize: { xs: 17, sm: 26, md: 36 }, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-0.03em', color: '#3567AA', textWrap: 'balance' }}>
              Welcome to Exit, an AI‑powered, quant‑driven investing firm.
            </Typography>
            <Typography component="p" sx={{ mt: 1, mx: 'auto', fontSize: { xs: 16, md: 18 }, lineHeight: 1.5, color: 'text.secondary', textWrap: 'balance' }}>
              Every call starts with a model, not a mood.
            </Typography>
          </Box>
          {/* the button follows the headline; when it has landed, the words unscramble */}
          <Box onAnimationEnd={() => setTimeout(() => setFaded(true), 100)} sx={{ ...enter(16, 0.6, 0.6), mt: { xs: 4, md: 5 } }}>
            {tradeLive ? <Doors mode={mode} setHover={onHover} /> : (
              <Button size="large" variant="contained" href="#contact" sx={{ py: 1.8, px: 4, fontSize: 17 }}>Book a free consultation</Button>
            )}
          </Box>
        </Container>

        {/* the scene: behind everything on desktop; on phones it gets its own space below the buttons, so nothing overlaps */}
        <Box sx={{ position: { xs: 'relative', md: 'absolute' }, inset: { md: 0 }, flex: { xs: 1 }, mt: { xs: 2 }, mb: { xs: '108px', md: 0 }, minHeight: { xs: 180 } }}>
          <HeroRibbon mode={scene} cyAt={0.7} scale={0.95} />
          {/* a funded account rises out of the picks */}
          {/* built once and kept, so showing it never costs a frame; it fades and rises in and out */}
          {tradeLive && (
              <Box component={m.div} initial={false} aria-hidden={mode !== 'trade'}
                animate={mode === 'trade' ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 60, scale: 0.75 }} transition={{ duration: 0.8, ease }}
                sx={{ position: 'absolute', left: 0, right: 0, top: { xs: '50%', md: '58%' }, display: 'flex', justifyContent: 'center', zIndex: 2, pointerEvents: 'none' }}>
                <Box sx={{ transform: { xs: 'translateY(-50%) scale(.9)', md: 'scale(.8)' }, transformOrigin: 'center center', '@media (min-width: 900px)': { transformOrigin: 'top center' } }}><FundedCard active={mode === 'trade'} /></Box>
              </Box>
          )}
        </Box>

        {/* the foot of the stage */}
        <Container maxWidth="xl" sx={{ position: 'absolute', left: 0, right: 0, bottom: { xs: 72, md: 28 }, zIndex: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, pr: { sm: 12, md: 14 } }}>
          <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>
            <Box component="span" sx={{ color: ink, fontWeight: 600 }}>{stats[1].value.toLocaleString('en-IN')}{stats[1].suffix} families</Box>
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}> · {cities}</Box>
          </Typography>
          <Box component="a" href="#model" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, fontSize: 13.5, fontWeight: 600, color: ink, textDecoration: 'none' }}>
            How the model picks
            <Box component={m.span} animate={reduce ? {} : { y: [0, 4, 0] }} transition={{ delay: 9, duration: 1.8, repeat: 5 }} sx={{ display: 'inline-block' }}>↓</Box>
          </Box>
        </Container>
      </Box>

      {/* the numbers, in their own quiet band */}
      <Container maxWidth="xl" sx={{ pt: { xs: 4, md: 6 }, pb: { xs: 6, md: 8 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, borderTop: rule }}>
          {stats.map((st, i) => (
            <Box key={st.label} sx={{ pt: { xs: 2.5, md: 3.5 }, pb: { xs: 2.5, md: 0 }, px: { xs: i % 2 ? 2.5 : 0, md: i ? 4 : 0 },
              borderLeft: { xs: i % 2 ? rule : 0, md: i ? rule : 0 }, borderTop: { xs: i > 1 ? rule : 0, md: 0 } }}>
              <Typography sx={{ fontSize: { xs: 34, md: 52 }, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1, color: ink, fontVariantNumeric: 'tabular-nums' }}>
                {st.prefix}{st.value.toLocaleString('en-IN')}<Box component="span" sx={{ color: i === 2 ? gold : blue }}>{st.suffix}</Box>
              </Typography>
              <Typography sx={{ mt: 1.2, fontSize: { xs: 13, md: 14.5 }, color: 'text.secondary' }}>{st.label}</Typography>
            </Box>
          ))}
        </Box>
        <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: { xs: 2, md: 4 } }}>
          {tradeLive ? "The market view and funded account card are samples, for illustration only. Model scores don't guarantee returns." : "The market view is a sample, for illustration only. Model scores don't guarantee returns."}
        </Typography>
      </Container>
    </Box>
  );
}
