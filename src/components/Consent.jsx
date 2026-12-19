import { useEffect, useState } from 'react';
import { Box, Button, Link, Typography } from '@mui/material';
import { analyticsEnabled, getConsent, setConsent } from '../analytics';
import { ink, line } from '../theme';

function useConsent() {
  const [c, setC] = useState(getConsent);
  useEffect(() => {
    const on = () => setC(getConsent());
    window.addEventListener('exit:consent', on);
    return () => window.removeEventListener('exit:consent', on);
  }, []);
  return c;
}

/** Bottom bar until the visitor chooses; nothing is tracked before Accept. */
export function ConsentBanner() {
  const consent = useConsent();
  if (!analyticsEnabled() || consent) return null;
  return (
    <Box role="region" aria-label="Analytics consent" sx={{
      position: 'fixed', zIndex: 1400, left: 16, right: { xs: 16, sm: 'auto' }, bottom: { xs: 88, sm: 16 }, maxWidth: 520,
      p: 2, borderRadius: 3, border: `1px solid ${line}`, bgcolor: '#fff', boxShadow: '0 12px 40px rgba(10,24,48,.18)',
      display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap',
    }}>
      <Typography variant="body2" sx={{ flex: '1 1 240px', color: ink }}>
        We use Google Analytics to see how this site is used. No ads, nothing sold. <Link href="#/privacy">Privacy policy</Link>
      </Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Button size="small" variant="outlined" onClick={() => setConsent('denied')} sx={{ py: 0.75, px: 2 }}>Decline</Button>
        <Button size="small" variant="contained" onClick={() => setConsent('granted')} sx={{ py: 0.75, px: 2 }}>Accept</Button>
      </Box>
    </Box>
  );
}

/** The Privacy policy's switch: shows the current choice and flips it. */
export function ConsentChoice() {
  const consent = useConsent();
  if (!analyticsEnabled()) return null;
  const on = consent === 'granted';
  return (
    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap', mb: 1.5 }}>
      <Typography sx={{ color: 'text.secondary' }}>Analytics on this browser: <strong>{on ? 'allowed' : 'off'}</strong></Typography>
      <Button size="small" variant="outlined" onClick={() => setConsent(on ? 'denied' : 'granted')} sx={{ py: 0.5, px: 2 }}>{on ? 'Turn off' : 'Allow'}</Button>
    </Box>
  );
}
