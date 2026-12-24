import { createContext, useContext, useEffect, useState } from 'react';
import { IMAGES } from '../config/images';
import {
  CATEGORY_META,
  PRODUCT_CATEGORIES,
  SAMPLE_PRODUCTS,
} from '../data/products';

const STORAGE_KEY = 'agamagil_store_v1';

const DEFAULT_REVIEWS = [
  {
    id: 'home-rev-1',
    author: 'Meenakshi Sundaram',
    product: 'Kangeyam Ghee',
    rating: 5,
    quote:
      'The aroma reminds me of homemade ghee prepared in our grandmother’s kitchen. Distinct grainy texture and tastes wonderfully clean with warm rice and dal.',
  },
  {
    id: 'home-rev-2',
    author: 'Revathi Balasubramanian',
    product: 'Sesame Oil',
    rating: 5,
    quote:
      'Authentic nutty fragrance the moment you open the bottle. Works beautifully for idli podi, tamarind curries, and everyday South Indian cooking.',
  },
  {
    id: 'home-rev-3',
    author: 'Lakshmi Venkataraman',
    product: 'Turmeric Powder',
    rating: 5,
    quote:
      'Rich natural ochre colour and unmistakable fresh-root fragrance. Half a pinch gives both sambar and warm turmeric milk incredible depth.',
  },
  {
    id: 'home-rev-4',
    author: 'Karthik Natarajan',
    product: 'Groundnut Oil',
    rating: 5,
    quote:
      'Light, clean, and never greasy even for deep frying. You can immediately tell it is genuinely wood-pressed without any chemical refining.',
  },
  {
    id: 'home-rev-5',
    author: 'Priya Subramanian',
    product: 'Sambar Powder',
    rating: 5,
    quote:
      'Balanced roast and fresh coriander-fenugreek aroma. It tastes just like freshly ground homemade sambar podi without being overly spicy.',
  },
  {
    id: 'home-rev-6',
    author: 'Anandhi Krishnan',
    product: 'Cashews & Almonds',
    rating: 5,
    quote:
      'Crisp, sweet, and noticeably fresh compared to regular store packs. Our whole family enjoys them for morning soaking and festive sweets.',
  },
];

const DEFAULT_FAQS = [
  {
    id: 'faq-1',
    q: 'Are Agamagil oils wood-pressed and completely unrefined?',
    a: 'Yes. Our Groundnut, Coconut, and Sesame oils are cold-extracted in traditional wooden presses without refining, bleaching, deodorising, or chemical solvents.',
  },
  {
    id: 'faq-2',
    q: 'How is Kangeyam Ghee prepared?',
    a: 'It is prepared using the traditional bilona method—culturing whole milk into curd, churning gently for butter, and slow-simmering over a low flame for natural grainy texture.',
  },
  {
    id: 'faq-3',
    q: 'Do your spices or masala powders contain artificial colours or preservatives?',
    a: 'Never. All our whole spices and small-batch masala powders are milled from cleaned, sun-cured ingredients with zero synthetic dyes, fillers, or preservatives.',
  },
  {
    id: 'faq-4',
    q: 'How should I store Agamagil products at home?',
    a: 'Keep all jars and bottles tightly closed in a cool, dry cupboard away from direct sunlight and stove steam, and always use a clean, dry spoon.',
  },
];

const DEFAULT_CATEGORIES = PRODUCT_CATEGORIES.filter((c) => c !== 'All').map((name) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name,
  tamil: CATEGORY_META[name]?.tamil || '',
  description: CATEGORY_META[name]?.description || '',
}));

const DEFAULT_MEDIA = [
  { id: 'm-1', name: 'Kangeyam Ghee', url: IMAGES.products.ghee.main },
  { id: 'm-2', name: 'Bilona Ghee Detail', url: IMAGES.products.girGhee.main },
  { id: 'm-3', name: 'Turmeric Powder', url: IMAGES.products.turmeric?.main || '/images/products/turmeric-main.jpg' },
  { id: 'm-4', name: 'Heritage Spices', url: IMAGES.about.craft },
  { id: 'm-5', name: 'Hero Pantry', url: IMAGES.hero.main },
];

