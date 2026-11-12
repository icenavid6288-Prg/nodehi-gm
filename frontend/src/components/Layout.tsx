import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Search,
  User,
  Phone,
  Menu,
  X,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  ChevronLeft,
  Sliders,
  Heart,
  ArrowLeftRight,
  Trash2,
  Plus,
  Minus,
  Star,
  CheckCircle2,
  Sparkles,
  MapPin,
  Clock,
  Home as HomeIcon,
  Store,
  BookOpen,
  HelpCircle,
  PackageSearch,
  Award,
  Flame,
  Tv,
  Wind,
  Coffee,
  Snowflake,
  WashingMachine,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import { calculateInstallmentPlan } from '../lib/commerce';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    cart,
    cartCount,
    subtotal,
    shippingCost,
    freeShippingProgress,
    remainingForFreeShipping,
    total,
    isCartDrawerOpen,
    openCartDrawer,
    closeCartDrawer,
    removeFromCart,
    updateQuantity,
    wishlist,
    compareList,
    toggleCompare,
    clearCompare,
    isCompareModalOpen,
    setCompareModalOpen,
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
  } = useCart();
  const { user, isAdmin } = useAuth();
  const {
    storeName,
    brandName,
    tagline,
    logoUrl,
    footerLogoUrl,
    announcementText,
    announcementEnabled,
    trustItems,
    footerDescription,
    copyrightText,
    supportPhone,
    mobilePhone,
    address,
    workingHours,
  } = useBranding();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{
    products: any[];
    categories: any[];
    brands: any[];
  }>({ products: [], categories: [], brands: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults({ products: [], categories: [], brands: [] });
      setIsSearching(false);
      return;
    }
    let cancelled = false;
    setIsSearching(true);
    const timer = setTimeout(() => {
      api
        .search(q)
        .then((res) => {
          if (!cancelled && res.ok) {
            setSearchResults({
              products: res.products || [],
              categories: res.categories || [],
              brands: res.brands || [],
            });
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setIsSearching(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchDropdownOpen(false);
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { name: 'صفحه اصلی', path: '/' },
    { name: 'فروشگاه محصولات', path: '/shop' },
    { name: 'یخچال و فریزر', path: '/shop?category=refrigerator' },
    { name: 'ماشین لباسشویی', path: '/shop?category=washer' },
    { name: 'خرید اقساطی', path: '/loyalty' },
    { name: 'راهنمای خرید', path: '/guides' },
    { name: 'مجله نودهی', path: '/blog' },
    { name: 'پیگیری سفارش', path: '/track' },
    { name: 'تماس با ما', path: '/contact' },
  ];

  const popularSearches = ['یخچال ساید بای ساید', 'لباسشویی ال‌جی', 'ظرفشویی بوش', 'تلویزیون 4K', 'اسپرسوساز'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Top Announcement Bar */}
      {announcementEnabled && (
        <div className="bg-primary text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 font-medium min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-secondary-light shrink-0" />
              <span className="truncate">{announcementText}</span>
            </div>
            <div className="hidden sm:flex items-center gap-5 text-slate-200 shrink-0">
              <Link to="/track" className="hover:text-white transition-colors">
                پیگیری مرسوله
              </Link>
              <Link to="/faq" className="hover:text-white transition-colors">
                سوالات متداول
              </Link>
              <a
                href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
                className="flex items-center gap-1.5 text-amber-300 font-bold tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                <span dir="ltr">{supportPhone}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3.5">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Premium Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منوی موبایل"
              className="lg:hidden relative group w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/90 border border-slate-200/90 text-primary hover:border-secondary/50 hover:shadow-md flex items-center justify-center transition-all active:scale-95 shrink-0"
            >
              <div className="flex flex-col items-end justify-center gap-1.25 w-5">
                <span className="w-5 h-0.5 bg-primary rounded-full transition-all group-hover:bg-secondary" />
                <span className="w-3.5 h-0.5 bg-secondary rounded-full transition-all group-hover:w-5" />
                <span className="w-4.5 h-0.5 bg-primary rounded-full transition-all group-hover:bg-secondary" />
              </div>
              {cartCount + wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-white" />
              )}
            </button>

            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl object-contain bg-white border border-slate-200 p-1 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black text-base sm:text-xl shadow-md shrink-0">
                  {brandName.charAt(0) || 'ن'}
                </div>
              )}
              <div className="min-w-0">
                <span className="text-sm sm:text-xl font-black text-primary tracking-tight block leading-none truncate">
                  {storeName || `فروشگاه ${brandName}`}
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium mt-1 block truncate">
                  {tagline}
                </span>
              </div>
            </Link>

            {/* Instant Search Bar with Live Dropdown */}
            <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-xl mx-4 relative">
              <form onSubmit={handleSearch} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchDropdownOpen(true)}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                  placeholder="جستجوی محصول، برند یا مدل (مثلاً یخچال ساید، ال‌جی، بوش)..."
                  className="w-full bg-slate-100/90 hover:bg-slate-100 focus:bg-white rounded-2xl py-3 pr-11 pl-24 text-sm border border-transparent focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all"
                />
                <Search className="w-5 h-5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute left-20 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary-light text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-colors"
                >
                  جستجو
                </button>
              </form>

              {/* Instant Search Dropdown */}
              {searchDropdownOpen && (
                <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden z-50">
                  {searchQuery.trim().length < 2 ? (
                    <div className="p-4">
                      <div className="text-xs font-bold text-slate-400 mb-2.5">جستجوهای پرطرفدار</div>
                      <div className="flex flex-wrap gap-2">
                        {popularSearches.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => {
                              setSearchQuery(term);
                              setSearchDropdownOpen(false);
                              navigate(`/shop?q=${encodeURIComponent(term)}`);
                            }}
                            className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-secondary/10 hover:text-secondary px-3 py-1.5 rounded-xl transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : isSearching ? (
                    <div className="p-6 text-center text-xs text-slate-500 font-bold">
                      در حال جستجو در کاتالوگ نودهی...
                    </div>
                  ) : searchResults.products.length === 0 &&
                    searchResults.categories.length === 0 &&
                    searchResults.brands.length === 0 ? (
                    <div className="p-6 text-center">
                      <p className="text-sm font-bold text-slate-700 mb-1">
                        محصولی با عبارت «{searchQuery}» یافت نشد
                      </p>
                      <p className="text-xs text-slate-500">نام برند یا دسته‌بندی کلی‌تر را امتحان کنید.</p>
                    </div>
                  ) : (
                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                      {(searchResults.categories.length > 0 || searchResults.brands.length > 0) && (
                        <div className="p-3 bg-slate-50/70 flex flex-wrap gap-2">
                          {searchResults.categories.map((c: any) => (
                            <Link
                              key={`cat-${c.slug}`}
                              to={`/shop?category=${c.slug}`}
                              onClick={() => setSearchDropdownOpen(false)}
                              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-primary hover:border-secondary"
                            >
                              دسته: {c.name_fa}
                            </Link>
                          ))}
                          {searchResults.brands.map((b: any) => (
                            <Link
                              key={`brand-${b.slug}`}
                              to={`/shop?brand=${b.slug}`}
                              onClick={() => setSearchDropdownOpen(false)}
                              className="text-xs font-bold bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-secondary-dark hover:border-secondary"
                            >
                              برند: {b.name_fa}
                            </Link>
                          ))}
                        </div>
                      )}
                      <div className="p-2">
                        {searchResults.products.map((p: any) => (
                          <Link
                            key={p.id}
                            to={`/product/${p.slug}`}
                            onClick={() => setSearchDropdownOpen(false)}
                            className="flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={p.thumbnail || '/images/products/refrigerator.svg'}
                                alt={p.name}
                                className="w-12 h-12 rounded-lg bg-slate-100 p-1 object-contain shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-800 truncate">{p.name}</div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {p.brand?.name_fa || 'اصلی'} · {p.category?.name_fa || 'لوازم خانگی'}
                                </div>
                              </div>
                            </div>
                            <div className="text-xs font-black text-primary shrink-0 tabular-nums">
                              {formatPrice(p.price)} تومان
                            </div>
                          </Link>
                        ))}
                      </div>
                      <div className="p-2.5 bg-slate-50 text-center">
                        <button
                          type="button"
                          onClick={handleSearch}
                          className="text-xs font-bold text-secondary hover:underline"
                        >
                          مشاهده همه نتایج برای «{searchQuery}»
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Compare Button */}
              {compareList.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(true)}
                  className="relative flex items-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
                  title="مقایسه محصولات"
                >
                  <ArrowLeftRight className="w-4 h-4 text-secondary" />
                  <span className="hidden xl:inline">مقایسه</span>
                  <span className="bg-secondary text-white text-[10px] sm:text-[11px] font-black w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center tabular-nums">
                    {compareList.length}
                  </span>
                </button>
              )}

              {/* Wishlist Link to Shop/Account */}
              {wishlist.length > 0 && (
                <Link
                  to="/account"
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 text-rose-600 text-xs font-bold transition-colors"
                  title="علاقه‌مندی‌ها"
                >
                  <Heart className="w-4 h-4 fill-rose-500" />
                  <span className="tabular-nums">{wishlist.length}</span>
                </Link>
              )}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden md:flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-secondary/30 bg-secondary/10 hover:bg-secondary/20 text-primary text-xs font-bold transition-colors"
                  title="تنظیمات و مدیریت سایت"
                >
                  <Sliders className="w-4 h-4 text-secondary" />
                  <span className="hidden lg:inline">مدیریت</span>
                </Link>
              )}

              <Link
                to={user ? '/account' : '/login'}
                aria-label={user ? user.name : 'ورود و عضویت'}
                className="flex items-center gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold transition-colors"
              >
                <User className="w-4 h-4 text-primary" />
                <span className="hidden sm:inline">{user ? user.name : 'ورود | عضویت'}</span>
              </Link>

              <button
                type="button"
                onClick={openCartDrawer}
                data-testid="open-cart-drawer-btn"
                aria-label="سبد خرید"
                className="relative flex items-center gap-1.5 sm:gap-2 bg-accent hover:bg-accent-dark text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">سبد خرید</span>
                {cartCount > 0 && (
                  <span className="bg-white text-accent-dark text-[11px] font-black w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="mt-2.5 md:hidden relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو در محصولات، برندها یا مدل‌ها..."
              className="w-full bg-slate-100 rounded-xl py-2.5 pr-9 pl-16 text-xs border border-transparent focus:bg-white focus:border-secondary outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 bg-primary text-white text-[11px] font-bold px-3 py-1 rounded-lg"
            >
              بگرد
            </button>
          </form>

          {/* Desktop Navigation */}
          <nav
            aria-label="منوی اصلی فروشگاه"
            className="hidden lg:flex items-center gap-6 mt-3 pt-3 border-t border-slate-100 text-sm font-semibold text-slate-600"
          >
            {navLinks.map((link) => {
              const isActive = location.pathname + location.search === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`hover:text-primary transition-colors relative py-1 ${
                    isActive ? 'text-primary font-bold' : ''
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 right-0 left-0 h-0.5 bg-secondary rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Premium Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[88vw] max-w-[360px] bg-slate-50 h-full shadow-2xl flex flex-col z-10 overflow-hidden border-l border-white/20">
            {/* Drawer Luxury Header */}
            <div className="bg-gradient-to-l from-primary via-primary-light to-slate-900 text-white p-5 relative overflow-hidden shrink-0">
              <div className="flex items-center justify-between gap-3 relative z-10">
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 min-w-0"
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={brandName}
                      className="w-11 h-11 rounded-2xl object-contain bg-white p-1 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-secondary to-teal-600 flex items-center justify-center text-white font-black text-xl shadow-md shrink-0 border border-white/20">
                      {brandName.charAt(0) || 'ن'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <span className="font-black text-base text-white block truncate">
                      {storeName || `فروشگاه ${brandName}`}
                    </span>
                    <span className="text-[11px] text-secondary-light font-medium block truncate mt-0.5">
                      {tagline}
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="بستن منوی موبایل"
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border border-white/15 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Profile / Quick Auth Banner inside Header */}
              <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2 relative z-10">
                <Link
                  to={user ? '/account' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-xs font-bold text-white hover:text-secondary-light transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                    <User className="w-4 h-4 text-secondary-light" />
                  </div>
                  <div>
                    <span className="block font-black">
                      {user ? user.name : 'ورود / ثبت‌نام سریع'}
                    </span>
                    <span className="text-[10px] text-slate-300 block">
                      {user ? user.phone : 'با کد پیامکی یک‌بارمصرف'}
                    </span>
                  </div>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-1.5 rounded-xl bg-secondary text-white font-black text-[11px] flex items-center gap-1.5 shadow-sm"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>پنل مدیریت</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Quick Stats Pills: Cart, Wishlist, Compare */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCartDrawer();
                  }}
                  className="bg-white rounded-2xl p-2.5 border border-slate-200/80 flex flex-col items-center justify-center gap-1 shadow-2xs hover:border-accent transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-accent/10 text-accent flex items-center justify-center relative">
                    <ShoppingBag className="w-4 h-4" />
                    <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                      {cartCount}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">سبد خرید</span>
                </button>

                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-white rounded-2xl p-2.5 border border-slate-200/80 flex flex-col items-center justify-center gap-1 shadow-2xs hover:border-rose-300 transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center relative">
                    <Heart className="w-4 h-4" />
                    <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                      {wishlist.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">علاقه‌مندی</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setCompareModalOpen(true);
                  }}
                  className="bg-white rounded-2xl p-2.5 border border-slate-200/80 flex flex-col items-center justify-center gap-1 shadow-2xs hover:border-secondary transition-colors"
                >
                  <div className="w-8 h-8 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center relative">
                    <ArrowLeftRight className="w-4 h-4" />
                    <span className="absolute -top-1 -right-1 bg-secondary text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                      {compareList.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">مقایسه</span>
                </button>
              </div>

              {/* Highlighted Special Offers & Installment Banner */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/shop?discounted=1"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-gradient-to-l from-rose-600 to-orange-500 text-white rounded-2xl p-3 flex items-center gap-2.5 shadow-sm"
                >
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <Flame className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-black block truncate">تخفیف‌های ویژه</span>
                    <span className="text-[10px] text-rose-100 block truncate">حراج واقعی انبار</span>
                  </div>
                </Link>

                <Link
                  to="/loyalty"
                  onClick={() => setMobileMenuOpen(false)}
                  className="bg-gradient-to-l from-secondary-dark to-secondary text-white rounded-2xl p-3 flex items-center gap-2.5 shadow-sm"
                >
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <CreditCard className="w-4 h-4 text-white" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-black block truncate">خرید اقساطی</span>
                    <span className="text-[10px] text-teal-100 block truncate">تا ۲۴ ماه بدون ضامن</span>
                  </div>
                </Link>
              </div>

              {/* Visual Product Categories Grid */}
              <div>
                <div className="flex items-center justify-between px-1 mb-2.5">
                  <span className="text-xs font-black text-slate-800">دسته‌بندی‌های فروشگاه</span>
                  <Link
                    to="/shop"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[11px] font-bold text-secondary hover:underline"
                  >
                    مشاهده همه
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'یخچال و فریزر', slug: 'refrigerator', icon: Snowflake, color: 'text-sky-600 bg-sky-50' },
                    { name: 'ماشین لباسشویی', slug: 'washer', icon: WashingMachine, color: 'text-teal-600 bg-teal-50' },
                    { name: 'ماشین ظرفشویی', slug: 'dishwasher', icon: Sparkles, color: 'text-indigo-600 bg-indigo-50' },
                    { name: 'تلویزیون و صوت', slug: 'tv', icon: Tv, color: 'text-purple-600 bg-purple-50' },
                    { name: 'تهویه و کولر گازی', slug: 'air-conditioner', icon: Wind, color: 'text-cyan-600 bg-cyan-50' },
                    { name: 'لوازم کوچک', slug: 'small-appliance', icon: Coffee, color: 'text-amber-600 bg-amber-50' },
                  ].map((cat) => {
                    const CatIcon = cat.icon;
                    return (
                      <Link
                        key={cat.slug}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="bg-white rounded-2xl p-2.5 border border-slate-200/80 hover:border-secondary flex items-center gap-2.5 transition-all"
                      >
                        <div className={`w-8 h-8 rounded-xl ${cat.color} flex items-center justify-center shrink-0`}>
                          <CatIcon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 truncate">{cat.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Main Navigation Links with Icons */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-2 space-y-0.5">
                <div className="px-2.5 py-1.5 text-[11px] font-black text-slate-400">
                  دسترسی سریع به بخش‌ها
                </div>
                {[
                  { name: 'صفحه اصلی فروشگاه', path: '/', icon: HomeIcon, badge: null },
                  { name: 'کاتالوگ کامل محصولات', path: '/shop', icon: Store, badge: 'جدید' },
                  { name: 'پیگیری آنی سفارش و مرسوله', path: '/track', icon: PackageSearch, badge: null },
                  { name: 'راهنمای خرید لوازم خانگی', path: '/guides', icon: Award, badge: null },
                  { name: 'مجله تخصصی نودهی', path: '/blog', icon: BookOpen, badge: null },
                  { name: 'سوالات متداول (FAQ)', path: '/faq', icon: HelpCircle, badge: null },
                  { name: 'شرایط گارانتی و خدمات پس از فروش', path: '/legal/warranty', icon: ShieldCheck, badge: null },
                  { name: 'قوانین و مقررات خرید', path: '/legal/terms', icon: CheckCircle2, badge: null },
                  { name: 'تماس با پشتیبانی', path: '/contact', icon: Headphones, badge: null },
                ].map((item) => {
                  const ItemIcon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                        isActive
                          ? 'bg-primary text-white shadow-xs'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <ItemIcon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-secondary-light' : 'text-slate-400'
                          }`}
                        />
                        <span>{item.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.badge && (
                          <span className="bg-secondary/15 text-secondary-dark text-[10px] font-black px-2 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                        <ChevronLeft
                          className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-300'}`}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Sticky Support Footer inside Drawer */}
            <div className="p-4 bg-white border-t border-slate-200/80 shrink-0">
              <a
                href={`tel:${supportPhone.replace(/[^0-9+]/g, '')}`}
                className="w-full bg-slate-900 hover:bg-primary text-white rounded-2xl p-3 flex items-center justify-between transition-colors shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-secondary/20 text-secondary-light flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold text-slate-300 block">
                      مشاوره رایگان و تلفنی خرید
                    </span>
                    <span className="text-xs font-black text-amber-300 tabular-nums" dir="ltr">
                      {supportPhone}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] font-bold bg-white/10 px-2.5 py-1 rounded-lg">
                  تماس مستقیم
                </span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={closeCartDrawer}
          />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 flex flex-col justify-between">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className="text-base font-black text-slate-800">سبد خرید شما</h2>
                <span className="text-xs font-bold text-slate-500 tabular-nums">({cartCount} کالا)</span>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-secondary" />
                  {freeShippingProgress >= 100
                    ? 'ارسال این سفارش کاملاً رایگان است!'
                    : `${formatPrice(remainingForFreeShipping)} تومان تا ارسال رایگان`}
                </span>
                <span className="text-secondary tabular-nums">{freeShippingProgress}٪</span>
              </div>
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-secondary transition-all duration-300"
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5 divide-y divide-slate-100">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-700 mb-1">سبد خرید شما خالی است</p>
                  <p className="text-xs text-slate-500 mb-5">
                    محصولات مورد نظر خود را به سبد خرید اضافه کنید.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeCartDrawer}
                    className="inline-flex items-center gap-2 bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl"
                  >
                    مشاهده فروشگاه
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item.id}-${item.color || ''}`} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeCartDrawer}
                      className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-100 p-2 shrink-0 flex items-center justify-center"
                    >
                      <img
                        src={item.thumbnail || '/images/products/refrigerator.svg'}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCartDrawer}
                        className="text-xs font-bold text-slate-800 hover:text-primary line-clamp-2 leading-relaxed"
                      >
                        {item.name}
                      </Link>
                      {item.color && (
                        <div className="text-[11px] text-slate-500 mt-0.5">رنگ: {item.color}</div>
                      )}
                      <div className="text-xs font-black text-primary mt-1.5 tabular-nums">
                        {formatPrice(item.price * item.quantity)} تومان
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-slate-600 hover:text-primary"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 text-slate-600 hover:text-primary"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                          title="حذف از سبد"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Totals & Checkout */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>جمع جزء ({cartCount} کالا)</span>
                  <span className="font-bold tabular-nums">{formatPrice(subtotal)} تومان</span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>هزینه ارسال</span>
                  <span className="font-bold text-emerald-600 tabular-nums">
                    {shippingCost === 0 ? 'رایگان' : `${formatPrice(shippingCost)} تومان`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-200">
                  <span>مبلغ قابل پرداخت</span>
                  <span className="text-primary text-base tabular-nums">{formatPrice(total)} تومان</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <Link
                    to="/cart"
                    onClick={closeCartDrawer}
                    className="py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs text-center transition-colors"
                  >
                    مشاهده سبد خرید
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeCartDrawer}
                    className="py-3 rounded-xl bg-accent hover:bg-accent-dark text-white font-black text-xs text-center shadow-md transition-colors"
                  >
                    تکمیل سفارش
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setQuickViewProduct(null)}
          />
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 left-4 p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div className="aspect-square bg-slate-50 rounded-2xl p-6 flex items-center justify-center border border-slate-100">
                <img
                  src={quickViewProduct.thumbnail || '/images/products/refrigerator.svg'}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-medium mb-1.5">
                  {quickViewProduct.brand?.name_fa || 'کالای اصلی'} · کد {quickViewProduct.sku}
                </div>
                <h3 className="text-lg font-black text-slate-900 leading-snug mb-2">
                  {quickViewProduct.name}
                </h3>
                <div className="flex items-center gap-2 text-xs text-amber-600 font-bold mb-3 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{quickViewProduct.rating_cache || 4.8}</span>
                  <span className="text-slate-400">
                    ({quickViewProduct.reviews_count_cache || 12} دیدگاه خریداران)
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {quickViewProduct.short_description}
                </p>

                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-4">
                  {quickViewProduct.compare_price > quickViewProduct.price && (
                    <div className="text-xs text-slate-400 line-through tabular-nums">
                      {formatPrice(quickViewProduct.compare_price)} تومان
                    </div>
                  )}
                  <div className="text-xl font-black text-primary tabular-nums">
                    {formatPrice(quickViewProduct.price)}{' '}
                    <span className="text-xs font-normal text-slate-500">تومان</span>
                  </div>
                  {quickViewProduct.has_installment && (
                    <div className="text-[11px] text-secondary-dark font-bold mt-1.5 tabular-nums">
                      امکان خرید اقساطی: ماهیانه{' '}
                      {formatPrice(calculateInstallmentPlan(quickViewProduct.price, 12, 30).monthlyPayment)}{' '}
                      تومان (۱۲ ماهه)
                    </div>
                  )}
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewProduct, 1, undefined, true);
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 bg-accent hover:bg-accent-dark text-white font-black py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    افزودن به سبد خرید
                  </button>
                  <Link
                    to={`/product/${quickViewProduct.slug}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs"
                  >
                    جزئیات کامل
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Comparison Modal */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setCompareModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-2xl z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-black text-slate-900">مقایسه تخصصی محصولات</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  مشخصات فنی، گارانتی و قیمت کالاهای انتخابی را کنار هم بررسی کنید
                </p>
              </div>
              <div className="flex items-center gap-2">
                {compareList.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-xl"
                  >
                    پاک کردن لیست
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(false)}
                  className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {compareList.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                هیچ محصولی برای مقایسه انتخاب نشده است.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[640px]">
                  <thead>
                    <tr>
                      <th className="p-3 text-xs font-bold text-slate-400 w-36 align-top">ویژگی</th>
                      {compareList.map((item) => (
                        <th key={item.id} className="p-3 border-r border-slate-100 align-top w-56">
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => toggleCompare(item)}
                              className="absolute top-0 left-0 text-slate-400 hover:text-rose-500 p-1"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <img
                              src={item.thumbnail || '/images/products/refrigerator.svg'}
                              alt={item.name}
                              className="w-24 h-24 object-contain mx-auto mb-3"
                            />
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={() => setCompareModalOpen(false)}
                              className="text-xs font-bold text-slate-800 hover:text-primary line-clamp-2 block"
                            >
                              {item.name}
                            </Link>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    <tr>
                      <td className="p-3 font-bold text-slate-500">قیمت نقدی</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100 font-black text-primary tabular-nums">
                          {formatPrice(item.price)} تومان
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">برند سازنده</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100 text-slate-700 font-bold">
                          {item.brand?.name_fa || 'اصلی'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">رده مصرف انرژی</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100 font-bold text-emerald-700">
                          {item.energy_rating || 'A++'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">فناوری اینورتر</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100">
                          {item.is_inverter ? (
                            <span className="text-emerald-600 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> دارد
                            </span>
                          ) : (
                            <span className="text-slate-400">معمولی</span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">شرایط اقساطی</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100">
                          {item.has_installment ? 'دارد (تا ۲۴ ماه)' : 'ندارد'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">گارانتی</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100 text-slate-600">
                          {item.warranty || '۲۴ ماه گارانتی معتبر'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-500">خرید آنلاین</td>
                      {compareList.map((item) => (
                        <td key={item.id} className="p-3 border-r border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(item, 1, undefined, true);
                              setCompareModalOpen(false);
                            }}
                            className="w-full bg-primary hover:bg-secondary text-white font-bold py-2 rounded-xl transition-colors"
                          >
                            افزودن به سبد
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Trust Features Strip */}
      <section className="bg-white border-t border-slate-200/80 py-6 sm:py-8 mt-10 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { icon: ShieldCheck, color: 'bg-secondary/10 text-secondary' },
            { icon: Truck, color: 'bg-primary/10 text-primary' },
            { icon: CreditCard, color: 'bg-accent/10 text-accent' },
            { icon: Headphones, color: 'bg-amber-500/10 text-amber-600' },
          ].map((cfg, idx) => {
            const Icon = cfg.icon;
            const item = trustItems[idx] || { title: 'خدمات ویژه', subtitle: 'گارانتی معتبر شرکتی' };
            return (
              <div key={idx} className="flex items-center gap-3 p-2.5 sm:p-0 rounded-2xl bg-slate-50/70 sm:bg-transparent">
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${cfg.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs sm:text-sm text-slate-800 truncate">{item.title}</h4>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-slate-300 pt-10 sm:pt-12 pb-24 lg:pb-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3 mb-4">
                {footerLogoUrl || logoUrl ? (
                  <img
                    src={footerLogoUrl || logoUrl}
                    alt={brandName}
                    className="w-10 h-10 rounded-xl bg-white p-1 object-contain"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-white font-black text-lg">
                    {brandName.charAt(0) || 'ن'}
                  </div>
                )}
                <span className="text-lg font-black text-white">
                  {storeName || `فروشگاه لوازم خانگی ${brandName}`}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-300/90 mb-4">{footerDescription}</p>
              <div className="text-xs space-y-2 text-slate-200">
                <div className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-secondary-light shrink-0" />
                  <span>تلفن پشتیبانی: {supportPhone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-secondary-light shrink-0" />
                  <span>{address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-secondary-light shrink-0" />
                  <span>{workingHours}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-4">دسته‌بندی‌های محبوب</h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link to="/shop?category=refrigerator" className="hover:text-white transition-colors">
                    یخچال و فریزر ساید بای ساید
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=washer" className="hover:text-white transition-colors">
                    ماشین لباسشویی هوشمند
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=dishwasher" className="hover:text-white transition-colors">
                    ماشین ظرفشویی
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=tv" className="hover:text-white transition-colors">
                    تلویزیون و سیستم صوتی
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=air-conditioner" className="hover:text-white transition-colors">
                    کولر گازی و تهویه مطبوع
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=small-appliance" className="hover:text-white transition-colors">
                    لوازم کوچک آشپزخانه
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-4">خدمات مشتریان و راهنما</h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link to="/guides" className="hover:text-white transition-colors">
                    راهنمای خرید لوازم خانگی
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="hover:text-white transition-colors">
                    سوالات متداول (FAQ)
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    تماس با ما و مشاوره تخصصی
                  </Link>
                </li>
                <li>
                  <Link to="/legal/warranty" className="hover:text-white transition-colors">
                    شرایط گارانتی و خدمات پس از فروش
                  </Link>
                </li>
                <li>
                  <Link to="/legal/terms" className="hover:text-white transition-colors">
                    قوانین و مقررات خرید
                  </Link>
                </li>
                <li>
                  <Link to="/loyalty" className="hover:text-white transition-colors">
                    شرایط خرید اقساطی و باشگاه مشتریان
                  </Link>
                </li>
                <li>
                  <Link to="/track" className="hover:text-white transition-colors">
                    پیگیری وضعیت سفارش
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold text-sm mb-4">مجوزها و دسترسی سریع</h4>
              <p className="text-xs text-slate-300/80 leading-relaxed mb-4">
                دارای نماد اعتماد الکترونیکی (اینماد)، مجوز رسمی اتحادیه کشوری کسب‌وکارهای مجازی و ضمانت ۷ روزه بازگشت کالا.
              </p>
              <div className="flex gap-3 mb-4">
                <Link
                  to="/about"
                  className="w-20 h-20 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 flex flex-col items-center justify-center p-2 text-center transition-colors"
                >
                  <ShieldCheck className="w-7 h-7 text-secondary-light mb-1" />
                  <span className="text-[10px] font-bold text-white">نماد اعتماد</span>
                </Link>
                <Link
                  to="/legal/warranty"
                  className="w-20 h-20 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 flex flex-col items-center justify-center p-2 text-center transition-colors"
                >
                  <CheckCircle2 className="w-7 h-7 text-amber-400 mb-1" />
                  <span className="text-[10px] font-bold text-white">ضمانت اصالت</span>
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-400">
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-white">
                  نقشه سایت (Sitemap)
                </a>
                <span>·</span>
                <Link to="/legal/terms" className="hover:text-white">
                  قوانین خرید
                </Link>
                <span>·</span>
                <Link to="/legal/warranty" className="hover:text-white">
                  گارانتی
                </Link>
                <span>·</span>
                <Link to="/contact" className="hover:text-white">
                  تماس با ما
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-right text-xs text-slate-400">
            <p>{copyrightText || `© تمامی حقوق برای ${storeName} محفوظ است.`}</p>
            <p className="tabular-nums">پشتیبانی فروش و مشاوره: {mobilePhone}</p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="نوار ابزار پایین موبایل"
        className="lg:hidden fixed bottom-0 right-0 left-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_20px_rgba(15,42,67,0.06)] px-2 py-1.5"
      >
        <div className="grid grid-cols-5 items-center max-w-md mx-auto">
          <Link
            to="/"
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-colors ${
              location.pathname === '/' ? 'text-primary font-black' : 'text-slate-500'
            }`}
          >
            <HomeIcon className={`w-5 h-5 mb-0.5 ${location.pathname === '/' ? 'text-secondary' : ''}`} />
            <span>خانه</span>
          </Link>

          <Link
            to="/shop"
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-colors ${
              location.pathname.startsWith('/shop') ? 'text-primary font-black' : 'text-slate-500'
            }`}
          >
            <Store className={`w-5 h-5 mb-0.5 ${location.pathname.startsWith('/shop') ? 'text-secondary' : ''}`} />
            <span>فروشگاه</span>
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            className="flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold text-slate-600 relative"
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5 mb-0.5 text-accent" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-accent text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </div>
            <span>سبد خرید</span>
          </button>

          <Link
            to="/loyalty"
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-colors ${
              location.pathname === '/loyalty' ? 'text-primary font-black' : 'text-slate-500'
            }`}
          >
            <CreditCard className={`w-5 h-5 mb-0.5 ${location.pathname === '/loyalty' ? 'text-secondary' : ''}`} />
            <span>اقساطی</span>
          </Link>

          <Link
            to={isAdmin ? '/admin' : user ? '/account' : '/login'}
            className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition-colors ${
              location.pathname.startsWith('/account') || location.pathname === '/login' || location.pathname.startsWith('/admin')
                ? 'text-primary font-black'
                : 'text-slate-500'
            }`}
          >
            {isAdmin ? (
              <Sliders className="w-5 h-5 mb-0.5 text-secondary" />
            ) : (
              <User className="w-5 h-5 mb-0.5" />
            )}
            <span>{isAdmin ? 'مدیریت' : user ? 'حساب من' : 'ورود'}</span>
          </Link>
        </div>
      </nav>
    </div>
  );
};
