import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, Ruler } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { GarmentSize } from '../types/commerce';
import { formatMoney } from '../utils/commerce';
import { ProductCard } from '../components/commerce/ProductCard';
import { SizeGuideModal } from '../components/commerce/SizeGuideModal';
import { EditorialImage } from '../components/ui/EditorialImage';

export function ProductDetailPage() {
  const { handle } = useParams<{ handle: string }>();
  const { market, addToCart, trackEvent } = useStore();

  const product = PRODUCTS.find((item) => item.handle === handle);

  const [selectedColour, setSelectedColour] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<GarmentSize | null>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<0 | 1>(0);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'fabric' | 'fit' | 'delivery' | null>(
    'fabric'
  );

  useEffect(() => {
    if (!product) return;
    setSelectedColour(product.colours[0].name);
    setSelectedSize(null);
    setSizeError(null);
    setActiveImageIndex(0);
    trackEvent('view_item', {
      item_id: product.id,
      item_name: product.title,
      price_gbp: product.priceGbp,
      currency: market.currency,
    });
  }, [product, market.currency, trackEvent]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-24 text-center space-y-5">
        <p className="text-xs tracking-[0.18em] uppercase text-[#5A1F2B]">Garment Not Found</p>
        <h1 className="font-editorial text-4xl text-[#191719]">
          This silhouette is no longer in the edit.
        </h1>
        <Link
          to="/shop"
          className="inline-block px-7 py-3.5 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors"
        >
          Return to Collections
        </Link>
      </div>
    );
  }

  const gallery = [
    { src: product.image, alt: product.imageAlt },
    { src: product.secondaryImage, alt: product.secondaryImageAlt },
  ];

  const relatedProducts = PRODUCTS.filter((p) => product.styledWithIds.includes(p.id));

  const handleAddToBag = () => {
    if (!selectedSize) {
      setSizeError('Please select an available size before adding to bag.');
      return;
    }
    setSizeError(null);
    addToCart(product, selectedColour || product.colours[0].name, selectedSize);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#524B4C] mb-8">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link to="/" className="hover:text-[#191719]">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to={`/shop/${product.collection}`} className="hover:text-[#191719]">
              {product.collectionLabel}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-[#191719]">
            {product.title}
          </li>
        </ol>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[3/4] w-full bg-[#EFE9DF] border border-[#B8AA9D]/40 overflow-hidden">
            <EditorialImage
              src={gallery[activeImageIndex].src}
              alt={gallery[activeImageIndex].alt}
              eager
              fallbackTitle={product.title}
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {gallery.map((media, idx) => (
              <button
                key={media.src}
                type="button"
                onClick={() => setActiveImageIndex(idx as 0 | 1)}
                aria-label={`View image ${idx + 1} of ${product.title}`}
                aria-pressed={activeImageIndex === idx}
                className={`aspect-[4/3] bg-[#EFE9DF] border overflow-hidden cursor-pointer ${
                  activeImageIndex === idx ? 'border-[#5A1F2B]' : 'border-[#B8AA9D]/40 opacity-80 hover:opacity-100'
                }`}
              >
                <EditorialImage
                  src={media.src}
                  alt={media.alt}
                  fallbackTitle={product.title}
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-7">
          <div className="pb-6 border-b border-[#B8AA9D]/50">
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
              {product.collectionLabel} · SKU {product.skuPrefix} ·{' '}
              <span className="text-[#6F5730]">Illustrative Demo</span>
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#191719] mt-2 leading-tight">
              {product.title}
            </h1>
            <p className="mt-3 text-xl text-[#191719] tabular-nums">
              {formatMoney(product.priceGbp, market)}
            </p>
            <p className="mt-4 text-sm text-[#524B4C] leading-relaxed">{product.description}</p>
          </div>

          {/* Colour Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.12em] text-[#524B4C]">Colour</span>
              <span className="text-[#191719] font-medium">
                {selectedColour || product.colours[0].name}
              </span>
            </div>
            <div className="flex items-center gap-3" role="group" aria-label="Select colour">
              {product.colours.map((colour) => {
                const isSelected = (selectedColour || product.colours[0].name) === colour.name;
                return (
                  <button
                    key={colour.name}
                    type="button"
                    onClick={() => {
                      setSelectedColour(colour.name);
                      trackEvent('select_variant', {
                        item_id: product.id,
                        colour: colour.name,
                      });
                    }}
                    aria-label={`Colour ${colour.name}`}
                    aria-pressed={isSelected}
                    className={`w-8 h-8 p-1 border transition-colors cursor-pointer ${
                      isSelected ? 'border-[#191719]' : 'border-[#B8AA9D]/60 hover:border-[#191719]'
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
          </div>

          {/* Size Selector & Size Guide Trigger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.12em] text-[#524B4C]">
                Size · {product.fitCategory}
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4 cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2" role="group" aria-label="Select size">
              {product.sizes.map((entry) => {
                const isSelected = selectedSize === entry.size;
                return (
                  <button
                    key={entry.size}
                    type="button"
                    disabled={!entry.inStock}
                    onClick={() => {
                      setSelectedSize(entry.size);
                      setSizeError(null);
                      trackEvent('select_variant', {
                        item_id: product.id,
                        size: entry.size,
                        in_stock: entry.inStock,
                      });
                    }}
                    aria-pressed={isSelected}
                    className={`h-11 text-xs tracking-[0.1em] border transition-colors ${
                      !entry.inStock
                        ? 'border-[#B8AA9D]/40 text-[#B8AA9D] line-through cursor-not-allowed'
                        : isSelected
                          ? 'bg-[#191719] border-[#191719] text-[#F6F1EA] cursor-pointer'
                          : 'border-[#B8AA9D] text-[#191719] hover:border-[#191719] cursor-pointer'
                    }`}
                  >
                    {entry.size}
                  </button>
                );
              })}
            </div>

            {sizeError && (
              <p role="alert" className="text-xs text-[#5A1F2B]">
                {sizeError}
              </p>
            )}
          </div>

          {/* Primary Add to Bag CTA */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full h-13 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.18em] uppercase font-medium hover:bg-[#451620] transition-colors cursor-pointer"
            >
              Add to Bag
            </button>
            <p className="text-xs text-[#524B4C] leading-relaxed">
              {market.deliveryEstimate}. Complimentary returns within 30 days (illustrative policy).{' '}
              <Link to="/help" className="underline underline-offset-4 hover:text-[#191719]">
                Full delivery & returns terms
              </Link>
              .
            </p>
          </div>

          {/* Accessible Garment Details Accordions */}
          <div className="border-t border-[#B8AA9D]/50 divide-y divide-[#B8AA9D]/50">
            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'fabric'}
                onClick={() => setOpenAccordion(openAccordion === 'fabric' ? null : 'fabric')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.14em] uppercase text-[#191719] cursor-pointer"
              >
                <span>Fabric & Care</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === 'fabric' ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'fabric' && (
                <div className="pb-5 text-sm text-[#524B4C] space-y-2.5 leading-relaxed">
                  <p className="text-[#191719]">{product.composition}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    {product.careInstructions.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                  <p className="text-xs">{product.originNote}</p>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'fit'}
                onClick={() => setOpenAccordion(openAccordion === 'fit' ? null : 'fit')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.14em] uppercase text-[#191719] cursor-pointer"
              >
                <span>Fit & Proportion Notes</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === 'fit' ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'fit' && (
                <div className="pb-5 text-sm text-[#524B4C] space-y-2 leading-relaxed">
                  <p>
                    <strong className="font-medium text-[#191719]">{product.fitCategory}:</strong>{' '}
                    {product.fitNotes}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="text-xs text-[#5A1F2B] underline underline-offset-4 cursor-pointer"
                  >
                    Inspect garment measurement table
                  </button>
                </div>
              )}
            </div>

            <div>
              <button
                type="button"
                aria-expanded={openAccordion === 'delivery'}
                onClick={() => setOpenAccordion(openAccordion === 'delivery' ? null : 'delivery')}
                className="w-full py-4 flex items-center justify-between text-xs tracking-[0.14em] uppercase text-[#191719] cursor-pointer"
              >
                <span>Delivery, Duties & Returns</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    openAccordion === 'delivery' ? 'rotate-180' : ''
                  }`}
                  strokeWidth={1.5}
                />
              </button>
              {openAccordion === 'delivery' && (
                <div className="pb-5 text-sm text-[#524B4C] space-y-2 leading-relaxed">
                  <p>{market.deliveryEstimate}</p>
                  <p>{market.dutiesNote}</p>
                  <p className="text-xs">
                    Demo notice: shipping thresholds and delivery timelines shown are illustrative.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Styled With Recommendations */}
      {relatedProducts.length > 0 && (
        <section aria-labelledby="styled-with-heading" className="mt-20 pt-14 border-t border-[#B8AA9D]/50">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5A1F2B]">
                Coordinated Wardrobe
              </p>
              <h2 id="styled-with-heading" className="font-editorial text-3xl text-[#191719] mt-1">
                Styled With
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} listContext="pdp_styled_with" />
            ))}
          </div>
        </section>
      )}

      <SizeGuideModal
        product={product}
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />
    </div>
  );
}
