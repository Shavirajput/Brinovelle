import { Link } from 'react-router-dom';
import { COLLECTIONS, MARKETS } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import type { MarketCode } from '../../types/commerce';
import { BrinovelleMark } from './BrinovelleMark';

export function SiteFooter() {
  const { market, setMarketCode } = useStore();

  return (
    <footer className="bg-[#191719] text-[#F6F1EA] border-t border-[#B8AA9D]/20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 pb-14 border-b border-[#B8AA9D]/25">
          {/* Brand Column */}
          <div className="md:col-span-5 lg:col-span-4 space-y-5">
            <Link
              to="/"
              className="inline-flex items-center gap-3 text-[#F6F1EA] hover:text-[#C69A9C] transition-colors"
            >
              <BrinovelleMark className="w-6 h-6 text-[#C69A9C]" />
              <span className="font-editorial text-2xl tracking-[0.22em] uppercase">
                Brinovelle
              </span>
            </Link>
            <p className="text-sm text-[#B8AA9D] leading-relaxed max-w-sm">
              Modern dressing, thoughtfully considered. A contemporary London fashion house centred
              on versatile silhouettes, practical fit confidence and restrained tailoring.
            </p>
            <p className="text-xs text-[#A88A58] tracking-[0.06em]">
              London, United Kingdom · UK · US · Europe
            </p>
          </div>

          {/* Shop Collections */}
          <div className="md:col-span-3 lg:col-span-2 space-y-4">
            <h2 className="font-sans text-xs tracking-[0.14em] uppercase text-[#B8AA9D]">
              Collections
            </h2>
            <ul className="space-y-2.5 text-sm text-[#F6F1EA]/85">
              <li>
                <Link to="/shop?filter=new" className="hover:text-[#C69A9C] transition-colors">
                  New Arrivals
                </Link>
              </li>
              {COLLECTIONS.map((collection) => (
                <li key={collection.slug}>
                  <Link
                    to={`/shop/${collection.slug}`}
                    className="hover:text-[#C69A9C] transition-colors"
                  >
                    {collection.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* House & Client Care */}
          <div className="md:col-span-4 lg:col-span-3 space-y-4">
            <h2 className="font-sans text-xs tracking-[0.14em] uppercase text-[#B8AA9D]">
              The House & Services
            </h2>
            <ul className="space-y-2.5 text-sm text-[#F6F1EA]/85">
              <li>
                <Link to="/about" className="hover:text-[#C69A9C] transition-colors">
                  About Brinovelle
                </Link>
              </li>
              <li>
                <Link to="/journal" className="hover:text-[#C69A9C] transition-colors">
                  Style Notes & Journal
                </Link>
              </li>
              <li>
                <Link to="/help" className="hover:text-[#C69A9C] transition-colors">
                  Delivery, Returns & Duties
                </Link>
              </li>
              <li>
                <Link to="/help#sizing" className="hover:text-[#C69A9C] transition-colors">
                  Fit & Size Guidance
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-[#C69A9C] transition-colors">
                  Client Account
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C69A9C] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Market / Currency Selector */}
          <div className="md:col-span-12 lg:col-span-3 space-y-4">
            <label
              htmlFor="market-selector"
              className="block text-xs tracking-[0.14em] uppercase text-[#B8AA9D]"
            >
              Market & Currency
            </label>
            <select
              id="market-selector"
              value={market.code}
              onChange={(e) => setMarketCode(e.target.value as MarketCode)}
              className="w-full bg-[#191719] border border-[#B8AA9D]/50 text-[#F6F1EA] text-sm px-3.5 py-2.5 focus:border-[#A88A58] cursor-pointer"
            >
              {Object.values(MARKETS).map((m) => (
                <option key={m.code} value={m.code}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#B8AA9D] leading-relaxed">
              {market.deliveryEstimate}. {market.dutiesNote}
            </p>
          </div>
        </div>

        {/* Demo Disclosure & Bottom Line */}
        <div className="pt-8 space-y-5 text-xs text-[#B8AA9D]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <p className="max-w-3xl leading-relaxed">
              Demo Storefront Notice: All garments, prices, stock levels, fabric specifications and
              checkout flows presented on Brinovelle are illustrative demo content and
              non-transactional.
            </p>
            <p className="whitespace-nowrap shrink-0 text-[#B8AA9D]/80">© 2026 Brinovelle</p>
          </div>

          <div className="pt-4 border-t border-[#B8AA9D]/15 text-[11px] text-[#B8AA9D]/70">
            Made with care by TSM Nexus.
          </div>
        </div>
      </div>
    </footer>
  );
}
