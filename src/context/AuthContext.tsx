import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { defaultAuthAdapter } from '../services/authAdapter';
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

interface AuthContextValue {
  user: CustomerProfile | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  authMode: AuthProviderAdapter['mode'];
  signIn: (credentials: SignInCredentials) => Promise<CustomerProfile>;
  signInWithDemoProfile: (rememberMe?: boolean) => Promise<CustomerProfile>;
  signUp: (payload: SignUpPayload) => Promise<CustomerProfile>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<PasswordResetRequestResult>;
  validateResetToken: (token: string) => Promise<{ valid: boolean; email?: string }>;
  confirmPasswordReset: (token: string, newPassword: string) => Promise<{ email: string }>;
  updateProfile: (patch: ProfileUpdatePayload) => Promise<CustomerProfile>;
  addAddress: (address: Omit<CustomerAddress, 'id'>) => Promise<CustomerProfile>;
  removeAddress: (addressId: string) => Promise<CustomerProfile>;
  setDefaultAddress: (addressId: string) => Promise<CustomerProfile>;
  toggleWishlistItem: (productId: string) => Promise<void>;
  recordDemoOrder: (order: DemoOrder) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  adapter = defaultAuthAdapter,
}: {
  children: React.ReactNode;
  adapter?: AuthProviderAdapter;
}) {
  const [user, setUser] = useState<CustomerProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    adapter
      .restoreSession()
      .then((restored) => {
        if (active) setUser(restored);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });
    return () => {
      active = false;
    };
  }, [adapter]);

  const signIn = useCallback(
    async (credentials: SignInCredentials) => {
      const signedInUser = await adapter.signIn(credentials);
      setUser(signedInUser);
      return signedInUser;
    },
    [adapter]
  );

  const signInWithDemoProfile = useCallback(
    async (rememberMe = true) => {
      const signedInUser = await adapter.signInWithDemoProfile(rememberMe);
      setUser(signedInUser);
      return signedInUser;
    },
    [adapter]
  );

  const signUp = useCallback(
    async (payload: SignUpPayload) => {
      const createdUser = await adapter.signUp(payload);
      setUser(createdUser);
      return createdUser;
    },
    [adapter]
  );

  const signOut = useCallback(async () => {
    await adapter.signOut();
    setUser(null);
  }, [adapter]);

  const requestPasswordReset = useCallback(
    (email: string) => adapter.requestPasswordReset(email),
    [adapter]
  );

  const validateResetToken = useCallback(
    (token: string) => adapter.validateResetToken(token),
    [adapter]
  );

  const confirmPasswordReset = useCallback(
    (token: string, newPassword: string) => adapter.confirmPasswordReset(token, newPassword),
    [adapter]
  );

  const updateProfile = useCallback(
    async (patch: ProfileUpdatePayload) => {
      if (!user) throw new Error('No active session');
      const updated = await adapter.updateProfile(user.id, patch);
      setUser(updated);
      return updated;
    },
    [adapter, user]
  );

  const addAddress = useCallback(
    async (address: Omit<CustomerAddress, 'id'>) => {
      if (!user) throw new Error('No active session');
      const newEntry: CustomerAddress = {
        ...address,
        id: `addr-${Date.now()}`,
      };
      const base = newEntry.isDefault
        ? user.addresses.map((item) => ({ ...item, isDefault: false }))
        : user.addresses;
      const next = base.length === 0 ? [{ ...newEntry, isDefault: true }] : [...base, newEntry];
      const updated = await adapter.saveAddresses(user.id, next);
      setUser(updated);
      return updated;
    },
    [adapter, user]
  );

  const removeAddress = useCallback(
    async (addressId: string) => {
      if (!user) throw new Error('No active session');
      const remaining = user.addresses.filter((item) => item.id !== addressId);
      if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      const updated = await adapter.saveAddresses(user.id, remaining);
      setUser(updated);
      return updated;
    },
    [adapter, user]
  );

  const setDefaultAddress = useCallback(
    async (addressId: string) => {
      if (!user) throw new Error('No active session');
      const next = user.addresses.map((item) => ({
        ...item,
        isDefault: item.id === addressId,
      }));
      const updated = await adapter.saveAddresses(user.id, next);
      setUser(updated);
      return updated;
    },
    [adapter, user]
  );

  const toggleWishlistItem = useCallback(
    async (productId: string) => {
      if (!user) return;
      const exists = user.wishlistProductIds.includes(productId);
      const next = exists
        ? user.wishlistProductIds.filter((id) => id !== productId)
        : [productId, ...user.wishlistProductIds];
      const updated = await adapter.saveWishlist(user.id, next);
      setUser(updated);
    },
    [adapter, user]
  );

  const recordDemoOrder = useCallback(
    async (order: DemoOrder) => {
      if (!user) return;
      const updated = await adapter.appendDemoOrder(user.id, order);
      setUser(updated);
    },
    [adapter, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      authMode: adapter.mode,
      signIn,
      signInWithDemoProfile,
      signUp,
      signOut,
      requestPasswordReset,
      validateResetToken,
      confirmPasswordReset,
      updateProfile,
      addAddress,
      removeAddress,
      setDefaultAddress,
      toggleWishlistItem,
      recordDemoOrder,
    }),
    [
      user,
      isInitializing,
      adapter.mode,
      signIn,
      signInWithDemoProfile,
      signUp,
      signOut,
      requestPasswordReset,
      validateResetToken,
      confirmPasswordReset,
      updateProfile,
      addAddress,
      removeAddress,
      setDefaultAddress,
      toggleWishlistItem,
      recordDemoOrder,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
