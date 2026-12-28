import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CATEGORY_META, getDefaultVariant } from '../data/products';
import { useStore } from '../context/StoreContext';
import { useReviews } from '../context/ReviewContext';
import Reveal from '../components/Reveal';
import './ShopPage.css';

export default function ShopPage() {
  const { products: SAMPLE_PRODUCTS, categoryNames: PRODUCT_CATEGORIES } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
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
    const q = searchQuery.trim().toLowerCase();
    let base =
      activeCategory === 'All'
        ? [...SAMPLE_PRODUCTS]
        : SAMPLE_PRODUCTS.filter((p) => p.category === activeCategory);

    if (q) {
      base = base.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.tamilName && p.tamilName.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }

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
  }, [activeCategory, searchQuery, sortBy, getReviewStats]);

  const activeMeta = CATEGORY_META[activeCategory];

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
            <span className="eyebrow">
              {activeMeta ? activeMeta.tamil : 'Agamagil Product Catalogue'}
            </span>
            <h1 className="shop-header__title">
              {activeCategory === 'All'
                ? 'Shop All Essentials'
                : activeCategory}
            </h1>
            <p className="shop-header__subtitle">
              {activeMeta
                ? activeMeta.description
                : `Explore all ${SAMPLE_PRODUCTS.length} natural kitchen essentials across 4 categories — Oils & Ghee, Spices, Masala Powders, and Nuts & Dry Fruits.`}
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
            </div>

            <div className="shop-toolbar__controls">
              <div className="shop-search">
                <Search size={15} strokeWidth={1.7} className="shop-search__icon" aria-hidden="true" />
                <label htmlFor="shop-search-input" className="sr-only">
                  Search products
                </label>
                <input
                  id="shop-search-input"
                  type="text"
                  className="form-input shop-search__input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="shop-search__clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={14} strokeWidth={1.8} />
                  </button>
                )}
              </div>

              <div className="shop-toolbar__sort">
                <label htmlFor="shop-sort-select" className="shop-toolbar__label">
                  Sort by
                </label>
                <div className="shop-sort-wrap">
                  <ChevronDown
                    size={15}
                    strokeWidth={1.9}
                    className="shop-sort-chevron"
                    aria-hidden="true"
                  />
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
            </div>
          </div>

          <p className="shop-count-line tabular-nums">
            Showing {filteredAndSortedProducts.length} of {SAMPLE_PRODUCTS.length}{' '}
            products
          </p>

          {filteredAndSortedProducts.length === 0 ? (
            <div className="shop-empty">
              <p>No products matched “{searchQuery}”.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  handleCategoryChange('All');
                }}
              >
                Show All {SAMPLE_PRODUCTS.length} Products
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filteredAndSortedProducts.map((product) => (
                <Reveal key={product.id}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
