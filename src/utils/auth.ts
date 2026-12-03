import type { CustomerAddress, CustomerProfile } from '../types/auth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export interface PasswordStrengthResult {
  valid: boolean;
  error?: string;
  checks: {
    minLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
  };

  if (!password) {
    return { valid: false, error: 'Please enter a password.', checks };
  }
  if (!checks.minLength) {
    return { valid: false, error: 'Password must be at least 8 characters long.', checks };
  }
  if (!checks.hasLetter || !checks.hasNumber) {
    return {
      valid: false,
      error: 'Password must include at least one letter and one number.',
      checks,
    };
  }
  return { valid: true, checks };
}

export function validateLoginForm(email: string, password: string): {
  valid: boolean;
  errors: { email?: string; password?: string };
} {
  const errors: { email?: string; password?: string } = {};
  if (!email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export interface SignupFormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export function validateSignupForm(values: SignupFormValues): {
  valid: boolean;
  errors: {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptedTerms?: string;
  };
} {
  const errors: {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptedTerms?: string;
  } = {};

  if (!values.firstName.trim()) {
    errors.firstName = 'Please enter your first name.';
  } else if (values.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  }

  if (!values.lastName.trim()) {
    errors.lastName = 'Please enter your last name.';
  } else if (values.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters.';
  }

  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const strength = evaluatePasswordStrength(values.password);
  if (!strength.valid) {
    errors.password = strength.error;
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.password !== values.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'Please accept the terms and conditions to create an account.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateForgotPasswordForm(email: string): {
  valid: boolean;
  error?: string;
} {
  if (!email.trim()) {
    return { valid: false, error: 'Please enter the email address associated with your account.' };
  }
  if (!isValidEmail(email)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export function validateResetPasswordForm(password: string, confirmPassword: string): {
  valid: boolean;
  errors: { password?: string; confirmPassword?: string };
} {
  const errors: { password?: string; confirmPassword?: string } = {};
  const strength = evaluatePasswordStrength(password);
  if (!strength.valid) {
    errors.password = strength.error;
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProfileForm(input: { firstName: string; lastName: string; phone?: string }): {
  valid: boolean;
  errors: { firstName?: string; lastName?: string; phone?: string };
} {
  const errors: { firstName?: string; lastName?: string; phone?: string } = {};
  if (input.firstName.trim().length < 2) {
    errors.firstName = 'Please enter a valid first name.';
  }
  if (input.lastName.trim().length < 2) {
    errors.lastName = 'Please enter a valid last name.';
  }
  if (input.phone && input.phone.trim() && !/^[+\d\s().-]{7,20}$/.test(input.phone.trim())) {
    errors.phone = 'Please enter a valid telephone number.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAddressForm(input: Omit<CustomerAddress, 'id' | 'isDefault'>): {
  valid: boolean;
  errors: Partial<Record<'label' | 'recipient' | 'line1' | 'city' | 'postcode' | 'country', string>>;
} {
  const errors: Partial<
    Record<'label' | 'recipient' | 'line1' | 'city' | 'postcode' | 'country', string>
  > = {};

  if (!input.label.trim()) errors.label = 'Enter a label (e.g. Home or Studio).';
  if (!input.recipient.trim()) errors.recipient = 'Enter a recipient name.';
  if (!input.line1.trim()) errors.line1 = 'Enter the street address.';
  if (!input.city.trim()) errors.city = 'Enter the city.';
  if (!input.postcode.trim()) errors.postcode = 'Enter the postcode or ZIP.';
  if (!input.country.trim()) errors.country = 'Enter the country.';

  return { valid: Object.keys(errors).length === 0, errors };
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

/**
 * Derives a non-reversible salted PBKDF2-SHA256 verifier for demo authentication.
 * Ensures plain-text passwords are never stored in memory, state, or browser storage.
 */
export async function hashPasswordDemo(
  password: string,
  saltHex = generateRandomHex(16)
): Promise<{ saltHex: string; digestHex: string }> {
  const encoder = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );

  const saltBytes = hexToBytes(saltHex);
  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes.buffer as ArrayBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    saltHex,
    digestHex: bytesToHex(new Uint8Array(derivedBits)),
  };
}

export async function verifyPasswordDemo(
  password: string,
  saltHex: string,
  expectedDigestHex: string
): Promise<boolean> {
  if (!saltHex || !expectedDigestHex) return false;
  const { digestHex } = await hashPasswordDemo(password, saltHex);
  if (digestHex.length !== expectedDigestHex.length) return false;
  let diff = 0;
  for (let i = 0; i < digestHex.length; i += 1) {
    diff |= digestHex.charCodeAt(i) ^ expectedDigestHex.charCodeAt(i);
  }
  return diff === 0;
}

export interface StoredDemoAccountRecord {
  profile: CustomerProfile;
  passwordSaltHex?: string;
  passwordDigestHex?: string;
}

export function parseStoredDemoAccounts(raw: string | null): StoredDemoAccountRecord[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is StoredDemoAccountRecord => {
      if (!entry || typeof entry !== 'object') return false;
      const record = entry as Record<string, unknown>;
      const profile = record.profile as Record<string, unknown> | undefined;
      return Boolean(
        profile &&
          typeof profile.id === 'string' &&
          typeof profile.email === 'string' &&
          typeof profile.firstName === 'string' &&
          typeof profile.lastName === 'string' &&
          Array.isArray(profile.addresses) &&
          Array.isArray(profile.orders) &&
          Array.isArray(profile.wishlistProductIds)
      );
    });
  } catch {
    return [];
  }
}

export function parseStoredSessionUserId(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return typeof parsed.userId === 'string' && parsed.userId.trim() ? parsed.userId : null;
  } catch {
    return null;
  }
}
