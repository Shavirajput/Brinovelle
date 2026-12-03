import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MARKETS } from '../data/catalog';
import type {
  AnalyticsEvent,
  CartItem,
  GarmentSize,
  MarketCode,
  MarketConfig,
  Product,
} from '../types/commerce';
import {
  addOrIncrementCartItem,
  calculateCartTotals,
  type CartTotals,
  parseStoredCartItems,
  parseStoredMarketCode,
  updateCartItemQuantity,
} from '../utils/commerce';

const STORAGE_CART_KEY = 'brinovelle_demo_cart_v1';
const STORAGE_MARKET_KEY = 'brinovelle_demo_market_v1';

function readStorage(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / private-browsing errors gracefully
  }
}

interface StoreContextValue {
  market: MarketConfig;
  setMarketCode: (code: MarketCode) => void;
  cartItems: CartItem[];
  cartTotals: CartTotals;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (product: Product, colourName: string, size: GarmentSize) => void;
  setItemQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  trackEvent: (
    name: AnalyticsEvent['name'],
    payload: Record<string, string | number | boolean>
  ) => void;
  recentEvents: AnalyticsEvent[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [marketCode, setMarketCode] = useState<MarketCode>(() =>
    parseStoredMarketCode(readStorage(STORAGE_MARKET_KEY))
  );
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    parseStoredCartItems(readStorage(STORAGE_CART_KEY))
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recentEvents, setRecentEvents] = useState<AnalyticsEvent[]>([]);

  useEffect(() => {
    writeStorage(STORAGE_MARKET_KEY, marketCode);
  }, [marketCode]);

  useEffect(() => {
    writeStorage(STORAGE_CART_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  const market = MARKETS[marketCode];

  const trackEvent = useCallback(
    (name: AnalyticsEvent['name'], payload: Record<string, string | number | boolean>) => {
      const event: AnalyticsEvent = {
        name,
        timestamp: new Date().toISOString(),
        payload,
      };
      setRecentEvents((prev) => [event, ...prev].slice(0, 25));
    },
    []
  );

  const openCart = useCallback(() => {
    setIsSearchOpen(false);
    setIsCartOpen(true);
    trackEvent('view_cart', { item_count: cartItems.length, currency: market.currency });
  }, [cartItems.length, market.currency, trackEvent]);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openSearch = useCallback(() => {
    setIsCartOpen(false);
    setIsSearchOpen(true);
  }, []);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const addToCart = useCallback(
    (product: Product, colourName: string, size: GarmentSize) => {
      const matchedColour =
        product.colours.find((c) => c.name === colourName) ?? product.colours[0];

      setCartItems((prev) =>
        addOrIncrementCartItem(prev, {
          productId: product.id,
          handle: product.handle,
          title: product.title,
          priceGbp: product.priceGbp,
          colourName: matchedColour.name,
          colourHex: matchedColour.hex,
          size,
          image: product.image,
          imageAlt: product.imageAlt,
        })
      );

      trackEvent('add_to_cart', {
        item_id: product.id,
        item_name: product.title,
        variant: `${matchedColour.name} / ${size}`,
        price_gbp: product.priceGbp,
        currency: market.currency,
      });

      setIsCartOpen(true);
    },
    [market.currency, trackEvent]
  );

  const setItemQuantity = useCallback((key: string, quantity: number) => {
    setCartItems((prev) => updateCartItemQuantity(prev, key, quantity));
  }, []);

  const removeItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartTotals = useMemo(
    () => calculateCartTotals(cartItems, market),
    [cartItems, market]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      market,
      setMarketCode,
      cartItems,
      cartTotals,
      isCartOpen,
      openCart,
      closeCart,
      isSearchOpen,
      openSearch,
      closeSearch,
      addToCart,
      setItemQuantity,
      removeItem,
      clearCart,
      trackEvent,
      recentEvents,
    }),
    [
      market,
      cartItems,
      cartTotals,
      isCartOpen,
      openCart,
      closeCart,
      isSearchOpen,
      openSearch,
      closeSearch,
      addToCart,
      setItemQuantity,
      removeItem,
      clearCart,
      trackEvent,
      recentEvents,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
