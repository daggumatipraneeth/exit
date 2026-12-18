// Small pieces shared by portal pages.
import { useState } from 'react';
import { Box, Typography, Chip, Button, Link, IconButton, Popover } from '@mui/material';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import { money } from '../finance';
import { accent, gain, ink, line, loss, navy } from '../theme';

// Dates travel as 'YYYY-MM-DD' strings. Exit works in India time, whatever time zone a phone or laptop is set to:
// "today" is India's date, timestamps show in IST, and a time typed in is read as IST.
export const IST = 'Asia/Kolkata';
export const iso = (d) => d.toLocaleDateString('en-CA');
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: IST });
// <input type="datetime-local"> value for now in IST ('YYYY-MM-DDTHH:mm'), and that value back as an IST instant.
export const istNowInput = () => new Date().toLocaleString('sv-SE', { timeZone: IST }).slice(0, 16).replace(' ', 'T');
export const istInputToISO = (v) => `${v}:00+05:30`;
// Indian mobiles in one style, '+91 98765 43210', however they were typed; anything else as typed.
export const phoneText = (v) => {
  const d = (v ?? '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^\d{10}$/.test(d) ? `+91 ${d.slice(0, 5)} ${d.slice(5)}` : v;
};
export const shift = (date, days) => { const d = new Date(`${date}T00:00`); d.setDate(d.getDate() + days); return iso(d); };
// Takes a 'YYYY-MM-DD' day or a full timestamp (shown on its IST day, not its UTC one).
export const fmtDate = (date, opts = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  date.length > 10 ? new Date(date).toLocaleDateString('en-IN', { ...opts, timeZone: IST })
    : new Date(`${date}T00:00`).toLocaleDateString('en-IN', opts);
export const shortDate = (date) => fmtDate(date, { day: 'numeric', month: 'short', year: 'numeric' });
export const monthName = (date) => fmtDate(date, { month: 'long', year: 'numeric' });
export const sum = (rows, key) => rows.reduce((t, r) => t + Number(r[key]), 0);

export const tone = (v) => (Number(v) < 0 ? loss : Number(v) > 0 ? gain : 'text.secondary');

// Coloured, signed rupee amount that never wraps. abs: show without sign (for "made"/"lost" copy), keep the colour.
export function Signed({ value, signed = true, abs, sx }) {
  return (
    <Box component="span" sx={{ color: tone(value), fontWeight: 600, whiteSpace: 'nowrap', ...sx }}>
      {abs ? money(Math.abs(value)) : money(value, signed)}
    </Box>
  );
}

export function Panel({ title, action, children, sx }) {
  return (
    <Box component="section" sx={{ bgcolor: '#fff', border: `1px solid ${line}`, borderRadius: 2, ...sx }}>
      {title && (
        <Box
          sx={{
            display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, px: { xs: 2, md: 3 }, py: 1.75, borderBottom: `1px solid ${line}`,
            '& > .MuiButton-text': { px: 1.5, mr: -1.5 }, // text sits on the panel's right edge, like the content below
          }}
        >
          <Typography variant="h6" component="h2" sx={{ fontSize: '1.05rem', flex: 1, minWidth: 'fit-content' }}>{title}</Typography>
          {action}
        </Box>
      )}
      {children}
    </Box>
  );
}

// One label/value pair in a details list.
export function Field({ label, children }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{children || '–'}</Typography>
    </Box>
  );
}

// Status pills: one shape everywhere, colour by meaning. good = done/healthy, attention = needs someone,
// progress = under way, neutral = nothing to do, bad = stopped.
const tones = {
  good: ['#E3F5EC', '#0B6E4B'],
  attention: ['#FFF1DB', '#8A4B00'],
  progress: ['#E6EEFA', '#1F4E8C'],
  neutral: ['#EDF1F5', '#4A5670'],
  bad: ['#FBE6E4', '#9B2C20'],
};
export function Pill({ label, tone = 'neutral', small }) {
  const [bg, fg] = tones[tone];
  return (
    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', height: small ? 20 : 24, px: small ? 1 : 1.25, borderRadius: 999, bgcolor: bg, color: fg, fontSize: small ? 11.5 : 12.5, fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>
      {label}
    </Box>
  );
}

const statusLook = {
  draft: ['Draft', 'neutral'],
  awaiting_signature: ['Awaiting signature', 'attention'],
  pending_approval: ['Pending approval', 'attention'],
  active: ['Active', 'good'],
  rejected: ['Rejected', 'bad'],
  closed: ['Closed', 'neutral'],
};
export function StatusChip({ status, small }) {
  const [label, tone] = statusLook[status];
  return <Pill label={label} tone={tone} small={small} />;
}

export function CapMeter({ covered, cap, thick }) {
  const c = Number(covered);
  const full = c >= Number(cap);
  const fill = cap > 0 ? Math.max(0, Math.min(1, c / cap)) : 0;
  return (
    <Box>
      <Box
        role="meter"
        aria-label="Progress to monthly cap"
        aria-valuemin={0}
        aria-valuemax={Number(cap)}
        aria-valuenow={c}
        sx={{ height: thick ? 10 : 6, borderRadius: 5, bgcolor: '#E6EBF2', overflow: 'hidden' }}
      >
        <Box sx={{ height: 1, width: `${fill * 100}%`, bgcolor: full ? accent : navy, borderRadius: 5 }} />
      </Box>
      <Typography variant="caption" sx={{ display: 'block', mt: 0.5, lineHeight: 1.4, color: c < 0 ? loss : 'text.secondary' }}>
        {full ? `Cap of ${money(cap)} reached` : c < 0 ? `${money(c)} this month, cap ${money(cap)}` : `${money(c)} of ${money(cap)} cap`}
      </Typography>
    </Box>
  );
}

// Row of figures inside one panel, divided by rules; stacks on phones.
// An (i) after a label: tap or click for a short explanation. A popover, not a hover tooltip, so it works on phones.
export function InfoTip({ text, label }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <IconButton size="small" aria-label={`What is ${label}?`} onClick={(e) => setAnchor(e.currentTarget)} sx={{ p: 0.5, ml: 0.25, my: -0.5, verticalAlign: 'middle', color: 'text.secondary' }}>
        <InfoIcon sx={{ fontSize: 16 }} />
      </IconButton>
      <Popover
        open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} slotProps={{ paper: { sx: { p: 2, maxWidth: 300 } } }}
      >
        <Typography variant="body2">{text}</Typography>
      </Popover>
    </>
  );
}

