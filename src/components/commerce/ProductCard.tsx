import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import type { GarmentSize, Product } from '../../types/commerce';
import { formatMoney } from '../../utils/commerce';
import { EditorialImage } from '../ui/EditorialImage';

interface ProductCardProps {
  product: Product;
  listContext?: string;
}

export function ProductCard({ product, listContext = 'catalogue' }: ProductCardProps) {
  const { market, addToCart, trackEvent } = useStore();
  const [selectedColour, setSelectedColour] = useState(product.colours[0].name);
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const handleSelectProduct = () => {
    trackEvent('select_item', {
      item_id: product.id,
      item_name: product.title,
      list_context: listContext,
    });
  };

  const handleQuickAdd = (size: GarmentSize) => {
    addToCart(product, selectedColour, size);
    setQuickAddOpen(false);
  };

  return (
    <article className="group flex flex-col">
      {/* 3:4 Sharp Editorial Media Frame */}
      <div className="relative aspect-[3/4] w-full bg-[#EFE9DF] overflow-hidden border border-[#B8AA9D]/30">
        <Link
          to={`/product/${product.handle}`}
          onClick={handleSelectProduct}
          className="block w-full h-full"
          aria-label={`View ${product.title}`}
        >
          <EditorialImage
            src={product.image}
            alt={product.imageAlt}
            fallbackTitle={product.title}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Quiet architectural Quick Add drawer at bottom of image (visible on touch viewports, hover-revealed on desktop) */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-[#F6F1EA]/95 border-t border-[#B8AA9D]/50 px-3 py-2.5 transition-all duration-200 ${
            quickAddOpen
              ? 'translate-y-0 opacity-100'
              : 'translate-y-0 opacity-100 lg:translate-y-full lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100'
          }`}
        >
          {!quickAddOpen ? (
            <button
              type="button"
              onClick={() => setQuickAddOpen(true)}
              className="w-full py-1.5 text-[11px] tracking-[0.14em] uppercase text-[#191719] hover:text-[#5A1F2B] font-medium transition-colors cursor-pointer"
            >
              Quick Add · Select Size
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#524B4C]">
                <span>Select size ({selectedColour})</span>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="underline hover:text-[#191719] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {product.sizes.map((entry) => (
                  <button
                    key={entry.size}
                    type="button"
                    disabled={!entry.inStock}
                    onClick={() => handleQuickAdd(entry.size)}
                    aria-label={
                      entry.inStock
                        ? `Add ${product.title} size ${entry.size} to bag`
                        : `${product.title} size ${entry.size} unavailable`
                    }
                    className={`py-1.5 text-xs border transition-colors ${
                      entry.inStock
                        ? 'border-[#B8AA9D] text-[#191719] hover:bg-[#5A1F2B] hover:border-[#5A1F2B] hover:text-[#F6F1EA] cursor-pointer'
                        : 'border-[#B8AA9D]/40 text-[#B8AA9D] line-through cursor-not-allowed'
                    }`}
                  >
                    {entry.size}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Clean Unboxed Metadata & Title */}
      <div className="pt-4 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.08em] uppercase text-[#524B4C]">
          <span className="truncate">
            {product.collectionLabel}
            {product.isNew ? ' · New In' : ''}
          </span>
          <span className="shrink-0 text-[#6F5730]">Demo</span>
        </div>

        <div className="mt-1.5 pb-3 flex items-baseline justify-between gap-4 flex-1">
          <h3 className="font-sans text-[15px] font-medium text-[#191719] leading-snug">
            <Link
              to={`/product/${product.handle}`}
              onClick={handleSelectProduct}
              className="hover:text-[#5A1F2B] transition-colors"
            >
              {product.title}
            </Link>
          </h3>
          <span className="text-[15px] text-[#191719] tabular-nums shrink-0">
            {formatMoney(product.priceGbp, market)}
          </span>
        </div>

        {/* Fit note & Colour Swatches aligned cleanly on baseline */}
        <div className="mt-auto pt-2.5 border-t border-[#B8AA9D]/35 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2" role="group" aria-label={`Colours for ${product.title}`}>
            {product.colours.map((colour) => {
              const isSelected = selectedColour === colour.name;
              return (
                <button
                  key={colour.name}
                  type="button"
                  onClick={() => setSelectedColour(colour.name)}
                  aria-label={`Select ${colour.name} for ${product.title}`}
                  aria-pressed={isSelected}
                  title={colour.name}
                  className={`w-4 h-4 p-[2px] border transition-colors cursor-pointer ${
                    isSelected ? 'border-[#191719]' : 'border-transparent hover:border-[#B8AA9D]'
                  }`}
                >
                  <span
                    className="block w-full h-full border border-[#191719]/15"
                    style={{ backgroundColor: colour.hex }}
                  />
                </button>
              );
            })}
          </div>
          <span className="text-xs text-[#524B4C]">{product.fitCategory}</span>
        </div>
      </div>
    </article>
  );
}
