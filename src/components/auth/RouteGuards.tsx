import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-24 text-center">
        <p className="text-xs tracking-[0.16em] uppercase text-[#524B4C]">
          Verifying account session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return <>{children}</>;
}

export function GuestOnlyRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  const safeTarget =
    state?.from && state.from.startsWith('/') && !state.from.startsWith('//')
      ? state.from
      : '/account';

  if (isInitializing) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-24 text-center">
        <p className="text-xs tracking-[0.16em] uppercase text-[#524B4C]">Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={safeTarget} replace />;
  }

  return <>{children}</>;
}