// A label with its (i): the icon is glued to the last word, so a long label wraps with it instead of leaving it alone on a line.
function Labelled({ label, info }) {
  if (!info) return label;
  const cut = label.lastIndexOf(' ') + 1;
  return <>{label.slice(0, cut)}<Box component="span" sx={{ whiteSpace: 'nowrap' }}>{label.slice(cut)}<InfoTip text={info} label={label} /></Box></>;
}

export function Figures({ items }) {
  return (
    <Box
      sx={{
        display: 'grid', gridTemplateColumns: { xs: '1fr', sm: `repeat(${items.length}, minmax(0, 1fr))` },
        bgcolor: '#fff', border: `1px solid ${line}`, borderRadius: 2,
        '& > *:not(:last-child)': { borderBottom: { xs: `1px solid ${line}`, sm: 'none' }, borderRight: { sm: `1px solid ${line}` } },
      }}
    >
      {items.map(({ label, value, note, info }) => (
        <Box
          key={label}
          sx={{
            px: { xs: 2, md: 3 }, py: { xs: 1.5, md: 2.5 }, minWidth: 0,
            display: { xs: 'grid', sm: 'block' }, gridTemplateColumns: '1fr auto', alignItems: 'baseline', columnGap: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary"><Labelled label={label} info={info} /></Typography>
          <Typography component="div" sx={{ fontSize: { xs: '1.2rem', sm: '1.5rem', md: '1.75rem' }, fontWeight: 700, letterSpacing: '-0.02em', mt: { sm: 0.25 }, textAlign: { xs: 'right', sm: 'left' } }}>
            {value}
          </Typography>
          {note && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, gridColumn: '1 / -1' }}>{note}</Typography>}
        </Box>
      ))}
    </Box>
  );
}

// Secondary details separated by dots; on narrow screens they wrap between items, never mid-item.
export function Inline({ items, empty, sx }) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1, color: 'text.secondary', fontSize: 14, ...sx }}>
      {items.length === 0 && empty}
      {items.map((t, i) => (
        <Box component="span" key={t} sx={{ overflowWrap: 'anywhere', '&::after': i < items.length - 1 ? { content: '"·"', ml: 1 } : undefined }}>{t}</Box>
      ))}
    </Box>
  );
}

// Every table: a shaded column-header strip and compact rows with the same padding.
export const tableHead = {
  display: { xs: 'none', md: 'grid' }, px: 3, py: 1, bgcolor: '#F7F9FB', color: 'text.secondary',
  fontSize: 12.5, fontWeight: 500, borderBottom: `1px solid ${line}`,
};
export const tableRow = { px: { xs: 2, md: 3 }, py: { xs: 1.5, md: 1.25 } };

export const rowLink = {
  display: 'grid', alignItems: 'center', color: 'inherit', textDecoration: 'none',
  '&:hover': { bgcolor: '#F8FAFC' },
};

