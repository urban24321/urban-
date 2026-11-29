import React, { useState } from 'react';
import {
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { LANGUAGE_OPTIONS } from '../i18n/translations.ts';
import type { CurrencyCode, LanguageCode } from '../types.ts';

export const Header: React.FC = () => {
  const {
    route,
    navigate,
    currency,
    setCurrency,
    language,
    setLanguage,
    t,
    totalRequestCount,
    wishlist,
    setIsRequestDrawerOpen,
    setIsWishlistDrawerOpen,
    setIsSearchOpen,
    setIsTrackModalOpen,
    setIsChatOpen,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: t('home'), path: '/' },
    { label: t('createYourOwn'), path: '/create-your-own' },
    { label: t('groupOrders'), path: '/collections/group-trips' },
    { label: t('about'), path: '/about' },
    { label: t('contact'), path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return route === '/';
    return route.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_1px_0_rgba(0,0,0,0.06)]">
      {/* Slim Black Announcement Bar matching Reference */}
      <div className="bg-black text-white text-xs">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-8 flex items-center justify-end gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setIsTrackModalOpen(true)}
            className="hover:text-[#F7C4CE] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('trackOrder')}
          </button>
          <span className="text-neutral-600" aria-hidden="true">|</span>
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="hover:text-[#F7C4CE] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t('help')}
          </button>
          <span className="text-neutral-600" aria-hidden="true">|</span>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <Globe className="w-3.5 h-3.5 text-neutral-300 shrink-0" />
            <span className="sr-only">{t('languageLabel')}</span>
            <select
              aria-label={t('languageLabel')}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="bg-black text-white text-xs font-medium focus:outline-none cursor-pointer max-w-[130px]"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-neutral-950 text-white">
                  {lang.code} · {lang.nativeName}
                </option>
              ))}
            </select>
          </label>
          <span className="text-neutral-600" aria-hidden="true">|</span>
          <label className="flex items-center cursor-pointer">
            <span className="sr-only">{t('currencyLabel')}</span>
            <select
              aria-label={t('currencyLabel')}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-black text-white text-xs font-medium focus:outline-none cursor-pointer font-mono-num"
            >
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
              <option value="GBP">GBP £</option>
            </select>
          </label>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Urban Wuaze Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 -ml-2 text-neutral-900 hover:bg-neutral-100 rounded-lg"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-neutral-950 text-white group-hover:bg-neutral-800 transition-colors">
                <svg viewBox="0 0 36 24" className="w-6 h-4" fill="none" aria-hidden="true">
                  <path
                    d="M5 4.5 L2.5 14.5 C1.7 17.8 4 20 7.2 20 C10.4 20 12.6 17.8 13.5 14.5 L16 4.5 M13.5 14.5 L12.3 19.8 L19.2 5 L20.4 19.8 L27.3 5 L28.5 19.8 L34.5 4.5"
                    stroke="currentColor"
                    strokeWidth="3.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[19px] font-bold tracking-tight text-neutral-950">
                Urban Wuaze
              </span>
            </button>
          </div>

          {/* Center: Single-line Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 xl:gap-8 text-[14px] font-medium text-neutral-700">
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-neutral-950 font-semibold'
                      : 'text-neutral-600 hover:text-neutral-950'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-neutral-950 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Search, Account/Admin, Wishlist, Request List */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
              aria-label={t('searchCatalog')}
              title={t('searchCatalog')}
            >
              <Search className="w-[19px] h-[19px] stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/admin')}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                route === '/admin'
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-800 hover:bg-neutral-100'
              }`}
              aria-label={t('adminPortal')}
              title={t('adminPortal')}
            >
              <User className="w-[19px] h-[19px] stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistDrawerOpen(true)}
              className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
              aria-label={t('wishlist')}
              title={t('wishlist')}
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.75]" />
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsRequestDrawerOpen(true)}
              className="relative p-2 text-neutral-800 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer"
              aria-label={t('myRequestList')}
              title={t('myRequestList')}
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.75]" />
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {totalRequestCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => {
                navigate(item.path);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(item.path)
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-neutral-100 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                navigate('/collections/men');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-neutral-100 text-neutral-800 text-left"
            >
              {t('mensCollection')}
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('/collections/women');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#FDE8ED] text-neutral-900 text-left"
            >
              {t('womensCollection')}
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('/collections/accessories');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-neutral-100 text-neutral-800 text-left"
            >
              {t('accessories')}
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('/admin');
                setMobileMenuOpen(false);
              }}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-neutral-100 text-neutral-800 text-left"
            >
              {t('adminPortal')}
            </button>
          </div>
          <div className="pt-3 border-t border-neutral-100 flex items-center gap-2">
            <select
              aria-label={t('languageLabel')}
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-neutral-800"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} ({lang.code})
                </option>
              ))}
            </select>
            <select
              aria-label={t('currencyLabel')}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="px-3 py-2 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-neutral-800 font-mono-num"
            >
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
              <option value="GBP">GBP £</option>
            </select>
          </div>
        </div>
      )}
    </header>
  );
};
