"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CartItem } from "@/types/cart";
import { Product } from "@/types/product";
import { cartItemKey, getCartTotals, CartTotals } from "@/lib/cart";
import { applyCoupon } from "@/lib/api/checkout";
import { ApiRequestError } from "@/lib/api/client";
import { getStoreSettings, DEFAULT_SETTINGS, StoreSettings } from "@/lib/api/settings";

const STORAGE_KEY = "skyxis-cart-v1";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  totals: CartTotals;
  settings: StoreSettings;
  promoCode: string | null;
  promoError: string | null;
  promoLoading: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, quantity: number, selectedVariants: Record<string, string>, unitPrice?: number) => void;
  removeItem: (productId: string, selectedVariants: Record<string, string>) => void;
  setQuantity: (productId: string, selectedVariants: Record<string, string>, quantity: number) => void;
  applyPromoCode: (code: string) => Promise<void>;
  clearPromoCode: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    getStoreSettings()
      .then(setSettings)
      .catch(() => {
        // network hiccup: keep the sane defaults, checkout still recomputes server-side
      });
  }, []);

  useEffect(() => {
    // One-time hydration from localStorage on mount: state starts empty (matching
    // SSR output) and is synced from the external store here, not on every render.
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setItems(parsed.items ?? []);
      }
    } catch {
      // corrupted or unavailable storage: start from an empty cart
    }
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items }));
  }, [items, hydrated]);

  // Coupons are re-validated against the current cart server-side whenever it changes —
  // per-item subtotals let a category/product-scoped coupon be priced correctly.
  const subtotalForPromo = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);
  const itemsForPromo = useMemo(() => items.map((i) => ({ slug: i.slug, subtotal: i.price * i.quantity })), [items]);
  useEffect(() => {
    if (!promoCode) return;
    applyCoupon(promoCode, subtotalForPromo, itemsForPromo)
      .then((res) => setDiscountAmount(res.discount))
      .catch(() => {
        setPromoCode(null);
        setDiscountAmount(0);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotalForPromo, itemsForPromo]);

  const addItem = useCallback(
    (product: Product, quantity: number, selectedVariants: Record<string, string>, unitPrice?: number) => {
      setItems((prev) => {
        const key = cartItemKey(product.id, selectedVariants);
        const existing = prev.find((i) => cartItemKey(i.productId, i.selectedVariants) === key);
        if (existing) {
          return prev.map((i) =>
            cartItemKey(i.productId, i.selectedVariants) === key ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        const newItem: CartItem = {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: unitPrice ?? product.price,
          image: product.images[0] ?? { color: "bg-gray-100", alt: product.name },
          quantity,
          selectedVariants,
        };
        return [...prev, newItem];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const removeItem = useCallback((productId: string, selectedVariants: Record<string, string>) => {
    const key = cartItemKey(productId, selectedVariants);
    setItems((prev) => prev.filter((i) => cartItemKey(i.productId, i.selectedVariants) !== key));
  }, []);

  const setQuantity = useCallback((productId: string, selectedVariants: Record<string, string>, quantity: number) => {
    const key = cartItemKey(productId, selectedVariants);
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => cartItemKey(i.productId, i.selectedVariants) !== key);
      }
      return prev.map((i) => (cartItemKey(i.productId, i.selectedVariants) === key ? { ...i, quantity } : i));
    });
  }, []);

  const applyPromoCode = useCallback(
    async (code: string) => {
      const trimmed = code.trim().toUpperCase();
      if (!trimmed) return;
      setPromoLoading(true);
      setPromoError(null);
      try {
        const res = await applyCoupon(trimmed, subtotalForPromo, itemsForPromo);
        setPromoCode(res.code);
        setDiscountAmount(res.discount);
      } catch (err) {
        setPromoError(err instanceof ApiRequestError ? err.message : "Couldn't apply that code. Please try again.");
      } finally {
        setPromoLoading(false);
      }
    },
    [subtotalForPromo, itemsForPromo]
  );

  const clearPromoCode = useCallback(() => {
    setPromoCode(null);
    setDiscountAmount(0);
    setPromoError(null);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode(null);
    setDiscountAmount(0);
    setPromoError(null);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const totals = useMemo(
    () =>
      getCartTotals(items, discountAmount, {
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
        taxRatePercent: settings.taxRatePercent,
      }),
    [items, discountAmount, settings]
  );
  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value: CartContextValue = {
    items,
    itemCount,
    totals,
    settings,
    promoCode,
    promoError,
    promoLoading,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addItem,
    removeItem,
    setQuantity,
    applyPromoCode,
    clearPromoCode,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
