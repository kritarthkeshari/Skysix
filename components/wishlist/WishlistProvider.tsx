"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { getWishlist, addToWishlist, removeFromWishlist } from "@/lib/api/wishlist";

interface WishlistContextValue {
  productIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const [productIds, setProductIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect -- reset synced to auth state change */
      setProductIds([]);
      return;
    }
    getWishlist()
      .then(setProductIds)
      .catch(() => setProductIds([]));
  }, [user]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      if (!user) {
        router.push("/login?next=/wishlist");
        return;
      }
      const wishlisted = productIds.includes(productId);
      // Optimistic update — the mutation below reconciles with the server.
      setProductIds((prev) => (wishlisted ? prev.filter((id) => id !== productId) : [...prev, productId]));
      const mutate = wishlisted ? removeFromWishlist(productId) : addToWishlist(productId);
      mutate.catch(() => {
        // request failed: revert to the pre-toggle state
        setProductIds((prev) => (wishlisted ? [...prev, productId] : prev.filter((id) => id !== productId)));
      });
    },
    [user, productIds, router]
  );

  const isWishlisted = useCallback((productId: string) => productIds.includes(productId), [productIds]);

  return (
    <WishlistContext.Provider value={{ productIds, isWishlisted, toggleWishlist }}>{children}</WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within a WishlistProvider");
  return ctx;
}
