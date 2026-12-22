import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getDefaultVariant } from '../data/products';

const CART_STORAGE_KEY = 'agamagil_cart_v1';

const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [items]);

  const addToCart = (product, variantArg, quantity = 1, { openDrawer = true } = {}) => {
    const variant = variantArg || getDefaultVariant(product);
    const key = `${product.id}__${variant.id}`;
    const safeQty = Math.max(1, Number(quantity) || 1);

    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + safeQty }
            : entry
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: product.image,
          imageAlt: product.imageAlt,
          variantId: variant.id,
          variantLabel: variant.label,
          price: variant.price,
          quantity: safeQty,
        },
      ];
    });

    if (openDrawer) {
      setDrawerOpen(true);
    }
  };

  const updateQuantity = (key, nextQty) => {
    const qty = Number(nextQty);
    if (qty <= 0) {
      setItems((prev) => prev.filter((entry) => entry.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((entry) =>
        entry.key === key ? { ...entry, quantity: Math.min(99, qty) } : entry
      )
    );
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
    const subtotal = items.reduce(
      (sum, entry) => sum + entry.price * entry.quantity,
      0
    );

    return {
      items,
      itemCount,
      subtotal,
      drawerOpen,
      setDrawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    };
  }, [items, drawerOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
