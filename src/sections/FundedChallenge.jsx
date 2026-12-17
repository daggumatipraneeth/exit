import { useState } from 'react';
import { Box, Container, Typography, Button, Stack } from '@mui/material';
import CheckIcon from '@mui/icons-material/CheckRounded';
import { m } from 'framer-motion';
import { tradeUrl } from '../config';
import { ink } from '../theme';

const ease = [0.22, 1, 0.36, 1];
// Light wealth palette: emerald for growth, champagne gold for the finer details.
const emerald = '#0B7A53';
const gold = '#B8913F';
const soft = '#4A5670';
const faint = 'rgba(18,40,74,.1)';

// How it works, in order, so the steps are numbered.
const steps = [
  ['Get a fully funded account', 'Sign up on Exit Trade and trade a fully funded account backed by Exit’s capital.'],
  ['Prove your skill', 'Reach the profit target while staying within the daily and overall loss limits.'],
  ['Keep your profit share', 'Keep a share of the profits you make on your funded account.'],
];

const perks = [
  ['Rules you can read in a minute', 'The target, the loss limits and the minimum trading days are shown before you start.'],
  ['Progress you can see', 'Your dashboard shows how close you are to the target and how much room is left.'],
  ['Your savings stay put', 'You trade Exit’s capital, not your own money.'],
];

