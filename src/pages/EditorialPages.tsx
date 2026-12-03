import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { BRAND_IMAGES, JOURNAL_ENTRIES, MARKETS } from '../data/catalog';
import { EditorialImage } from '../components/ui/EditorialImage';

const HOUSE_PILLARS = [
  {
    index: '01',
    title: 'Intentional Design',
    body: 'Every garment is cut to move smoothly between workdays, travel and evening plans—balancing architectural clarity with everyday ease.',
  },
  {
    index: '02',
    title: 'Wardrobe Longevity',
    body: 'Rather than competing on constant discounting or seasonal excess, Brinovelle prioritises coherent silhouettes, tactile fibres and repeatable styling.',
  },
  {
    index: '03',
    title: 'Transparent Commerce',
    body: 'Clear garment specifications, flat measurement tables in centimetres and inches, and upfront UK, US and European delivery standards remove guesswork from online sizing.',
  },
];

const HOUSE_FACTS = [
  { label: 'Headquarters', value: 'London, United Kingdom' },
  { label: 'Core Markets', value: 'United Kingdom · United States · Europe' },
  { label: 'Business Model', value: 'Direct-to-Consumer Digital Flagship' },
  { label: 'Assortment Focus', value: 'Tailoring, Dresses, Essentials & Outerwear' },
];

