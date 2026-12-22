import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { SAMPLE_PRODUCTS, getDefaultVariant } from '../data/products';
import { useReviews } from '../context/ReviewContext';
import './ShopPage.css';

export default function ShopPage() {
  const [sortBy, setSortBy] = useState('featured');
  const { getReviewStats } = useReviews();

  const sortedProducts = useMemo(() => {
    const list = [...SAMPLE_PRODUCTS];
    if (sortBy === 'price-asc') {
      return list.sort(
        (a, b) => getDefaultVariant(a).price - getDefaultVariant(b).price
      );
    }
    if (sortBy === 'price-desc') {
      return list.sort(
        (a, b) => getDefaultVariant(b).price - getDefaultVariant(a).price
      );
    }
    if (sortBy === 'rating-desc') {
      return list.sort(
        (a, b) =>
          getReviewStats(b.id).average - getReviewStats(a.id).average
      );
    }
    return list;
  }, [sortBy, getReviewStats]);

  return (
    <div className="page-enter">
      <section className="shop-header">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Shop</span>
          </nav>

          <div className="shop-header__intro">
            <span className="eyebrow">Agamagil Pantry</span>
            <h1 className="shop-header__title">Shop All Essentials</h1>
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
            <p className="shop-toolbar__count tabular-nums">
              Showing {sortedProducts.length}{' '}
              {sortedProducts.length === 1 ? 'product' : 'products'}
            </p>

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
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