export function PageTitle({ children, action }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2, mb: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700, letterSpacing: '-0.02em', fontSize: { xs: '1.6rem', md: '2.1rem' }, flex: '1 1 auto' }}>
        {children}
      </Typography>
      {action}
    </Box>
  );
}

// ‹ day › picker that sits beside a page title. Phones show a short date ("12 Oct") with the native
// date input laid invisibly over it, so a tap still opens the phone's calendar.
// The native date and month pickers. At least 16px, or iPhones zoom in when one is tapped. The wrapper (pickerBox)
// clips the invisible picker laid over the label on phones, so it can never poke past the screen edge (see theme.js).
export const pickerField = { font: 'inherit', fontSize: 16, fontWeight: 600, color: ink, border: `1px solid ${line}`, borderRadius: 1.5, bgcolor: '#fff', px: 1.5, height: 40 };
export const pickerBox = { position: 'relative', overflow: { xs: 'hidden', sm: 'visible' }, borderRadius: 1.5 };

export function DayNav({ date, setDate, label = 'Choose a day' }) {
  const field = pickerField;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0, mr: { xs: -1, sm: 0 } }}>
      <IconButton aria-label="Previous day" onClick={() => setDate(shift(date, -1))}><ChevronLeft /></IconButton>
      <Box sx={pickerBox}>
        <Box aria-hidden sx={{ ...field, display: { xs: 'flex', sm: 'none' }, alignItems: 'center', whiteSpace: 'nowrap' }}>
          {fmtDate(date, { day: 'numeric', month: 'short' })}
        </Box>
        <Box
          component="input" type="date" aria-label={label} value={date} max={today()}
          onChange={(e) => e.target.value && setDate(e.target.value)}
          sx={{ ...field, position: { xs: 'absolute', sm: 'static' }, inset: 0, width: { xs: 1, sm: 'auto' }, opacity: { xs: 0, sm: 1 } }}
        />
      </Box>
      <IconButton aria-label="Next day" disabled={date >= today()} onClick={() => setDate(shift(date, 1))}><ChevronRight /></IconButton>
    </Box>
  );
}

// Supabase errors carry the Postgres message; show just that.
export const errText = (e) => e?.message ?? String(e);

// "← All customers" style link above a page title.
export function BackLink({ href, children }) {
  return (
    <Link href={href} underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, minHeight: 40, mb: 1, fontWeight: 500 }}>
      <ArrowBackIcon fontSize="small" /> {children}
    </Link>
  );
}

// Pill filters: selected is filled navy, others outlined on the page background.
// Phones: one row that scrolls sideways instead of wrapping.
export function FilterChips({ label, value, onChange, options }) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: 'flex', gap: 1, flexWrap: { xs: 'nowrap', sm: 'wrap' }, overflowX: { xs: 'auto', sm: 'visible' },
        mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 }, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {options.map(([v, text]) => {
        const on = v === value;
        return (
          <Chip
            key={v}
            label={text}
            clickable
            aria-pressed={on}
            onClick={() => onChange(v)}
            color={on ? 'primary' : 'default'}
            variant={on ? 'filled' : 'outlined'}
            sx={{
              height: 40, borderRadius: 999, px: 0.75, flexShrink: 0, fontSize: 14, fontWeight: on ? 600 : 500,
              ...(!on && { borderColor: line, color: 'text.primary', bgcolor: 'transparent', '&:hover': { bgcolor: 'rgba(18,40,74,.06)' } }),
            }}
          />
        );
      })}
    </Box>
  );
}

// Labelled amounts: one row each on phones (label left, value right, never colliding),
// side-by-side columns from the md breakpoint.
export function Pairs({ items, sx }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: `repeat(${items.length}, minmax(0, 1fr))` }, columnGap: 3, rowGap: { xs: 0.75, md: 0 }, minWidth: 0, ...sx }}>
      {items.map(([label, value]) => (
        <Box key={label} sx={{ display: { xs: 'flex', md: 'block' }, justifyContent: 'space-between', alignItems: 'baseline', gap: 2, minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          <Box sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{value}</Box>
        </Box>
      ))}
    </Box>
  );
}

// Long lists render 100 rows at a time so phones stay responsive with thousands of customers.
export const PAGE_ROWS = 100;
export function ShowMore({ shown, total, onMore }) {
  if (shown >= total) return null;
  const next = Math.min(PAGE_ROWS, total - shown);
  return (
    <Box sx={{ p: 1.5, textAlign: 'center', borderTop: `1px solid ${line}` }}>
      <Button onClick={onMore}>Show {next} more ({total - shown} not shown)</Button>
    </Box>
  );
}
