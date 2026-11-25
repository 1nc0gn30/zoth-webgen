import { useStore } from '@nanostores/react';
import { useState } from 'react';
import {
  CURATED_PALETTES,
  INDUSTRY_PRESETS,
  type BusinessCategory,
  type HeroArchetype,
} from '~/lib/local-business/generator';
import { netlifyConnection } from '~/lib/stores/netlify';

interface LocalBusinessFactoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToWorkbench: (prompt: string) => void;
}

interface GeneratedResult {
  slug: string;
  fileNames: string[];
  files: Record<string, string>;
  previewHtml: string;
  workbenchPrompt: string;
  deploy?: {
    id: string;
    state: string;
    url?: string;
    site?: { id: string; name: string; url: string };
  } | null;
}

export function LocalBusinessFactoryModal({ isOpen, onClose, onSendToWorkbench }: LocalBusinessFactoryModalProps) {
  const netlify = useStore(netlifyConnection);
  const [companyName, setCompanyName] = useState('');
  const [tagline, setTagline] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#0E4B39');
  const [accentColor, setAccentColor] = useState('#D6A24A');
  const [category, setCategory] = useState<BusinessCategory>('home-services');
  const [heroStyle, setHeroStyle] = useState<HeroArchetype>('editorial-light');
  const [city, setCity] = useState('Virginia Beach, VA');
  const [zip, setZip] = useState('23451');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [neighborhoods, setNeighborhoods] = useState('');
  const [heroImageUrl, setHeroImageUrl] = useState('');
  const [servicesText, setServicesText] = useState('');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile' | 'flyer'>('desktop');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedResult | null>(null);

  if (!isOpen) {
    return null;
  }

  const parseServices = () => {
    const lines = servicesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (!lines.length) {
      return undefined;
    }

    return lines.map((line) => {
      const [namePart, pricePart, summaryPart] = line.split('|').map((p) => p.trim());
      const priceNum = Number(String(pricePart || '').replace(/[^0-9.]/g, '')) || 95;

      return {
        name: namePart || 'Signature Service',
        price: priceNum,
        unit: 'flat rate',
        summary: summaryPart || 'Straightforward local service with upfront pricing.',
      };
    });
  };

  const runFactory = async (deployToNetlify: boolean) => {
    if (!companyName.trim()) {
      setError('Enter a company name first.');
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const res = await fetch('/api/zoth/local-business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: companyName.trim(),
          tagline: tagline.trim(),
          primaryColor,
          accentColor,
          category,
          heroStyle,
          city,
          zip,
          phone,
          email,
          neighborhoods: neighborhoods
            .split(',')
            .map((n) => n.trim())
            .filter(Boolean),
          heroImageUrl: heroImageUrl.trim() || undefined,
          services: parseServices(),
          deployToNetlify,
          netlifyToken: netlify?.token || undefined,
        }),
      });

      const data = (await res.json()) as any;

      if (!res.ok || !data.ok) {
        setError(data.error || `Request failed (${res.status})`);

        if (data.previewHtml && data.bundle) {
          setResult({
            slug: data.bundle.slug,
            fileNames: Object.keys(data.bundle.files || {}),
            files: data.bundle.files || {},
            previewHtml: data.previewHtml,
            workbenchPrompt: data.bundle.workbenchPrompt,
          });
        }

        return;
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Local Business Factory');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Zoth Bolt Local Business Netlify Site Factory"
    >
      <div className="w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#0D1017] text-[#F4F1EA] shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#121621]">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#D4AF37] text-black font-bold text-xs">
              ⚡
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-tight">Local Business One-Shot Netlify Factory</h2>
              <p className="text-[11px] font-mono text-[#A6A29A]">
                ZOTH BOLT (bolt.diy) · Schema.org @graph · Interactive Quote Calc · Netlify Ready
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#F4F1EA' }}
            className="px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/20 text-xs font-mono cursor-pointer"
          >
            Close ✕
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-y-auto">
          {/* Left Form */}
          <div className="lg:col-span-5 p-5 border-b lg:border-b-0 lg:border-r border-white/10 space-y-3.5 overflow-y-auto">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#D4AF37] mb-1">
                Company Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Harborline Auto Spa"
                className="w-full px-3 py-2 rounded-lg bg-[#090B10] border border-white/15 text-sm focus:border-[#D4AF37] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#D4AF37] mb-1">
                Tagline *
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="e.g. Ceramic coatings & mobile showroom detailing across Virginia Beach."
                className="w-full px-3 py-2 rounded-lg bg-[#090B10] border border-white/15 text-sm focus:border-[#D4AF37] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Primary Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-9 w-11 rounded bg-transparent border border-white/15 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-9 w-11 rounded bg-transparent border border-white/15 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CURATED_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPrimaryColor(p.primary);
                    setAccentColor(p.accent);
                    setHeroStyle(p.heroStyle);
                  }}
                  className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-white/12 bg-white/5 hover:border-[#D4AF37]/60 text-[11px] cursor-pointer"
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.primary }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                  <span>{p.name}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Industry
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                >
                  {Object.entries(INDUSTRY_PRESETS).map(([id, preset]) => (
                    <option key={id} value={id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Theme Archetype
                </label>
                <select
                  value={heroStyle}
                  onChange={(e) => setHeroStyle(e.target.value as HeroArchetype)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                >
                  <option value="editorial-light">Editorial Light</option>
                  <option value="coastal-sand">Coastal Sand</option>
                  <option value="obsidian-noir">Obsidian Noir</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  City, State
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  ZIP Code
                </label>
                <input
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Phone (NAP &amp; SMS)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(757) 295-8829"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@company.com"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Neighborhoods (comma-sep)
                </label>
                <input
                  type="text"
                  value={neighborhoods}
                  onChange={(e) => setNeighborhoods(e.target.value)}
                  placeholder="Town Center, Great Neck, Hilltop"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                  Hero Photo URL (optional)
                </label>
                <input
                  type="url"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="https://…/hero.jpg"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#090B10] border border-white/15 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A6A29A] mb-1">
                Custom Services (Optional — one per line: Name | Price | Summary)
              </label>
              <textarea
                rows={3}
                value={servicesText}
                onChange={(e) => setServicesText(e.target.value)}
                placeholder={
                  'Full Exterior Detail | 195 | Foam decon wash, clay bar & SiO2 gloss\nCeramic Shield | 695 | 3-year hydrophobic UV armor'
                }
                className="w-full px-2.5 py-2 rounded-lg bg-[#090B10] border border-white/15 text-xs font-mono"
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-200 text-xs">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => runFactory(false)}
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E4C14E] text-black font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Synthesizing…' : '⚡ One-Shot Preview'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => runFactory(true)}
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {busy ? 'Deploying…' : '🚀 Build + Deploy Netlify'}
              </button>
            </div>

            {result && (
              <div className="p-3 rounded-xl border border-[#D4AF37]/30 bg-[#141824] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[#D4AF37]">
                    {result.fileNames.length} files ready · {result.slug}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSendToWorkbench(result.workbenchPrompt);
                      onClose();
                    }}
                    className="px-2.5 py-1 rounded-md border border-[#D4AF37]/50 text-[#F5E6AB] hover:bg-[#D4AF37]/15 font-mono cursor-pointer"
                  >
                    Open in Bolt Chat &rarr;
                  </button>
                </div>
                {result.deploy?.url && (
                  <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-200">
                    Live Netlify URL:{' '}
                    <a
                      href={result.deploy.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-mono font-bold"
                    >
                      {result.deploy.url}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Live Preview */}
          <div className="lg:col-span-7 p-4 flex flex-col bg-[#080A0F] min-h-[420px]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#A6A29A]">
                Live Sandbox Preview
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer ${
                    previewMode === 'desktop' ? 'bg-[#D4AF37] text-black font-bold' : 'bg-white/10 text-white/75'
                  }`}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer ${
                    previewMode === 'mobile' ? 'bg-[#D4AF37] text-black font-bold' : 'bg-white/10 text-white/75'
                  }`}
                >
                  Mobile 390px
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('flyer')}
                  className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer ${
                    previewMode === 'flyer' ? 'bg-[#D4AF37] text-black font-bold' : 'bg-white/10 text-white/75'
                  }`}
                >
                  Print Flyer
                </button>
              </div>
            </div>

            {result ? (
              <div className="flex-1 flex justify-center overflow-hidden rounded-xl border border-white/15 bg-white">
                <iframe
                  title={`${companyName || 'Local Business'} Preview`}
                  srcDoc={
                    previewMode === 'flyer' && result.files['flyer.html']
                      ? result.files['flyer.html']
                      : result.previewHtml
                  }
                  sandbox="allow-scripts allow-forms"
                  style={{ width: previewMode === 'mobile' ? '390px' : '100%', height: '100%', minHeight: '480px' }}
                  className="border-0 bg-white transition-all"
                />
              </div>
            ) : (
              <div className="flex-1 rounded-xl border border-dashed border-white/15 flex flex-col items-center justify-center text-center p-8 text-[#9A968E]">
                <div className="text-3xl mb-3">⚡</div>
                <p className="text-sm font-medium text-[#F4F1EA] mb-1">One-Shot Local Business Netlify Generator</p>
                <p className="text-xs max-w-md">
                  Enter a company name, tagline, and brand colors on the left. Zoth Bolt synthesizes a complete 10-file
                  Netlify bundle (editorial CSS, dark/light toggle, interactive quote builder, printable QR flyer,
                  Schema.org LocalBusiness + FAQPage, llms.txt, robots.txt, sitemap.xml, and security headers) ready for
                  instant preview or live deploy.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
