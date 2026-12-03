import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { COLLECTIONS, PRODUCTS } from '../../data/catalog';
import type { CollectionSlug } from '../../types/commerce';
import { ProductCard } from '../commerce/ProductCard';

export function FeaturedEdit() {
  const [activeFilter, setActiveFilter] = useState<'all' | CollectionSlug>('all');

  const visibleProducts = useMemo(() => {
    if (activeFilter === 'all') {
      return PRODUCTS.slice(0, 4);
    }
    return PRODUCTS.filter((product) => product.collection === activeFilter);
  }, [activeFilter]);

  return (
    <section
      aria-labelledby="featured-edit-heading"
      className="border-t border-[#B8AA9D]/45 bg-[#F6F1EA]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#B8AA9D]/50">
          <div>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
              Illustrative Demo Catalogue
            </p>
            <h2
              id="featured-edit-heading"
              className="font-editorial text-3xl sm:text-4xl text-[#191719] mt-2"
            >
              The Considered Edit
            </h2>
          </div>

          {/* Clean architectural filter tabs */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Filter featured pieces">
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === 'all'}
                onClick={() => setActiveFilter('all')}
                className={`px-3 py-2 text-xs tracking-[0.1em] uppercase transition-colors whitespace-nowrap cursor-pointer border-b ${
                  activeFilter === 'all'
                    ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                    : 'text-[#524B4C] border-transparent hover:text-[#191719]'
                }`}
              >
                Hero Edit
              </button>
              {COLLECTIONS.map((col) => (
                <button
                  key={col.slug}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === col.slug}
                  onClick={() => setActiveFilter(col.slug)}
                  className={`px-3 py-2 text-xs tracking-[0.1em] uppercase transition-colors whitespace-nowrap cursor-pointer border-b ${
                    activeFilter === col.slug
                      ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                      : 'text-[#524B4C] border-transparent hover:text-[#191719]'
                  }`}
                >
                  {col.shortTitle}
                </button>
              ))}
            </div>

            <Link
              to="/shop"
              className="text-xs tracking-[0.14em] uppercase text-[#191719] border-b border-[#191719] pb-0.5 hover:text-[#5A1F2B] hover:border-[#5A1F2B] transition-colors whitespace-nowrap"
            >
              View All ({PRODUCTS.length})
            </Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              listContext={`home_featured_${activeFilter}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
