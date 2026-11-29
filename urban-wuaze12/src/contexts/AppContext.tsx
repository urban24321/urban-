import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type TranslationKeys,
} from '../i18n/translations.ts';
import type {
  Category,
  CurrencyCode,
  LanguageCode,
  Product,
  RequestItem,
} from '../types.ts';

const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
};

const VALID_LANGUAGES = new Set<LanguageCode>(LANGUAGE_OPTIONS.map((l) => l.code));

interface AppContextValue {
  route: string;
  navigate: (path: string) => void;
  categories: Category[];
  products: Product[];
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (usd: number) => string;
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  t: (key: keyof TranslationKeys) => string;
  requestList: RequestItem[];
  addToRequestList: (item: Omit<RequestItem, 'id'>) => void;
  updateRequestItem: (id: string, patch: Partial<RequestItem>) => void;
  removeFromRequestList: (id: string) => void;
  clearRequestList: () => void;
  totalRequestCount: number;
  wishlist: string[];
  toggleWishlist: (slug: string) => void;
  isWishlisted: (slug: string) => boolean;
  isRequestDrawerOpen: boolean;
  setIsRequestDrawerOpen: (open: boolean) => void;
  isRequestFormOpen: boolean;
  setIsRequestFormOpen: (open: boolean) => void;
  isWishlistDrawerOpen: boolean;
  setIsWishlistDrawerOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isTrackModalOpen: boolean;
  setIsTrackModalOpen: (open: boolean) => void;
  isEmailModalOpen: boolean;
  openEmailModal: (subject?: string) => void;
  closeEmailModal: () => void;
  emailSubjectPrefill: string;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const REQUEST_STORAGE_KEY = 'urban_wuaze_request_list_v1';
const WISHLIST_STORAGE_KEY = 'urban_wuaze_wishlist_v1';
const LANGUAGE_STORAGE_KEY = 'urban_wuaze_language_v1';
const CURRENCY_STORAGE_KEY = 'urban_wuaze_currency_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY) as CurrencyCode | null;
      if (saved === 'USD' || saved === 'EUR' || saved === 'GBP') return saved;
    } catch {
      // ignore storage error
    }
    return 'USD';
  });

  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY) as LanguageCode | null;
      if (saved && VALID_LANGUAGES.has(saved)) return saved;
    } catch {
      // ignore storage error
    }
    return 'EN';
  });

  const [requestList, setRequestList] = useState<RequestItem[]>(() => {
    try {
      const raw = localStorage.getItem(REQUEST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as RequestItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [isRequestDrawerOpen, setIsRequestDrawerOpen] = useState(false);
  const [isRequestFormOpen, setIsRequestFormOpen] = useState(false);
  const [isWishlistDrawerOpen, setIsWishlistDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailSubjectPrefill, setEmailSubjectPrefill] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // ignore storage failure
    }
    const opt = LANGUAGE_OPTIONS.find((l) => l.code === language);
    if (opt) {
      document.documentElement.lang = opt.locale.split('-')[0];
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // ignore storage failure
    }
  }, [currency]);

  const navigate = useCallback((path: string) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== cleanPath) {
      window.history.pushState({}, '', cleanPath);
    }
    setRoute(cleanPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error('Failed to load catalog');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
    } catch (err) {
      console.error('Catalog load error:', err);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(REQUEST_STORAGE_KEY, JSON.stringify(requestList));
    } catch {
      // ignore storage failure
    }
  }, [requestList]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore storage failure
    }
  }, [wishlist]);

  const formatPrice = useCallback(
    (usd: number) => {
      const cfg = CURRENCY_CONFIG[currency];
      const locale = LANGUAGE_OPTIONS.find((l) => l.code === language)?.locale || 'en-US';
      const converted = usd * cfg.rate;
      try {
        return new Intl.NumberFormat(locale, {
          style: 'currency',
          currency,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(converted);
      } catch {
        return `${cfg.symbol}${converted.toFixed(2)}`;
      }
    },
    [currency, language]
  );

  const t = useCallback(
    (key: keyof TranslationKeys) => {
      return TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.EN[key] ?? String(key);
    },
    [language]
  );

  const addToRequestList = useCallback(
    (item: Omit<RequestItem, 'id'>) => {
      setRequestList((prev) => {
        if (!item.isCustom) {
          const existingIndex = prev.findIndex(
            (x) =>
              !x.isCustom &&
              x.productSlug === item.productSlug &&
              x.colorName === item.colorName &&
              x.size === item.size
          );
          if (existingIndex >= 0) {
            const copy = [...prev];
            copy[existingIndex] = {
              ...copy[existingIndex],
              quantity: copy[existingIndex].quantity + item.quantity,
            };
            return copy;
          }
        }
        return [
          ...prev,
          {
            ...item,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          },
        ];
      });
      const prefix = t('toastAddedPrefix');
      const suffix = t('toastAddedSuffix');
      showToast(suffix ? `${prefix} "${item.productName}" ${suffix}` : `${prefix} "${item.productName}"`);
    },
    [showToast, t]
  );

  const updateRequestItem = useCallback((id: string, patch: Partial<RequestItem>) => {
    setRequestList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  const removeFromRequestList = useCallback((id: string) => {
    setRequestList((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearRequestList = useCallback(() => {
    setRequestList([]);
  }, []);

  const totalRequestCount = useMemo(
    () => requestList.reduce((acc, item) => acc + item.quantity, 0),
    [requestList]
  );

  const toggleWishlist = useCallback(
    (slug: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(slug);
        if (exists) {
          showToast(t('toastRemovedWishlist'));
          return prev.filter((s) => s !== slug);
        }
        showToast(t('toastSavedWishlist'));
        return [...prev, slug];
      });
    },
    [showToast, t]
  );

  const isWishlisted = useCallback((slug: string) => wishlist.includes(slug), [wishlist]);

  const openEmailModal = useCallback((subject = '') => {
    setEmailSubjectPrefill(subject);
    setIsEmailModalOpen(true);
  }, []);

  const closeEmailModal = useCallback(() => {
    setIsEmailModalOpen(false);
    setEmailSubjectPrefill('');
  }, []);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        categories,
        products,
        catalogLoading,
        refreshCatalog,
        currency,
        setCurrency,
        formatPrice,
        language,
        setLanguage,
        t,
        requestList,
        addToRequestList,
        updateRequestItem,
        removeFromRequestList,
        clearRequestList,
        totalRequestCount,
        wishlist,
        toggleWishlist,
        isWishlisted,
        isRequestDrawerOpen,
        setIsRequestDrawerOpen,
        isRequestFormOpen,
        setIsRequestFormOpen,
        isWishlistDrawerOpen,
        setIsWishlistDrawerOpen,
        isSearchOpen,
        setIsSearchOpen,
        isTrackModalOpen,
        setIsTrackModalOpen,
        isEmailModalOpen,
        openEmailModal,
        closeEmailModal,
        emailSubjectPrefill,
        isChatOpen,
        setIsChatOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
