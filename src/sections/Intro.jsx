import { useEffect, useState } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useReducedMotion } from 'framer-motion';
import { keyframes } from '@emotion/react';
import { ChipIcon, CardIcon, RupeeIcon } from '../components/IntroIcons';
import { tradeLive } from '../config';

const float = keyframes`0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); }`;
const glow = keyframes`0%, 100% { opacity: .55; } 50% { opacity: .9; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`;
// Every animation here is CSS on transform or opacity, so the graphics chip runs it on its own: it stays smooth
// even while the phone is busy building the page underneath.
const pressKey = keyframes`0% { transform: none; } 30% { transform: translateY(14px) scale(.9); } 100% { transform: translateY(-6px) scale(1.04); }`;
const flash = keyframes`from { transform: scale(.4); opacity: .9; } to { transform: scale(3.2); opacity: 0; }`;
const easeOut = 'cubic-bezier(.22,1,.36,1)';
// background: specks of light that drift up and twinkle, over a faint grid that slowly slides
const drift = keyframes`from { transform: translateY(0); } to { transform: translateY(-110vh); }`;
const twinkle = keyframes`0%, 100% { opacity: .15; } 50% { opacity: .9; }`;
const pan = keyframes`from { transform: translateY(-48px); } to { transform: translateY(0); }`;
// fixed, not random, so the scatter is the same on every visit and on every render
const specks = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37 + 11) % 100, top: (i * 53 + 7) % 100 + 10, size: 1 + (i % 3), cyan: i % 4 === 0,
  dur: 18 + (i * 7) % 16, delay: -((i * 11) % 30), tw: 2.5 + (i % 5) * 0.8,
}));
const appear = (delay) => ({ animation: `${rise} .9s cubic-bezier(.22,1,.36,1) ${delay}s both`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } });

// The first screen: only the glass key. Pressing it plays a key press and a prism flash, then the curtain lifts
// on the page, which App has already put underneath.
export default function Intro({ onEnter, onGone }) {
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = ''; };
  }, []);
  // the press and the curtain start first; the page is built underneath a beat later, once they're running on their own
  const press = () => { if (pressed) return; setPressed(true); setTimeout(onEnter, 160); setTimeout(onGone, 1600); }; // the second is a backstop in case the end of the slide is never reported

  return (
    <Box onTransitionEnd={(e) => e.target === e.currentTarget && onGone()}
      sx={{ position: 'fixed', inset: 0, zIndex: 1400, bgcolor: '#050507', color: '#E8EEF8', overflow: 'hidden', willChange: 'transform',
        transform: pressed && !reduce ? 'translateY(-100%)' : 'none', opacity: pressed && reduce ? 0 : 1,
        transition: reduce ? 'opacity .3s' : `transform .85s ${easeOut} .45s`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: { xs: 3, md: 4 } }}>
      {/* faint grid, fading out towards the edges */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.5, overflow: 'hidden',
        WebkitMask: 'radial-gradient(60% 60% at 50% 50%, #000, transparent)', mask: 'radial-gradient(60% 60% at 50% 50%, #000, transparent)' }}>
        <Box sx={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: '-48px', willChange: 'transform',
        backgroundImage: 'linear-gradient(rgba(90,127,184,.14) 1px, transparent 1px), linear-gradient(90deg, rgba(90,127,184,.14) 1px, transparent 1px)',
        backgroundSize: '48px 48px', animation: reduce ? 'none' : `${pan} 6s linear infinite` }} />
      </Box>
      {/* specks of light rising */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {specks.map((p, i) => (
          <Box key={i} sx={{ position: 'absolute', left: `${p.left}%`, top: `${p.top}%`, animation: reduce ? 'none' : `${drift} ${p.dur}s linear ${p.delay}s infinite` }}>
            <Box sx={{ width: p.size, height: p.size, borderRadius: '50%', bgcolor: p.cyan ? '#3FD0E0' : '#E8EEF8',
              boxShadow: `0 0 ${p.size * 4}px ${p.cyan ? '#3FD0E0' : 'rgba(232,238,248,.8)'}`,
              animation: reduce ? 'none' : `${twinkle} ${p.tw}s ease-in-out ${p.delay % 5}s infinite` }} />
          </Box>
        ))}
      </Box>
      {/* Key Blue light behind the key */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', animation: reduce ? 'none' : `${glow} 5s ease-in-out infinite`, willChange: 'opacity',
        background: 'radial-gradient(40% 45% at 50% 45%, rgba(10,46,138,.55), transparent 70%)' }} />

      <ButtonBase onClick={press} aria-label="Enter Exit" disableRipple
        sx={{ position: 'relative', borderRadius: 6, willChange: 'transform', animation: reduce ? 'none' : `${float} 4.5s ease-in-out infinite` }}>
        <Box component="img" src="media/exit-keycap.webp" alt="exit." draggable={false} decoding="async" fetchPriority="high"
          sx={{ display: 'block', willChange: 'transform', animation: pressed && !reduce ? `${pressKey} .45s ${easeOut} both` : 'none', height: 'min(58svh, 560px, 112vw)', width: 'auto', filter: 'drop-shadow(0 30px 60px rgba(10,46,138,.45))' }} />
        {/* prism flash: a ring of the key's own colours that spreads out from it */}
        {pressed && !reduce && (
          <Box component="span" aria-hidden
            sx={{ animation: `${flash} .9s ${easeOut} both`, position: 'absolute', left: '50%', top: '50%', width: 240, height: 240, ml: '-120px', mt: '-120px', borderRadius: '50%', pointerEvents: 'none',
              background: `conic-gradient(#3FD0E0, #7B5CFF, #C24BD6, #F2C14E, #3FD0E0)`,
              WebkitMask: 'radial-gradient(closest-side, transparent 78%, #000 80%, #000 100%)', mask: 'radial-gradient(closest-side, transparent 78%, #000 80%, #000 100%)' }} />
        )}
      </ButtonBase>

      {/* what's inside, said plainly: one row of what Exit does */}
      <Box onClick={press} sx={{ position: 'relative', px: { xs: 1, sm: 3 }, width: { xs: '100%', sm: 'auto' }, maxWidth: { xs: 420, sm: 'none' }, textAlign: 'center', cursor: 'pointer', color: '#E8EEF8', opacity: pressed ? 0 : 1, transition: 'opacity .3s' }}>
        <Typography sx={{ ...appear(0.6), fontSize: { xs: 13, md: 14 }, letterSpacing: '0.04em', color: 'rgba(232,238,248,.7)' }}>Tap to enter the world of</Typography>
        {/* equal columns, so the middle one sits exactly under the key whatever the labels' lengths */}
        <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridAutoColumns: { xs: '1fr', sm: '230px' }, justifyContent: 'center', mt: { xs: 1.5, md: 2 } }}>
          {[[ChipIcon, 'AI‑powered quant‑driven investing'], ...(tradeLive ? [[CardIcon, 'Funded accounts']] : []), [RupeeIcon, 'Financial services']].map(([Icon, label], i) => (
            <Box key={label} sx={{ ...appear(0.9 + i * 0.2), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: { xs: 0.75, md: 1 },
              px: { xs: 1, sm: 2 }, borderLeft: i ? '1px solid rgba(232,238,248,.2)' : 0 }}>
              <Box sx={{ width: { xs: 40, md: 50 }, height: { xs: 40, md: 50 }, filter: 'drop-shadow(0 0 10px rgba(63,208,224,.35))' }}><Icon /></Box>
              <Typography sx={{ fontSize: { xs: 12, md: 14 }, fontWeight: 600, lineHeight: 1.3 }}>{label}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
