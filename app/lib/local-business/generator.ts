/**
 * Zoth Bolt — One-Shot Local Business Netlify Site Factory
 * Generates a complete, bespoke, production-ready multi-file local business website
 * from minimal inputs (company name, tagline, colors, plus optional industry/contact/services).
 * 100% open-access, zero paywalls, full Schema.org @graph, AEO/SEO, and Netlify security headers.
 */

export type BusinessCategory =
  'home-services' | 'hospitality' | 'salon-wellness' | 'automotive' | 'trades' | 'boutique' | 'fitness' | 'general';

export type HeroArchetype = 'editorial-light' | 'coastal-sand' | 'obsidian-noir';

export interface ServiceItem {
  name: string;
  price: number;
  unit?: string;
  summary: string;
}

export interface LocalBusinessSpec {
  companyName: string;
  tagline: string;
  primaryColor?: string;
  accentColor?: string;
  category?: BusinessCategory;
  heroStyle?: HeroArchetype;
  city?: string;
  zip?: string;
  phone?: string;
  email?: string;
  hours?: string;
  domain?: string;
  ctaLabel?: string;
  heroImageUrl?: string;
  neighborhoods?: string[];
  guarantee?: string;
  services?: ServiceItem[];
}

export interface NormalizedBusinessSpec {
  slug: string;
  companyName: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  primaryInk: string;
  accentInk: string;
  category: BusinessCategory;
  categoryLabel: string;
  schemaType: string;
  heroStyle: HeroArchetype;
  city: string;
  zip: string;
  phone: string;
  phoneE164: string;
  email: string;
  hours: string;
  domain: string;
  canonicalUrl: string;
  ctaLabel: string;
  heroImageUrl: string;
  neighborhoods: string[];
  guarantee: string;
  displayFont: string;
  bodyFont: string;
  googleFontsHref: string;
  services: ServiceItem[];
  faqs: Array<{ q: string; a: string }>;
}

export interface GeneratedSiteBundle {
  slug: string;
  spec: NormalizedBusinessSpec;
  files: Record<string, string>;
  workbenchPrompt: string;
  generatedAt: string;
}

export const INDUSTRY_PRESETS: Record<
  BusinessCategory,
  {
    label: string;
    schemaType: string;
    displayFont: string;
    bodyFont: string;
    googleFontsHref: string;
    defaultHours: string;
    ctaLabel: string;
    services: ServiceItem[];
    faqs: (name: string, city: string, phone: string) => Array<{ q: string; a: string }>;
  }
