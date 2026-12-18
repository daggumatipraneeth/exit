import { useEffect, useState } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import { animate, m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
// Emerald card with champagne-gold details: the wealth palette, not the trading-terminal one.
const champagne = '#F1DDA4';

const ease = [0.22, 1, 0.36, 1];
const curve = 'M0 62 L22 56 L40 60 L62 46 L80 51 L104 36 L122 41 L146 27 L164 31 L188 16 L206 20 L230 4';
const soft = 'rgba(255,255,255,.72)';

// The Exit Trade funded account as a premium card. It tilts towards the pointer; on touch screens it sways gently instead.
export default function FundedCard({ active }) {
  const reduce = useReducedMotion();
  const [touch] = useState(() => window.matchMedia('(hover: none)').matches);
  // Resting pose is slightly turned, so it reads as a physical card before anyone touches it.
  const REST = [0.7, 0.36];
  const mx = useMotionValue(REST[0]), my = useMotionValue(REST[1]);
  const sx = useSpring(mx, { stiffness: 140, damping: 18 }), sy = useSpring(my, { stiffness: 140, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-16, 16]);
  const rotateX = useTransform(sy, [0, 1], [11, -11]);
  const glare = useTransform([sx, sy], ([x, y]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.2), transparent 48%)`);

  useEffect(() => {
    if (!touch || reduce || !active) return;
    const a = animate(mx, [0.25, 0.75], { duration: 4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' });
    const b = animate(my, [0.4, 0.6], { duration: 5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' });
    return () => { a.stop(); b.stop(); };
  }, [touch, reduce, active, mx, my]);

  const follow = (e) => {
    if (touch || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { mx.set(REST[0]); my.set(REST[1]); };

  return (
    <Box onPointerMove={follow} onPointerLeave={reset} sx={{ perspective: 1100, p: { xs: 1, md: 3 }, mx: 'auto' }}>
      <Box component={m.div} style={reduce ? undefined : { rotateX, rotateY }}
        role="img" aria-label="Sample Exit Trade fully funded account card"
        sx={{ position: 'relative', width: { xs: 'min(76vw, 310px)', sm: 400, lg: 460 }, aspectRatio: '1.586', borderRadius: { xs: '18px', md: '24px' }, overflow: 'hidden',
          transformStyle: 'preserve-3d', color: '#fff',
          background: 'linear-gradient(135deg, #3F72B8 0%, #2A5592 45%, #17345F 100%)',
          boxShadow: '0 0 0 1px rgba(255,255,255,.18) inset, 0 50px 90px -40px rgba(23,52,95,.6), 0 18px 40px -24px rgba(23,52,95,.5)' }}>
        {/* brushed-metal grain, a blue aura, and a glare that follows the tilt */}
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,.028) 0 2px, transparent 2px 7px)' }} />
        <Box aria-hidden sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(70% 60% at 100% 0%, rgba(241,221,164,.28), transparent 62%)' }} />
        <Box aria-hidden component={m.div} style={{ background: glare }} sx={{ position: 'absolute', inset: 0 }} />

        <Box sx={{ position: 'relative', height: '100%', p: { xs: 2.2, sm: 2.8, lg: 3.2 }, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
              <Box component="img" src="media/exit-wordmark.svg" alt="" sx={{ height: { xs: 16, md: 19 }, filter: 'brightness(0) invert(1)' }} />
              <Typography sx={{ fontSize: { xs: 13, md: 15 }, fontWeight: 600, color: champagne }}>Trade</Typography>
            </Stack>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.7, px: 1.2, py: 0.4, borderRadius: 99, bgcolor: champagne, color: '#17345F', fontSize: { xs: 11.5, md: 13 }, fontWeight: 700 }}>
              <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: '#17345F' }} />Funded
            </Box>
          </Stack>

          <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
            {/* the card chip */}
            <Box aria-hidden sx={{ flexShrink: 0, width: { xs: 38, md: 48 }, height: { xs: 28, md: 36 }, borderRadius: '7px', position: 'relative',
              background: 'linear-gradient(135deg, #F1DDA4 0%, #C9A54B 55%, #9C7A2C 100%)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.15)' }}>
              <Box sx={{ position: 'absolute', inset: '30% 0', borderTop: '1px solid rgba(0,0,0,.2)', borderBottom: '1px solid rgba(0,0,0,.2)' }} />
              <Box sx={{ position: 'absolute', inset: '0 38%', borderLeft: '1px solid rgba(0,0,0,.2)', borderRight: '1px solid rgba(0,0,0,.2)' }} />
            </Box>
            <Box aria-hidden component="svg" viewBox="0 0 236 66" sx={{ flex: 1, height: { xs: 40, md: 54 }, overflow: 'visible', filter: 'drop-shadow(0 0 5px rgba(241,221,164,.6))' }}>
              <m.path d={curve} fill="none" stroke={champagne} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: active ? 1 : 0 }} transition={{ delay: active ? 0.35 : 0, duration: active ? 1.3 : 0.2, ease }} />
              <m.circle cx="230" cy="4" r="4" fill={champagne} initial={{ opacity: 0 }} animate={{ opacity: active ? 1 : 0 }} transition={{ delay: active ? 1.5 : 0, duration: 0.3 }} />
            </Box>
          </Stack>

          <Box>
            <Typography sx={{ fontSize: { xs: 15, md: 19 }, letterSpacing: '0.18em', fontVariantNumeric: 'tabular-nums', opacity: 0.9 }}>•••• •••• •••• 2026</Typography>
            <Stack direction="row" sx={{ mt: { xs: 1, md: 1.5 }, justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <Box>
                <Typography sx={{ fontSize: { xs: 10.5, md: 12 }, color: soft }}>Account holder</Typography>
                <Typography sx={{ fontSize: { xs: 14, md: 16 }, fontWeight: 600 }}>Your name</Typography>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Typography sx={{ fontSize: { xs: 10.5, md: 12 }, color: soft }}>Capital</Typography>
                <Typography sx={{ fontSize: { xs: 14, md: 16 }, fontWeight: 600 }}>Fully funded by Exit</Typography>
              </Box>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
