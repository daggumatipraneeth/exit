// All business details live here. Replace the STUB values before going live.
export const company = {
  name: 'Exit Stocks Broker Private Limited',
  short: 'Exit',
  tagline: 'Build wealth with clarity. Exit with confidence.',
  phone: '+91 99890 29916', // the one number for calls and WhatsApp, shown everywhere
  whatsapp: '919989029916', // digits only, with country code
  site: 'https://exitstocks.com',
  email: 'contact@exitstocks.com',
};

export const offices = [
  {
    city: 'Hyderabad',
    tag: 'Registered Office',
    address: "Jain Sadguru Image's Capital Park, Door No. 1-98/1/JSIC/308, 3rd Floor, Unit No. 308, Image Gardens Road, VIP Hills, Jaihind Enclave, Madhapur, Hyderabad, Telangana 500081",
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM',
    mapQuery: "Jain Sadguru Image's Capital Park, Madhapur, Hyderabad",
  },
  {
    city: 'Guntur',
    tag: 'Branch Office',
    address: 'White House Apartments, 1st Floor, Opp. Kundula Road, 6th Line, Brindavan Gardens, Guntur, Andhra Pradesh 522006',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM',
    mapQuery: 'White House Apartments, Kundula Road, Brindavan Gardens, Guntur',
  },
  {
    city: 'Kurnool',
    tag: 'Branch Office',
    address: 'Shop No. 1, 4th Floor, Skanda Business Hub, Abdullah Khan Estate, Kurnool, Andhra Pradesh 518001',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM',
    mapQuery: 'Skanda Business Hub, Abdullah Khan Estate, Kurnool',
  },
  {
    city: 'Ongole',
    tag: 'Branch Office',
    address: 'Trunk Road, Opp. Studio & Croma Complex, Ongole, Andhra Pradesh 523001',
    hours: 'Mon – Sat · 9:00 AM – 6:30 PM',
    mapQuery: 'Croma, Trunk Road, Ongole, Andhra Pradesh',
  },
];

// Google Analytics 4 web stream, shared with Exit Trade; public by design. Empty = no analytics and no consent banner.
export const gaMeasurementId = 'G-366XWVG14Z';

// Funded-account challenge, run on Exit Trade.
export const tradeUrl = 'https://trade.exitstocks.com';
// Exit Trade launch: funded-account hero slide + section, nav link, and Login → Exit Trade. Flip to true when trade web is ready.
export const tradeLive = true;
// Funded account shown, but Exit Trade isn't open: its buttons say "Coming soon" and link nowhere. Flip to true at launch.
export const tradeOpen = false;

// Shown as "coming soon"; not offered on the contact form until they open (and added to office_names()).
export const upcoming = ['KPHB, Hyderabad', 'Nellore'];

export const stats = [
  { value: 12, suffix: '+', label: 'Years of market experience' }, // STUB
  { value: 5000, suffix: '+', label: 'Families advised' }, // STUB
  { value: 250, prefix: '₹', suffix: ' Cr+', label: 'Assets under advice' }, // STUB
  { value: offices.length, suffix: '', label: 'Offices across AP & Telangana' },
];

// What visitors can ask about on the contact form (also used when staff add a request).
export const interests = ['Stock Advisory', 'Mutual Funds / SIP', 'Portfolio Management', 'Wealth Management', 'Retirement Planning', 'Tax Planning', 'Insurance', 'Demat / IPO', 'Something else'];
