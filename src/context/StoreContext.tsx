import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  describeAuthError,
  testConnection,
  ConnectionState,
} from '../lib/firebase';
import {
  CartItem,
  Category,
  HeroSlide,
  Product,
  PublicStoreSettings,
  RoomScene,
  StaffRole,
} from '../types/store';
import { resolveImageUrl } from '../data/assets';
import {
  DEFAULT_STORE_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_HERO_SLIDES,
  INITIAL_PRODUCTS,
  INITIAL_ROOM_SCENES,
} from '../data/catalogue';
import {
  fetchPublicCatalogue,
  fetchStaffRole,
  loadUserCart,
  loadUserWishlist,
  removeCartItemRemote,
  saveCartItem,
  setWishlistRemote,
  upsertUserProfile,
} from '../services/firestoreService';

const LS_CART = 'welland_guest_cart_v1';
const LS_WISHLIST = 'welland_guest_wishlist_v1';
const LS_RECENT = 'welland_recent_v1';
const LS_SEARCHES = 'welland_searches_v1';
const LS_COMPARE = 'welland_compare_v1';

export interface ToastMessage {
  id: string;
  message: string;
  tone?: 'neutral' | 'success' | 'error';
}

interface StoreContextValue {
  // Auth
  user: User | null;
  authReady: boolean;
  staffRole: StaffRole | null;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;

  // Connectivity & Catalogue
  connectionState: ConnectionState;
  catalogueSource: 'firestore' | 'preview';
  categories: Category[];
  products: Product[];
  slides: HeroSlide[];
  rooms: RoomScene[];
  settings: PublicStoreSettings;
  refreshCatalogue: () => Promise<void>;

