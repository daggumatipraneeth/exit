import { useEffect, useRef, useState } from 'react';
import { Box, Container, Typography, Stack, useMediaQuery } from '@mui/material';
import { m, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import MarketUniverse, { N, PICKS } from '../components/MarketUniverse';
import { ink, navy } from '../theme';

const green = '#0B7A53', gold = '#B8913F';
// phones: the cube and the ring reach about this far below the scene's centre, in scene radii (measured from MarketUniverse)
const REACH = 1.15;
const PHONE_FILL = { cloud: 2.3, ring: 1.45 };

// Each step lines up with a state of the market scene (see MarketUniverse).
const steps = [
  { title: 'Every trading morning, our models read the whole market.', body: `${N} listed stocks: prices, results, fund flows and news, before the market opens.` },
  { title: 'Each stock gets three scores.', body: 'Momentum: is it moving the right way? Value: is it cheap for what it earns? Quality: is the business sound?' },
  { title: 'Only the strongest on all three make the list.', body: `Strong on one or two isn't enough. Today, ${PICKS} of ${N} clear every rule.` },
  { title: 'Then the model sizes each one to your risk.', body: 'More where the model is surer, less where it isn\'t, and never more than your plan allows.' },
  { title: 'A person signs off. And we invest alongside you.', body: 'Your advisor walks you through every change before it happens. Our own desk trades the same list with its own capital.' },
];

export default function QuantStory() {
  const ref = useRef(null), progress = useRef(0);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    progress.current = v;
    setStep(Math.min(steps.length - 1, Math.floor(v * steps.length)));
  });
  const s = steps[step];
  const phone = useMediaQuery('(max-width: 899px)');
  // one fixed spot for every step, so the scene never jumps: the cube and ring just touch the label
  const label = useRef(null), scene = useRef(null), [dip, setDip] = useState(0);
  useEffect(() => {
    if (!phone) return;
    const fit = () => {
      // layout boxes, not screen rects: the scene's own slide must not feed back into the sum
      const sc = scene.current, top = label.current.getBoundingClientRect().top - sc.parentElement.getBoundingClientRect().top;
      const R = Math.min(sc.offsetWidth * 0.22, sc.offsetHeight * 0.26) * 1.12; // MarketUniverse's radius at scale 1.12
      setDip(Math.max(0, top + 8 - (sc.offsetTop + sc.offsetHeight / 2 + REACH * R)));
    };
    fit(); addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [phone]);

  return (
    <Box ref={ref} id="model" component="section" aria-label="How our model picks stocks" sx={{ position: 'relative', height: `${steps.length * 90 + 40}vh` }}>
      <Box sx={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
        background: '#fff' }}>
        {/* the scene takes the right of the screen on desktop and the whole screen behind the text on phones */}
        <Box ref={scene} sx={{ position: 'absolute', top: { xs: 64, md: 0 }, bottom: { xs: '38%', md: 0 }, left: { xs: 0, md: '34%' }, right: 0, transform: { xs: `translateY(${dip}px)`, md: 'none' }, maskImage: { xs: 'linear-gradient(to bottom, #000 70%, transparent 100%)', md: 'linear-gradient(to right, transparent 0, #000 14%)' } }}>
          <MarketUniverse progress={progress} {...(phone ? { cyAt: 0.5, scale: 1.12, fill: PHONE_FILL } : {})} />
        </Box>

        <Container maxWidth="xl" sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: { xs: 'flex-end', md: 'center' }, pb: { xs: 11, md: 0 } }}>
          <Box sx={{ width: { xs: '100%', md: '36%' }, pt: { md: 8 } }}>
            <Typography ref={label} sx={{ fontSize: 14, fontWeight: 600, color: green, mb: { xs: 1.5, md: 3 } }}>How our model picks</Typography>
            <Box sx={{ position: 'relative', minHeight: { xs: 190, md: 280 } }}>
              <AnimatePresence mode="wait">
                <Box key={step} component={m.div} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.35 }}>
                  <Typography component="h2" sx={{ fontSize: { xs: '1.75rem', md: '2.5rem', lg: '2.9rem' }, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.025em', color: ink, textShadow: { xs: '0 0 18px #fff, 0 0 6px #fff', md: 'none' } }}>{s.title}</Typography>
                  <Typography sx={{ mt: 2, fontSize: { xs: '1rem', md: '1.15rem' }, lineHeight: 1.65, color: 'text.secondary', maxWidth: 460 }}>{s.body}</Typography>
                </Box>
              </AnimatePresence>
            </Box>
            {/* where you are in the story */}
            <Stack direction="row" spacing={1} sx={{ mt: { xs: 2, md: 4 } }}>
              {steps.map((_, i) => (
                <Box key={i} sx={{ height: 4, borderRadius: 2, width: i === step ? 36 : 14, bgcolor: i === step ? (i === 2 ? gold : green) : 'rgba(18,40,74,.15)', transition: 'all .35s' }} />
              ))}
            </Stack>
            {/* phones: the paragraph above already says this, and the cards would push the text into the scene */}
            <Box sx={{ mt: 3, display: step === steps.length - 1 ? { xs: 'none', md: 'flex' } : 'none', gap: 1.5, flexWrap: 'wrap' }}>
              {[['A', 'Your advisor', 'Checks every change with you'], ['₹', 'Our desk', 'Same list, our own capital']].map(([i, t, d]) => (
                <Stack key={t} component={m.div} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} direction="row" spacing={1.2}
                  sx={{ alignItems: 'center', bgcolor: '#fff', borderRadius: 3, px: 1.5, py: 1.2, boxShadow: '0 18px 36px -20px rgba(10,24,48,.35)' }}>
                  <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: t === 'Our desk' ? gold : navy, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, fontWeight: 700 }}>{i}</Box>
                  <Box>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink, lineHeight: 1.2 }}>{t}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{d}</Typography>
                  </Box>
                </Stack>
              ))}
            </Box>
            <Typography sx={{ mt: 3, fontSize: 12, color: 'text.secondary', display: { xs: 'none', md: 'block' } }}>Sample market, for illustration only. Model scores don't guarantee returns.</Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