const DEFAULT_STATE = {
  products: SAMPLE_PRODUCTS,
  trashedProducts: [],
  invoices: [],
  mediaLibrary: DEFAULT_MEDIA,
  categories: DEFAULT_CATEGORIES,
  reviews: DEFAULT_REVIEWS,
  faqs: DEFAULT_FAQS,
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : DEFAULT_STATE.products,
      trashedProducts: Array.isArray(parsed.trashedProducts) ? parsed.trashedProducts : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
      mediaLibrary: Array.isArray(parsed.mediaLibrary) && parsed.mediaLibrary.length > 0 ? parsed.mediaLibrary : DEFAULT_MEDIA,
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : DEFAULT_STATE.categories,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : DEFAULT_STATE.reviews,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_STATE.faqs,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

const StoreContext = createContext(null);

async function apiSync(url, method, body) {
  try {
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Graceful offline fallback to localStorage
  }
}

export function StoreProvider({ children }) {
  const [store, setStore] = useState(loadInitialState);

  // Hydrate from live MySQL backend on mount, window focus, and cross-tab storage sync
  useEffect(() => {
    let active = true;

    const refreshFromApi = () => {
      fetch('/api/store', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (active && data && Array.isArray(data.products) && data.products.length > 0) {
            setStore((prev) => ({
              ...prev,
              products: data.products,
              trashedProducts: data.trashedProducts || [],
              categories: data.categories?.length ? data.categories : prev.categories,
              mediaLibrary: data.mediaLibrary?.length ? data.mediaLibrary : prev.mediaLibrary,
              reviews: data.reviews || prev.reviews,
              faqs: data.faqs || prev.faqs,
              invoices: data.invoices || [],
            }));
          }
        })
        .catch(() => {
          // Backend not started yet — continue using localStorage seamlessly
        });
    };

    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (active && parsed) setStore(parsed);
        } catch {
          // ignore
        }
      }
    };

    refreshFromApi();
    window.addEventListener('focus', refreshFromApi);
    window.addEventListener('storage', handleStorage);
    return () => {
      active = false;
      window.removeEventListener('focus', refreshFromApi);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  // Products CRUD
  const addProduct = (product) => {
    setStore((prev) => ({ ...prev, products: [product, ...prev.products] }));
    apiSync('/api/products', 'POST', product);
  };

  const addProductsBulk = (newProducts) => {
    setStore((prev) => ({
      ...prev,
      products: [...newProducts, ...prev.products],
    }));
    apiSync('/api/products/bulk', 'POST', { products: newProducts });
  };

  const updateProduct = (id, updated) => {
    setStore((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, ...updated } : p)),
    }));
    apiSync(`/api/products/${encodeURIComponent(id)}`, 'PUT', updated);
  };

  const deleteProduct = (id) => {
    setStore((prev) => {
      const target = prev.products.find((p) => p.id === id);
      if (!target) return prev;
      return {
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        trashedProducts: [
          { ...target, deletedAt: new Date().toISOString() },
          ...(prev.trashedProducts || []),
        ],
      };
    });
    apiSync(`/api/products/${encodeURIComponent(id)}`, 'DELETE');
  };

  const restoreProduct = (id) => {
    setStore((prev) => {
      const target = (prev.trashedProducts || []).find((p) => p.id === id);
      if (!target) return prev;
      const { deletedAt, ...restored } = target;
      return {
        ...prev,
        products: [restored, ...prev.products],
        trashedProducts: (prev.trashedProducts || []).filter((p) => p.id !== id),
      };
    });
    apiSync(`/api/products/${encodeURIComponent(id)}/restore`, 'POST');
  };

  const permanentlyDeleteProduct = (id) => {
    setStore((prev) => ({
      ...prev,
      trashedProducts: (prev.trashedProducts || []).filter((p) => p.id !== id),
    }));
    apiSync(`/api/products/${encodeURIComponent(id)}/permanent`, 'DELETE');
  };

  const emptyTrash = () => {
    setStore((prev) => ({
      ...prev,
      trashedProducts: [],
    }));
    apiSync('/api/trash', 'DELETE');
  };

  // Invoices
  const addInvoice = (invoiceData) => {
    const invoiceNumber = `INV-2026-${String(Date.now()).slice(-5)}`;
    const newInvoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber,
      createdAt: new Date().toISOString(),
      ...invoiceData,
    };
    setStore((prev) => ({
      ...prev,
      invoices: [newInvoice, ...(prev.invoices || [])],
    }));
    apiSync('/api/invoices', 'POST', newInvoice);
    return newInvoice;
  };

  const deleteInvoice = (id) => {
    setStore((prev) => ({
      ...prev,
      invoices: (prev.invoices || []).filter((inv) => inv.id !== id),
    }));
    apiSync(`/api/invoices/${encodeURIComponent(id)}`, 'DELETE');
  };

  // Media Library (Bulk Image Upload)
  const addMediaImages = (images) => {
    setStore((prev) => ({
      ...prev,
      mediaLibrary: [...images, ...(prev.mediaLibrary || [])],
    }));
    apiSync('/api/media', 'POST', { images });
  };

  const deleteMediaImage = (id) => {
    setStore((prev) => ({
      ...prev,
      mediaLibrary: (prev.mediaLibrary || []).filter((img) => img.id !== id),
    }));
    apiSync(`/api/media/${encodeURIComponent(id)}`, 'DELETE');
  };

  // Categories CRUD
  const addCategory = (cat) => {
    setStore((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    apiSync('/api/categories', 'POST', cat);
  };

  const updateCategory = (id, updated) => {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, ...updated } : c)),
    }));
    apiSync(`/api/categories/${encodeURIComponent(id)}`, 'PUT', updated);
  };

  const deleteCategory = (id) => {
    setStore((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    apiSync(`/api/categories/${encodeURIComponent(id)}`, 'DELETE');
  };

  // Reviews CRUD
  const addReview = (rev) => {
    setStore((prev) => ({ ...prev, reviews: [rev, ...prev.reviews] }));
    apiSync('/api/reviews', 'POST', rev);
  };

  const updateReview = (id, updated) => {
    setStore((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, ...updated } : r)),
    }));
  };

  const deleteReview = (id) => {
    setStore((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== id),
    }));
    apiSync(`/api/reviews/${encodeURIComponent(id)}`, 'DELETE');
  };

  // FAQs CRUD
  const addFaq = (faq) => {
    setStore((prev) => ({ ...prev, faqs: [...prev.faqs, faq] }));
    apiSync('/api/faqs', 'POST', faq);
  };

  const updateFaq = (id, updated) => {
    setStore((prev) => ({
      ...prev,
      faqs: prev.faqs.map((f) => (f.id === id ? { ...f, ...updated } : f)),
    }));
    apiSync(`/api/faqs/${encodeURIComponent(id)}`, 'PUT', updated);
  };

  const deleteFaq = (id) => {
    setStore((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
    apiSync(`/api/faqs/${encodeURIComponent(id)}`, 'DELETE');
  };

  const resetStore = () => {
    setStore(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const categoryNames = ['All', ...store.categories.map((c) => c.name)];

  return (
    <StoreContext.Provider
      value={{
        products: store.products,
        trashedProducts: store.trashedProducts || [],
        invoices: store.invoices || [],
        mediaLibrary: store.mediaLibrary || DEFAULT_MEDIA,
        categories: store.categories,
        categoryNames,
        reviews: store.reviews,
        faqs: store.faqs,
        addProduct,
        addProductsBulk,
        updateProduct,
        deleteProduct,
        restoreProduct,
        permanentlyDeleteProduct,
        emptyTrash,
        addInvoice,
        deleteInvoice,
        addMediaImages,
        deleteMediaImage,
        addCategory,
        updateCategory,
        deleteCategory,
        addReview,
        updateReview,
        deleteReview,
        addFaq,
        updateFaq,
        deleteFaq,
        resetStore,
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
