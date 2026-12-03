import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import { formatLineItemTotal, formatMarketAmount } from '../../utils/commerce';
import { EditorialImage } from '../ui/EditorialImage';

export function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cartItems,
    cartTotals,
    market,
    setItemQuantity,
    removeItem,
    clearCart,
    trackEvent,
  } = useStore();
  const { isAuthenticated, recordDemoOrder } = useAuth();

  const [demoOrderRef, setDemoOrderRef] = useState<string | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useDialogAccessibility(isCartOpen, closeCart, drawerRef, closeButtonRef);

  useEffect(() => {
    if (!isCartOpen) {
      setDemoOrderRef(null);
    }
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const progressRatio = Math.min(
    100,
    Math.round((cartTotals.subtotalMarket / cartTotals.freeShippingThresholdMarket) * 100)
  );

  const handleSimulatedCheckout = () => {
    trackEvent('begin_checkout', {
      value_gbp: cartTotals.totalGbp,
      currency: market.currency,
      item_count: cartTotals.itemCount,
    });
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const refId = `BRV-DEMO-${suffix}`;
    if (isAuthenticated && cartItems.length > 0) {
      void recordDemoOrder({
        id: refId,
        placedAt: new Date().toISOString().slice(0, 10),
        status: 'Demo Preview',
        marketCode: market.code,
        subtotalGbp: cartTotals.subtotalGbp,
        shippingGbp: cartTotals.shippingGbp,
        totalGbp: cartTotals.totalGbp,
        items: cartItems.map((item) => ({
          productId: item.productId,
          handle: item.handle,
          title: item.title,
          colourName: item.colourName,
          size: item.size,
          quantity: item.quantity,
          priceGbp: item.priceGbp,
          image: item.image,
        })),
      });
    }
    setDemoOrderRef(refId);
    clearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      <button
        type="button"
        aria-label="Close shopping bag overlay"
        onClick={closeCart}
        tabIndex={-1}
        className="fixed inset-0 bg-[#191719]/45 cursor-pointer"
      />

      <div
        ref={drawerRef}
        tabIndex={-1}
        className="relative z-10 w-full max-w-md bg-[#F6F1EA] h-full flex flex-col border-l border-[#B8AA9D] focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-16 border-b border-[#B8AA9D]/50">
          <h2 className="font-editorial text-2xl text-[#191719]">
            Shopping Bag <span className="text-base text-[#524B4C] tabular-nums">({cartTotals.itemCount})</span>
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="p-2 -mr-2 text-[#191719] hover:text-[#5A1F2B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Demo notice */}
        <div className="px-6 py-2.5 bg-[#EFE9DF] border-b border-[#B8AA9D]/40 text-xs text-[#524B4C]">
          Illustrative demo bag — no real payment or order is processed.
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {demoOrderRef ? (
            <div className="py-10 space-y-5 border-t border-b border-[#B8AA9D]/50">
              <p className="text-xs tracking-[0.14em] uppercase text-[#6F5730]">
                Simulated Checkout Handoff
              </p>
              <h3 className="font-editorial text-3xl text-[#191719]">
                Demo Reference {demoOrderRef}
              </h3>
              <p className="text-sm text-[#524B4C] leading-relaxed">
                This completes the simulated Brinovelle checkout preview. No real order has been
                placed, and no payment card details are collected or stored in this demonstration
                storefront.
              </p>
              {isAuthenticated && (
                <Link
                  to="/account"
                  onClick={() => {
                    setDemoOrderRef(null);
                    closeCart();
                  }}
                  className="block w-full text-center py-3 px-6 border border-[#5A1F2B] text-[#5A1F2B] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] hover:text-[#F6F1EA] transition-colors"
                >
                  View in Account Order History
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setDemoOrderRef(null);
                  closeCart();
                }}
                className="w-full py-3.5 px-6 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <p className="font-editorial text-2xl text-[#191719]">Your bag is currently empty.</p>
              <p className="text-sm text-[#524B4C] max-w-xs mx-auto leading-relaxed">
                Explore considered tailoring, fluid dresses and elevated wardrobe foundations.
              </p>
              <Link
                to="/shop"
                onClick={closeCart}
                className="inline-block py-3 px-7 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors"
              >
                Explore the Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Complimentary Delivery Indicator */}
              <div className="space-y-2 pb-4 border-b border-[#B8AA9D]/40">
                <p className="text-xs text-[#191719]">
                  {cartTotals.qualifiesForFreeShipping
                    ? `Qualifies for complimentary ${market.code} standard delivery (illustrative).`
                    : `Add ${formatMarketAmount(cartTotals.freeShippingRemainingMarket, market)} more for complimentary ${market.code} delivery.`}
                </p>
                <div className="w-full h-[2px] bg-[#B8AA9D]/40">
                  <div
                    className="h-full bg-[#5A1F2B] transition-all duration-300"
                    style={{ width: `${progressRatio}%` }}
                  />
                </div>
              </div>

              {/* Line Items */}
              <ul className="divide-y divide-[#B8AA9D]/40">
                {cartItems.map((item) => (
                  <li key={item.key} className="py-5 first:pt-0 flex gap-4">
                    <Link
                      to={`/product/${item.handle}`}
                      onClick={closeCart}
                      className="w-20 aspect-[3/4] bg-[#EFE9DF] border border-[#B8AA9D]/40 shrink-0 overflow-hidden"
                    >
                      <EditorialImage
                        src={item.image}
                        alt={item.imageAlt}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.handle}`}
                            onClick={closeCart}
                            className="text-sm font-medium text-[#191719] hover:text-[#5A1F2B] leading-snug"
                          >
                            {item.title}
                          </Link>
                          <span className="text-sm text-[#191719] tabular-nums shrink-0">
                            {formatLineItemTotal(item.priceGbp, item.quantity, market)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#524B4C]">
                          {item.colourName} · Size {item.size}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#B8AA9D]">
                          <button
                            type="button"
                            onClick={() => setItemQuantity(item.key, item.quantity - 1)}
                            aria-label={`Decrease quantity for ${item.title}`}
                            className="w-8 h-8 flex items-center justify-center text-[#191719] hover:bg-[#EFE9DF] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                          <span
                            className="w-8 text-center text-xs tabular-nums text-[#191719]"
                            aria-label={`Quantity ${item.quantity}`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => setItemQuantity(item.key, item.quantity + 1)}
                            aria-label={`Increase quantity for ${item.title}`}
                            className="w-8 h-8 flex items-center justify-center text-[#191719] hover:bg-[#EFE9DF] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.title} from bag`}
                          className="inline-flex items-center gap-1.5 text-xs text-[#524B4C] hover:text-[#5A1F2B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {cartItems.length > 0 && !demoOrderRef && (
          <div className="px-6 py-6 bg-[#EFE9DF] border-t border-[#B8AA9D]/60 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#524B4C]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#191719]">
                  {formatMarketAmount(cartTotals.subtotalMarket, market)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#524B4C]">
                <span>Estimated Delivery ({market.code})</span>
                <span className="tabular-nums text-[#191719]">
                  {cartTotals.shippingMarket === 0
                    ? 'Complimentary'
                    : formatMarketAmount(cartTotals.shippingMarket, market)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#B8AA9D]/50 flex items-center justify-between font-medium text-[#191719]">
                <span>Estimated Total</span>
                <span className="tabular-nums text-base">
                  {formatMarketAmount(cartTotals.totalMarket, market)}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-[#524B4C] leading-relaxed">
              {market.deliveryEstimate}. {market.dutiesNote}
            </p>

            <button
              type="button"
              onClick={handleSimulatedCheckout}
              className="w-full py-3.5 px-6 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#451620] transition-colors cursor-pointer"
            >
              Simulate Checkout Handoff
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
