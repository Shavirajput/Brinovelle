import type { GarmentSize, MarketCode } from './commerce';

export interface CustomerAddress {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
  isDefault: boolean;
}

export interface DemoOrderLine {
  productId: string;
  handle: string;
  title: string;
  colourName: string;
  size: GarmentSize;
  quantity: number;
  priceGbp: number;
  image: string;
}

export interface DemoOrder {
  id: string;
  placedAt: string;
  status: 'Delivered' | 'In Transit' | 'Demo Preview';
  marketCode: MarketCode;
  subtotalGbp: number;
  shippingGbp: number;
  totalGbp: number;
  items: DemoOrderLine[];
}

export interface CustomerProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  preferredMarket: MarketCode;
  marketingOptIn: boolean;
  memberSince: string;
  isDemoAccount: true;
  addresses: CustomerAddress[];
  orders: DemoOrder[];
  wishlistProductIds: string[];
}

export interface SignInCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface SignUpPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  marketingOptIn: boolean;
}

export interface ProfileUpdatePayload {
  firstName: string;
  lastName: string;
  phone?: string;
  preferredMarket: MarketCode;
  marketingOptIn: boolean;
}

export interface PasswordResetRequestResult {
  acknowledged: true;
  demoResetToken: string;
  email: string;
}

/**
 * Provider-agnostic authentication boundary.
 * Replace DemoAuthAdapter with a real backend or identity provider adapter
 * (e.g., Firebase Auth, Auth0, Supabase, or a server-side session API)
 * without changing React pages or UI components.
 */
export interface AuthProviderAdapter {
  readonly mode: 'demo' | 'production';
  restoreSession(): Promise<CustomerProfile | null>;
  signIn(credentials: SignInCredentials): Promise<CustomerProfile>;
  signInWithDemoProfile(rememberMe: boolean): Promise<CustomerProfile>;
  signUp(payload: SignUpPayload): Promise<CustomerProfile>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<PasswordResetRequestResult>;
  validateResetToken(token: string): Promise<{ valid: boolean; email?: string }>;
  confirmPasswordReset(token: string, newPassword: string): Promise<{ email: string }>;
  updateProfile(userId: string, patch: ProfileUpdatePayload): Promise<CustomerProfile>;
  saveAddresses(userId: string, addresses: CustomerAddress[]): Promise<CustomerProfile>;
  saveWishlist(userId: string, wishlistProductIds: string[]): Promise<CustomerProfile>;
  appendDemoOrder(userId: string, order: DemoOrder): Promise<CustomerProfile>;
}
