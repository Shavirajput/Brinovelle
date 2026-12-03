import type {
  CartItem,
  CollectionSlug,
  GarmentSize,
  MarketCode,
  MarketConfig,
  Product,
  SortOption,
} from '../types/commerce';

const VALID_SIZES = new Set<GarmentSize>(['XS', 'S', 'M', 'L', 'XL']);
const VALID_MARKETS = new Set<MarketCode>(['UK', 'US', 'EU']);

export function convertPrice(priceGbp: number, market: MarketConfig): number {
  return Math.round(priceGbp * market.rateFromGbp);
}

export function formatMarketAmount(amountInMarket: number, market: MarketConfig): string {
  return `${market.symbol}${Math.round(amountInMarket).toLocaleString('en-GB')}`;
}

export function formatMoney(priceGbp: number, market: MarketConfig): string {
  return formatMarketAmount(convertPrice(priceGbp, market), market);
}

export function formatLineItemTotal(
  priceGbp: number,
  quantity: number,
  market: MarketConfig
): string {
  const unitPrice = convertPrice(priceGbp, market);
  return formatMarketAmount(unitPrice * quantity, market);
}

export function createCartItemKey(
  productId: string,
  colourName: string,
  size: GarmentSize
): string {
  return `${productId}__${colourName.toLowerCase().replace(/\s+/g, '-')}__${size}`;
}

export function addOrIncrementCartItem(
  items: CartItem[],
  nextItem: Omit<CartItem, 'key' | 'quantity'>,
  quantityToAdd = 1
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantityToAdd));
  const key = createCartItemKey(nextItem.productId, nextItem.colourName, nextItem.size);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return items.map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }

  return [...items, { ...nextItem, key, quantity: safeQty }];
}

export function updateCartItemQuantity(
  items: CartItem[],
  key: string,
  nextQuantity: number
): CartItem[] {
  if (nextQuantity <= 0) {
    return items.filter((item) => item.key !== key);
  }
  return items.map((item) =>
    item.key === key ? { ...item, quantity: Math.floor(nextQuantity) } : item
  );
}

export interface CartTotals {
  itemCount: number;
  subtotalGbp: number;
  shippingGbp: number;
  totalGbp: number;
  freeShippingRemainingGbp: number;
  subtotalMarket: number;
  shippingMarket: number;
  totalMarket: number;
  freeShippingThresholdMarket: number;
  freeShippingRemainingMarket: number;
  qualifiesForFreeShipping: boolean;
}

export function calculateCartTotals(items: CartItem[], market: MarketConfig): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalGbp = items.reduce((sum, item) => sum + item.priceGbp * item.quantity, 0);
  const subtotalMarket = items.reduce(
    (sum, item) => sum + convertPrice(item.priceGbp, market) * item.quantity,
    0
  );
  const freeShippingThresholdMarket = convertPrice(market.freeShippingThresholdGbp, market);

  if (itemCount === 0) {
    return {
      itemCount: 0,
      subtotalGbp: 0,
      shippingGbp: 0,
      totalGbp: 0,
      freeShippingRemainingGbp: market.freeShippingThresholdGbp,
      subtotalMarket: 0,
      shippingMarket: 0,
      totalMarket: 0,
      freeShippingThresholdMarket,
      freeShippingRemainingMarket: freeShippingThresholdMarket,
      qualifiesForFreeShipping: false,
    };
  }

  const qualifiesForFreeShipping = subtotalMarket >= freeShippingThresholdMarket;
  const shippingGbp = qualifiesForFreeShipping ? 0 : market.standardShippingGbp;
  const shippingMarket = qualifiesForFreeShipping
    ? 0
    : convertPrice(market.standardShippingGbp, market);
  const freeShippingRemainingGbp = Math.max(0, market.freeShippingThresholdGbp - subtotalGbp);
  const freeShippingRemainingMarket = Math.max(0, freeShippingThresholdMarket - subtotalMarket);

  return {
    itemCount,
    subtotalGbp,
    shippingGbp,
    totalGbp: subtotalGbp + shippingGbp,
    freeShippingRemainingGbp,
    subtotalMarket,
    shippingMarket,
    totalMarket: subtotalMarket + shippingMarket,
    freeShippingThresholdMarket,
    freeShippingRemainingMarket,
    qualifiesForFreeShipping,
  };
}

