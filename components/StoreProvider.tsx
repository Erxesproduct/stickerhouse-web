'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Search, ShoppingBag, Sparkles, X } from 'lucide-react';

export interface StoreUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: 'customer' | 'admin';
  addresses: Array<{
    id: string;
    label: string;
    district: string;
    address: string;
    notes?: string;
  }>;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  department: 'sticker-house' | 'gift-house';
  image: string;
  quantity: number;
  unitPriceMnt: number;
  lineTotalMnt: number;
  isQuoteItem: boolean;
  priceStatus: string;
  availability: string;
  cargoNote: string;
  customization: Record<string, string>;
}

interface ToastState {
  title: string;
  image?: string;
  subtitle?: string;
  type: 'cart' | 'info' | 'error';
}

interface StoreContextValue {
  user: StoreUser | null;
  authLoaded: boolean;
  cartItems: CartItem[];
  cartCount: number;
  subtotalMnt: number;
  hasQuoteItems: boolean;
  wishlistIds: string[];
  refreshCart: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (payload: {
    productId: string;
    quantity?: number;
    customization?: Record<string, string>;
    allowQuoteItem?: boolean;
  }) => Promise<boolean>;
  toggleWishlist: (productId: string) => Promise<void>;
  logout: () => Promise<void>;
  openSearch: () => void;
  showToast: (toast: ToastState) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StoreUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [subtotalMnt, setSubtotalMnt] = useState(0);
  const [hasQuoteItems, setHasQuoteItems] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; slug: string; name: string; department: string; priceMnt: number | null; images: string[]; categoryLabel: string }>
  >([]);
  const [searching, setSearching] = useState(false);

  const showToast = useCallback((next: ToastState) => {
    setToast(next);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4800);
    return () => clearTimeout(t);
  }, [toast]);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setCartItems(data.items ?? []);
      setCartCount(data.totalCount ?? 0);
      setSubtotalMnt(data.subtotalMnt ?? 0);
      setHasQuoteItems(Boolean(data.hasQuoteItems));
    } catch {
      // ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user ?? null);
    } finally {
      setAuthLoaded(true);
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch('/api/wishlist', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setWishlistIds(data.productIds ?? []);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshUser();
    refreshCart();
    refreshWishlist();
  }, [refreshUser, refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (payload: {
      productId: string;
      quantity?: number;
      customization?: Record<string, string>;
      allowQuoteItem?: boolean;
    }) => {
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast({ title: data.error || 'Сагсанд нэмэхэд алдаа гарлаа', type: 'error' });
          return false;
        }
        setCartItems(data.items ?? []);
        setCartCount(data.totalCount ?? 0);
        setSubtotalMnt(data.subtotalMnt ?? 0);
        setHasQuoteItems(Boolean(data.hasQuoteItems));
        showToast({
          title: 'Сагсанд амжилттай нэмэгдлээ!',
          subtitle: data.addedProduct?.name,
          image: data.addedProduct?.image,
          type: 'cart',
        });
        return true;
      } catch {
        showToast({ title: 'Сүлжээний алдаа гарлаа', type: 'error' });
        return false;
      }
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      try {
        const res = await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId }),
        });
        const data = await res.json();
        if (res.ok) {
          setWishlistIds(data.productIds ?? []);
          showToast({
            title: data.saved ? 'Хадгалсан бараанд нэмэгдлээ' : 'Хадгалсан бараанаас хасагдлаа',
            type: 'info',
          });
        }
      } catch {
        // ignore
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    await refreshCart();
    await refreshWishlist();
    showToast({ title: 'Амжилттай гарлаа', type: 'info' });
  }, [refreshCart, refreshWishlist, showToast]);

  useEffect(() => {
    if (!searchOpen) return;
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults((data.products ?? []).slice(0, 8));
      } finally {
        setSearching(false);
      }
    }, 180);
    return () => clearTimeout(handle);
  }, [searchOpen, searchQuery]);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoaded,
        cartItems,
        cartCount,
        subtotalMnt,
        hasQuoteItems,
        wishlistIds,
        refreshCart,
        refreshUser,
        refreshWishlist,
        addToCart,
        toggleWishlist,
        logout,
        openSearch: () => setSearchOpen(true),
        showToast,
      }}
    >
      {children}

      {/* Animated Add-to-Cart / Status Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100vw-2.5rem)] animate-sparkle-pop"
        >
          <div
            className={`rounded-3xl border-2 p-4 shadow-2xl ${
              toast.type === 'error'
                ? 'bg-[#FFF5F4] border-[#F39A91] text-[#27364D]'
                : 'bg-white border-[#BFE3F8] text-[#27364D]'
            }`}
          >
            <div className="flex items-start gap-3">
              {toast.image ? (
                <img
                  src={toast.image}
                  alt={toast.subtitle || 'Бараа'}
                  className="w-14 h-14 rounded-2xl object-cover border border-[#BFE3F8] shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-[#E8F6FE] text-[#5CA8D6] flex items-center justify-center shrink-0">
                  {toast.type === 'cart' ? <Sparkles className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display font-extrabold text-sm text-[#27364D]">{toast.title}</p>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    aria-label="Хаах"
                    className="p-1 rounded-full hover:bg-slate-100 text-[#5A6B82]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {toast.subtitle && (
                  <p className="text-xs text-[#5A6B82] line-clamp-2 mt-0.5">{toast.subtitle}</p>
                )}
                {toast.type === 'cart' && (
                  <div className="flex items-center gap-2 mt-3">
                    <Link
                      href="/cart"
                      onClick={() => setToast(null)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5CA8D6] text-white text-xs font-bold hover:bg-[#3E8EC2] transition"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Сагс харах ({cartCount})
                    </Link>
                    <button
                      type="button"
                      onClick={() => setToast(null)}
                      className="px-3 py-1.5 rounded-full bg-[#FAFAF7] border border-slate-200 text-xs font-bold text-[#27364D] hover:bg-slate-100 transition"
                    >
                      Үргэлжлүүлэх
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#27364D]/50 backdrop-blur-sm flex items-start justify-center p-4 pt-16 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl border-2 border-[#BFE3F8] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
              <Search className="w-5 h-5 text-[#5CA8D6] shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Таних тэмдэг, нэрийн стикер, KIKO, Victoria's Secret хайх..."
                className="w-full bg-transparent text-base text-[#27364D] placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Хайлт хаах"
                className="p-2 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5 text-[#5A6B82]" />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
              {searching ? (
                <p className="text-sm text-[#5A6B82] text-center py-8">Хайж байна...</p>
              ) : searchResults.length === 0 ? (
                <p className="text-sm text-[#5A6B82] text-center py-8">Илэрц олдсонгүй.</p>
              ) : (
                searchResults.map((item) => (
                  <Link
                    key={item.id}
                    href={item.department === 'gift-house' ? `/gift-house/products/${item.slug}` : `/products/${item.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-[#F2F9FE] transition"
                  >
                    <img
                      src={item.images[0] || '/images/brand-logo.jpg'}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-100 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-sm text-[#27364D] truncate">{item.name}</p>
                      <p className="text-xs text-[#5A6B82]">{item.categoryLabel}</p>
                    </div>
                    <span className="text-xs font-extrabold text-[#3E8EC2] shrink-0">
                      {item.priceMnt ? `${new Intl.NumberFormat('mn-MN').format(item.priceMnt)}₮` : 'Үнийн санал'}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
