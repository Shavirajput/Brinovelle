import { BRAND_IMAGES } from '../data/catalog';
import type {
  AuthProviderAdapter,
  CustomerAddress,
  CustomerProfile,
  DemoOrder,
  PasswordResetRequestResult,
  ProfileUpdatePayload,
  SignInCredentials,
  SignUpPayload,
} from '../types/auth';
import {
  generateRandomHex,
  hashPasswordDemo,
  normalizeEmail,
  parseStoredDemoAccounts,
  parseStoredSessionUserId,
  type StoredDemoAccountRecord,
  verifyPasswordDemo,
} from '../utils/auth';

const DEMO_ACCOUNTS_KEY = 'brinovelle_demo_accounts_v1';
const DEMO_SESSION_KEY = 'brinovelle_demo_session_v1';
const DEMO_RESET_TOKENS_KEY = 'brinovelle_demo_reset_tokens_v1';

interface DemoResetTokenEntry {
  token: string;
  email: string;
  expiresAt: number;
}

export class AuthError extends Error {
  code:
    | 'INVALID_CREDENTIALS'
    | 'DUPLICATE_EMAIL'
    | 'INVALID_RESET_TOKEN'
    | 'ACCOUNT_NOT_FOUND';

  constructor(
    code:
      | 'INVALID_CREDENTIALS'
      | 'DUPLICATE_EMAIL'
      | 'INVALID_RESET_TOKEN'
      | 'ACCOUNT_NOT_FOUND',
    message: string
  ) {
    super(message);
    this.name = 'AuthError';
    this.code = code;
  }
}

function createSeededDemoAccount(): StoredDemoAccountRecord {
  const profile: CustomerProfile = {
    id: 'demo-client-001',
    firstName: 'Clara',
    lastName: 'Holloway',
    email: 'clara.holloway@brinovelle.example',
    phone: '+44 20 7946 0821',
    preferredMarket: 'UK',
    marketingOptIn: true,
    memberSince: 'October 2025',
    isDemoAccount: true,
    addresses: [
      {
        id: 'addr-london-home',
        label: 'London Residence',
        recipient: 'Clara Holloway',
        line1: '24 Devonshire Place',
        line2: 'Marylebone',
        city: 'London',
        postcode: 'W1G 6HP',
        country: 'United Kingdom',
        isDefault: true,
      },
      {
        id: 'addr-studio',
        label: 'Work Studio',
        recipient: 'Clara Holloway',
        line1: '18 Clerkenwell Green',
        city: 'London',
        postcode: 'EC1R 0DP',
        country: 'United Kingdom',
        isDefault: false,
      },
    ],
    orders: [
      {
        id: 'BRV-2026-4192',
        placedAt: '14 November 2026',
        status: 'Delivered',
        marketCode: 'UK',
        subtotalGbp: 315,
        shippingGbp: 0,
        totalGbp: 315,
        items: [
          {
            productId: 'brv-001',
            handle: 'marylebone-double-breasted-blazer',
            title: 'Marylebone Double-Breasted Blazer',
            colourName: 'Ink Black',
            size: 'S',
            quantity: 1,
            priceGbp: 220,
            image: BRAND_IMAGES.tailoring,
          },
          {
            productId: 'brv-003',
            handle: 'bloomsbury-merino-crewneck',
            title: 'Bloomsbury Fine Merino Crewneck',
            colourName: 'Warm Stone',
            size: 'S',
            quantity: 1,
            priceGbp: 95,
            image: BRAND_IMAGES.essentials,
          },
        ],
      },
      {
        id: 'BRV-2026-3840',
        placedAt: '28 September 2026',
        status: 'Delivered',
        marketCode: 'UK',
        subtotalGbp: 145,
        shippingGbp: 6,
        totalGbp: 151,
        items: [
          {
            productId: 'brv-002',
            handle: 'fitzrovia-crepe-midi-dress',
            title: 'Fitzrovia Crepe Midi Dress',
            colourName: 'Oxblood',
            size: 'S',
            quantity: 1,
            priceGbp: 145,
            image: BRAND_IMAGES.dresses,
          },
        ],
      },
    ],
    wishlistProductIds: ['brv-004', 'brv-005', 'brv-007'],
  };

  return { profile };
}

