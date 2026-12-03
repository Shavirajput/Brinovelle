import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CartDrawer } from '../commerce/CartDrawer';
import { SearchDrawer } from '../commerce/SearchDrawer';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = window.setTimeout(() => {
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          return;
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 20);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F1EA] text-[#191719]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-[#5A1F2B] focus:text-[#F6F1EA] focus:px-4 focus:py-2 focus:text-xs"
      >
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
      <SearchDrawer />
    </div>
  );
}
