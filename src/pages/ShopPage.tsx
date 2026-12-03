import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { COLLECTIONS, PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { CollectionSlug, GarmentSize, SortOption } from '../types/commerce';
import { filterAndSortProducts } from '../utils/commerce';
import { ProductCard } from '../components/commerce/ProductCard';

const SIZES: GarmentSize[] = ['XS', 'S', 'M', 'L', 'XL'];

const AVAILABLE_COLOURS = Array.from(
  new Set(PRODUCTS.flatMap((product) => product.colours.map((colour) => colour.name)))
);

export function ShopPage() {
  const { collection: routeCollection } = useParams<{ collection?: CollectionSlug }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { trackEvent } = useStore();

  const onlyNew = searchParams.get('filter') === 'new';
  const [selectedSize, setSelectedSize] = useState<GarmentSize | 'all'>('all');
  const [selectedColour, setSelectedColour] = useState<string | 'all'>('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortOption>('featured');

  const activeCollectionMeta = COLLECTIONS.find((c) => c.slug === routeCollection);
  const isInvalidCollection = Boolean(routeCollection && !activeCollectionMeta);

  useEffect(() => {
    setSelectedSize('all');
    setSelectedColour('all');
    setInStockOnly(false);
    setSort('featured');
  }, [routeCollection, onlyNew]);

  const filteredProducts = useMemo(() => {
    if (isInvalidCollection) return [];
    return filterAndSortProducts(PRODUCTS, {
      collection: activeCollectionMeta ? activeCollectionMeta.slug : 'all',
      onlyNew,
      size: selectedSize,
      colour: selectedColour,
      inStockOnly,
      sort,
    });
  }, [isInvalidCollection, activeCollectionMeta, onlyNew, selectedSize, selectedColour, inStockOnly, sort]);

  useEffect(() => {
    if (isInvalidCollection) return;
    trackEvent('view_item_list', {
      item_list_id: activeCollectionMeta?.slug ?? (onlyNew ? 'new_in' : 'all_shop'),
      item_count: filteredProducts.length,
    });
  }, [isInvalidCollection, activeCollectionMeta?.slug, onlyNew, filteredProducts.length, trackEvent]);

  if (isInvalidCollection) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24 text-center space-y-6">
        <p className="text-xs tracking-[0.18em] uppercase text-[#5A1F2B]">Collection Not Found</p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719]">
          This collection does not exist in the edit.
        </h1>
        <p className="text-sm text-[#524B4C] max-w-md mx-auto leading-relaxed">
          Explore the complete Brinovelle demo assortment or select one of our four core wardrobe
          categories below.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/shop"
            className="px-7 py-3.5 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors"
          >
            View All Collections
          </Link>
          {COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              to={`/shop/${col.slug}`}
              className="px-4 py-3 border border-[#B8AA9D] text-xs tracking-[0.12em] uppercase text-[#191719] hover:border-[#191719] transition-colors"
            >
              {col.title}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const headingTitle = activeCollectionMeta
    ? activeCollectionMeta.title
    : onlyNew
      ? 'New Arrivals'
      : 'All Collections';

  const headingDescription = activeCollectionMeta
    ? activeCollectionMeta.description
    : onlyNew
      ? 'Newly introduced silhouettes across tailoring, knitwear, dresses and outerwear. All items represent fictional demo products.'
      : 'Explore the complete illustrative Brinovelle wardrobe—designed for repeatable styling across everyday work, travel and evening wear.';

  const hasActiveFilters =
    selectedSize !== 'all' || selectedColour !== 'all' || inStockOnly || sort !== 'featured';

  const resetFilters = () => {
    setSelectedSize('all');
    setSelectedColour('all');
    setInStockOnly(false);
    setSort('featured');
    if (onlyNew) {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#524B4C] mb-6">
        <ol className="flex items-center gap-2">
          <li>
            <Link to="/" className="hover:text-[#191719]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/shop" className="hover:text-[#191719]">
              Shop
            </Link>
          </li>
          {(activeCollectionMeta || onlyNew) && (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[#191719]">
                {headingTitle}
              </li>
            </>
          )}
        </ol>
      </nav>

      {/* Collection Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#B8AA9D]/50">
        <div className="max-w-2xl">
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
            Illustrative Demo Storefront
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719] mt-2">
            {headingTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#524B4C] leading-relaxed">
            {headingDescription}
          </p>
        </div>

        <p
          aria-live="polite"
          className="text-xs tracking-[0.12em] uppercase text-[#524B4C] tabular-nums shrink-0"
        >
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
        </p>
      </div>

      {/* Category Switcher & Filter Bar */}
      <div className="py-5 border-b border-[#B8AA9D]/40 flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        {/* Collection navigation links */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tracking-[0.1em] uppercase">
          <Link
            to="/shop"
            className={`py-1 border-b transition-colors whitespace-nowrap ${
              !activeCollectionMeta && !onlyNew
                ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                : 'text-[#524B4C] border-transparent hover:text-[#191719]'
            }`}
          >
            All
          </Link>
          <Link
            to="/shop?filter=new"
            className={`py-1 border-b transition-colors whitespace-nowrap ${
              onlyNew
                ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                : 'text-[#524B4C] border-transparent hover:text-[#191719]'
            }`}
          >
            New In
          </Link>
          {COLLECTIONS.map((col) => (
            <Link
              key={col.slug}
              to={`/shop/${col.slug}`}
              className={`py-1 border-b transition-colors whitespace-nowrap ${
                activeCollectionMeta?.slug === col.slug
                  ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                  : 'text-[#524B4C] border-transparent hover:text-[#191719]'
              }`}
            >
              {col.title}
            </Link>
          ))}
        </div>

        {/* Size, colour, availability & sort controls */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <label htmlFor="colour-filter" className="uppercase tracking-[0.1em] text-[#524B4C]">
              Colour
            </label>
            <select
              id="colour-filter"
              value={selectedColour}
              onChange={(e) => setSelectedColour(e.target.value)}
              className="bg-[#F6F1EA] border border-[#B8AA9D] px-2.5 py-1.5 text-xs text-[#191719] cursor-pointer"
            >
              <option value="all">All Colours</option>
              {AVAILABLE_COLOURS.map((colour) => (
                <option key={colour} value={colour}>
                  {colour}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="size-filter" className="uppercase tracking-[0.1em] text-[#524B4C]">
              Size
            </label>
            <select
              id="size-filter"
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value as GarmentSize | 'all')}
              className="bg-[#F6F1EA] border border-[#B8AA9D] px-2.5 py-1.5 text-xs text-[#191719] cursor-pointer"
            >
              <option value="all">All Sizes</option>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-[#191719] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#5A1F2B] cursor-pointer"
            />
            <span>In stock only</span>
          </label>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="uppercase tracking-[0.1em] text-[#524B4C]">
              Sort
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="bg-[#F6F1EA] border border-[#B8AA9D] px-2.5 py-1.5 text-xs text-[#191719] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs uppercase tracking-[0.1em] text-[#5A1F2B] underline underline-offset-4 hover:text-[#191719] cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Product Grid or Empty State */}
      <section aria-labelledby="shop-results-heading">
        <h2 id="shop-results-heading" className="sr-only">
          {headingTitle} Results
        </h2>

        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <p className="font-editorial text-3xl text-[#191719]">
              No pieces match the selected filters.
            </p>
            <p className="text-sm text-[#524B4C]">
              Adjust your size, colour or stock selection to view available illustrative garments.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-6 py-3 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                listContext={`shop_${activeCollectionMeta?.slug ?? 'all'}`}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