export function AboutPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 space-y-16 lg:space-y-24">
      {/* Hero Brand Narrative */}
      <section
        aria-labelledby="about-hero-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
      >
        <div className="lg:col-span-6 space-y-8">
          <div className="space-y-5">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
              The House · London
            </p>
            <h1
              id="about-hero-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[54px] text-[#191719] leading-[1.06] text-balance"
            >
              Modern dressing, thoughtfully considered.
            </h1>
            <p className="text-base text-[#191719]/90 leading-relaxed max-w-xl">
              Conceived in London as a contemporary direct-to-consumer fashion label, Brinovelle
              creates versatile wardrobe foundations grounded in proportion, fabric hand-feel and
              quiet confidence.
            </p>
            <p className="text-sm sm:text-base text-[#524B4C] leading-relaxed max-w-xl">
              Our point of view is shaped around how people actually dress across a week—pairing
              relaxed architectural tailoring, fluid dresses, fine-gauge knitwear and double-faced
              outerwear into a coherent wardrobe that works hard in real life.
            </p>
          </div>

          <div className="pt-6 border-t border-[#B8AA9D]/50 flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-w-xl">
            <div>
              <p className="font-editorial italic text-2xl text-[#191719]">
                “Wear your point of view.”
              </p>
              <p className="mt-1 text-xs tracking-[0.12em] uppercase text-[#524B4C]">
                House Signature · Contemporary London Label
              </p>
            </div>
            <Link
              to="/shop"
              className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B] border-b border-[#5A1F2B] pb-0.5 hover:text-[#191719] hover:border-[#191719] transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
            >
              Explore the Edit
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 aspect-[4/3] lg:aspect-[5/4] bg-[#EFE9DF] border border-[#B8AA9D]/40 overflow-hidden">
          <EditorialImage
            src={BRAND_IMAGES.tailoring}
            alt="Brinovelle contemporary wool tailoring photographed in natural London studio light"
            fallbackTitle="Brinovelle London"
            eager
            className="w-full h-full object-cover object-top"
          />
        </div>
      </section>

      {/* House Credentials Strip */}
      <section aria-label="House overview" className="border-y border-[#B8AA9D]/50 py-8">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HOUSE_FACTS.map((fact) => (
            <div key={fact.label} className="space-y-1.5">
              <dt className="text-[11px] tracking-[0.16em] uppercase text-[#524B4C]">
                {fact.label}
              </dt>
              <dd className="text-sm sm:text-base font-medium text-[#191719] leading-snug">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Brand Philosophy & Commercial Discipline */}
      <section aria-labelledby="philosophy-heading" className="space-y-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
            Philosophy & Positioning
          </p>
          <h2
            id="philosophy-heading"
            className="font-editorial text-3xl sm:text-4xl text-[#191719] leading-tight text-balance"
          >
            Built for preference, never perpetual markdowns.
          </h2>
          <p className="text-sm sm:text-base text-[#524B4C] leading-relaxed">
            Brinovelle occupies a disciplined contemporary space—more design-led and editorial than
            volume retail, while remaining approachable, wearable and grounded in everyday utility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {HOUSE_PILLARS.map((pillar) => (
            <article key={pillar.index} className="pt-6 border-t border-[#B8AA9D]/60 space-y-3">
              <p className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B] tabular-nums">
                {pillar.index}
              </p>
              <h3 className="font-editorial text-2xl text-[#191719]">{pillar.title}</h3>
              <p className="text-sm text-[#524B4C] leading-relaxed">{pillar.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Atelier, Fit & Materiality Split */}
      <section
        aria-labelledby="atelier-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
      >
        <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:min-h-[420px] bg-[#EFE9DF] border border-[#B8AA9D]/40 overflow-hidden">
          <EditorialImage
            src={BRAND_IMAGES.atelierDetail}
            alt="Brinovelle natural wool, fine merino and brushed brass tailoring details on pale travertine"
            fallbackTitle="Brinovelle Atelier"
            eager
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-7 bg-[#EFE9DF]/70 border border-[#B8AA9D]/50 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
              Atelier & Fit Standards
            </p>
            <h2
              id="atelier-heading"
              className="font-editorial text-3xl sm:text-4xl text-[#191719] leading-tight"
            >
              Garment clarity from studio to wardrobe.
            </h2>
            <p className="text-sm sm:text-base text-[#524B4C] leading-relaxed">
              Our website is designed as the primary expression of the house rather than a static
              catalogue. Every silhouette pairs honest material composition with practical fit notes
              and flat measurements so clients across London, New York and Europe can select their
              size with confidence.
            </p>
          </div>

          <dl className="divide-y divide-[#B8AA9D]/50 border-t border-b border-[#B8AA9D]/50 text-sm">
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#524B4C]">
                Material Direction
              </dt>
              <dd className="sm:col-span-8 text-[#191719]">
                Virgin wool tailoring blends, fluid matte crepes, fine-gauge merino and crisp
                structured cotton shirting.
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#524B4C]">
                Fit Transparency
              </dt>
              <dd className="sm:col-span-8 text-[#191719]">
                Consistent Relaxed, Tailored, Regular and Fluid blocks backed by interactive cm/in
                garment charts.
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-4 text-xs uppercase tracking-[0.12em] text-[#524B4C]">
                International Service
              </dt>
              <dd className="sm:col-span-8 text-[#191719]">
                Regional pricing in GBP, USD and EUR with upfront delivery estimates and duties
                clarity.
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="px-7 py-3.5 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors whitespace-nowrap"
            >
              Browse Collections
            </Link>
            <Link
              to="/help"
              className="px-7 py-3.5 border border-[#191719] text-[#191719] text-xs tracking-[0.14em] uppercase hover:bg-[#191719] hover:text-[#F6F1EA] transition-colors whitespace-nowrap"
            >
              Delivery & Fit Guidance
            </Link>
          </div>
        </div>
      </section>

      {/* Demo Storefront Footnote */}
      <div className="pt-8 border-t border-[#B8AA9D]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#524B4C]">
        <p className="max-w-2xl leading-relaxed">
          Demo Storefront Notice: All garments, pricing and service specifications presented across
          Brinovelle are illustrative demo content and non-transactional.
        </p>
        <Link
          to="/journal"
          className="text-xs tracking-[0.12em] uppercase text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4 whitespace-nowrap shrink-0"
        >
          Read the Journal
        </Link>
      </div>
    </div>
  );
}


export function JournalPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
      <div className="pb-10 border-b border-[#B8AA9D]/50 max-w-2xl">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
          Editorial & Wardrobe Guidance
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719] mt-2">
          Journal & Style Notes
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#524B4C] leading-relaxed">
          Practical guides on silhouette proportion, garment measurements and seasonal layering
          prepared as illustrative editorial content.
        </p>
      </div>

      <div className="mt-12 space-y-16">
        {JOURNAL_ENTRIES.map((entry) => (
          <article
            key={entry.slug}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pb-16 border-b border-[#B8AA9D]/40 last:border-b-0"
          >
            <div className="lg:col-span-6 aspect-[16/10] bg-[#EFE9DF] border border-[#B8AA9D]/40 overflow-hidden">
              <EditorialImage
                src={entry.image}
                alt={entry.imageAlt}
                fallbackTitle={entry.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4">
              <p className="text-xs tracking-[0.12em] uppercase text-[#524B4C]">
                {entry.category} · {entry.readTime}
              </p>
              <h2 className="font-editorial text-3xl text-[#191719] leading-snug">{entry.title}</h2>
              <p className="text-sm font-medium text-[#191719] leading-relaxed">{entry.excerpt}</p>
              {entry.body.map((paragraph) => (
                <p key={paragraph} className="text-sm text-[#524B4C] leading-relaxed">
                  {paragraph}
                </p>
              ))}
              <div className="pt-2">
                <Link
                  to={`/shop/${entry.relatedCollection}`}
                  className="text-xs tracking-[0.14em] uppercase text-[#5A1F2B] border-b border-[#5A1F2B] pb-0.5 hover:text-[#191719] hover:border-[#191719] transition-colors"
                >
                  Shop Related Collection
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    id: 'delivery',
    question: 'Delivery timelines across the UK, US and Europe',
    answer:
      'Brinovelle operates from a UK fulfilment hypothesis with tracked standard and express tiers. United Kingdom deliveries estimate 2–3 working days, Europe 3–5 working days and United States 4–6 working days. All shipping thresholds displayed on this site are illustrative demo figures.',
  },
  {
    id: 'returns',
    question: 'Returns, exchanges and fit feedback',
    answer:
      'In our proposed commercial model, unworn garments with original tags may be returned or exchanged within 30 days. Return reasons by SKU and fit feedback guide ongoing pattern refinement.',
  },
  {
    id: 'sizing',
    question: 'How Brinovelle sizing and garment measurements work',
    answer:
      'Every product detail page includes flat garment measurements in centimetres and inches alongside specific fit notes (Relaxed, Tailored, Fluid, Regular) so you can compare directly against pieces already in your wardrobe.',
  },
  {
    id: 'demo',
    question: 'Demo storefront & non-transactional disclosure',
    answer:
      'Brinovelle is presented as a non-transactional demonstration storefront. No orders are charged, no real customer payments are accepted, and all product descriptions, pricing and policies are illustrative.',
  },
];

export function HelpPage() {
  const { hash } = useLocation();
  const [openId, setOpenId] = useState<string | null>(() =>
    hash === '#sizing' ? 'sizing' : 'delivery'
  );

  useEffect(() => {
    if (hash === '#sizing') {
      setOpenId('sizing');
    }
  }, [hash]);

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
      <div className="pb-10 border-b border-[#B8AA9D]/50 max-w-2xl">
        <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">Client Services</p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719] mt-2">
          Delivery, Returns & Sizing
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#524B4C] leading-relaxed">
          Transparent shipping, duties and fit guidance across our proposed UK, US and European
          markets (illustrative demo policies).
        </p>
      </div>

      {/* Market summary table */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.values(MARKETS).map((m) => (
          <div key={m.code} className="border border-[#B8AA9D]/50 bg-[#EFE9DF]/60 p-6 space-y-2">
            <h2 className="font-editorial text-2xl text-[#191719]">{m.label}</h2>
            <p className="text-sm text-[#191719]">{m.deliveryEstimate}</p>
            <p className="text-xs text-[#524B4C] leading-relaxed">{m.dutiesNote}</p>
          </div>
        ))}
      </div>

      {/* FAQ Accordions */}
      <div
        id="sizing"
        className="mt-14 max-w-3xl border-t border-[#B8AA9D]/50 divide-y divide-[#B8AA9D]/50 scroll-mt-24"
      >
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-editorial text-2xl text-[#191719]">{item.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#524B4C] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
              {isOpen && (
                <p className="pb-6 text-sm text-[#524B4C] leading-relaxed">{item.answer}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-24 text-center space-y-6">
      <p className="text-xs tracking-[0.18em] uppercase text-[#5A1F2B]">Page Not Found · 404</p>
      <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719]">
        The page you requested could not be found.
      </h1>
      <p className="text-sm text-[#524B4C] max-w-md mx-auto leading-relaxed">
        The link may be outdated or the route does not exist in this Brinovelle storefront preview.
      </p>
      <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/"
          className="px-7 py-3.5 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors"
        >
          Return Home
        </Link>
        <Link
          to="/shop"
          className="px-7 py-3.5 border border-[#191719] text-[#191719] text-xs tracking-[0.14em] uppercase hover:bg-[#191719] hover:text-[#F6F1EA] transition-colors"
        >
          Browse Collections
        </Link>
      </div>
    </div>
  );
}
