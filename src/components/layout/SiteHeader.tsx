import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useDialogAccessibility } from '../../hooks/useDialogAccessibility';
import { BrinovelleMark } from './BrinovelleMark';

const NAV_ITEMS = [
  { label: 'New In', to: '/shop?filter=new' },
  { label: 'Shop', to: '/shop' },
  { label: 'Journal', to: '/journal' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function SiteHeader() {
  const { cartTotals, openCart, openSearch } = useStore();
  const { isAuthenticated, user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);

  useDialogAccessibility(mobileMenuOpen, closeMobileMenu, mobileDrawerRef, mobileCloseRef);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  const accountHref = isAuthenticated ? '/account' : '/login';
  const isAccountRoute =
    location.pathname === '/account' ||
    location.pathname === '/login' ||
    location.pathname === '/signup' ||
    location.pathname === '/forgot-password' ||
    location.pathname === '/reset-password';

  return (
    <>
      {/* Non-sticky demo disclosure strip */}
      <div className="bg-[#191719] text-[#F6F1EA] text-[11px] tracking-[0.12em] uppercase text-center px-4 py-2 border-b border-[#B8AA9D]/20">
        Brinovelle London · Contemporary Fashion & Lifestyle · Illustrative Demo Storefront
      </div>

      {/* Minimal 3-zone sticky top navigation bar */}
      <header className="sticky top-0 z-40 bg-[#F6F1EA]/95 backdrop-blur-xs border-b border-[#B8AA9D]/50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden -ml-1.5 p-2 text-[#191719] hover:text-[#5A1F2B] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <Link
              to="/"
              aria-label="Brinovelle Home"
              className="inline-flex items-center gap-2 sm:gap-2.5 text-[#191719] hover:text-[#5A1F2B] transition-colors whitespace-nowrap shrink-0"
            >
              <BrinovelleMark className="w-4 h-4 sm:w-5 sm:h-5 text-[#5A1F2B] shrink-0" />
              <span className="font-editorial text-lg sm:text-2xl font-medium tracking-[0.14em] sm:tracking-[0.2em] uppercase leading-none">
                Brinovelle
              </span>
            </Link>
          </div>

          {/* Zone 2: Minimal Single-Line Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[13px] tracking-[0.08em] uppercase text-[#191719]"
          >
            {NAV_ITEMS.map((item) => {
              const isNewIn = item.to.includes('filter=new');
              const isActive = isNewIn
                ? location.pathname === '/shop' && location.search.includes('filter=new')
                : item.to === '/shop'
                  ? location.pathname.startsWith('/shop') && !location.search.includes('filter=new')
                  : location.pathname === item.to;

              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b ${
                    isActive
                      ? 'text-[#5A1F2B] border-[#5A1F2B] font-medium'
                      : 'border-transparent hover:text-[#5A1F2B] hover:border-[#B8AA9D]'
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: Search, Account & Bag Primary Actions */}
          <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search catalogue"
              className="p-2 text-[#191719] hover:text-[#5A1F2B] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />
            </button>

            <Link
              to={accountHref}
              aria-label={
                isAuthenticated && user ? `My account (${user.firstName})` : 'Sign in to account'
              }
              title={isAuthenticated && user ? `Account · ${user.firstName}` : 'Sign In'}
              className={`p-2 transition-colors shrink-0 ${
                isAccountRoute
                  ? 'text-[#5A1F2B]'
                  : 'text-[#191719] hover:text-[#5A1F2B]'
              }`}
            >
              <User className="w-4 h-4 sm:w-[18px] sm:h-[18px]" strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag, ${cartTotals.itemCount} items`}
              className="inline-flex items-center gap-1.5 sm:gap-2 py-2 pl-1 text-xs sm:text-[13px] tracking-[0.06em] sm:tracking-[0.08em] uppercase text-[#191719] hover:text-[#5A1F2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span className="tabular-nums">Bag ({cartTotals.itemCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={closeMobileMenu}
            tabIndex={-1}
            className="fixed inset-0 bg-[#191719]/40 cursor-pointer"
          />
          <div
            ref={mobileDrawerRef}
            tabIndex={-1}
            className="relative z-10 w-[85%] max-w-xs bg-[#F6F1EA] h-full flex flex-col border-r border-[#B8AA9D] focus:outline-none"
          >
            <div className="flex items-center justify-between px-6 h-16 border-b border-[#B8AA9D]/50">
              <span className="font-editorial text-lg tracking-[0.2em] uppercase text-[#191719]">
                Brinovelle
              </span>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation menu"
                className="p-2.5 -mr-2 text-[#191719] hover:text-[#5A1F2B] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <nav aria-label="Mobile links" className="flex-1 overflow-y-auto px-6 py-8 flex flex-col gap-5">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="font-editorial text-2xl text-[#191719] hover:text-[#5A1F2B] border-b border-[#B8AA9D]/30 pb-3 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to={accountHref}
                className="font-editorial text-2xl text-[#5A1F2B] hover:text-[#451620] border-b border-[#B8AA9D]/30 pb-3 transition-colors"
              >
                {isAuthenticated && user ? `My Account (${user.firstName})` : 'Sign In / Account'}
              </Link>
              <Link
                to="/help"
                className="font-editorial text-2xl text-[#191719] hover:text-[#5A1F2B] border-b border-[#B8AA9D]/30 pb-3 transition-colors"
              >
                Client Services
              </Link>
            </nav>

            <div className="px-6 py-6 border-t border-[#B8AA9D]/40 text-xs text-[#524B4C] leading-relaxed">
              London, United Kingdom · Contemporary fashion & wardrobe foundations.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
