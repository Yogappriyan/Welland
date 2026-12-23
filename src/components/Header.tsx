import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Search, ShoppingBag, User, ChevronDown } from 'lucide-react';
import { BrandMark, WellandMonogram } from './BrandMark';
import { useStore } from '../context/StoreContext';

const DRAWER_LINKS = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Categories', to: '/categories' },
  { label: 'Rooms', to: '/room/living' },
  { label: 'Doors', to: '/category/doors' },
  { label: 'Custom Furniture', to: '/custom' },
  { label: '3D Showroom', to: '/showroom' },
];

export const Header: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const {
    user,
    staffRole,
    cartCount,
    wishlist,
    categories,
    setCartOpen,
    setSearchOpen,
    setBuyNowItem,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const isHomeHero = pathname === '/';
  const isTransparent = isHomeHero && !scrolled && !shopMenuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setShopMenuOpen(false);
  }, [pathname]);

  // Body scroll lock, Escape handler, focus move/restore
  useEffect(() => {
    if (menuOpen) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 60);

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMenuOpen(false);
        } else if (e.key === 'Tab' && drawerRef.current) {
          const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = prevOverflow;
        openBtnRef.current?.focus();
      };
    }
  }, [menuOpen]);

  const textTone = isTransparent ? 'text-white' : 'text-[#1A1A1A]';
  const mutedHover = isTransparent ? 'hover:text-[#E8B48A]' : 'hover:text-[#774424]';
  const lineColor = isTransparent ? 'bg-white' : 'bg-[#1A1A1A]';

  // Keep showroom page uncluttered with its own exit bar
  if (pathname === '/showroom') return null;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-16 md:h-20 transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#150B04]/60 to-transparent border-b border-transparent'
            : 'bg-white/95 backdrop-blur-md border-b border-[#E8E4DF]'
        }`}
        onMouseLeave={() => setShopMenuOpen(false)}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4">
          {/* Left: mobile menu toggle + brand mark */}
          <div className="flex items-center gap-3">
            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="group lg:hidden flex flex-col items-center justify-center w-10 h-10 -ml-2 gap-[5px] rounded-full focus-visible:outline-2 focus-visible:outline-[#C06B35]"
            >
              <span className={`w-6 h-[1.5px] rounded-full transition-all duration-300 group-hover:w-5 ${lineColor}`} />
              <span className={`w-6 h-[1.5px] rounded-full transition-all duration-300 group-hover:w-5 ${lineColor}`} />
            </button>

            <Link to="/" className="focus-visible:outline-2 focus-visible:outline-[#C06B35] rounded-sm">
              <BrandMark tone={isTransparent ? 'light' : 'dark'} />
            </Link>
          </div>

          {/* Center: Desktop primary nav (single-line) */}
          <nav className={`hidden lg:flex items-center gap-7 text-[14px] font-medium ${textTone}`} aria-label="Primary">
            <div
              className="relative"
              onMouseEnter={() => setShopMenuOpen(true)}
            >
              <button
                type="button"
                onClick={() => setShopMenuOpen((v) => !v)}
                aria-expanded={shopMenuOpen}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors ${mutedHover}`}
              >
                Shop
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${shopMenuOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            <Link to="/room/living" className={`whitespace-nowrap shrink-0 py-2 transition-colors ${mutedHover}`}>
              Rooms
            </Link>
            <Link to="/category/doors" className={`whitespace-nowrap shrink-0 py-2 transition-colors ${mutedHover}`}>
              Doors
            </Link>
            <Link to="/custom" className={`whitespace-nowrap shrink-0 py-2 transition-colors ${mutedHover}`}>
              Custom Furniture
            </Link>
            <Link to="/showroom" className={`whitespace-nowrap shrink-0 py-2 transition-colors ${mutedHover}`}>
              3D Showroom
            </Link>
          </nav>

          {/* Right: search, account, wishlist, cart, desktop architectural menu trigger */}
          <div className={`flex items-center gap-1 sm:gap-2 shrink-0 ${textTone}`}>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search furniture"
              className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${mutedHover} focus-visible:outline-2 focus-visible:outline-[#C06B35]`}
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </button>

            <Link
              to={user ? '/account' : '/login'}
              aria-label={user ? 'Account' : 'Sign in'}
              className={`hidden sm:inline-flex items-center gap-2 h-10 px-2.5 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${mutedHover}`}
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Customer avatar'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover border border-current/20"
                />
              ) : (
                <User className="w-[18px] h-[18px]" strokeWidth={1.75} />
              )}
              <span className="hidden xl:inline">{user ? (user.displayName?.split(' ')[0] || 'Account') : 'Sign in'}</span>
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist (${wishlist.length})`}
              className={`hidden sm:flex relative w-10 h-10 items-center justify-center rounded-full transition-colors ${mutedHover}`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C06B35] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => {
                setBuyNowItem(null);
                setCartOpen(true);
              }}
              aria-label={`Cart (${cartCount})`}
              className={`relative w-10 h-10 flex items-center justify-center rounded-full transition-colors ${mutedHover} focus-visible:outline-2 focus-visible:outline-[#C06B35]`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E8B48A] text-[#150B04] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Architectural two-line menu button on desktop as well */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="group hidden lg:flex flex-col items-center justify-center w-10 h-10 gap-[5px] rounded-full ml-1 focus-visible:outline-2 focus-visible:outline-[#C06B35]"
            >
              <span className={`w-6 h-[1.5px] rounded-full transition-all duration-300 group-hover:w-5 ${lineColor}`} />
              <span className={`w-6 h-[1.5px] rounded-full transition-all duration-300 group-hover:w-5 ${lineColor}`} />
            </button>
          </div>
        </div>

        {/* Illustrated Shop Mega Menu (Desktop) */}
        <div
          className={`hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#E8E4DF] shadow-[0_24px_50px_rgba(21,11,4,0.12)] transition-all duration-300 ease-arch ${
            shopMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
          aria-hidden={!shopMenuOpen}
        >
          <div className="max-w-[1440px] mx-auto px-10 py-8 grid grid-cols-12 gap-8">
            <div className="col-span-5 grid grid-cols-3 gap-4">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.id}
                  to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`}
                  onClick={() => setShopMenuOpen(false)}
                  className="group block"
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#F7F5F2] mb-2">
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 ease-arch group-hover:scale-105"
                    />
                  </div>
                  <span className="text-[13px] font-medium text-[#1A1A1A] group-hover:text-[#774424] transition-colors">
                    {cat.shortLabel}
                  </span>
                </Link>
              ))}
            </div>

            <div className="col-span-5 border-l border-[#E8E4DF] pl-8">
              <p className="text-[12px] font-medium text-[#5C5550] mb-4">All categories</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={cat.isCustomOnly ? '/custom' : `/category/${cat.slug}`}
                    onClick={() => setShopMenuOpen(false)}
                    className="text-[13px] text-[#1A1A1A] hover:text-[#774424] transition-colors py-0.5 truncate"
                  >
                    {cat.code} · {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="col-span-2 border-l border-[#E8E4DF] pl-6 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-[12px] font-medium text-[#5C5550]">Tools &amp; visits</p>
                <Link to="/categories" onClick={() => setShopMenuOpen(false)} className="block text-[13px] font-medium text-[#1A1A1A] hover:underline underline-offset-4">
                  Full category index
                </Link>
                <Link to="/compare" onClick={() => setShopMenuOpen(false)} className="block text-[13px] font-medium text-[#1A1A1A] hover:underline underline-offset-4">
                  Compare pieces
                </Link>
                <Link to="/measurements" onClick={() => setShopMenuOpen(false)} className="block text-[13px] font-medium text-[#1A1A1A] hover:underline underline-offset-4">
                  Book a measurement
                </Link>
                <Link to="/showroom" onClick={() => setShopMenuOpen(false)} className="block text-[13px] font-medium text-[#774424] hover:underline underline-offset-4">
                  Walk through in 3D
                </Link>
              </div>
              <Link
                to="/shop"
                onClick={() => setShopMenuOpen(false)}
                className="text-[13px] font-semibold underline underline-offset-4 decoration-neutral-400 hover:decoration-neutral-900 transition-colors"
              >
                Browse all {categories.length - 1} departments
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Architectural Backdrop Overlay (fade + blur, 500ms cubic-bezier(0.16,1,0.3,1)) */}
      <div
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-up full-screen on mobile / slide-from-right drawer on desktop */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed inset-0 sm:inset-auto sm:top-0 sm:right-0 sm:h-full sm:w-full sm:max-w-sm bg-white z-[70] flex flex-col justify-between p-6 sm:p-8 overflow-y-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          menuOpen
            ? 'opacity-100 translate-y-0 sm:translate-x-0 pointer-events-auto'
            : 'opacity-0 translate-y-full sm:translate-y-0 sm:translate-x-full pointer-events-none'
        }`}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[#E8E4DF]">
            <Link to="/" onClick={() => setMenuOpen(false)} className="inline-flex items-center gap-2.5">
              <WellandMonogram tone="dark" size={26} />
              <span className="font-display font-extrabold tracking-[0.14em] text-[15px] text-[#1A1A1A]">
                WELLAND
              </span>
            </Link>

            {/* Two lines morphing into X */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="relative w-10 h-10 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#C06B35]"
            >
              <span
                className={`absolute w-5 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen ? 'rotate-45 translate-y-0' : 'rotate-0 -translate-y-[3px]'
                }`}
              />
              <span
                className={`absolute w-5 h-[1.5px] bg-neutral-900 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen ? '-rotate-45 translate-y-0' : 'rotate-0 translate-y-[3px]'
                }`}
              />
            </button>
          </div>

          <nav className="pt-8 flex flex-col" aria-label="Menu navigation">
            {DRAWER_LINKS.map((link, i) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                style={{ transitionDelay: menuOpen ? `${150 + i * 60}ms` : '0ms' }}
                className={`text-3xl font-medium text-neutral-900 py-2.5 hover:text-neutral-500 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  menuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Secondary Account / Utility Links */}
          <div
            style={{ transitionDelay: menuOpen ? '380ms' : '0ms' }}
            className={`pt-8 mt-8 border-t border-[#E8E4DF] grid grid-cols-2 gap-3 text-[14px] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <Link to={user ? '/account' : '/login'} onClick={() => setMenuOpen(false)} className="text-[#1A1A1A] hover:text-[#774424] py-1">
              {user ? 'My Account' : 'Sign in'}
            </Link>
            <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="text-[#1A1A1A] hover:text-[#774424] py-1">
              Wishlist ({wishlist.length})
            </Link>
            <Link to="/compare" onClick={() => setMenuOpen(false)} className="text-[#1A1A1A] hover:text-[#774424] py-1">
              Compare
            </Link>
            <Link to="/measurements" onClick={() => setMenuOpen(false)} className="text-[#1A1A1A] hover:text-[#774424] py-1">
              Measurements
            </Link>
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="text-[#5C5550] hover:text-[#1A1A1A] py-1">
              {staffRole ? 'Store Admin' : 'Staff Portal'}
            </Link>
          </div>
        </div>

        <div
          style={{ transitionDelay: menuOpen ? '400ms' : '0ms' }}
          className={`pt-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/measurements');
            }}
            className="w-full text-sm font-medium text-white bg-neutral-900 rounded-full px-6 py-3.5 hover:bg-neutral-800 transition-colors"
          >
            Book a measurement
          </button>
        </div>
      </div>
    </>
  );
};