> = {
  'home-services': {
    label: 'Home & Property Services',
    schemaType: 'HomeAndConstructionBusiness',
    displayFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
    defaultHours: 'Mon–Sat 7:00 AM – 6:00 PM',
    ctaLabel: 'Get Instant Estimate',
    services: [
      {
        name: 'Signature Care Visit',
        price: 65,
        unit: 'per visit',
        summary: 'Full exterior walkthrough, precision upkeep, and photo proof on completion.',
      },
      {
        name: 'Recurring Monthly Plan',
        price: 145,
        unit: 'per month',
        summary: 'Priority weekly or bi-weekly route slot with locked seasonal pricing.',
      },
      {
        name: 'Deep Property Reset',
        price: 240,
        unit: 'flat rate',
        summary: 'Heavy-duty seasonal restoration, detailing, and curb-appeal refresh.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `What areas around ${city} does ${name} serve?`,
        a: `${name} operates local routes across ${city} and surrounding neighborhoods with predictable arrival windows and SMS confirmations.`,
      },
      {
        q: `How quickly can I book an estimate with ${name}?`,
        a: `Use the interactive estimate builder on this page or text/call ${phone || 'our local crew'} to lock your spot—no credit card required up front.`,
      },
      {
        q: 'Are recurring plans locked into annual contracts?',
        a: 'Never. Pause, skip a week, or adjust your service tier anytime by quick text.',
      },
    ],
  },
  hospitality: {
    label: 'Cafe, Dining & Local Food',
    schemaType: 'Restaurant',
    displayFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap',
    defaultHours: 'Tue–Sun 8:00 AM – 9:00 PM',
    ctaLabel: 'Reserve / Order Ahead',
    services: [
      {
        name: 'House Tasting Flight',
        price: 24,
        unit: 'per guest',
        summary: 'Seasonal small-batch selections crafted daily from local ingredients.',
      },
      {
        name: 'Table for Two Experience',
        price: 68,
        unit: 'prix fixe',
        summary: 'Curated chef starters, two signature mains, and house dessert.',
      },
      {
        name: 'Private Event & Catering Box',
        price: 185,
        unit: 'serves 10',
        summary: 'Ready-to-serve spread packaged fresh for local offices and gatherings.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Where is ${name} located in ${city}?`,
        a: `We serve guests daily in ${city} with walk-in seating, quick pickup, and local event catering.`,
      },
      {
        q: 'Can I book catering or a private table online?',
        a: `Yes—build your estimated guest count below or call ${phone || 'our host stand'} for same-week availability.`,
      },
      {
        q: 'Do you accommodate dietary preferences?',
        a: 'Plant-based, gluten-conscious, and nut-free options are prepared separately upon request.',
      },
    ],
  },
  'salon-wellness': {
    label: 'Salon, Barbershop & Wellness',
    schemaType: 'HealthAndBeautyBusiness',
    displayFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap',
    defaultHours: 'Tue–Sat 9:00 AM – 7:00 PM',
    ctaLabel: 'Book Appointment',
    services: [
      {
        name: 'Signature Tailored Session',
        price: 75,
        unit: '60 min',
        summary: 'Consultation, precision craft, hot towel finish, and tailored aftercare.',
      },
      {
        name: 'Restorative Full Treatment',
        price: 135,
        unit: '90 min',
        summary: 'Deep conditioning or therapeutic bodywork with botanical blends.',
      },
      {
        name: 'VIP Monthly Membership',
        price: 190,
        unit: 'per month',
        summary: 'Two priority sessions per month plus complimentary touch-ups.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `How do I reserve a chair or suite at ${name}?`,
        a: `Select your treatment below to send an instant booking request or text ${phone || 'our studio desk'} directly.`,
      },
      {
        q: `Do you welcome first-time clients in ${city}?`,
        a: 'Yes—every first visit begins with a complimentary 10-minute consultation to dial in your exact look or wellness goals.',
      },
      {
        q: 'What is your rescheduling policy?',
        a: 'Give us 24 hours notice by text and we will move your appointment with zero fees.',
      },
    ],
  },
  automotive: {
    label: 'Auto Detailing, Repair & Tint',
    schemaType: 'AutoRepair',
    displayFont: "'Syne', system-ui, sans-serif",
    bodyFont: "'Space Grotesk', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap',
    defaultHours: 'Mon–Sat 8:00 AM – 6:00 PM',
    ctaLabel: 'Build Vehicle Quote',
    services: [
      {
        name: 'Full Interior + Exterior Detail',
        price: 195,
        unit: 'sedan / SUV',
        summary: 'Foam decon wash, clay bar, steam extraction, and SiO2 gloss sealant.',
      },
      {
        name: 'Single-Stage Paint Correction',
        price: 425,
        unit: 'starting at',
        summary: 'Machine polish removing 75%+ swirl marks and restoring mirror depth.',
      },
      {
        name: '3-Year Ceramic Shield',
        price: 695,
        unit: 'installed',
        summary: 'Hydrophobic UV armor across paint, trim, and glass with warranty.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Does ${name} offer mobile service in ${city}?`,
        a: `Yes—we serve ${city} both in-shop and via self-contained mobile rigs with onboard deionized water and power.`,
      },
      {
        q: 'How long does a full detail or ceramic coating take?',
        a: 'Full details take 3–4 hours; paint correction and ceramic packages require a full day for proper curing.',
      },
      {
        q: 'How do I confirm vehicle pricing?',
        a: `Use the instant calculator below or text your year/make/model to ${phone || 'our bay lead'}.`,
      },
    ],
  },
  trades: {
    label: 'HVAC, Electrical, Plumbing & Trades',
    schemaType: 'HomeAndConstructionBusiness',
    displayFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;600&family=Space+Grotesk:wght@600;700&display=swap',
    defaultHours: 'Mon–Sat 7:00 AM – 7:00 PM · 24/7 Urgent Dispatch',
    ctaLabel: 'Dispatch Technician',
    services: [
      {
        name: 'Diagnostic & Safety Inspection',
        price: 89,
        unit: 'credited to work',
        summary: 'Licensed multi-point system audit with upfront flat-rate repair options.',
      },
      {
        name: 'Seasonal Tune-Up & Optimization',
        price: 149,
        unit: 'flat rate',
        summary: 'Preventative calibration, wear-part check, and written efficiency report.',
      },
      {
        name: 'Priority Upgrade / Install',
        price: 450,
        unit: 'estimate base',
        summary: 'Code-compliant installation backed by workmanship & parts warranty.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Is ${name} licensed and insured in ${city}?`,
        a: 'Yes—every technician is fully licensed, background-checked, and carries full liability coverage.',
      },
      {
        q: 'Do you charge hidden overtime or surprise fees?',
        a: 'Never. You approve an exact written flat-rate quote before any wrench turns.',
      },
      {
        q: 'Can I request same-day dispatch?',
        a: `Call or text ${phone || 'our dispatch line'} for immediate same-day arrival windows across ${city}.`,
      },
    ],
  },
  boutique: {
    label: 'Retail, Studio & Creative Agency',
    schemaType: 'Store',
    displayFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap',
    defaultHours: 'Mon–Sat 10:00 AM – 6:00 PM',
    ctaLabel: 'Start Your Order',
    services: [
      {
        name: 'Curated Starter Collection',
        price: 85,
        unit: 'custom set',
        summary: 'Hand-selected signature pieces wrapped and ready for pickup or local delivery.',
      },
      {
        name: 'Bespoke Design Consultation',
        price: 160,
        unit: 'session',
        summary: 'One-on-one studio walkthrough with material samples and project plan.',
      },
      {
        name: 'Full Custom Commission',
        price: 480,
        unit: 'starting at',
        summary: 'End-to-end tailored craft with milestone previews and white-glove delivery.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Can I visit ${name} in ${city} or order locally?`,
        a: `Yes—visit our ${city} studio during open hours or reserve custom pieces online for same-week pickup.`,
      },
      {
        q: 'Do you take custom commissions?',
        a: `Absolutely. Use the estimator below or message ${phone || 'our studio'} with your dimensions and target date.`,
      },
      {
        q: 'What payment methods are accepted?',
        a: 'All major cards, contactless Apple/Google Pay, and invoiced business orders.',
      },
    ],
  },
  fitness: {
    label: 'Gym, Training & Coaching',
    schemaType: 'SportsActivityLocation',
    displayFont: "'Syne', system-ui, sans-serif",
    bodyFont: "'Space Grotesk', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@700;800&display=swap',
    defaultHours: 'Mon–Sun 5:30 AM – 9:00 PM',
    ctaLabel: 'Claim Intro Pass',
    services: [
      {
        name: '1-on-1 Performance Session',
        price: 80,
        unit: '60 min',
        summary: 'Movement assessment, custom strength programming, and live form coaching.',
      },
      {
        name: 'Unlimited Monthly Access',
        price: 139,
        unit: 'per month',
        summary: 'Full studio access, coached group blocks, and recovery lounge.',
      },
      {
        name: '12-Week Transformation Pack',
        price: 390,
        unit: 'per month',
        summary: 'Weekly coaching, nutrition targets, body-comp check-ins, and app tracking.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Is ${name} beginner-friendly?`,
        a: '100%. Every movement is scaled to your current strength, mobility, and schedule.',
      },
      {
        q: `How do I claim a trial in ${city}?`,
        a: `Pick a program below or text ${phone || 'our coaching desk'} to book your first walkthrough.`,
      },
      {
        q: 'Are there long-term lock-in contracts?',
        a: 'Month-to-month flexibility with simple 14-day cancellation notice.',
      },
    ],
  },
  general: {
    label: 'Local Business & Professional Service',
    schemaType: 'LocalBusiness',
    displayFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', system-ui, sans-serif",
    googleFontsHref:
      'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
    defaultHours: 'Mon–Fri 8:00 AM – 6:00 PM',
    ctaLabel: 'Request Quote',
    services: [
      {
        name: 'Core Local Package',
        price: 95,
        unit: 'flat rate',
        summary: 'Fast, reliable core service delivered with clear communication and zero guesswork.',
      },
      {
        name: 'Priority Pro Plan',
        price: 185,
        unit: 'most popular',
        summary: 'Expanded scope, priority scheduling, and dedicated local account support.',
      },
      {
        name: 'Commercial / Custom Scope',
        price: 395,
        unit: 'starting at',
        summary: 'Tailored service agreement for local properties, offices, and recurring partners.',
      },
    ],
    faqs: (name, city, phone) => [
      {
        q: `Where does ${name} operate?`,
        a: `We proudly serve clients throughout ${city} with responsive scheduling and transparent pricing.`,
      },
      {
        q: 'How do I get an exact quote?',
        a: `Select the services you need below for an instant estimate, or contact ${phone || 'our local team'} directly.`,
      },
      {
        q: 'Do you require payment upfront?',
        a: 'No—request your estimate at $0 today and confirm scope before any work starts.',
      },
    ],
  },
};

