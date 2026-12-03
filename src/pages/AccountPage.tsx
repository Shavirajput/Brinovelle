import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, MapPin, Package, Plus, ShoppingBag, Trash2, User } from 'lucide-react';
import { EditorialImage } from '../components/ui/EditorialImage';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { MARKETS, PRODUCTS } from '../data/catalog';
import type { MarketCode, Product } from '../types/commerce';
import { validateAddressForm, validateProfileForm } from '../utils/auth';
import { formatLineItemTotal, formatMoney } from '../utils/commerce';

type AccountSection = 'profile' | 'orders' | 'addresses' | 'wishlist';

function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function AccountPage() {
  const {
    user,
    signOut,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    toggleWishlistItem,
  } = useAuth();
  const { market, setMarketCode, addToCart } = useStore();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<AccountSection>('profile');

  // Edit profile state
  const [editingProfile, setEditingProfile] = useState(false);
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [preferredMarket, setPreferredMarket] = useState<MarketCode>(
    user?.preferredMarket ?? market.code
  );
  const [marketingOptIn, setMarketingOptIn] = useState(user?.marketingOptIn ?? false);
  const [profileErrors, setProfileErrors] = useState<{
    firstName?: string;
    lastName?: string;
    phone?: string;
  }>({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatus, setProfileStatus] = useState<string | null>(null);

  // Add address state
  const [addingAddress, setAddingAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrRecipient, setAddrRecipient] = useState(
    user ? `${user.firstName} ${user.lastName}` : ''
  );
  const [addrLine1, setAddrLine1] = useState('');
  const [addrLine2, setAddrLine2] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPostcode, setAddrPostcode] = useState('');
  const [addrCountry, setAddrCountry] = useState('United Kingdom');
  const [addrIsDefault, setAddrIsDefault] = useState(false);
  const [addrErrors, setAddrErrors] = useState<
    Partial<Record<'label' | 'recipient' | 'line1' | 'city' | 'postcode' | 'country', string>>
  >({});
  const [addrSaving, setAddrSaving] = useState(false);
  const [addrStatus, setAddrStatus] = useState<string | null>(null);

  // Wishlist status announcement
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null);

  const wishlistProducts = useMemo(() => {
    if (!user) return [];
    const catalogMap = new Map(PRODUCTS.map((p) => [p.id, p]));
    return user.wishlistProductIds
      .map((id) => catalogMap.get(id))
      .filter((item): item is Product => Boolean(item));
  }, [user]);

  if (!user) return null;

  const startEditProfile = () => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setPhone(user.phone ?? '');
    setPreferredMarket(user.preferredMarket);
    setMarketingOptIn(user.marketingOptIn);
    setProfileErrors({});
    setProfileStatus(null);
    setEditingProfile(true);
  };

  const handleProfileSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateProfileForm({ firstName, lastName, phone });
    if (!validation.valid) {
      setProfileErrors(validation.errors);
      return;
    }

    setProfileErrors({});
    setProfileSaving(true);
    try {
      await updateProfile({
        firstName,
        lastName,
        phone,
        preferredMarket,
        marketingOptIn,
      });
      if (preferredMarket !== market.code) {
        setMarketCode(preferredMarket);
      }
      setEditingProfile(false);
      setProfileStatus('Your personal details have been updated for this session.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddressSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateAddressForm({
      label: addrLabel,
      recipient: addrRecipient,
      line1: addrLine1,
      line2: addrLine2,
      city: addrCity,
      postcode: addrPostcode,
      country: addrCountry,
    });

    if (!validation.valid) {
      setAddrErrors(validation.errors);
      return;
    }

    setAddrErrors({});
    setAddrSaving(true);
    try {
      await addAddress({
        label: addrLabel.trim(),
        recipient: addrRecipient.trim(),
        line1: addrLine1.trim(),
        line2: addrLine2.trim() || undefined,
        city: addrCity.trim(),
        postcode: addrPostcode.trim(),
        country: addrCountry.trim(),
        isDefault: addrIsDefault,
      });
      setAddrLabel('');
      setAddrLine1('');
      setAddrLine2('');
      setAddrCity('');
      setAddrPostcode('');
      setAddrCountry('United Kingdom');
      setAddrIsDefault(false);
      setAddingAddress(false);
      setAddrStatus('Saved address added to your client profile.');
    } finally {
      setAddrSaving(false);
    }
  };

  const handleAddWishlistToBag = (product: Product) => {
    const firstAvailableSize = product.sizes.find((s) => s.inStock)?.size;
    const primaryColour = product.colours[0];
    if (!firstAvailableSize || !primaryColour) return;
    addToCart(product, primaryColour.name, firstAvailableSize);
    setWishlistNotice(`Added ${product.title} (Size ${firstAvailableSize}) to your shopping bag.`);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', {
      replace: true,
      state: { message: 'You have been signed out of your Brinovelle account.' },
    });
  };

  const navItems: Array<{
    id: AccountSection;
    label: string;
    mobileLabel: string;
    count?: number;
  }> = [
    { id: 'profile', label: 'Overview & Profile', mobileLabel: 'Profile' },
    { id: 'orders', label: 'Order History', mobileLabel: 'Orders', count: user.orders.length },
    {
      id: 'addresses',
      label: 'Saved Addresses',
      mobileLabel: 'Addresses',
      count: user.addresses.length,
    },
    { id: 'wishlist', label: 'Wishlist', mobileLabel: 'Wishlist', count: wishlistProducts.length },
  ];

  return (
    <div className="bg-[#F6F1EA] min-h-[calc(100vh-140px)]">
      {/* Top Editorial Welcome Band */}
      <section className="border-b border-[#B8AA9D]/50">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#6F5730]">
                Client Account · Demo Session
              </p>
              <h1 className="font-editorial text-4xl sm:text-5xl text-[#191719] leading-[1.06]">
                Welcome back, {user.firstName}.
              </h1>
              <p className="text-sm text-[#524B4C]">
                {user.email} · Client since {formatDisplayDate(user.memberSince)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="h-11 px-5 inline-flex items-center justify-center border border-[#B8AA9D] text-xs tracking-[0.14em] uppercase text-[#191719] hover:border-[#191719] transition-colors"
              >
                Continue Shopping
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="h-11 px-5 inline-flex items-center gap-2 bg-[#191719] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#5A1F2B] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <p className="mt-6 pt-5 border-t border-[#B8AA9D]/40 text-xs text-[#524B4C] leading-relaxed max-w-3xl">
            Illustrative client account: profile updates, saved addresses, wishlist items and
            simulated checkout orders are stored locally in this browser for demonstration purposes
            only.
          </p>
        </div>
      </section>

      {/* Main Dashboard Layout */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Section Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav aria-label="Account sections">
              {/* Mobile 2x2 grid, desktop vertical editorial list */}
              <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-0 lg:border-t lg:border-[#B8AA9D]/50">
                {navItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} className="lg:border-b lg:border-[#B8AA9D]/50">
                      <button
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 lg:px-2 lg:py-4 text-left text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer border lg:border-0 lg:border-l-2 ${
                          isActive
                            ? 'bg-[#EFE9DF] lg:bg-transparent border-[#5A1F2B] text-[#5A1F2B] font-medium lg:pl-4'
                            : 'border-[#B8AA9D]/60 lg:border-transparent text-[#524B4C] hover:text-[#191719] hover:border-[#191719] lg:hover:border-[#B8AA9D] lg:pl-2'
                        }`}
                      >
                        <span className="lg:hidden">{item.mobileLabel}</span>
                        <span className="hidden lg:inline">{item.label}</span>
                        {typeof item.count === 'number' && (
                          <span className="tabular-nums text-[11px] shrink-0">({item.count})</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="hidden lg:block mt-8 p-5 bg-[#EFE9DF] border border-[#B8AA9D]/50 space-y-2.5">
              <p className="text-[11px] tracking-[0.14em] uppercase text-[#6F5730]">
                Client Services
              </p>
              <p className="text-xs text-[#524B4C] leading-relaxed">
                Need garment measurements, alterations guidance or international delivery details?
              </p>
              <Link
                to="/contact"
                className="inline-block pt-1 text-xs tracking-[0.1em] uppercase text-[#191719] underline underline-offset-4 hover:text-[#5A1F2B]"
              >
                Contact London Studio
              </Link>
            </div>
          </aside>

          {/* Active Section Content */}
          <div className="lg:col-span-9 min-w-0">
            {/* OVERVIEW & PROFILE */}
            {activeSection === 'profile' && (
              <div className="space-y-10">
                {/* Architectural Overview Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-[#B8AA9D]/60 divide-y sm:divide-y-0 sm:divide-x divide-[#B8AA9D]/50">
                  <div className="py-5 sm:pr-6">
                    <p className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                      Demo Orders
                    </p>
                    <p className="mt-1 font-editorial text-3xl text-[#191719] tabular-nums">
                      {user.orders.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveSection('orders')}
                      className="mt-2 text-xs text-[#5A1F2B] hover:underline underline-offset-4 cursor-pointer"
                    >
                      View order history
                    </button>
                  </div>

                  <div className="py-5 sm:px-6">
                    <p className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                      Saved Addresses
                    </p>
                    <p className="mt-1 font-editorial text-3xl text-[#191719] tabular-nums">
                      {user.addresses.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveSection('addresses')}
                      className="mt-2 text-xs text-[#5A1F2B] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Manage addresses
                    </button>
                  </div>

                  <div className="py-5 sm:pl-6">
                    <p className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                      Saved Wishlist
                    </p>
                    <p className="mt-1 font-editorial text-3xl text-[#191719] tabular-nums">
                      {wishlistProducts.length}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveSection('wishlist')}
                      className="mt-2 text-xs text-[#5A1F2B] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Open wishlist
                    </button>
                  </div>
                </div>

                {/* Personal Information Card */}
                <section aria-labelledby="personal-info-heading" className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#B8AA9D]/50">
                    <div className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-[#5A1F2B]" strokeWidth={1.5} aria-hidden="true" />
                      <h2
                        id="personal-info-heading"
                        className="font-editorial text-3xl text-[#191719]"
                      >
                        Personal Information
                      </h2>
                    </div>

                    {!editingProfile && (
                      <button
                        type="button"
                        onClick={startEditProfile}
                        className="h-10 px-5 border border-[#191719] text-xs tracking-[0.14em] uppercase text-[#191719] hover:bg-[#191719] hover:text-[#F6F1EA] transition-colors cursor-pointer"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  {profileStatus && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="border border-[#6F5730]/50 bg-[#EFE9DF] px-4 py-3 text-xs text-[#191719]"
                    >
                      {profileStatus}
                    </div>
                  )}

                  {!editingProfile ? (
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
                      <div className="space-y-1">
                        <dt className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                          Full Name
                        </dt>
                        <dd className="text-sm text-[#191719]">
                          {user.firstName} {user.lastName}
                        </dd>
                      </div>

                      <div className="space-y-1">
                        <dt className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                          Email Address
                        </dt>
                        <dd className="text-sm text-[#191719] break-all">{user.email}</dd>
                      </div>

                      <div className="space-y-1">
                        <dt className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                          Telephone
                        </dt>
                        <dd className="text-sm text-[#191719]">
                          {user.phone?.trim() ? user.phone : 'Not provided'}
                        </dd>
                      </div>

                      <div className="space-y-1">
                        <dt className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                          Preferred Market & Currency
                        </dt>
                        <dd className="text-sm text-[#191719]">
                          {MARKETS[user.preferredMarket].label}
                        </dd>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <dt className="text-[11px] tracking-[0.14em] uppercase text-[#524B4C]">
                          Editorial Dispatches
                        </dt>
                        <dd className="text-sm text-[#191719]">
                          {user.marketingOptIn
                            ? 'Subscribed to seasonal releases and atelier notes'
                            : 'Not subscribed to marketing emails'}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <form
                      onSubmit={handleProfileSave}
                      noValidate
                      className="space-y-5 bg-[#EFE9DF]/60 border border-[#B8AA9D]/60 p-6 sm:p-8"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="profile-first-name"
                            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                          >
                            First Name *
                          </label>
                          <input
                            id="profile-first-name"
                            type="text"
                            value={firstName}
                            onChange={(e) => {
                              setFirstName(e.target.value);
                              if (profileErrors.firstName)
                                setProfileErrors((prev) => ({ ...prev, firstName: undefined }));
                            }}
                            aria-invalid={Boolean(profileErrors.firstName)}
                            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                          />
                          {profileErrors.firstName && (
                            <p role="alert" className="text-xs text-[#5A1F2B]">
                              {profileErrors.firstName}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="profile-last-name"
                            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                          >
                            Last Name *
                          </label>
                          <input
                            id="profile-last-name"
                            type="text"
                            value={lastName}
                            onChange={(e) => {
                              setLastName(e.target.value);
                              if (profileErrors.lastName)
                                setProfileErrors((prev) => ({ ...prev, lastName: undefined }));
                            }}
                            aria-invalid={Boolean(profileErrors.lastName)}
                            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                          />
                          {profileErrors.lastName && (
                            <p role="alert" className="text-xs text-[#5A1F2B]">
                              {profileErrors.lastName}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="profile-phone"
                            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                          >
                            Telephone
                          </label>
                          <input
                            id="profile-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (profileErrors.phone)
                                setProfileErrors((prev) => ({ ...prev, phone: undefined }));
                            }}
                            placeholder="+44 20 7946 0184"
                            aria-invalid={Boolean(profileErrors.phone)}
                            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                          />
                          {profileErrors.phone && (
                            <p role="alert" className="text-xs text-[#5A1F2B]">
                              {profileErrors.phone}
                            </p>
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="profile-market"
                            className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                          >
                            Preferred Market
                          </label>
                          <select
                            id="profile-market"
                            value={preferredMarket}
                            onChange={(e) => setPreferredMarket(e.target.value as MarketCode)}
                            className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none cursor-pointer"
                          >
                            {Object.values(MARKETS).map((m) => (
                              <option key={m.code} value={m.code}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#191719] cursor-pointer select-none pt-1">
                        <input
                          type="checkbox"
                          checked={marketingOptIn}
                          onChange={(e) => setMarketingOptIn(e.target.checked)}
                          className="mt-0.5 w-4 h-4 accent-[#5A1F2B] cursor-pointer"
                        />
                        <span>
                          Receive seasonal Brinovelle style notes and early collection previews.
                        </span>
                      </label>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={profileSaving}
                          className="h-11 px-7 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          {profileSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProfile(false);
                            setProfileErrors({});
                          }}
                          className="h-11 px-6 border border-[#B8AA9D] text-xs tracking-[0.14em] uppercase text-[#191719] hover:border-[#191719] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              </div>
            )}

            {/* ORDER HISTORY */}
            {activeSection === 'orders' && (
              <section aria-labelledby="orders-heading" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#B8AA9D]/50">
                  <div className="flex items-center gap-2.5">
                    <Package className="w-4 h-4 text-[#5A1F2B]" strokeWidth={1.5} aria-hidden="true" />
                    <h2 id="orders-heading" className="font-editorial text-3xl text-[#191719]">
                      Order History
                    </h2>
                  </div>
                  <p className="text-xs text-[#524B4C]">
                    Displayed in active currency ({market.currency})
                  </p>
                </div>

                {user.orders.length === 0 ? (
                  <div className="border border-[#B8AA9D]/60 bg-[#EFE9DF]/50 p-10 text-center space-y-4">
                    <p className="font-editorial text-2xl text-[#191719]">
                      No orders recorded yet.
                    </p>
                    <p className="text-sm text-[#524B4C] max-w-md mx-auto leading-relaxed">
                      Simulated checkout handoffs completed while signed in will appear here for
                      reference.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block py-3 px-7 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors"
                    >
                      Explore the Collection
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {user.orders.map((order) => (
                      <article
                        key={order.id}
                        className="border border-[#B8AA9D]/60 bg-[#F6F1EA]"
                      >
                        <div className="px-5 sm:px-6 py-4 bg-[#EFE9DF] border-b border-[#B8AA9D]/50 flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
                            <div>
                              <p className="text-[11px] tracking-[0.12em] uppercase text-[#524B4C]">
                                Reference
                              </p>
                              <p className="text-sm font-medium text-[#191719] tabular-nums">
                                {order.id}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] tracking-[0.12em] uppercase text-[#524B4C]">
                                Placed
                              </p>
                              <p className="text-sm text-[#191719]">
                                {formatDisplayDate(order.placedAt)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] tracking-[0.12em] uppercase text-[#524B4C]">
                                Status
                              </p>
                              <p className="text-xs tracking-[0.1em] uppercase text-[#6F5730] font-medium">
                                {order.status}
                              </p>
                            </div>
                          </div>

                          <div className="text-left sm:text-right">
                            <p className="text-[11px] tracking-[0.12em] uppercase text-[#524B4C]">
                              Total
                            </p>
                            <p className="text-base font-medium text-[#191719] tabular-nums">
                              {formatMoney(order.totalGbp, market)}
                            </p>
                          </div>
                        </div>

                        <ul className="divide-y divide-[#B8AA9D]/40 px-5 sm:px-6">
                          {order.items.map((item, idx) => (
                            <li
                              key={`${order.id}-${item.productId}-${item.size}-${idx}`}
                              className="py-4 flex gap-4 items-center"
                            >
                              <Link
                                to={`/product/${item.handle}`}
                                className="w-16 aspect-[3/4] bg-[#EFE9DF] border border-[#B8AA9D]/40 shrink-0 overflow-hidden"
                              >
                                <EditorialImage
                                  src={item.image}
                                  alt={item.title}
                                  fallbackTitle={item.title}
                                  className="w-full h-full object-cover object-top"
                                />
                              </Link>
                              <div className="flex-1 min-w-0">
                                <Link
                                  to={`/product/${item.handle}`}
                                  className="text-sm font-medium text-[#191719] hover:text-[#5A1F2B] transition-colors"
                                >
                                  {item.title}
                                </Link>
                                <p className="mt-1 text-xs text-[#524B4C]">
                                  {item.colourName} · Size {item.size} · Qty {item.quantity}
                                </p>
                              </div>
                              <p className="text-sm text-[#191719] tabular-nums shrink-0">
                                {formatLineItemTotal(item.priceGbp, item.quantity, market)}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* SAVED ADDRESSES */}
            {activeSection === 'addresses' && (
              <section aria-labelledby="addresses-heading" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#B8AA9D]/50">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#5A1F2B]" strokeWidth={1.5} aria-hidden="true" />
                    <h2 id="addresses-heading" className="font-editorial text-3xl text-[#191719]">
                      Saved Addresses
                    </h2>
                  </div>

                  {!addingAddress && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddrRecipient(`${user.firstName} ${user.lastName}`);
                        setAddrErrors({});
                        setAddrStatus(null);
                        setAddingAddress(true);
                      }}
                      className="h-10 px-5 inline-flex items-center gap-2 border border-[#191719] text-xs tracking-[0.14em] uppercase text-[#191719] hover:bg-[#191719] hover:text-[#F6F1EA] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>Add Address</span>
                    </button>
                  )}
                </div>

                {addrStatus && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-[#6F5730]/50 bg-[#EFE9DF] px-4 py-3 text-xs text-[#191719]"
                  >
                    {addrStatus}
                  </div>
                )}

                {addingAddress && (
                  <form
                    onSubmit={handleAddressSubmit}
                    noValidate
                    className="space-y-5 bg-[#EFE9DF]/60 border border-[#B8AA9D]/60 p-6 sm:p-8"
                  >
                    <h3 className="font-editorial text-2xl text-[#191719]">New Delivery Address</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="addr-label"
                          className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                        >
                          Address Label *
                        </label>
                        <input
                          id="addr-label"
                          type="text"
                          value={addrLabel}
                          onChange={(e) => {
                            setAddrLabel(e.target.value);
                            if (addrErrors.label)
                              setAddrErrors((prev) => ({ ...prev, label: undefined }));
                          }}
                          placeholder="Home or Studio"
                          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                        />
                        {addrErrors.label && (
                          <p role="alert" className="text-xs text-[#5A1F2B]">
                            {addrErrors.label}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="addr-recipient"
                          className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                        >
                          Recipient Name *
                        </label>
                        <input
                          id="addr-recipient"
                          type="text"
                          value={addrRecipient}
                          onChange={(e) => {
                            setAddrRecipient(e.target.value);
                            if (addrErrors.recipient)
                              setAddrErrors((prev) => ({ ...prev, recipient: undefined }));
                          }}
                          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                        />
                        {addrErrors.recipient && (
                          <p role="alert" className="text-xs text-[#5A1F2B]">
                            {addrErrors.recipient}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="addr-line1"
                        className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                      >
                        Address Line 1 *
                      </label>
                      <input
                        id="addr-line1"
                        type="text"
                        value={addrLine1}
                        onChange={(e) => {
                          setAddrLine1(e.target.value);
                          if (addrErrors.line1)
                            setAddrErrors((prev) => ({ ...prev, line1: undefined }));
                        }}
                        placeholder="18 Chiltern Street"
                        className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                      />
                      {addrErrors.line1 && (
                        <p role="alert" className="text-xs text-[#5A1F2B]">
                          {addrErrors.line1}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="addr-line2"
                        className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                      >
                        Address Line 2 (Optional)
                      </label>
                      <input
                        id="addr-line2"
                        type="text"
                        value={addrLine2}
                        onChange={(e) => setAddrLine2(e.target.value)}
                        placeholder="Flat, Suite or District"
                        className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="addr-city"
                          className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                        >
                          City *
                        </label>
                        <input
                          id="addr-city"
                          type="text"
                          value={addrCity}
                          onChange={(e) => {
                            setAddrCity(e.target.value);
                            if (addrErrors.city)
                              setAddrErrors((prev) => ({ ...prev, city: undefined }));
                          }}
                          placeholder="London"
                          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                        />
                        {addrErrors.city && (
                          <p role="alert" className="text-xs text-[#5A1F2B]">
                            {addrErrors.city}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="addr-postcode"
                          className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                        >
                          Postcode / ZIP *
                        </label>
                        <input
                          id="addr-postcode"
                          type="text"
                          value={addrPostcode}
                          onChange={(e) => {
                            setAddrPostcode(e.target.value);
                            if (addrErrors.postcode)
                              setAddrErrors((prev) => ({ ...prev, postcode: undefined }));
                          }}
                          placeholder="W1U 7QE"
                          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                        />
                        {addrErrors.postcode && (
                          <p role="alert" className="text-xs text-[#5A1F2B]">
                            {addrErrors.postcode}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="addr-country"
                          className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
                        >
                          Country *
                        </label>
                        <input
                          id="addr-country"
                          type="text"
                          value={addrCountry}
                          onChange={(e) => {
                            setAddrCountry(e.target.value);
                            if (addrErrors.country)
                              setAddrErrors((prev) => ({ ...prev, country: undefined }));
                          }}
                          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] px-3.5 text-sm text-[#191719] focus:border-[#5A1F2B] focus:outline-none"
                        />
                        {addrErrors.country && (
                          <p role="alert" className="text-xs text-[#5A1F2B]">
                            {addrErrors.country}
                          </p>
                        )}
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 text-xs text-[#191719] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={addrIsDefault}
                        onChange={(e) => setAddrIsDefault(e.target.checked)}
                        className="w-4 h-4 accent-[#5A1F2B] cursor-pointer"
                      />
                      <span>Set as default delivery address</span>
                    </label>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={addrSaving}
                        className="h-11 px-7 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#451620] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {addrSaving ? 'Saving...' : 'Save Address'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingAddress(false);
                          setAddrErrors({});
                        }}
                        className="h-11 px-6 border border-[#B8AA9D] text-xs tracking-[0.14em] uppercase text-[#191719] hover:border-[#191719] transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {user.addresses.length === 0 ? (
                  <div className="border border-[#B8AA9D]/60 bg-[#EFE9DF]/50 p-10 text-center space-y-3">
                    <p className="font-editorial text-2xl text-[#191719]">
                      No saved addresses yet.
                    </p>
                    <p className="text-sm text-[#524B4C]">
                      Add a home or studio address for faster reference.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {user.addresses.map((address) => (
                      <article
                        key={address.id}
                        className="border border-[#B8AA9D]/60 p-6 flex flex-col justify-between gap-6 bg-[#F6F1EA]"
                      >
                        <div className="space-y-3">
                          <div className="flex items-baseline justify-between gap-3 border-b border-[#B8AA9D]/40 pb-3">
                            <h3 className="font-editorial text-2xl text-[#191719]">
                              {address.label}
                            </h3>
                            {address.isDefault && (
                              <span className="text-[11px] tracking-[0.14em] uppercase text-[#6F5730] font-medium">
                                Default Address
                              </span>
                            )}
                          </div>

                          <address className="not-italic text-sm text-[#524B4C] leading-relaxed space-y-0.5">
                            <p className="text-[#191719] font-medium">{address.recipient}</p>
                            <p>{address.line1}</p>
                            {address.line2 && <p>{address.line2}</p>}
                            <p>
                              {address.city}, {address.postcode}
                            </p>
                            <p>{address.country}</p>
                          </address>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#B8AA9D]/35">
                          {!address.isDefault ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await setDefaultAddress(address.id);
                                setAddrStatus(`${address.label} set as your default address.`);
                              }}
                              className="text-xs tracking-[0.1em] uppercase text-[#191719] hover:text-[#5A1F2B] underline underline-offset-4 cursor-pointer"
                            >
                              Set as Default
                            </button>
                          ) : (
                            <span className="text-xs text-[#524B4C]">Primary dispatch address</span>
                          )}

                          <button
                            type="button"
                            onClick={async () => {
                              await removeAddress(address.id);
                              setAddrStatus(`${address.label} removed from saved addresses.`);
                            }}
                            aria-label={`Remove ${address.label} address`}
                            className="inline-flex items-center gap-1.5 text-xs text-[#524B4C] hover:text-[#5A1F2B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* WISHLIST */}
            {activeSection === 'wishlist' && (
              <section aria-labelledby="wishlist-heading" className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#B8AA9D]/50">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag
                      className="w-4 h-4 text-[#5A1F2B]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h2 id="wishlist-heading" className="font-editorial text-3xl text-[#191719]">
                      Wardrobe Wishlist
                    </h2>
                  </div>
                  <p className="text-xs text-[#524B4C] tabular-nums">
                    {wishlistProducts.length} saved {wishlistProducts.length === 1 ? 'piece' : 'pieces'}
                  </p>
                </div>

                {wishlistNotice && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="border border-[#6F5730]/50 bg-[#EFE9DF] px-4 py-3 text-xs text-[#191719]"
                  >
                    {wishlistNotice}
                  </div>
                )}

                {wishlistProducts.length === 0 ? (
                  <div className="border border-[#B8AA9D]/60 bg-[#EFE9DF]/50 p-10 text-center space-y-4">
                    <p className="font-editorial text-2xl text-[#191719]">
                      Your wishlist is empty.
                    </p>
                    <p className="text-sm text-[#524B4C] max-w-md mx-auto leading-relaxed">
                      Explore tailoring, knitwear and evening pieces to curate your seasonal
                      wardrobe edit.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block py-3 px-7 bg-[#5A1F2B] text-[#F6F1EA] text-xs tracking-[0.14em] uppercase hover:bg-[#451620] transition-colors"
                    >
                      Explore the Collection
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                    {wishlistProducts.map((product) => {
                      const availableSize = product.sizes.find((s) => s.inStock)?.size;
                      return (
                        <article
                          key={product.id}
                          className="border border-[#B8AA9D]/50 bg-[#F6F1EA] flex flex-col"
                        >
                          <Link
                            to={`/product/${product.handle}`}
                            className="block aspect-[3/4] bg-[#EFE9DF] overflow-hidden border-b border-[#B8AA9D]/40"
                          >
                            <EditorialImage
                              src={product.image}
                              alt={product.imageAlt}
                              fallbackTitle={product.title}
                              className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-500"
                            />
                          </Link>

                          <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-1">
                              <Link
                                to={`/product/${product.handle}`}
                                className="block text-sm font-medium text-[#191719] hover:text-[#5A1F2B] leading-snug"
                              >
                                {product.title}
                              </Link>
                              <div className="flex items-center justify-between gap-2 text-xs text-[#524B4C]">
                                <span>{product.colours[0]?.name}</span>
                                <span className="tabular-nums text-[#191719]">
                                  {formatMoney(product.priceGbp, market)}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-[#B8AA9D]/35">
                              <button
                                type="button"
                                disabled={!availableSize}
                                onClick={() => handleAddWishlistToBag(product)}
                                className="w-full h-10 bg-[#5A1F2B] text-[#F6F1EA] text-[11px] tracking-[0.14em] uppercase font-medium hover:bg-[#451620] disabled:opacity-50 transition-colors cursor-pointer"
                              >
                                {availableSize
                                  ? `Add to Bag (${availableSize})`
                                  : 'Currently Sold Out'}
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await toggleWishlistItem(product.id);
                                  setWishlistNotice(`Removed ${product.title} from your wishlist.`);
                                }}
                                className="w-full h-9 text-[11px] tracking-[0.12em] uppercase text-[#524B4C] hover:text-[#5A1F2B] transition-colors cursor-pointer"
                              >
                                Remove from Wishlist
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
