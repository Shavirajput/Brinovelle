import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '../../data/catalog';
import { EditorialImage } from '../ui/EditorialImage';

export function HeroCampaign() {
  return (
    <section aria-label="Autumn Winter London Campaign" className="relative w-full bg-[#EFE9DF]">
      <div className="relative w-full h-[76vh] min-h-[540px] max-h-[820px] overflow-hidden border-b border-[#B8AA9D]/50">
        <EditorialImage
          src={BRAND_IMAGES.heroCampaign}
          alt="Brinovelle London campaign: model walking along pale Portland limestone columns in a tailored deep oxblood wool overcoat over ivory wide-leg trousers"
          eager
          fallbackTitle="Brinovelle · Autumn / Winter Edit"
          className="w-full h-full object-cover object-[52%_18%] sm:object-center"
        />

        {/* Measured contrast scrim for crisp WCAG AA+ legibility across mobile and desktop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#191719]/88 via-[#191719]/45 to-transparent sm:bg-gradient-to-tr sm:from-[#191719]/80 sm:via-[#191719]/30 sm:to-transparent"
        />

        <div className="absolute inset-0 flex items-end">
          <div className="max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pb-10 sm:pb-16 lg:pb-20">
            <div className="max-w-xl text-[#F6F1EA]">
              <p className="text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#F6F1EA]/85 mb-4">
                London Campaign · Autumn / Winter Edit
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.06] text-[#F6F1EA]">
                Wear your point of view.
              </h1>

              <p className="mt-5 text-sm sm:text-base text-[#F6F1EA]/90 leading-relaxed max-w-md">
                Modern dressing, thoughtfully considered. Architectural wool outerwear, relaxed
                tailoring and fluid silhouettes designed for everyday London living.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-3 px-7 py-3.5 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.16em] uppercase font-medium hover:bg-[#451620] transition-colors whitespace-nowrap"
                >
                  <span>Explore the Collection</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>

                <Link
                  to="/about"
                  className="py-2 text-xs tracking-[0.14em] uppercase text-[#F6F1EA] border-b border-[#F6F1EA]/65 hover:border-[#C69A9C] hover:text-[#C69A9C] transition-colors whitespace-nowrap"
                >
                  Our Point of View
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
