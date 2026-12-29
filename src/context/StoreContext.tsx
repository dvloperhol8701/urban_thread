import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { CartItem, OrderItemRecord, OrderRecord, Product } from '../data/catalog';
import { auth, googleProvider } from '../lib/firebase';
import {
  createOrderInFirestore,
  ensureUserProfile,
  fetchOrderItems,
  fetchUserOrders,
  ProfileUpdateInput,
  ShippingInput,
  updateUserProfile,
  UserProfile,
} from '../lib/firestoreStore';

interface StoreContextValue {
  route: string;
  query: string;
  navigate: (path: string) => void;
  cart: CartItem[];
  cartCount: number;
  cartPulseKey: number;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addToCart: (
    product: Product,
    opts?: { size?: string; color?: string; qty?: number; image?: string }
  ) => void;
  updateCartQty: (sku: string, size: string, color: string, qty: number) => void;
  removeFromCart: (sku: string, size: string, color: string) => void;
  clearCart: () => void;
  authReady: boolean;
  authUser: User | null;
  isSignedIn: boolean;
  user: UserProfile | null;
  profileLoading: boolean;
  orders: OrderRecord[];
  ordersLoading: boolean;
  ordersError: string | null;
  refreshOrders: () => Promise<void>;
  loadOrderItems: (orderId: string) => Promise<OrderItemRecord[]>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (updates: ProfileUpdateInput) => Promise<void>;
  placeOrder: (shipping: ShippingInput, saveAsDefaultAddress?: boolean) => Promise<OrderRecord>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LEGACY_KEYS = [
  'ut_orders_v2',
  'ut_cart_v2',
  'ut_signed_in',
  'ut_user_name',
  'ut_user_email',
];

function cartStorageKey(uid: string | null): string {
  return uid ? `ut_cart_uid_${uid}` : 'ut_cart_guest';
}

function parseHash(): { route: string; query: string } {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart = ''] = raw.split('?');
  const route = pathPart.startsWith('/') ? pathPart : '/' + pathPart;
  return { route, query: queryPart };
}

