import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { COLLECTIONS } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import { formatMoney } from '../../utils/commerce';
import { EditorialImage } from '../ui/EditorialImage';

export function CollectionPillars() {
  const { market } = useStore();

  return (
    <section
      aria-labelledby="collections-heading"
      className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#B8AA9D]/50">
        <div>
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
            Wardrobe Architecture
          </p>
          <h2
            id="collections-heading"
            className="font-editorial text-3xl sm:text-4xl text-[#191719] mt-2"
          >
            Shop by Collection
          </h2>
        </div>

        <p className="text-sm text-[#524B4C] max-w-md leading-relaxed">
          A tightly edited assortment across four core categories—proportioned to layer cleanly
          across workdays, travel and evening plans.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#B8AA9D]/50">
        {COLLECTIONS.map((collection, index) => (
          <Link
            key={collection.slug}
            to={`/shop/${collection.slug}`}
            className="group grid grid-cols-12 gap-5 sm:gap-6 p-6 sm:p-8 border-r border-b border-[#B8AA9D]/50 bg-[#F6F1EA] hover:bg-[#EFE9DF]/70 transition-colors focus-visible:outline-2"
          >
            <div className="col-span-7 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                  <span className="tabular-nums text-[#5A1F2B]">0{index + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatMoney(collection.minPriceGbp, market)}–
                    {formatMoney(collection.maxPriceGbp, market)}
                  </span>
                </div>

                <h3 className="font-editorial text-2xl sm:text-3xl text-[#191719] group-hover:text-[#5A1F2B] transition-colors mt-3">
                  {collection.title}
                </h3>

                <p className="mt-2.5 text-sm text-[#524B4C] leading-relaxed">
                  {collection.description}
                </p>
              </div>

              <div className="mt-6 inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#191719] group-hover:text-[#5A1F2B] transition-colors">
                <span>Explore {collection.shortTitle}</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="col-span-5 aspect-[3/4] bg-[#EFE9DF] border border-[#B8AA9D]/35 overflow-hidden">
              <EditorialImage
                src={collection.image}
                alt={collection.imageAlt}
                fallbackTitle={collection.title}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
