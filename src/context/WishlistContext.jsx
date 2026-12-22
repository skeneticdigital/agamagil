import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const WISHLIST_STORAGE_KEY = 'agamagil_wishlist_v1';

const WishlistContext = createContext(null);

function loadInitialWishlist() {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(loadInitialWishlist);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(productIds)
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }, [productIds]);

  const toggleWishlist = (productId) => {
    setProductIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const removeFromWishlist = (productId) => {
    setProductIds((prev) => prev.filter((id) => id !== productId));
  };

  const isInWishlist = (productId) => productIds.includes(productId);

  const value = useMemo(
    () => ({
      productIds,
      count: productIds.length,
      toggleWishlist,
      removeFromWishlist,
      isInWishlist,
    }),
    [productIds]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider');
  }
  return ctx;
}
