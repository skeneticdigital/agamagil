import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import {
  PRODUCT_CATEGORIES,
  SAMPLE_PRODUCTS,
  getDefaultVariant,
} from '../data/products';
import { useReviews } from '../context/ReviewContext';
import './ShopPage.css';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('featured');
  const { getReviewStats } = useReviews();

  const rawCategory = searchParams.get('category') || 'All';
  const activeCategory = PRODUCT_CATEGORIES.includes(rawCategory)
    ? rawCategory
    : 'All';

  const handleCategoryChange = (category) => {
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const filteredAndSortedProducts = useMemo(() => {
    const base =
      activeCategory === 'All'
        ? [...SAMPLE_PRODUCTS]
        : SAMPLE_PRODUCTS.filter((p) => p.category === activeCategory);

    if (sortBy === 'price-asc') {
      return base.sort(
        (a, b) => getDefaultVariant(a).price - getDefaultVariant(b).price
      );
    }
    if (sortBy === 'price-desc') {
      return base.sort(
        (a, b) => getDefaultVariant(b).price - getDefaultVariant(a).price
      );
    }
    if (sortBy === 'rating-desc') {
      return base.sort(
        (a, b) => getReviewStats(b.id).average - getReviewStats(a.id).average
      );
    }
    return base;
  }, [activeCategory, sortBy, getReviewStats]);

  return (
    <div className="page-enter">
      <section className="shop-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">
              {activeCategory === 'All' ? 'Shop' : `Shop · ${activeCategory}`}
            </span>
          </nav>

          <div className="shop-header__intro">
            <span className="eyebrow">Agamagil Pantry</span>
            <h1 className="shop-header__title">
              {activeCategory === 'All'
                ? 'Shop All Essentials'
                : `${activeCategory} Collection`}
            </h1>
            <p className="shop-header__subtitle">
              Unadulterated kitchen staples prepared in small batches with traditional
              care. Select any product to explore size options, details, and customer
              reviews.
            </p>
          </div>
        </div>
      </section>

      <section className="section shop-catalog" aria-label="Product catalog">
        <div className="container">
          <div className="shop-toolbar">
            <div className="shop-toolbar__left">
              <div className="shop-categories" role="tablist" aria-label="Filter by category">
                {PRODUCT_CATEGORIES.map((category) => {
                  const count =
                    category === 'All'
                      ? SAMPLE_PRODUCTS.length
                      : SAMPLE_PRODUCTS.filter((p) => p.category === category).length;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={activeCategory === category}
                      className={`shop-cat-pill ${activeCategory === category ? 'is-active' : ''}`}
                      onClick={() => handleCategoryChange(category)}
                    >
                      <span>{category}</span>
                      <span className="shop-cat-pill__count tabular-nums">({count})</span>
                    </button>
                  );
                })}
              </div>

              <p className="shop-toolbar__count tabular-nums">
                Showing {filteredAndSortedProducts.length}{' '}
                {filteredAndSortedProducts.length === 1 ? 'product' : 'products'}
              </p>
            </div>

            <div className="shop-toolbar__sort">
              <label htmlFor="shop-sort-select" className="shop-toolbar__label">
                Sort by
              </label>
              <select
                id="shop-sort-select"
                className="form-select shop-toolbar__select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="products-grid">
            {filteredAndSortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