  // Commerce State
  cart: CartItem[];
  cartCount: number;
  cartSubtotalPaise: number;
  wishlist: string[];
  recentlyViewed: string[];
  compareIds: string[];
  recentSearches: string[];
  addToCart: (item: Omit<CartItem, 'addedAt'>) => void;
  updateCartQty: (itemKey: string, qty: number) => void;
  removeFromCart: (itemKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  trackRecentlyViewed: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  addRecentSearch: (term: string) => void;
  buyNowItem: CartItem | null;
  setBuyNowItem: (item: CartItem | null) => void;

  // UI overlays
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toast: (message: string, tone?: ToastMessage['tone']) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota/private mode errors
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [connectionState, setConnectionState] = useState<ConnectionState>('checking');
  const [catalogueSource, setCatalogueSource] = useState<'firestore' | 'preview'>('preview');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [slides, setSlides] = useState<HeroSlide[]>(INITIAL_HERO_SLIDES);
  const [settings, setSettings] = useState<PublicStoreSettings>(DEFAULT_STORE_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    readLS<CartItem[]>(LS_CART, []).map((item) => ({ ...item, imageUrl: resolveImageUrl(item.imageUrl) }))
  );
  const [wishlist, setWishlist] = useState<string[]>(() => readLS<string[]>(LS_WISHLIST, []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => readLS<string[]>(LS_RECENT, []));
  const [compareIds, setCompareIds] = useState<string[]>(() => readLS<string[]>(LS_COMPARE, []));
  const [recentSearches, setRecentSearches] = useState<string[]>(() => readLS<string[]>(LS_SEARCHES, []));
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const mergedForUidRef = useRef<string | null>(null);

  const toast = useCallback((message: string, tone: ToastMessage['tone'] = 'neutral') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCatalogue = useCallback(async () => {
    const result = await fetchPublicCatalogue();
    if (result.products && result.products.length > 0) {
      setProducts(result.products);
      setCatalogueSource('firestore');
    }
    if (result.slides && result.slides.length > 0) {
      setSlides(result.slides);
    }
    if (result.settings) {
      setSettings({ ...DEFAULT_STORE_SETTINGS, ...result.settings });
    }
  }, []);

  // Startup probe + public catalogue read
  useEffect(() => {
    let active = true;
    (async () => {
      const conn = await testConnection();
      if (!active) return;
      setConnectionState(conn.state);
      await refreshCatalogue();
    })();
    return () => {
      active = false;
    };
  }, [refreshCatalogue]);

  // Auth listener + idempotent one-time guest cart/wishlist merge
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setStaffRole(null);
        mergedForUidRef.current = null;
        return;
      }

      // Sync profile & check RBAC role
      upsertUserProfile(nextUser).catch(() => {});
      const role = await fetchStaffRole(nextUser.uid);
      setStaffRole(role);

      // Merge guest cart/wishlist into Firestore once per sign-in session
      if (mergedForUidRef.current !== nextUser.uid) {
        mergedForUidRef.current = nextUser.uid;
        try {
          const [remoteCart, remoteWish] = await Promise.all([
            loadUserCart(nextUser.uid),
            loadUserWishlist(nextUser.uid),
          ]);
          const guestCart = readLS<CartItem[]>(LS_CART, []);
          const guestWish = readLS<string[]>(LS_WISHLIST, []);

          const mergedMap = new Map<string, CartItem>();
          for (const item of remoteCart) mergedMap.set(item.itemKey, item);
          let writeSucceeded = true;
          for (const gItem of guestCart) {
            const existing = mergedMap.get(gItem.itemKey);
            const combinedQty = existing ? Math.min(25, existing.quantity + gItem.quantity) : gItem.quantity;
            const nextItem: CartItem = { ...gItem, quantity: combinedQty };
            mergedMap.set(gItem.itemKey, nextItem);
            try {
              await saveCartItem(nextUser.uid, nextItem);
            } catch {
              writeSucceeded = false;
            }
          }
          const finalCart = Array.from(mergedMap.values());
          setCart(finalCart);
          if (writeSucceeded && guestCart.length > 0) {
            localStorage.removeItem(LS_CART);
          }

          const wishSet = new Set<string>([...remoteWish, ...guestWish]);
          for (const pid of guestWish) {
            if (!remoteWish.includes(pid)) {
              await setWishlistRemote(nextUser.uid, pid, true).catch(() => {});
            }
          }
          setWishlist(Array.from(wishSet));
          if (guestWish.length > 0) {
            localStorage.removeItem(LS_WISHLIST);
          }
        } catch (err) {
          console.warn('Guest merge warning', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // Persist guest cart/wishlist locally when logged out
  useEffect(() => {
    if (!user) writeLS(LS_CART, cart);
  }, [cart, user]);

  useEffect(() => {
    if (!user) writeLS(LS_WISHLIST, wishlist);
  }, [wishlist, user]);

  useEffect(() => {
    writeLS(LS_RECENT, recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    writeLS(LS_COMPARE, compareIds);
  }, [compareIds]);

  useEffect(() => {
    writeLS(LS_SEARCHES, recentSearches);
  }, [recentSearches]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      toast(`Welcome, ${cred.user.displayName || 'friend'}.`, 'success');
      return cred.user;
    } catch (error) {
      const message = describeAuthError(error);
      setAuthError(message);
      toast(message, 'error');
      return null;
    }
  }, [toast]);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
    setUser(null);
    setStaffRole(null);
    setCart([]);
    setWishlist([]);
    setBuyNowItem(null);
    mergedForUidRef.current = null;
    toast('Signed out cleanly.', 'neutral');
  }, [toast]);

  const addToCart = useCallback(
    (itemInput: Omit<CartItem, 'addedAt'>) => {
      const item: CartItem = { ...itemInput, addedAt: Date.now() };
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.itemKey === item.itemKey);
        let next: CartItem[];
        if (idx >= 0) {
          next = prev.map((entry, i) =>
            i === idx ? { ...entry, quantity: Math.min(25, entry.quantity + item.quantity) } : entry
          );
          if (user) saveCartItem(user.uid, next[idx]).catch(() => {});
        } else {
          next = [...prev, item];
          if (user) saveCartItem(user.uid, item).catch(() => {});
        }
        return next;
      });
      toast(`Added ${item.name} to cart`, 'success');
    },
    [user, toast]
  );

  const updateCartQty = useCallback(
    (itemKey: string, qty: number) => {
      const safeQty = Math.min(25, Math.max(1, qty));
      setCart((prev) =>
        prev.map((item) => {
          if (item.itemKey !== itemKey) return item;
          const updated = { ...item, quantity: safeQty };
          if (user) saveCartItem(user.uid, updated).catch(() => {});
          return updated;
        })
      );
    },
    [user]
  );

  const removeFromCart = useCallback(
    (itemKey: string) => {
      setCart((prev) => prev.filter((item) => item.itemKey !== itemKey));
      if (user) removeCartItemRemote(user.uid, itemKey).catch(() => {});
      toast('Removed from cart', 'neutral');
    },
    [user, toast]
  );

  const clearCart = useCallback(() => {
    setCart((prev) => {
      if (user) {
        prev.forEach((item) => removeCartItemRemote(user.uid, item.itemKey).catch(() => {}));
      }
      return [];
    });
    localStorage.removeItem(LS_CART);
  }, [user]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        if (user) setWishlistRemote(user.uid, productId, !exists).catch(() => {});
        toast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'neutral');
        return next;
      });
    },
    [user, toast]
  );

  const trackRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 12));
  }, []);

  const toggleCompare = useCallback(
    (productId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          toast('You can compare up to 3 items at a time.', 'error');
          return prev;
        }
        toast('Added to compare list', 'neutral');
        return [...prev, productId];
      });
    },
    [toast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const addRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);
  const cartSubtotalPaise = useMemo(() => cart.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      user,
      authReady,
      staffRole,
      authError,
      clearAuthError: () => setAuthError(null),
      signInWithGoogle,
      signOut,
      connectionState,
      catalogueSource,
      categories: INITIAL_CATEGORIES,
      products,
      slides,
      rooms: INITIAL_ROOM_SCENES,
      settings,
      refreshCatalogue,
      cart,
      cartCount,
      cartSubtotalPaise,
      wishlist,
      recentlyViewed,
      compareIds,
      recentSearches,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      trackRecentlyViewed,
      toggleCompare,
      clearCompare,
      addRecentSearch,
      buyNowItem,
      setBuyNowItem,
      cartOpen,
      setCartOpen,
      searchOpen,
      setSearchOpen,
      toast,
      toasts,
      dismissToast,
    }),
    [
      user,
      authReady,
      staffRole,
      authError,
      signInWithGoogle,
      signOut,
      connectionState,
      catalogueSource,
      products,
      slides,
      settings,
      refreshCatalogue,
      cart,
      cartCount,
      cartSubtotalPaise,
      wishlist,
      recentlyViewed,
      compareIds,
      recentSearches,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      trackRecentlyViewed,
      toggleCompare,
      clearCompare,
      addRecentSearch,
      buyNowItem,
      cartOpen,
      searchOpen,
      toast,
      toasts,
      dismissToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