export const CURATED_PALETTES = [
  {
    id: 'coastal-pine',
    name: 'Coastal Pine & Brass',
    primary: '#0E4B39',
    accent: '#D6A24A',
    heroStyle: 'editorial-light' as HeroArchetype,
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian & Antique Gold',
    primary: '#14171F',
    accent: '#D4AF37',
    heroStyle: 'obsidian-noir' as HeroArchetype,
  },
  {
    id: 'atlantic-cobalt',
    name: 'Atlantic Cobalt & Coral',
    primary: '#123A6F',
    accent: '#E85D3F',
    heroStyle: 'coastal-sand' as HeroArchetype,
  },
  {
    id: 'espresso-terracotta',
    name: 'Espresso & Terracotta',
    primary: '#2D211B',
    accent: '#C8643C',
    heroStyle: 'coastal-sand' as HeroArchetype,
  },
  {
    id: 'slate-emerald',
    name: 'Charcoal & Electric Mint',
    primary: '#182226',
    accent: '#10B981',
    heroStyle: 'obsidian-noir' as HeroArchetype,
  },
];

export function slugifyCompany(name: string): string {
  const cleaned = (name || 'local-business')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || 'local-business';
}

export function normalizeHexColor(raw: string | undefined, fallback: string): string {
  const s = (raw || '').trim();

  if (/^#[0-9a-fA-F]{6}$/.test(s)) {
    return s.toUpperCase();
  }

  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const [, r, g, b] = s;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }

  return fallback.toUpperCase();
}

export function contrastInkFor(hex: string): string {
  const h = normalizeHexColor(hex, '#111111').slice(1);
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const toLin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);

  return lum > 0.36 ? '#111315' : '#FAF8F4';
}

