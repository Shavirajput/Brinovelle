import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { PRODUCTS } from '../../data/catalog';
import { useStore } from '../../context/StoreContext';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import { filterAndSortProducts, formatMoney } from '../../utils/commerce';
import { EditorialImage } from '../ui/EditorialImage';

const SUGGESTIONS = ['Oxblood', 'Blazer', 'Coat', 'Merino', 'Dress', 'Trouser'];

export function SearchDrawer() {
  const { isSearchOpen, closeSearch, market, trackEvent } = useStore();
  const [query, setQuery] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useDialogAccessibility(isSearchOpen, closeSearch, panelRef, inputRef);

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
    }
  }, [isSearchOpen]);

  const results = useMemo(() => {
    if (!query.trim()) return PRODUCTS.slice(0, 4);
    return filterAndSortProducts(PRODUCTS, { query });
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim()) {
      trackEvent('search', { search_term: query.trim(), result_count: results.length });
    }
  };

  const handleNavigate = () => {
    setQuery('');
    closeSearch();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search Brinovelle catalogue"
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 bg-[#F6F1EA] border-b border-[#B8AA9D] max-h-[85vh] overflow-y-auto focus:outline-none"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#191719]">
            <form onSubmit={handleSubmit} className="flex-1 flex items-center gap-3">
              <Search className="w-5 h-5 text-[#524B4C] shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <label htmlFor="catalogue-search-input" className="sr-only">
                Search garments, colours, or fabrics
              </label>
              <input
                ref={inputRef}
                id="catalogue-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search silhouettes, wool coats, oxblood, merino..."
                className="w-full bg-transparent text-base sm:text-lg text-[#191719] placeholder:text-[#524B4C]/70 focus:outline-none"
              />
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                  className="text-xs uppercase tracking-[0.1em] text-[#524B4C] hover:text-[#191719] cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </form>

            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="p-2 text-[#191719] hover:text-[#5A1F2B] cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Suggested terms */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#524B4C]">
            <span className="uppercase tracking-[0.12em]">Suggested:</span>
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4 cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4 text-xs tracking-[0.1em] uppercase text-[#524B4C]">
              <span aria-live="polite">
                {query.trim()
                  ? `${results.length} ${results.length === 1 ? 'piece' : 'pieces'} matching "${query.trim()}"`
                  : 'Featured Demo Pieces'}
              </span>
              <Link
                to="/shop"
                onClick={handleNavigate}
                className="text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4"
              >
                View Full Edit
              </Link>
            </div>

            {results.length === 0 ? (
              <div className="py-10 border-t border-[#B8AA9D]/40 text-sm text-[#524B4C]">
                No demo garments matched your search. Try searching by collection such as Tailoring,
                Dresses, Merino, or Oxblood.
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.handle}`}
                    onClick={handleNavigate}
                    className="group block"
                  >
                    <div className="aspect-[3/4] bg-[#EFE9DF] border border-[#B8AA9D]/30 overflow-hidden mb-2.5">
                      <EditorialImage
                        src={product.image}
                        alt={product.imageAlt}
                        fallbackTitle={product.title}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p className="text-xs text-[#524B4C]">{product.collectionLabel}</p>
                    <p className="text-sm font-medium text-[#191719] group-hover:text-[#5A1F2B] truncate">
                      {product.title}
                    </p>
                    <p className="text-xs text-[#191719] tabular-nums mt-0.5">
                      {formatMoney(product.priceGbp, market)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Close search backdrop"
        onClick={closeSearch}
        tabIndex={-1}
        className="flex-1 bg-[#191719]/40 cursor-pointer"
      />
    </div>
  );
}