export function parseStoredMarketCode(raw: string | null): MarketCode {
  if (raw && VALID_MARKETS.has(raw as MarketCode)) {
    return raw as MarketCode;
  }
  return 'UK';
}

export function parseStoredCartItems(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is CartItem => {
        if (!entry || typeof entry !== 'object') return false;
        const candidate = entry as Record<string, unknown>;
        return (
          typeof candidate.key === 'string' &&
          typeof candidate.productId === 'string' &&
          typeof candidate.handle === 'string' &&
          typeof candidate.title === 'string' &&
          typeof candidate.priceGbp === 'number' &&
          Number.isFinite(candidate.priceGbp) &&
          candidate.priceGbp > 0 &&
          typeof candidate.colourName === 'string' &&
          typeof candidate.colourHex === 'string' &&
          typeof candidate.size === 'string' &&
          VALID_SIZES.has(candidate.size as GarmentSize) &&
          typeof candidate.quantity === 'number' &&
          Number.isInteger(candidate.quantity) &&
          candidate.quantity > 0 &&
          typeof candidate.image === 'string' &&
          typeof candidate.imageAlt === 'string'
        );
      })
      .map((item) => ({ ...item }));
  } catch {
    return [];
  }
}

export interface ProductFilterCriteria {
  collection?: CollectionSlug | 'all';
  onlyNew?: boolean;
  size?: GarmentSize | 'all';
  colour?: string | 'all';
  inStockOnly?: boolean;
  sort?: SortOption;
  query?: string;
}

export function filterAndSortProducts(
  products: Product[],
  criteria: ProductFilterCriteria
): Product[] {
  const normalizedQuery = (criteria.query ?? '').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (criteria.collection && criteria.collection !== 'all') {
      if (product.collection !== criteria.collection) return false;
    }

    if (criteria.onlyNew && !product.isNew) {
      return false;
    }

    if (criteria.size && criteria.size !== 'all') {
      const match = product.sizes.find((s) => s.size === criteria.size);
      if (!match) return false;
      if (criteria.inStockOnly && !match.inStock) return false;
    } else if (criteria.inStockOnly) {
      const hasAnyStock = product.sizes.some((s) => s.inStock);
      if (!hasAnyStock) return false;
    }

    if (criteria.colour && criteria.colour !== 'all') {
      const hasColour = product.colours.some(
        (c) => c.name.toLowerCase() === criteria.colour!.toLowerCase()
      );
      if (!hasColour) return false;
    }

    if (normalizedQuery) {
      const haystack = [
        product.title,
        product.collectionLabel,
        product.summary,
        product.fitCategory,
        product.composition,
        ...product.colours.map((c) => c.name),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });

  const sort = criteria.sort ?? 'featured';
  const sorted = [...filtered];

  if (sort === 'featured') {
    sorted.sort((a, b) => a.featuredRank - b.featuredRank);
  } else if (sort === 'newest') {
    sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.featuredRank - b.featuredRank);
  } else if (sort === 'price-asc') {
    sorted.sort((a, b) => a.priceGbp - b.priceGbp);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.priceGbp - a.priceGbp);
  }

  return sorted;
}

export function validateNewsletterInput(email: string, consentChecked: boolean): {
  valid: boolean;
  emailError?: string;
  consentError?: string;
} {
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let emailError: string | undefined;
  let consentError: string | undefined;

  if (!trimmed) {
    emailError = 'Please enter an email address.';
  } else if (!emailRegex.test(trimmed)) {
    emailError = 'Please enter a valid email address.';
  }

  if (!consentChecked) {
    consentError = 'Please confirm marketing consent before subscribing.';
  }

  return {
    valid: !emailError && !consentError,
    emailError,
    consentError,
  };
}

export interface ContactEnquiryInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactEnquiryValidation {
  valid: boolean;
  errors: {
    name?: string;
    email?: string;
    topic?: string;
    message?: string;
  };
}

export function validateContactEnquiry(input: ContactEnquiryInput): ContactEnquiryValidation {
  const errors: ContactEnquiryValidation['errors'] = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const topic = input.topic.trim();
  const message = input.message.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Please enter at least 2 characters for your name.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!topic) {
    errors.topic = 'Please select an enquiry topic.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length < 12) {
    errors.message = 'Please provide a brief message (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