function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizePhone(raw?: string): { display: string; e164: string } {
  const trimmed = (raw || '').trim();
  const digits = trimmed.replace(/\D/g, '');

  if (digits.length === 10) {
    return {
      display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
      e164: `+1-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
    };
  }

  if (digits.length === 11 && digits.startsWith('1')) {
    return {
      display: `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`,
      e164: `+1-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`,
    };
  }

  return { display: trimmed, e164: trimmed ? `+${digits}` : '' };
}

function initialsOf(name: string): string {
  const parts = name
    .replace(/[^A-Za-z0-9\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return 'ZB';
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function normalizeLocalBusinessSpec(input: LocalBusinessSpec): NormalizedBusinessSpec {
  const companyName = (input.companyName || '').trim();

  if (!companyName) {
    throw new Error('Company name is required');
  }

  const tagline =
    (input.tagline || '').trim() ||
    `Trusted local craft and responsive service in ${input.city || 'Virginia Beach, VA'}.`;

  const category: BusinessCategory =
    input.category && input.category in INDUSTRY_PRESETS ? input.category : 'home-services';

  const preset = INDUSTRY_PRESETS[category];
  const primaryColor = normalizeHexColor(input.primaryColor, '#0E4B39');
  const accentColor = normalizeHexColor(input.accentColor, '#D6A24A');

  const heroStyle: HeroArchetype =
    input.heroStyle === 'obsidian-noir' || input.heroStyle === 'coastal-sand' || input.heroStyle === 'editorial-light'
      ? input.heroStyle
      : 'editorial-light';

  const slug = slugifyCompany(companyName);
  const city = (input.city || '').trim() || 'Virginia Beach, VA';
  const zip = (input.zip || '').trim() || '23451';
  const phoneNorm = normalizePhone(input.phone);

  const domain =
    (input.domain || '')
      .trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/+$/, '') || `${slug}.netlify.app`;

  const canonicalUrl = `https://${domain}/`;
  const email = (input.email || '').trim() || `hello@${domain.includes('.netlify.app') ? `${slug}.com` : domain}`;
  const hours = (input.hours || '').trim() || preset.defaultHours;
  const ctaLabel = (input.ctaLabel || '').trim() || preset.ctaLabel;
  const heroImageUrl = (input.heroImageUrl || '').trim();

  const guarantee =
    (input.guarantee || '').trim() ||
    '100% transparent upfront quote, local insured specialists, and satisfaction guaranteed.';
  const rawNeighborhoods = Array.isArray(input.neighborhoods)
    ? input.neighborhoods.map((n) => String(n || '').trim()).filter(Boolean)
    : typeof input.neighborhoods === 'string'
      ? String(input.neighborhoods)
          .split(',')
          .map((n) => n.trim())
          .filter(Boolean)
      : [];

  const cityStem = city.split(',')[0]?.trim() || 'Local Area';

  const neighborhoods =
    rawNeighborhoods.length > 0
      ? rawNeighborhoods.slice(0, 8)
      : [cityStem, `ZIP ${zip}`, 'Town Center', 'Surrounding Neighborhoods'];

  const services =
    Array.isArray(input.services) && input.services.length > 0
      ? input.services
          .filter((s) => s && String(s.name || '').trim())
          .map((s) => ({
            name: String(s.name).trim(),
            price: Number.isFinite(Number(s.price)) && Number(s.price) >= 0 ? Number(s.price) : 95,
            unit: String(s.unit || 'flat rate').trim(),
            summary: String(s.summary || 'Tailored local service with clear upfront pricing.').trim(),
          }))
      : preset.services;

  return {
    slug,
    companyName,
    tagline,
    primaryColor,
    accentColor,
    primaryInk: contrastInkFor(primaryColor),
    accentInk: contrastInkFor(accentColor),
    category,
    categoryLabel: preset.label,
    schemaType: preset.schemaType,
    heroStyle,
    city,
    zip,
    phone: phoneNorm.display,
    phoneE164: phoneNorm.e164,
    email,
    hours,
    domain,
    canonicalUrl,
    ctaLabel,
    heroImageUrl,
    neighborhoods,
    guarantee,
    displayFont: preset.displayFont,
    bodyFont: preset.bodyFont,
    googleFontsHref: preset.googleFontsHref,
    services,
    faqs: preset.faqs(companyName, city, phoneNorm.display),
  };
}

function buildFaviconSvg(spec: NormalizedBusinessSpec): string {
  const letters = escapeHtml(initialsOf(spec.companyName));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${escapeHtml(spec.companyName)} emblem">
  <rect width="64" height="64" rx="16" fill="${spec.primaryColor}"/>
  <rect x="4" y="4" width="56" height="56" rx="12" fill="none" stroke="${spec.accentColor}" stroke-width="2" stroke-opacity="0.7"/>
  <text x="32" y="40" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="24" fill="${spec.primaryInk}">${letters}</text>
  <circle cx="50" cy="14" r="4" fill="${spec.accentColor}"/>
</svg>
`;
}

function buildOgSvg(spec: NormalizedBusinessSpec): string {
  const letters = escapeHtml(initialsOf(spec.companyName));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img" aria-label="${escapeHtml(spec.companyName)} — ${escapeHtml(spec.tagline)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${spec.primaryColor}"/>
      <stop offset="100%" stop-color="#0C0E12"/>
    </linearGradient>
    <radialGradient id="glow" cx="82%" cy="22%" r="48%">
      <stop offset="0%" stop-color="${spec.accentColor}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${spec.accentColor}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="44" y="44" width="1112" height="542" rx="24" fill="none" stroke="${spec.accentColor}" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="86" y="88" width="76" height="76" rx="18" fill="${spec.accentColor}"/>
  <text x="124" y="137" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="32" fill="${spec.accentInk}">${letters}</text>
  <text x="184" y="124" font-family="monospace" font-size="18" letter-spacing="4" fill="${spec.accentColor}">${escapeHtml(spec.city.toUpperCase())} · ${escapeHtml(spec.zip)}</text>
  <text x="184" y="156" font-family="sans-serif" font-size="22" fill="#E8E4DC" fill-opacity="0.85">${escapeHtml(spec.categoryLabel)}</text>
  <text x="86" y="310" font-family="Georgia, serif" font-weight="700" font-size="72" fill="#FAF8F4">${escapeHtml(spec.companyName)}</text>
  <text x="86" y="376" font-family="sans-serif" font-size="30" fill="#E2DDD3">${escapeHtml(spec.tagline.slice(0, 74))}</text>
  <text x="86" y="520" font-family="monospace" font-size="22" fill="${spec.accentColor}">${escapeHtml(spec.phone ? `${spec.phone} · ${spec.domain}` : spec.domain)}</text>
</svg>
`;
}

function buildStylesCss(spec: NormalizedBusinessSpec): string {
  const isDark = spec.heroStyle === 'obsidian-noir';
  const bgPage = isDark ? '#0B0D11' : spec.heroStyle === 'coastal-sand' ? '#F7F3EA' : '#FAF9F5';
  const bgSurface = isDark ? '#13161E' : '#FFFFFF';
  const bgMuted = isDark ? '#1A1F2A' : spec.heroStyle === 'coastal-sand' ? '#EFE8DA' : '#F2EFE7';
  const inkPrimary = isDark ? '#F5F2EB' : '#16181A';
  const inkSecondary = isDark ? '#B3AEA4' : '#4A4E54';
  const borderCol = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(22,24,26,0.11)';

  return `/* ${spec.companyName} — Generated by Zoth Bolt Local Business Factory */
:root {
  --brand-primary: ${spec.primaryColor};
  --brand-primary-ink: ${spec.primaryInk};
  --brand-accent: ${spec.accentColor};
  --brand-accent-ink: ${spec.accentInk};
  --bg-page: ${bgPage};
  --bg-surface: ${bgSurface};
  --bg-muted: ${bgMuted};
  --ink-primary: ${inkPrimary};
  --ink-secondary: ${inkSecondary};
  --border-hairline: ${borderCol};
  --font-display: ${spec.displayFont};
  --font-body: ${spec.bodyFont};
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

[data-mode="dark"] {
  --bg-page: #0B0D11;
  --bg-surface: #13161E;
  --bg-muted: #1A1F2A;
  --ink-primary: #F5F2EB;
  --ink-secondary: #B3AEA4;
  --border-hairline: rgba(255,255,255,0.13);
}

[data-mode="light"] {
  --bg-page: #FAF9F5;
  --bg-surface: #FFFFFF;
  --bg-muted: #F2EFE7;
  --ink-primary: #16181A;
  --ink-secondary: #4A4E54;
  --border-hairline: rgba(22,24,26,0.12);
}

.theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  color: var(--ink-primary);
  cursor: pointer;
}
.process-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.process-step {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 16px;
  padding: 20px 22px;
}
.process-num {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--brand-accent);
  letter-spacing: 0.14em;
}
.neighborhood-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
.neighborhood-pill {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--border-hairline);
  background: var(--bg-surface);
  font-size: 0.84rem;
  color: var(--ink-secondary);
}
.hero-photo-frame {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 14px;
  margin-bottom: 16px;
  border: 1px solid var(--border-hairline);
}
@media (max-width: 820px) {
  .process-grid { grid-template-columns: 1fr; }
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg-page);
  color: var(--ink-primary);
  font-family: var(--font-body);
  line-height: 1.6;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}

a { color: inherit; text-decoration: none; }
img, svg { max-width: 100%; display: block; }
button, input, select, textarea { font: inherit; color: inherit; }

.container {
  width: min(1160px, calc(100% - 32px));
  margin-inline: auto;
}

/* Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: color-mix(in srgb, var(--bg-page) 88%, transparent);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border-hairline);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 70px;
}
.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.25rem;
  letter-spacing: -0.02em;
}
.brand-badge {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--brand-primary);
  color: var(--brand-primary-ink);
  border: 1px solid color-mix(in srgb, var(--brand-accent) 60%, transparent);
  display: grid;
  place-items: center;
  font-size: 0.95rem;
  font-weight: 700;
}
.site-nav {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--ink-secondary);
}
.site-nav a:hover { color: var(--ink-primary); }
.header-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 18px;
  border-radius: 999px;
  background: var(--brand-primary);
  color: var(--brand-primary-ink);
  font-weight: 600;
  font-size: 0.9rem;
  border: 1px solid color-mix(in srgb, var(--brand-accent) 45%, transparent);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}
.header-cta:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(0,0,0,0.16); }

/* Hero */
.hero {
  position: relative;
  padding: clamp(56px, 8vw, 108px) 0 clamp(48px, 6vw, 88px);
  overflow: clip;
}
.hero::before {
  content: '';
  position: absolute;
  inset: -20% -10% auto auto;
  width: min(640px, 85vw);
  height: min(640px, 85vw);
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--brand-accent) 26%, transparent) 0%, transparent 70%);
  pointer-events: none;
}
.hero-grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: clamp(28px, 5vw, 56px);
  align-items: center;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--brand-accent);
  font-weight: 600;
  margin-bottom: 14px;
}
.eyebrow-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--brand-accent);
}
.hero h1 {
  font-family: var(--font-display);
  font-size: clamp(2.4rem, 5.4vw, 4.3rem);
  line-height: 1.04;
  letter-spacing: -0.03em;
  margin: 0 0 18px;
}
.hero-sub {
  font-size: clamp(1.04rem, 1.6vw, 1.2rem);
  color: var(--ink-secondary);
  max-width: 52ch;
  margin: 0 0 28px;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 24px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 0.95rem;
  cursor: pointer;
  border: 1px solid transparent;
  transition: transform 0.16s ease, opacity 0.16s ease;
}
.btn:hover { transform: translateY(-1px); }
.btn-primary {
  background: var(--brand-primary);
  color: var(--brand-primary-ink);
  border-color: color-mix(in srgb, var(--brand-accent) 45%, transparent);
}
.btn-accent {
  background: var(--brand-accent);
  color: var(--brand-accent-ink);
}
.btn-outline {
  background: transparent;
  border-color: var(--border-hairline);
  color: var(--ink-primary);
}
.hero-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 22px;
  padding: 26px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.12);
}
.hero-card-banner {
  border-radius: 14px;
  padding: 22px;
  background: linear-gradient(135deg, var(--brand-primary), color-mix(in srgb, var(--brand-primary) 72%, #000));
  color: var(--brand-primary-ink);
  margin-bottom: 18px;
}
.hero-card-banner strong {
  display: block;
  font-family: var(--font-display);
  font-size: 1.55rem;
  line-height: 1.15;
  margin-top: 6px;
}
.fact-ledger {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
}
.fact-ledger div {
  padding: 12px 14px;
  border-radius: 12px;
  background: var(--bg-muted);
}
.fact-ledger dt {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-secondary);
}
.fact-ledger dd {
  margin: 4px 0 0;
  font-weight: 600;
  font-size: 0.92rem;
}

/* Sections */
.section {
  padding: clamp(52px, 7vw, 88px) 0;
  border-top: 1px solid var(--border-hairline);
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 32px;
}
.section h2 {
  font-family: var(--font-display);
  font-size: clamp(1.85rem, 3.5vw, 2.75rem);
  line-height: 1.1;
  letter-spacing: -0.025em;
  margin: 0;
}
.services-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}
.service-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 18px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.service-card:hover {
  border-color: var(--brand-accent);
  transform: translateY(-2px);
}
.service-price {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  color: var(--brand-primary);
}
.service-unit {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--ink-secondary);
  margin-left: 6px;
}
.service-card h3 {
  margin: 8px 0 8px;
  font-size: 1.15rem;
}
.service-card p {
  margin: 0;
  color: var(--ink-secondary);
  font-size: 0.94rem;
}

/* Interactive Estimator */
.estimator-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 24px;
  align-items: start;
}
.panel {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 20px;
  padding: 26px;
}
.service-check {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid var(--border-hairline);
  margin-bottom: 10px;
  cursor: pointer;
}
.service-check:has(input:checked) {
  border-color: var(--brand-accent);
  background: color-mix(in srgb, var(--brand-accent) 10%, var(--bg-surface));
}
.service-check-left { display: flex; align-items: center; gap: 12px; }
.service-check input { width: 18px; height: 18px; accent-color: var(--brand-primary); }
.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.field { display: flex; flex-direction: column; gap: 6px; }
.field-full { grid-column: 1 / -1; }
.field label { font-size: 0.84rem; font-weight: 600; color: var(--ink-secondary); }
.field input, .field textarea {
  min-height: 44px;
  padding: 10px 14px;
  border-radius: 10px;
  border: 1px solid var(--border-hairline);
  background: var(--bg-page);
}
.quote-total-box {
  padding: 20px;
  border-radius: 14px;
  background: var(--brand-primary);
  color: var(--brand-primary-ink);
  margin-bottom: 16px;
}
.quote-total-amount {
  font-family: var(--font-display);
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.05;
}
.quote-status {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 10px;
  background: var(--bg-muted);
  font-size: 0.9rem;
  display: none;
}
.quote-status.is-visible { display: block; }

/* FAQ */
.faq-list { display: grid; gap: 12px; }
.faq-item {
  background: var(--bg-surface);
  border: 1px solid var(--border-hairline);
  border-radius: 14px;
  padding: 18px 20px;
}
.faq-item summary {
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  list-style: none;
}
.faq-item p { margin: 10px 0 0; color: var(--ink-secondary); font-size: 0.94rem; }

/* Footer */
.site-footer {
  border-top: 1px solid var(--border-hairline);
  padding: 40px 0 48px;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}
.footer-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 18px;
  align-items: center;
}
.footer-links { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
.footer-links a:hover { color: var(--ink-primary); text-decoration: underline; }

@media (max-width: 900px) {
  .hero-grid, .estimator-grid { grid-template-columns: 1fr; }
  .services-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 640px) {
  .site-nav, .header-cta { display: none; }
  .services-grid, .field-grid { grid-template-columns: 1fr; }
  .hero-actions .btn { width: 100%; }
}
`;
}

function buildAppJs(spec: NormalizedBusinessSpec): string {
  return `(() => {
  'use strict';
  const STORAGE_KEY = 'zoth_biz_draft_${spec.slug}';
  const BUSINESS_PHONE = ${JSON.stringify(spec.phoneE164.replace(/-/g, ''))};
  const BUSINESS_EMAIL = ${JSON.stringify(spec.email)};
  const BUSINESS_NAME = ${JSON.stringify(spec.companyName)};

  const checkboxes = Array.from(document.querySelectorAll('[data-service-price]'));
  const totalEl = document.getElementById('quoteTotal');
  const summaryEl = document.getElementById('quoteSummary');
  const smsBtn = document.getElementById('quoteSmsBtn');
  const form = document.getElementById('quoteForm');
  const statusEl = document.getElementById('quoteStatus');
  const nameIn = document.getElementById('custName');
  const phoneIn = document.getElementById('custPhone');
  const notesIn = document.getElementById('custNotes');

  function computeQuote() {
    let total = 0;
    const chosen = [];
    checkboxes.forEach((cb) => {
      if (cb.checked) {
        const price = Number(cb.dataset.servicePrice || 0);
        total += price;
        chosen.push(cb.dataset.serviceName + ' ($' + price + ')');
      }
    });
    if (totalEl) totalEl.textContent = '$' + total.toLocaleString();
    if (summaryEl) {
      summaryEl.textContent = chosen.length
        ? 'Selected: ' + chosen.join(' + ')
        : 'Select one or more services to calculate your estimate.';
    }
    const cust = (nameIn?.value || '').trim();
    const notes = (notesIn?.value || '').trim();
    const body =
      'Hi ' +
      BUSINESS_NAME +
      ' — I would like an estimate for ' +
      (chosen.length ? chosen.join(', ') : 'your local services') +
      ' (Est. $' +
      total +
      ').' +
      (cust ? ' Name: ' + cust + '.' : '') +
      (notes ? ' Notes: ' + notes : '');
    if (smsBtn) {
      smsBtn.href = 'sms:' + BUSINESS_PHONE + '?&body=' + encodeURIComponent(body);
    }
    return { total, chosen, body };
  }

  function saveDraft() {
    try {
      const payload = {
        name: nameIn?.value || '',
        phone: phoneIn?.value || '',
        notes: notesIn?.value || '',
        checked: checkboxes.map((c) => c.checked),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage restrictions
    }
  }

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (nameIn && d.name) nameIn.value = d.name;
      if (phoneIn && d.phone) phoneIn.value = d.phone;
      if (notesIn && d.notes) notesIn.value = d.notes;
      if (Array.isArray(d.checked)) {
        checkboxes.forEach((cb, i) => {
          if (typeof d.checked[i] === 'boolean') cb.checked = d.checked[i];
        });
      }
    } catch {
      // Ignore malformed draft
    }
  }

  if (phoneIn) {
    phoneIn.addEventListener('input', () => {
      const digits = phoneIn.value.replace(/\\D/g, '').slice(0, 10);
      if (digits.length > 6) {
        phoneIn.value = '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
      } else if (digits.length > 3) {
        phoneIn.value = '(' + digits.slice(0, 3) + ') ' + digits.slice(3);
      }
      saveDraft();
    });
  }

  checkboxes.forEach((cb) => cb.addEventListener('change', () => { computeQuote(); saveDraft(); }));
  [nameIn, notesIn].forEach((el) => el && el.addEventListener('input', () => { computeQuote(); saveDraft(); }));

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const { total, chosen, body } = computeQuote();
      if (statusEl) {
        statusEl.classList.add('is-visible');
        statusEl.textContent =
          'Estimate prepared ($' +
          total +
          ' for ' +
          (chosen.length || 1) +
          ' item(s)). Tap "Text Estimate" or email ' +
          BUSINESS_EMAIL +
          ' to confirm your appointment.';
      }
      const mailto = document.getElementById('quoteMailBtn');
      if (mailto) {
        mailto.href =
          'mailto:' +
          BUSINESS_EMAIL +
          '?subject=' +
          encodeURIComponent(BUSINESS_NAME + ' Estimate Request') +
          '&body=' +
          encodeURIComponent(body);
      }
    });
  }

  document.querySelectorAll('[data-pick-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pickService);
      if (checkboxes[idx]) {
        checkboxes[idx].checked = true;
        computeQuote();
        saveDraft();
      }
      document.getElementById('estimate')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY = 'zoth_biz_mode_${spec.slug}';
  const defaultMode = ${JSON.stringify(spec.heroStyle === 'obsidian-noir' ? 'dark' : 'light')};
  function applyMode(mode) {
    document.documentElement.setAttribute('data-mode', mode);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      themeToggle.title = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }
  try {
    const savedMode = localStorage.getItem(THEME_KEY);
    if (savedMode === 'dark' || savedMode === 'light') applyMode(savedMode);
  } catch {}
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-mode') || defaultMode;
      const next = curr === 'dark' ? 'light' : 'dark';
      applyMode(next);
      try { localStorage.setItem(THEME_KEY, next); } catch {}
    });
  }

  restoreDraft();
  computeQuote();
})();
`;
}

function buildIndexHtml(spec: NormalizedBusinessSpec): string {
  const letters = escapeHtml(initialsOf(spec.companyName));
  const cityParts = spec.city.split(',').map((p) => p.trim());
  const locality = cityParts[0] || 'Virginia Beach';
  const region = cityParts[1] || 'VA';

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['LocalBusiness', spec.schemaType].filter((v, i, a) => a.indexOf(v) === i),
        '@id': `${spec.canonicalUrl}#business`,
        name: spec.companyName,
        description: spec.tagline,
        url: spec.canonicalUrl,
        image: `${spec.canonicalUrl}assets/og-image.svg`,
        ...(spec.phoneE164 ? { telephone: spec.phoneE164 } : {}),
        email: spec.email,
        sameAs: [],
        address: {
          '@type': 'PostalAddress',
          addressLocality: locality,
          addressRegion: region,
          postalCode: spec.zip,
          addressCountry: 'US',
        },
        areaServed: `${spec.city} (${spec.zip})`,
        openingHours: spec.hours,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `${spec.companyName} Services`,
          itemListElement: spec.services.map((svc) => ({
            '@type': 'Offer',
            name: svc.name,
            description: svc.summary,
            price: String(svc.price),
            priceCurrency: 'USD',
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${spec.canonicalUrl}#faq`,
        mainEntity: spec.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const servicesCards = spec.services
    .map(
      (svc, idx) => `        <article class="service-card">
          <div>
            <div><span class="service-price">$${svc.price}</span><span class="service-unit">${escapeHtml(svc.unit || '')}</span></div>
            <h3>${escapeHtml(svc.name)}</h3>
            <p>${escapeHtml(svc.summary)}</p>
          </div>
          <button type="button" class="btn btn-outline" data-pick-service="${idx}">Add to Estimate &rarr;</button>
        </article>`,
    )
    .join('\n');

  const serviceCheckboxes = spec.services
    .map(
      (svc, idx) => `          <label class="service-check">
            <span class="service-check-left">
              <input type="checkbox" ${idx === 0 ? 'checked' : ''} data-service-price="${svc.price}" data-service-name="${escapeHtml(svc.name)}">
              <span><strong>${escapeHtml(svc.name)}</strong><br><small style="color:var(--ink-secondary)">${escapeHtml(svc.unit || '')}</small></span>
            </span>
            <strong>$${svc.price}</strong>
          </label>`,
    )
    .join('\n');

  const faqItems = spec.faqs
    .map(
      (f, idx) => `        <details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(f.q)}</summary>
          <p>${escapeHtml(f.a)}</p>
        </details>`,
    )
    .join('\n');

  const telClean = spec.phoneE164.replace(/-/g, '');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(spec.companyName)} | ${escapeHtml(spec.city)} ${escapeHtml(spec.categoryLabel)}</title>
  <meta name="description" content="${escapeHtml(spec.tagline)} Serving ${escapeHtml(spec.city)} (${escapeHtml(spec.zip)}).">
  <link rel="canonical" href="${escapeHtml(spec.canonicalUrl)}">
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="text/plain" href="llms.txt" title="LLMs.txt">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(spec.companyName)} — ${escapeHtml(spec.city)}">
  <meta property="og:description" content="${escapeHtml(spec.tagline)}">
  <meta property="og:url" content="${escapeHtml(spec.canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(spec.canonicalUrl)}assets/og-image.svg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@1nc0gn30">
  <meta name="twitter:creator" content="@1nc0gn30">
  <meta name="twitter:image" content="${escapeHtml(spec.canonicalUrl)}assets/og-image.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${spec.googleFontsHref}" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
  <script type="application/ld+json">${JSON.stringify(schemaGraph, null, 2)}</script>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-lockup" href="#top" aria-label="${escapeHtml(spec.companyName)} home">
        <span class="brand-badge" aria-hidden="true">${letters}</span>
        <span>${escapeHtml(spec.companyName)}</span>
      </a>
      <nav class="site-nav" aria-label="Primary navigation">
        <a href="#process">How It Works</a>
        <a href="#services">Services</a>
        <a href="#estimate">Instant Quote</a>
        <a href="#faq">FAQ</a>
        ${spec.phone ? `<a href="tel:${escapeHtml(telClean)}">${escapeHtml(spec.phone)}</a>` : ''}
      </nav>
      <div style="display:flex;align-items:center;gap:10px;">
        <button type="button" class="theme-toggle" id="themeToggle" aria-label="Toggle dark or light theme" title="Toggle theme">&#9681;</button>
        <a class="header-cta" href="#estimate">${escapeHtml(spec.ctaLabel)} &rarr;</a>
      </div>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>${escapeHtml(spec.city)} &middot; ${escapeHtml(spec.zip)}</div>
          <h1>${escapeHtml(spec.companyName)}</h1>
          <p class="hero-sub">${escapeHtml(spec.tagline)}</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#estimate">${escapeHtml(spec.ctaLabel)} &rarr;</a>
            ${spec.phone ? `<a class="btn btn-outline" href="tel:${escapeHtml(telClean)}">Call ${escapeHtml(spec.phone)}</a>` : `<a class="btn btn-outline" href="#services">View Services</a>`}
          </div>
          <div class="neighborhood-pills" aria-label="Local service areas">
            ${spec.neighborhoods.map((n) => `<span class="neighborhood-pill">${escapeHtml(n)}</span>`).join('')}
          </div>
        </div>
        <aside class="hero-card" aria-label="Local service overview">
          ${
            spec.heroImageUrl
              ? `<img class="hero-photo-frame" src="${escapeHtml(spec.heroImageUrl)}" alt="${escapeHtml(spec.companyName)} featured work in ${escapeHtml(spec.city)}">`
              : `<div class="hero-card-banner">
            <span style="font-family:var(--font-mono);font-size:0.72rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85">${escapeHtml(spec.categoryLabel)}</span>
            <strong>${escapeHtml(spec.guarantee)}</strong>
          </div>`
          }
          <dl class="fact-ledger">
            <div><dt>Service Area</dt><dd>${escapeHtml(spec.city)}</dd></div>
            <div><dt>Hours</dt><dd>${escapeHtml(spec.hours)}</dd></div>
            <div><dt>Direct Line</dt><dd>${escapeHtml(spec.phone || spec.email)}</dd></div>
            <div><dt>Due Today</dt><dd>$0 Estimate</dd></div>
          </dl>
        </aside>
      </div>
    </section>

    <section class="section" id="process">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Three Simple Steps</div>
            <h2>How ${escapeHtml(spec.companyName)} Works</h2>
          </div>
          <a class="btn btn-outline" href="flyer.html">Printable QR Flyer &rarr;</a>
        </div>
        <div class="process-grid">
          <div class="process-step">
            <div class="process-num">01 &middot; ESTIMATE</div>
            <h3 style="margin:8px 0 6px;">Pick Your Services</h3>
            <p style="margin:0;color:var(--ink-secondary);font-size:0.93rem;">Use our live calculator below to see transparent upfront pricing with zero guesswork or card required.</p>
          </div>
          <div class="process-step">
            <div class="process-num">02 &middot; CONFIRM</div>
            <h3 style="margin:8px 0 6px;">Direct Local SMS</h3>
            <p style="margin:0;color:var(--ink-secondary);font-size:0.93rem;">Tap Text Estimate to confirm your exact time window directly with our ${escapeHtml(spec.city)} team.</p>
          </div>
          <div class="process-step">
            <div class="process-num">03 &middot; DELIVER</div>
            <h3 style="margin:8px 0 6px;">On-Time Craft</h3>
            <p style="margin:0;color:var(--ink-secondary);font-size:0.93rem;">${escapeHtml(spec.guarantee)}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="services">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Transparent Menu</div>
            <h2>Services &amp; Straightforward Pricing</h2>
          </div>
          <a class="btn btn-outline" href="#estimate">Build Custom Quote &rarr;</a>
        </div>
        <div class="services-grid">
${servicesCards}
        </div>
      </div>
    </section>

    <section class="section" id="estimate">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Live In-Browser Calculator</div>
            <h2>Instant Local Estimate</h2>
          </div>
        </div>
        <div class="estimator-grid">
          <form class="panel" id="quoteForm">
${serviceCheckboxes}
            <div class="field-grid">
              <div class="field">
                <label for="custName">Your Name</label>
                <input id="custName" name="name" type="text" placeholder="Jordan Taylor" autocomplete="name">
              </div>
              <div class="field">
                <label for="custPhone">Mobile Phone</label>
                <input id="custPhone" name="phone" type="tel" placeholder="${escapeHtml(spec.phone || '(757) 295-8829')}" autocomplete="tel">
              </div>
              <div class="field field-full">
                <label for="custNotes">Address / Project Notes</label>
                <textarea id="custNotes" name="notes" rows="2" placeholder="Neighborhood, timing, or special requests…"></textarea>
              </div>
            </div>
            <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">
              <button type="submit" class="btn btn-primary">Prepare Estimate</button>
              <a id="quoteSmsBtn" class="btn btn-accent" href="sms:${escapeHtml(telClean)}">Text Estimate &rarr;</a>
              <a id="quoteMailBtn" class="btn btn-outline" href="mailto:${escapeHtml(spec.email)}">Email</a>
            </div>
            <div class="quote-status" id="quoteStatus" role="status" aria-live="polite"></div>
          </form>

          <aside class="panel">
            <div class="quote-total-box">
              <div style="font-family:var(--font-mono);font-size:0.74rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85">Estimated Total</div>
              <div class="quote-total-amount" id="quoteTotal">$${spec.services[0]?.price ?? 0}</div>
              <p id="quoteSummary" style="margin:8px 0 0;font-size:0.9rem;opacity:0.92"></p>
            </div>
            <p style="margin:0 0 12px;color:var(--ink-secondary);font-size:0.93rem;">
              No card required today. Review your estimate, then send it by SMS or email directly to <strong>${escapeHtml(spec.companyName)}</strong>.
            </p>
            <div style="display:grid;gap:8px;font-size:0.9rem;">
              ${spec.phone ? `<div><strong>Call / Text:</strong> <a href="tel:${escapeHtml(telClean)}">${escapeHtml(spec.phone)}</a></div>` : ''}
              <div><strong>Email:</strong> <a href="mailto:${escapeHtml(spec.email)}">${escapeHtml(spec.email)}</a></div>
              <div><strong>Hours:</strong> ${escapeHtml(spec.hours)}</div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section" id="faq">
      <div class="container">
        <div class="section-head">
          <div>
            <div class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>Quick Answers</div>
            <h2>Frequently Asked Questions</h2>
          </div>
        </div>
        <div class="faq-list">
${faqItems}
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-row">
      <div>
        <strong>${escapeHtml(spec.companyName)}</strong> &middot; ${escapeHtml(spec.city)} ${escapeHtml(spec.zip)}<br>
        <span>Engineered by Neal Frazier Tech (@1nc0gn30) &bull; NullAI Platform</span>
      </div>
      <div class="footer-links">
        <a href="https://nullai.tech" target="_blank" rel="noopener noreferrer">nullai.tech</a>
        <a href="https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X" target="_blank" rel="noopener noreferrer">&#9749; Buy Us a Coffee</a>
        <a href="solana:GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK">SOL Tip</a>
        <a href="flyer.html">Printable Flyer</a>
        <a href="llms.txt">llms.txt</a>
        <a href="sitemap.xml">sitemap.xml</a>
      </div>
    </div>
  </footer>
  <script src="app.js" defer></script>
</body>
</html>
`;
}

export function buildBoltWorkbenchPrompt(spec: NormalizedBusinessSpec): string {
  const serviceLines = spec.services
    .map((s) => `- ${s.name}: $${s.price}${s.unit ? ` (${s.unit})` : ''} — ${s.summary}`)
    .join('\n');
  return [
    `Build and enhance the local business Netlify website for "${spec.companyName}" (${spec.categoryLabel} in ${spec.city} ${spec.zip}).`,
    `Tagline: "${spec.tagline}"`,
    `Brand Palette: Primary ${spec.primaryColor}, Accent ${spec.accentColor}, Aesthetic: ${spec.heroStyle}.`,
    `Contact & NAP: ${spec.phone ? `Phone ${spec.phone}, ` : ''}Email ${spec.email}, Hours: ${spec.hours}.`,
    `Services:\n${serviceLines}`,
    `Requirements: Keep an authentic bespoke editorial layout with zero generic templates, interactive in-browser quote estimator wired to tel:/sms:, valid LocalBusiness + OfferCatalog + FAQPage JSON-LD, robots.txt, sitemap.xml, llms.txt, netlify.toml security headers, and zero paywalls.`,
  ].join('\n\n');
}

function buildFlyerHtml(spec: NormalizedBusinessSpec): string {
  const letters = escapeHtml(initialsOf(spec.companyName));

  const svcRows = spec.services
    .map(
      (s) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid #E5E0D5;"><strong>${escapeHtml(s.name)}</strong><br><span style="color:#555;font-size:13px;">${escapeHtml(s.summary)}</span></td><td style="padding:10px 0;border-bottom:1px solid #E5E0D5;text-align:right;font-weight:700;font-size:18px;color:${spec.primaryColor};white-space:nowrap;">$${s.price}</td></tr>`,
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(spec.companyName)} — Printable Local Flyer</title>
  <link rel="icon" href="favicon.svg" type="image/svg+xml">
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #EFECE5; font-family: system-ui, -apple-system, sans-serif; color: #16181A; }
    .sheet { max-width: 760px; margin: 0 auto; background: #FFFFFF; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.12); border: 1px solid rgba(0,0,0,0.08); }
    .banner { background: ${spec.primaryColor}; color: ${spec.primaryInk}; padding: 36px 36px 28px; border-bottom: 6px solid ${spec.accentColor}; }
    .badge { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 12px; background: ${spec.accentColor}; color: ${spec.accentInk}; font-weight: 800; font-size: 18px; margin-bottom: 14px; }
    .banner h1 { margin: 0 0 8px; font-size: 36px; line-height: 1.05; letter-spacing: -0.02em; }
    .banner p { margin: 0; font-size: 16px; opacity: 0.92; max-width: 54ch; }
    .content { padding: 30px 36px 34px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0 22px; }
    .cta-strip { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding: 18px 20px; border-radius: 14px; background: #FAF8F3; border: 1px solid #E5E0D5; }
    .print-bar { max-width: 760px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center; }
    .btn { padding: 10px 18px; border-radius: 999px; border: 0; background: ${spec.primaryColor}; color: ${spec.primaryInk}; font-weight: 600; cursor: pointer; text-decoration: none; font-size: 14px; }
    @media print { body { background: #FFF; padding: 0; } .print-bar { display: none; } .sheet { box-shadow: none; border: 0; border-radius: 0; } }
  </style>
</head>
<body>
  <div class="print-bar">
    <a class="btn" href="./">&larr; Back to Site</a>
    <button type="button" class="btn" onclick="window.print()">Print / Save PDF Flyer</button>
  </div>
  <article class="sheet">
    <header class="banner">
      <div class="badge">${letters}</div>
      <div style="font-family:monospace;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:${spec.accentColor};margin-bottom:6px;">${escapeHtml(spec.city)} &middot; ${escapeHtml(spec.zip)}</div>
      <h1>${escapeHtml(spec.companyName)}</h1>
      <p>${escapeHtml(spec.tagline)}</p>
    </header>
    <div class="content">
      <div style="font-family:monospace;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:${spec.primaryColor};font-weight:700;">Straightforward Local Pricing</div>
      <table>${svcRows}</table>
      <div class="cta-strip">
        <div>
          <div style="font-size:12px;font-family:monospace;text-transform:uppercase;color:#666;">Book or Request $0 Estimate</div>
          <div style="font-size:22px;font-weight:800;color:${spec.primaryColor};margin-top:4px;">${escapeHtml(spec.phone || spec.email)}</div>
          <div style="font-size:14px;color:#444;margin-top:2px;">${escapeHtml(spec.canonicalUrl)} &middot; ${escapeHtml(spec.hours)}</div>
        </div>
        <div style="padding:10px 14px;border-radius:10px;background:${spec.primaryColor};color:${spec.primaryInk};font-family:monospace;font-size:12px;text-align:center;">
          <strong>${escapeHtml(spec.domain)}</strong><br>Instant Quote Online
        </div>
      </div>
      <p style="margin:16px 0 0;font-size:12px;color:#666;">Serving: ${escapeHtml(spec.neighborhoods.join(' · '))}</p>
    </div>
  </article>
</body>
</html>
`;
}

export function generateLocalBusinessSite(input: LocalBusinessSpec): GeneratedSiteBundle {
  const spec = normalizeLocalBusinessSpec(input);
  const today = new Date().toISOString().slice(0, 10);

  const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Applebot
Allow: /

Sitemap: ${spec.canonicalUrl}sitemap.xml
`;

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${spec.canonicalUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${spec.canonicalUrl}flyer.html</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
</urlset>
`;

  const llmsTxt = `# ${spec.companyName}

> ${spec.tagline}

## Canonical Business Info (NAP)
- **Name:** ${spec.companyName}
- **Category:** ${spec.categoryLabel}
- **Service Area:** ${spec.city} (${spec.zip}) — ${spec.neighborhoods.join(', ')}
${spec.phone ? `- **Phone:** ${spec.phone} (\`${spec.phoneE164}\`)\n` : ''}- **Email:** ${spec.email}
- **Hours:** ${spec.hours}
- **URL:** ${spec.canonicalUrl}
- **Printable Flyer:** ${spec.canonicalUrl}flyer.html

## Services & Pricing
${spec.services.map((s) => `- **${s.name}:** $${s.price}${s.unit ? ` (${s.unit})` : ''} — ${s.summary}`).join('\n')}
`;

  const netlifyToml = `[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
`;

  const files: Record<string, string> = {
    'index.html': buildIndexHtml(spec),
    'flyer.html': buildFlyerHtml(spec),
    'styles.css': buildStylesCss(spec),
    'app.js': buildAppJs(spec),
    'favicon.svg': buildFaviconSvg(spec),
    'assets/og-image.svg': buildOgSvg(spec),
    'robots.txt': robotsTxt,
    'sitemap.xml': sitemapXml,
    'llms.txt': llmsTxt,
    'netlify.toml': netlifyToml,
  };

  return {
    slug: spec.slug,
    spec,
    files,
    workbenchPrompt: buildBoltWorkbenchPrompt(spec),
    generatedAt: new Date().toISOString(),
  };
}
