import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '../../data/catalog';
import { EditorialImage } from '../ui/EditorialImage';

const HOUSE_PILLARS = [
  {
    index: '01',
    title: 'Considered Silhouettes',
    detail:
      'Focused collections built around a coherent colour register of Oxblood, Porcelain, Warm Stone and Ink Black—so pieces pair naturally without forced trend chasing.',
  },
  {
    index: '02',
    title: 'Practical Fit Confidence',
    detail:
      'Every product page pairs garment-level flat measurements with plain-language ease notes, removing ambiguity before you choose a size.',
  },
  {
    index: '03',
    title: 'Substantiated Transparency',
    detail:
      'Clear fabric specifications, realistic care guidance and upfront UK, US and EU delivery terms—never unsupported marketing claims or fabricated urgency.',
  },
];

export function EditorialPointOfView() {
  return (
    <section
      aria-labelledby="pov-heading"
      className="bg-[#EFE9DF] border-t border-b border-[#B8AA9D]/50"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left Visual Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div className="aspect-[4/3] lg:flex-1 w-full bg-[#F6F1EA] border border-[#B8AA9D]/40 overflow-hidden">
              <EditorialImage
                src={BRAND_IMAGES.atelierDetail}
                alt="Brinovelle textile palette study featuring folded deep oxblood wool, pale porcelain silk crepe, warm stone ribbed merino and an antique brass tailoring button"
                fallbackTitle="Atelier Textile Study"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-3 text-xs text-[#524B4C] leading-relaxed">
              Atelier study · Oxblood brushed wool, porcelain matte crepe, warm stone merino and
              antique brass hardware (illustrative studio material).
            </p>
          </div>

          {/* Right Editorial Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
                The London Point of View
              </p>
              <h2
                id="pov-heading"
                className="font-editorial text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] text-[#191719] mt-3"
              >
                Modern dressing, thoughtfully considered.
              </h2>
              <p className="mt-5 text-sm sm:text-base text-[#524B4C] leading-relaxed max-w-xl">
                Brinovelle is conceived as an approachable contemporary label positioned between
                everyday basics and luxury fashion houses—earning preference through wearable design,
                quiet structure and dependable garment detail.
              </p>

              <dl className="mt-8 divide-y divide-[#B8AA9D]/55 border-t border-b border-[#B8AA9D]/55">
                {HOUSE_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="py-5 grid grid-cols-12 gap-4">
                    <dt className="col-span-12 sm:col-span-4 font-editorial text-xl text-[#191719]">
                      <span className="font-sans text-xs text-[#A88A58] mr-2 tabular-nums">
                        {pillar.index}.
                      </span>
                      {pillar.title}
                    </dt>
                    <dd className="col-span-12 sm:col-span-8 text-sm text-[#524B4C] leading-relaxed">
                      {pillar.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-7">
              <Link
                to="/about"
                className="inline-flex items-center gap-2.5 text-xs tracking-[0.16em] uppercase text-[#191719] font-medium hover:text-[#5A1F2B] transition-colors"
              >
                <span>Read the Brand Story</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                to="/journal"
                className="text-xs tracking-[0.14em] uppercase text-[#524B4C] border-b border-[#B8AA9D] pb-0.5 hover:text-[#191719] hover:border-[#191719] transition-colors"
              >
                Explore Style Notes
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