// Sample account balance: a dip that stays above the loss limit, then a climb to the target.
const W = 600, H = 300, TARGET = 64, START = 184, LIMIT = 262;
const ys = [184, 176, 181, 164, 170, 154, 161, 174, 194, 210, 202, 186, 170, 156, 146, 126, 117, 100, 88, 74, TARGET];
const pts = ys.map((y, i) => [(i * W) / (ys.length - 1), y]);
const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y}`).join(' ');
const area = `${line} L${W} ${H} L0 ${H} Z`;

function ChallengeChart() {
  const [passed, setPassed] = useState(false);
  const label = { fontSize: 12.5, fontWeight: 600 };
  return (
    <Box sx={{ position: 'relative', borderRadius: { xs: 5, md: 6 }, p: { xs: 2.5, md: 3.5 }, bgcolor: '#fff', color: ink,
      border: '1px solid rgba(184,145,63,.22)', boxShadow: '0 40px 80px -48px rgba(11,122,83,.45), 0 2px 6px rgba(18,40,74,.04)' }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography sx={{ fontSize: 13, color: soft }}>Sample funded account</Typography>
          <Typography sx={{ fontSize: { xs: 18, md: 20 }, fontWeight: 600, letterSpacing: '-0.01em' }}>Account balance over 20 trading days</Typography>
        </Box>
        <Box aria-live="polite" sx={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 0.6, px: 1.4, py: 0.5, borderRadius: 99, fontSize: 13, fontWeight: 700,
          transition: 'all .4s', bgcolor: passed ? emerald : '#EEF3F1', color: passed ? '#fff' : soft }}>
          {passed ? <><CheckIcon sx={{ fontSize: 16 }} />Target reached</> : 'Trading'}
        </Box>
      </Stack>

      <Box sx={{ position: 'relative', mt: 2.5 }}>
        <Box component="svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sample chart: the balance dips but stays above the loss limit, then climbs to the profit target."
          sx={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}>
          <defs>
            <linearGradient id="fc-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={emerald} stopOpacity=".18" /><stop offset="1" stopColor={emerald} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* the zone you trade in: between the loss limit and the target */}
          <rect x="0" y={TARGET} width={W} height={LIMIT - TARGET} fill="rgba(11,122,83,.03)" />
          <line x1="0" x2={W} y1={START} y2={START} stroke="rgba(18,40,74,.2)" strokeDasharray="2 6" />
          <line x1="0" x2={W} y1={TARGET} y2={TARGET} stroke={emerald} strokeWidth="1.5" strokeDasharray="6 6" />
          <line x1="0" x2={W} y1={LIMIT} y2={LIMIT} stroke={gold} strokeWidth="1.5" strokeDasharray="6 6" />

          <m.path d={area} fill="url(#fc-area)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 1.4, duration: 0.8 }} />
          <m.path d={line} fill="none" stroke={emerald} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 2.2, ease: [0.45, 0, 0.2, 1] }}
            onAnimationComplete={() => setPassed(true)} />
          {passed && (
            <>
              <m.circle cx={W} cy={TARGET} fill="none" stroke={emerald} strokeWidth="2" initial={{ r: 7, opacity: 0.7 }} animate={{ r: 26, opacity: 0 }} transition={{ duration: 1.4, repeat: 2, ease: 'easeOut' }} />
              <m.circle cx={W} cy={TARGET} fill={emerald} initial={{ r: 0 }} animate={{ r: 7 }} transition={{ duration: 0.3, ease }} />
            </>
          )}
        </Box>

        {/* line labels in HTML so they stay crisp and readable at any width */}
        <Typography sx={{ ...label, position: 'absolute', left: 0, top: `calc(${(TARGET / H) * 100}% - 26px)`, color: emerald }}>Profit target</Typography>
        <Typography sx={{ ...label, position: 'absolute', left: 0, top: `calc(${(START / H) * 100}% + 6px)`, color: 'rgba(18,40,74,.5)', fontWeight: 500 }}>Starting balance</Typography>
        <Typography sx={{ ...label, position: 'absolute', left: 0, top: `calc(${(LIMIT / H) * 100}% + 6px)`, color: gold }}>Loss limit</Typography>

        <Box component={m.div} initial={false} animate={passed ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.9 }} transition={{ duration: 0.4, ease }}
          sx={{ display: { xs: 'none', sm: 'block' }, position: 'absolute', right: { sm: 4, md: 16 }, top: '56%', px: 1.6, py: 0.9, borderRadius: 3, bgcolor: '#fff', color: ink, border: '1px solid rgba(184,145,63,.3)',
            boxShadow: '0 20px 40px -16px rgba(11,122,83,.4)' }}>
          <Typography sx={{ fontSize: 14, fontWeight: 700, lineHeight: 1.2 }}>Profit target reached</Typography>
          <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>Your profit share is earned</Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 3, pt: 2.5, borderTop: `1px solid ${faint}`, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 2 }}>
        {[['Trading days', '20 of 20'], ['Rules broken', 'None'], ['Account', 'Fully funded']].map(([k, v]) => (
          <Box key={k}>
            <Typography sx={{ fontSize: 12.5, color: soft }}>{k}</Typography>
            <Typography sx={{ mt: 0.3, fontSize: { xs: 15, md: 17 }, fontWeight: 600 }}>{v}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default function FundedChallenge() {
  return (
    <Box id="funded" component="section" sx={{ position: 'relative', overflow: 'hidden', color: ink, py: { xs: 10, md: 15 }, scrollMarginTop: 64,
      background: 'radial-gradient(50% 60% at 85% 0%, rgba(15,157,107,.1), transparent 70%), radial-gradient(40% 50% at 0% 100%, rgba(201,165,75,.12), transparent 70%), linear-gradient(180deg, #F3F8F5 0%, #FBFAF5 100%)' }}>
      {/* fine champagne-gold rings, top right */}
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {[360, 560, 760].map((d) => <Box key={d} sx={{ position: 'absolute', right: -d / 2.6, top: -d / 2.6, width: d, height: d, borderRadius: '50%', border: '1px solid rgba(184,145,63,.22)' }} />)}
      </Box>

      <Container maxWidth="xl" sx={{ position: 'relative' }}>
        <Box sx={{ display: 'grid', gap: { xs: 5, md: 8 }, alignItems: 'center', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '0.9fr 1.1fr' } }}>
          <Box>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, pl: 0.6, pr: 1.6, py: 0.6, borderRadius: 99, bgcolor: '#fff', border: '1px solid rgba(184,145,63,.25)', fontSize: 13.5 }}>
              <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: 99, bgcolor: emerald, color: '#fff', fontWeight: 700, fontSize: 12 }}>New</Box>
              Fully funded accounts on Exit Trade
            </Box>
            <Typography variant="h2" sx={{ mt: 3, fontSize: { xs: '3rem', sm: '4rem', md: '4.4rem', lg: '5.4rem' }, lineHeight: 0.98, letterSpacing: '-0.045em', color: ink }}>
              Your skill.<br />Our capital.
            </Typography>
            <Typography sx={{ mt: 3, maxWidth: 470, color: soft, fontSize: { xs: '1.05rem', md: '1.2rem' }, lineHeight: 1.7 }}>
              Good traders are often held back by the size of their own account. Get a fully funded account on
              Exit Trade and prove your skill with our capital.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4.5, alignItems: { sm: 'center' } }}>
              <Button size="large" variant="contained" href={tradeUrl}
                sx={{ py: 1.8, px: 4, fontSize: 17, boxShadow: '0 18px 36px -14px rgba(11,122,83,.6)' }}>
                Get a funded account
              </Button>
            </Stack>
          </Box>
          <ChallengeChart />
        </Box>

        {/* the path, laid out as a track */}
        <Box component="ol" sx={{ position: 'relative', m: 0, mt: { xs: 6, md: 12 }, p: 0, listStyle: 'none', display: 'grid', gap: { xs: 4, md: 5 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
          <Box aria-hidden sx={{ display: { xs: 'none', md: 'block' }, position: 'absolute', top: 23, left: 48, right: '33%', height: 2,
            background: `linear-gradient(90deg, rgba(18,40,74,.15), ${emerald})` }} />
          {steps.map(([title, body], i) => (
            <Box component="li" key={title} sx={{ position: 'relative', display: 'grid', gridTemplateColumns: { xs: '48px 1fr', md: '1fr' }, gap: { xs: 2, md: 2.5 } }}>
              <Box sx={{ position: 'relative', width: 48, height: 48, borderRadius: '50%', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 18,
                bgcolor: i === 2 ? emerald : '#fff', color: i === 2 ? '#fff' : ink, border: i === 2 ? 0 : '1.5px solid rgba(18,40,74,.2)',
                boxShadow: i === 2 ? `0 0 0 6px #fff, 0 0 0 7px ${gold}, 0 14px 30px -10px rgba(11,122,83,.55)` : 'none' }}>{i + 1}</Box>
              <Box>
                <Typography sx={{ fontSize: { xs: 20, md: 22 }, fontWeight: 600, letterSpacing: '-0.015em' }}>{title}</Typography>
                <Typography sx={{ mt: 1, color: soft, lineHeight: 1.7, maxWidth: 380 }}>{body}</Typography>
              </Box>
            </Box>
          ))}
        </Box>

        <Box sx={{ mt: { xs: 5, md: 9 }, pt: { xs: 4, md: 5 }, borderTop: `1px solid ${faint}`,
          display: 'grid', gap: { xs: 3, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' } }}>
          {perks.map(([title, body]) => (
            <Box key={title}>
              <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
              <Typography variant="body2" sx={{ mt: 0.8, color: soft, lineHeight: 1.7 }}>{body}</Typography>
            </Box>
          ))}
        </Box>

        <Typography variant="caption" component="p" sx={{ mt: { xs: 5, md: 6 }, color: soft, opacity: 0.8, lineHeight: 1.7 }}>
          The chart is a sample, for illustration only. Trading involves risk. Past results are not
          indicative of future returns. Full rules and profit share are on Exit Trade before you sign up.
        </Typography>
      </Container>
    </Box>
  );
}