function safeStorageGet(storage: Storage | null, key: string): string | null {
  try {
    return storage ? storage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(storage: Storage | null, key: string, value: string): void {
  try {
    if (storage) storage.setItem(key, value);
  } catch {
    // Ignore storage unavailability in restricted browser contexts
  }
}

function safeStorageRemove(storage: Storage | null, key: string): void {
  try {
    if (storage) storage.removeItem(key);
  } catch {
    // Ignore storage unavailability
  }
}

function getLocalStorage(): Storage | null {
  return typeof window !== 'undefined' ? window.localStorage : null;
}

function getSessionStorage(): Storage | null {
  return typeof window !== 'undefined' ? window.sessionStorage : null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class DemoAuthAdapter implements AuthProviderAdapter {
  readonly mode = 'demo' as const;

  private loadAccounts(): StoredDemoAccountRecord[] {
    const stored = parseStoredDemoAccounts(safeStorageGet(getLocalStorage(), DEMO_ACCOUNTS_KEY));
    const hasSeeded = stored.some((entry) => entry.profile.id === 'demo-client-001');
    if (hasSeeded) return stored;

    const seeded = [createSeededDemoAccount(), ...stored];
    this.saveAccounts(seeded);
    return seeded;
  }

  private saveAccounts(records: StoredDemoAccountRecord[]): void {
    safeStorageSet(getLocalStorage(), DEMO_ACCOUNTS_KEY, JSON.stringify(records));
  }

  private persistSession(userId: string, rememberMe: boolean): void {
    const payload = JSON.stringify({ userId });
    if (rememberMe) {
      safeStorageSet(getLocalStorage(), DEMO_SESSION_KEY, payload);
      safeStorageRemove(getSessionStorage(), DEMO_SESSION_KEY);
    } else {
      safeStorageSet(getSessionStorage(), DEMO_SESSION_KEY, payload);
      safeStorageRemove(getLocalStorage(), DEMO_SESSION_KEY);
    }
  }

  private loadResetTokens(): DemoResetTokenEntry[] {
    const raw = safeStorageGet(getSessionStorage(), DEMO_RESET_TOKENS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const now = Date.now();
      return parsed.filter(
        (item): item is DemoResetTokenEntry =>
          Boolean(
            item &&
              typeof item.token === 'string' &&
              typeof item.email === 'string' &&
              typeof item.expiresAt === 'number' &&
              item.expiresAt > now
          )
      );
    } catch {
      return [];
    }
  }

  private saveResetTokens(tokens: DemoResetTokenEntry[]): void {
    safeStorageSet(getSessionStorage(), DEMO_RESET_TOKENS_KEY, JSON.stringify(tokens));
  }

  async restoreSession(): Promise<CustomerProfile | null> {
    const accounts = this.loadAccounts();
    const userId =
      parseStoredSessionUserId(safeStorageGet(getSessionStorage(), DEMO_SESSION_KEY)) ??
      parseStoredSessionUserId(safeStorageGet(getLocalStorage(), DEMO_SESSION_KEY));

    if (!userId) return null;
    const match = accounts.find((entry) => entry.profile.id === userId);
    return match ? { ...match.profile } : null;
  }

  async signIn(credentials: SignInCredentials): Promise<CustomerProfile> {
    await delay(260);
    const normalized = normalizeEmail(credentials.email);
    const accounts = this.loadAccounts();
    const match = accounts.find((entry) => normalizeEmail(entry.profile.email) === normalized);

    if (!match || !match.passwordSaltHex || !match.passwordDigestHex) {
      throw new AuthError(
        'INVALID_CREDENTIALS',
        'We could not verify that email and password combination. Create a demo account or use the demo client preview below.'
      );
    }

    const valid = await verifyPasswordDemo(
      credentials.password,
      match.passwordSaltHex,
      match.passwordDigestHex
    );

    if (!valid) {
      throw new AuthError(
        'INVALID_CREDENTIALS',
        'We could not verify that email and password combination. Please check your details and try again.'
      );
    }

    this.persistSession(match.profile.id, credentials.rememberMe);
    return { ...match.profile };
  }

  async signInWithDemoProfile(rememberMe: boolean): Promise<CustomerProfile> {
    await delay(200);
    const accounts = this.loadAccounts();
    const seeded = accounts.find((entry) => entry.profile.id === 'demo-client-001') ?? accounts[0];
    this.persistSession(seeded.profile.id, rememberMe);
    return { ...seeded.profile };
  }

  async signUp(payload: SignUpPayload): Promise<CustomerProfile> {
    await delay(300);
    const normalized = normalizeEmail(payload.email);
    const accounts = this.loadAccounts();
    const exists = accounts.some((entry) => normalizeEmail(entry.profile.email) === normalized);

    if (exists) {
      throw new AuthError(
        'DUPLICATE_EMAIL',
        'An account with this email address already exists. Please sign in or reset your password.'
      );
    }

    const { saltHex, digestHex } = await hashPasswordDemo(payload.password);
    const nowLabel = new Intl.DateTimeFormat('en-GB', {
      month: 'long',
      year: 'numeric',
    }).format(new Date());

    const newProfile: CustomerProfile = {
      id: `demo-user-${generateRandomHex(6)}`,
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: normalized,
      preferredMarket: 'UK',
      marketingOptIn: payload.marketingOptIn,
      memberSince: nowLabel,
      isDemoAccount: true,
      addresses: [],
      orders: [],
      wishlistProductIds: ['brv-001', 'brv-002'],
    };

    const nextAccounts: StoredDemoAccountRecord[] = [
      ...accounts,
      {
        profile: newProfile,
        passwordSaltHex: saltHex,
        passwordDigestHex: digestHex,
      },
    ];

    this.saveAccounts(nextAccounts);
    this.persistSession(newProfile.id, true);
    return { ...newProfile };
  }

  async signOut(): Promise<void> {
    await delay(120);
    safeStorageRemove(getLocalStorage(), DEMO_SESSION_KEY);
    safeStorageRemove(getSessionStorage(), DEMO_SESSION_KEY);
  }

  async requestPasswordReset(email: string): Promise<PasswordResetRequestResult> {
    await delay(240);
    const normalized = normalizeEmail(email);
    const token = generateRandomHex(16);
    const existing = this.loadResetTokens().filter((entry) => entry.email !== normalized);
    const nextTokens: DemoResetTokenEntry[] = [
      ...existing,
      {
        token,
        email: normalized,
        expiresAt: Date.now() + 15 * 60 * 1000,
      },
    ];
    this.saveResetTokens(nextTokens);

    return {
      acknowledged: true,
      demoResetToken: token,
      email: normalized,
    };
  }

  async validateResetToken(token: string): Promise<{ valid: boolean; email?: string }> {
    const trimmed = token.trim();
    if (!trimmed) return { valid: false };
    const match = this.loadResetTokens().find((entry) => entry.token === trimmed);
    if (!match) return { valid: false };
    return { valid: true, email: match.email };
  }

  async confirmPasswordReset(token: string, newPassword: string): Promise<{ email: string }> {
    await delay(280);
    const tokens = this.loadResetTokens();
    const match = tokens.find((entry) => entry.token === token.trim());

    if (!match) {
      throw new AuthError(
        'INVALID_RESET_TOKEN',
        'This demo reset link has expired or has already been used. Please request a new reset link.'
      );
    }

    const accounts = this.loadAccounts();
    const { saltHex, digestHex } = await hashPasswordDemo(newPassword);
    const updatedAccounts = accounts.map((record) =>
      normalizeEmail(record.profile.email) === match.email
        ? { ...record, passwordSaltHex: saltHex, passwordDigestHex: digestHex }
        : record
    );

    this.saveAccounts(updatedAccounts);
    this.saveResetTokens(tokens.filter((entry) => entry.token !== match.token));

    return { email: match.email };
  }

  async updateProfile(userId: string, patch: ProfileUpdatePayload): Promise<CustomerProfile> {
    await delay(180);
    const accounts = this.loadAccounts();
    let updatedProfile: CustomerProfile | null = null;

    const nextAccounts = accounts.map((record) => {
      if (record.profile.id !== userId) return record;
      updatedProfile = {
        ...record.profile,
        firstName: patch.firstName.trim(),
        lastName: patch.lastName.trim(),
        phone: patch.phone?.trim() || undefined,
        preferredMarket: patch.preferredMarket,
        marketingOptIn: patch.marketingOptIn,
      };
      return { ...record, profile: updatedProfile };
    });

    if (!updatedProfile) {
      throw new AuthError('ACCOUNT_NOT_FOUND', 'Unable to locate the active demo account.');
    }

    this.saveAccounts(nextAccounts);
    return { ...(updatedProfile as CustomerProfile) };
  }

  async saveAddresses(userId: string, addresses: CustomerAddress[]): Promise<CustomerProfile> {
    const accounts = this.loadAccounts();
    let updatedProfile: CustomerProfile | null = null;

    const nextAccounts = accounts.map((record) => {
      if (record.profile.id !== userId) return record;
      updatedProfile = { ...record.profile, addresses };
      return { ...record, profile: updatedProfile };
    });

    if (!updatedProfile) {
      throw new AuthError('ACCOUNT_NOT_FOUND', 'Unable to locate the active demo account.');
    }

    this.saveAccounts(nextAccounts);
    return { ...(updatedProfile as CustomerProfile) };
  }

  async saveWishlist(userId: string, wishlistProductIds: string[]): Promise<CustomerProfile> {
    const accounts = this.loadAccounts();
    let updatedProfile: CustomerProfile | null = null;

    const nextAccounts = accounts.map((record) => {
      if (record.profile.id !== userId) return record;
      updatedProfile = { ...record.profile, wishlistProductIds };
      return { ...record, profile: updatedProfile };
    });

    if (!updatedProfile) {
      throw new AuthError('ACCOUNT_NOT_FOUND', 'Unable to locate the active demo account.');
    }

    this.saveAccounts(nextAccounts);
    return { ...(updatedProfile as CustomerProfile) };
  }

  async appendDemoOrder(userId: string, order: DemoOrder): Promise<CustomerProfile> {
    const accounts = this.loadAccounts();
    let updatedProfile: CustomerProfile | null = null;

    const nextAccounts = accounts.map((record) => {
      if (record.profile.id !== userId) return record;
      updatedProfile = { ...record.profile, orders: [order, ...record.profile.orders] };
      return { ...record, profile: updatedProfile };
    });

    if (!updatedProfile) {
      throw new AuthError('ACCOUNT_NOT_FOUND', 'Unable to locate the active demo account.');
    }

    this.saveAccounts(nextAccounts);
    return { ...(updatedProfile as CustomerProfile) };
  }
}

export const defaultAuthAdapter: AuthProviderAdapter = new DemoAuthAdapter();
