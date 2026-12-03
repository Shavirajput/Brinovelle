export type CollectionSlug =
  | 'elevated-essentials'
  | 'modern-tailoring'
  | 'everyday-dresses'
  | 'outer-layers';

export type MarketCode = 'UK' | 'US' | 'EU';

export type GarmentSize = 'XS' | 'S' | 'M' | 'L' | 'XL';

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

export interface MarketConfig {
  code: MarketCode;
  label: string;
  currency: 'GBP' | 'USD' | 'EUR';
  symbol: string;
  rateFromGbp: number;
  standardShippingGbp: number;
  freeShippingThresholdGbp: number;
  deliveryEstimate: string;
  dutiesNote: string;
}

export interface ProductColour {
  name: string;
  hex: string;
}

export interface SizeAvailability {
  size: GarmentSize;
  inStock: boolean;
}

export interface GarmentMeasurementRow {
  size: GarmentSize;
  chestCm: string;
  waistCm: string;
  lengthCm: string;
}

export interface Product {
  id: string;
  handle: string;
  skuPrefix: string;
  title: string;
  collection: CollectionSlug;
  collectionLabel: string;
  priceGbp: number;
  isNew: boolean;
  featuredRank: number;
  summary: string;
  description: string;
  fitCategory: 'Relaxed fit' | 'Tailored fit' | 'Fluid fit' | 'Regular fit';
  fitNotes: string;
  composition: string;
  careInstructions: string[];
  originNote: string;
  colours: ProductColour[];
  sizes: SizeAvailability[];
  measurements: GarmentMeasurementRow[];
  image: string;
  imageAlt: string;
  secondaryImage: string;
  secondaryImageAlt: string;
  styledWithIds: string[];
  isDemoContent: true;
}

export interface CollectionMeta {
  slug: CollectionSlug;
  title: string;
  shortTitle: string;
  role: string;
  description: string;
  minPriceGbp: number;
  maxPriceGbp: number;
  image: string;
  imageAlt: string;
}

export interface CartItem {
  key: string;
  productId: string;
  handle: string;
  title: string;
  priceGbp: number;
  colourName: string;
  colourHex: string;
  size: GarmentSize;
  quantity: number;
  image: string;
  imageAlt: string;
}

export interface AnalyticsEvent {
  name:
    | 'view_item_list'
    | 'select_item'
    | 'view_item'
    | 'select_variant'
    | 'add_to_cart'
    | 'view_cart'
    | 'begin_checkout'
    | 'search'
    | 'newsletter_signup';
  timestamp: string;
  payload: Record<string, string | number | boolean>;
}

export interface JournalEntry {
  slug: string;
  category: string;
  title: string;
  readTime: string;
  excerpt: string;
  body: string[];
  image: string;
  imageAlt: string;
  relatedCollection: CollectionSlug;
}