function readCart(key: string): CartItem[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeCart(key: string, items: CartItem[]) {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

function mergeCarts(base: CartItem[], guest: CartItem[]): CartItem[] {
  if (guest.length === 0) return base;
  const merged = [...base];
  for (const gItem of guest) {
    const idx = merged.findIndex(
      (m) => m.sku === gItem.sku && m.size === gItem.size && m.color === gItem.color
    );
    if (idx >= 0) {
      merged[idx] = {
        ...merged[idx],
        qty: Math.min(10, merged[idx].qty + gItem.qty),
      };
    } else {
      merged.push(gItem);
    }
  }
  return merged;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState<{ route: string; query: string }>(() => parseHash());
  const [cart, setCart] = useState<CartItem[]>(() => readCart(cartStorageKey(null)));
  const [activeCartUid, setActiveCartUid] = useState<string | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const pendingRegistrationNameRef = useRef<{ email: string; name: string } | null>(null);

  // Purge legacy un-scoped localStorage mock data so stale orders/profiles never leak
  useEffect(() => {
    try {
      for (const key of LEGACY_KEYS) {
        localStorage.removeItem(key);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setLoc(parseHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const loadAccountData = useCallback(async (fbUser: User, preferredName?: string) => {
    setProfileLoading(true);
    setOrdersLoading(true);
    setOrdersError(null);

    try {
      const profile = await ensureUserProfile(fbUser, preferredName);
      // Guard against stale async completion after account switch
      if (auth.currentUser?.uid !== fbUser.uid) return;
      setUser(profile);
    } catch (err) {
      if (auth.currentUser?.uid !== fbUser.uid) return;
      setUser({
        uid: fbUser.uid,
        name: preferredName?.trim() || fbUser.displayName?.trim() || (fbUser.email ?? 'Member').split('@')[0],
        email: fbUser.email ?? '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        postalCode: '',
        country: '',
        tier: 'Atelier Member',
      });
      console.error('Failed to load profile:', err);
    } finally {
      if (auth.currentUser?.uid === fbUser.uid) {
        setProfileLoading(false);
      }
    }

    try {
      const userOrders = await fetchUserOrders(fbUser.uid);
      if (auth.currentUser?.uid !== fbUser.uid) return;
      setOrders(userOrders);
    } catch (err) {
      if (auth.currentUser?.uid !== fbUser.uid) return;
      setOrders([]);
      setOrdersError(
        err instanceof Error
          ? 'Unable to load your order history right now. Please refresh and try again.'
          : 'Unable to load your order history right now.'
      );
    } finally {
      if (auth.currentUser?.uid === fbUser.uid) {
        setOrdersLoading(false);
      }
    }
  }, []);

  // Subscribe to Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setAuthUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setUser(null);
        setOrders([]);
        setOrdersError(null);
        setProfileLoading(false);
        setOrdersLoading(false);
        setActiveCartUid(null);
        setCart([]);
        writeCart(cartStorageKey(null), []);
        return;
      }

      // Isolate shopping bag per UID while carrying over any guest items added pre-login
      const guestCart = readCart(cartStorageKey(null));
      const userCart = readCart(cartStorageKey(fbUser.uid));
      const merged = mergeCarts(userCart, guestCart);
      setActiveCartUid(fbUser.uid);
      setCart(merged);
      writeCart(cartStorageKey(fbUser.uid), merged);
      if (guestCart.length > 0) {
        writeCart(cartStorageKey(null), []);
      }

      // Reset orders immediately so no previous account's orders flash during switch
      setOrders([]);
      setUser(null);
      const pending = pendingRegistrationNameRef.current;
      const preferredName =
        pending && fbUser.email && pending.email.toLowerCase() === fbUser.email.toLowerCase()
          ? pending.name
          : undefined;
      if (preferredName) {
        pendingRegistrationNameRef.current = null;
      }
      void loadAccountData(fbUser, preferredName);
    });

    return () => unsubscribe();
  }, [loadAccountData]);

  // Persist cart only under the currently active user/guest key
  useEffect(() => {
    if (!authReady) return;
    writeCart(cartStorageKey(activeCartUid), cart);
  }, [cart, activeCartUid, authReady]);

  const navigate = (path: string) => {
    const normalized = path.startsWith('/') ? path : '/' + path;
    window.location.hash = normalized;
    const [pathPart, queryPart = ''] = normalized.split('?');
    setLoc({ route: pathPart, query: queryPart });
    setCartDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openCartDrawer = () => setCartDrawerOpen(true);
  const closeCartDrawer = () => setCartDrawerOpen(false);

  const addToCart = (
    product: Product,
    opts?: { size?: string; color?: string; qty?: number; image?: string }
  ) => {
    const size = opts?.size ?? product.defaultSize;
    const color = opts?.color ?? product.colors[0]?.name ?? 'Charcoal Black';
    const matchedColor = product.colors.find((c) => c.name === color);
    const image = opts?.image ?? matchedColor?.image ?? product.image;
    const qtyToAdd = Math.max(1, Math.min(10, opts?.qty ?? 1));

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.sku === product.sku && item.size === size && item.color === color
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          qty: Math.min(10, next[idx].qty + qtyToAdd),
        };
        return next;
      }
      return [
        ...prev,
        {
          slug: product.slug,
          sku: product.sku,
          name: product.name,
          size,
          color,
          price: product.price,
          qty: qtyToAdd,
          image,
        },
      ];
    });
    setCartPulseKey((k) => k + 1);
  };

  const updateCartQty = (sku: string, size: string, color: string, qty: number) => {
    const clamped = Math.max(1, Math.min(10, qty));
    setCart((prev) =>
      prev.map((item) =>
        item.sku === sku && item.size === size && item.color === color
          ? { ...item, qty: clamped }
          : item
      )
    );
    setCartPulseKey((k) => k + 1);
  };

  const removeFromCart = (sku: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.sku === sku && item.size === size && item.color === color)
      )
    );
    setCartPulseKey((k) => k + 1);
  };

  const clearCart = () => setCart([]);

  const refreshOrders = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      const userOrders = await fetchUserOrders(uid);
      if (auth.currentUser?.uid === uid) {
        setOrders(userOrders);
      }
    } catch {
      if (auth.currentUser?.uid === uid) {
        setOrdersError('Unable to refresh your order history right now.');
      }
    } finally {
      if (auth.currentUser?.uid === uid) {
        setOrdersLoading(false);
      }
    }
  }, []);

  const loadOrderItems = useCallback(async (orderId: string): Promise<OrderItemRecord[]> => {
    const uid = auth.currentUser?.uid;
    if (!uid) return [];
    return fetchOrderItems(uid, orderId);
  }, []);

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const registerWithEmail = async (name: string, email: string, password: string) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    pendingRegistrationNameRef.current = cleanName ? { email: cleanEmail, name: cleanName } : null;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
      }
      await ensureUserProfile(cred.user, cleanName);
      setUser((prev) =>
        prev && prev.uid === cred.user.uid ? { ...prev, name: cleanName || prev.name } : prev
      );
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // non-blocking verification email dispatch
      }
    } catch (err) {
      pendingRegistrationNameRef.current = null;
      throw err;
    }
  };

  const sendResetEmail = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUser(null);
    setOrders([]);
    setOrdersError(null);
    setCart([]);
    setActiveCartUid(null);
    writeCart(cartStorageKey(null), []);
  };

  const saveProfile = async (updates: ProfileUpdateInput) => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('Please sign in to update your profile.');
    }
    const updated = await updateUserProfile(uid, updates);
    setUser((prev) => (prev && prev.uid === uid ? { ...prev, ...updated } : prev));
  };

  const placeOrder = async (
    shipping: ShippingInput,
    saveAsDefaultAddress = false
  ): Promise<OrderRecord> => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      throw new Error('Please sign in to complete your order.');
    }

    const record = await createOrderInFirestore(uid, cart, shipping);
    setOrders((prev) => [record, ...prev.filter((o) => o.id !== record.id)]);
    setCart([]);

    if (saveAsDefaultAddress) {
      try {
        const nextProfile: ProfileUpdateInput = {
          name: user?.name || shipping.shippingName.trim(),
          phone: shipping.shippingPhone.trim(),
          addressLine1: shipping.shippingAddress.trim(),
          addressLine2: user?.addressLine2 || '',
          city: shipping.shippingCity.trim(),
          postalCode: user?.postalCode || '',
          country: user?.country || 'India',
        };
        const updated = await updateUserProfile(uid, nextProfile);
        setUser((prev) => (prev && prev.uid === uid ? { ...prev, ...updated } : prev));
      } catch {
        // Order already succeeded; address save failure should not fail checkout
      }
    }

    return record;
  };

  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        route: loc.route,
        query: loc.query,
        navigate,
        cart,
        cartCount,
        cartPulseKey,
        cartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        authReady,
        authUser,
        isSignedIn: Boolean(authUser),
        user,
        profileLoading,
        orders,
        ordersLoading,
        ordersError,
        refreshOrders,
        loadOrderItems,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendResetEmail,
        resendVerificationEmail,
        signOut,
        saveProfile,
        placeOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
