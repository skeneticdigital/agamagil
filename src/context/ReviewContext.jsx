import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SAMPLE_PRODUCTS } from '../data/products';

const REVIEWS_STORAGE_KEY = 'agamagil_reviews_v1';

const ReviewContext = createContext(null);

function loadStoredUserReviews() {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function ReviewProvider({ children }) {
  const [userReviewsByProduct, setUserReviewsByProduct] = useState(
    loadStoredUserReviews
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        REVIEWS_STORAGE_KEY,
        JSON.stringify(userReviewsByProduct)
      );
    } catch {
      // Ignore storage errors cleanly
    }
  }, [userReviewsByProduct]);

  const getProductReviews = (productId) => {
    const product = SAMPLE_PRODUCTS.find((p) => p.id === productId);
    const seed = product?.initialReviews || [];
    const userAdded = userReviewsByProduct[productId] || [];
    return [...userAdded, ...seed];
  };

  const getReviewStats = (productId) => {
    const list = getProductReviews(productId);
    const count = list.length;
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    if (count === 0) {
      return { average: 0, count: 0, distribution };
    }

    let total = 0;
    for (const review of list) {
      const star = Math.min(5, Math.max(1, Math.round(review.rating)));
      distribution[star] += 1;
      total += star;
    }

    return {
      average: Number((total / count).toFixed(1)),
      count,
      distribution,
    };
  };

  const addReview = (productId, reviewPayload) => {
    const today = new Date().toISOString().slice(0, 10);
    const newEntry = {
      id: `user-rev-${Date.now()}`,
      author: reviewPayload.author.trim(),
      date: today,
      rating: reviewPayload.rating,
      criteria: reviewPayload.criteria || {},
      comment: reviewPayload.comment.trim(),
    };

    setUserReviewsByProduct((prev) => ({
      ...prev,
      [productId]: [newEntry, ...(prev[productId] || [])],
    }));

    return newEntry;
  };

  const value = useMemo(
    () => ({
      getProductReviews,
      getReviewStats,
      addReview,
    }),
    [userReviewsByProduct]
  );

  return (
    <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>
  );
}

export function useReviews() {
  const ctx = useContext(ReviewContext);
  if (!ctx) {
    throw new Error('useReviews must be used within ReviewProvider');
  }
  return ctx;
}
