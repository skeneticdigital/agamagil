import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { SAMPLE_PRODUCTS, getDefaultVariant } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../config/siteConfig';
import StarRating from '../components/StarRating';
import { useReviews } from '../context/ReviewContext';
import './WishlistPage.css';

export default function WishlistPage() {
  const { productIds, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { getReviewStats } = useReviews();

  const savedProducts = SAMPLE_PRODUCTS.filter((p) => productIds.includes(p.id));

  const handleMoveToCart = (product) => {
    addToCart(product, getDefaultVariant(product), 1, { openDrawer: true });
  };

  return (
    <div className="page-enter">
      <section className="section wishlist-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Wishlist</span>
          </nav>

          <div className="wishlist-page__header">
            <span className="eyebrow">Saved Items</span>
            <h1 className="section-title">Your Wishlist</h1>
            <p className="section-subtitle">
              Keep track of your favourite Agamagil essentials and move them to your cart
              whenever you are ready.
            </p>
          </div>

          {savedProducts.length === 0 ? (
            <div className="empty-state-box">
              <Heart size={34} strokeWidth={1.35} aria-hidden="true" />
              <h2 className="empty-state-box__title">No saved items yet</h2>
              <p className="empty-state-box__text">
                Tap the heart icon on any product in the shop to save it here for later.
              </p>
              <Link to="/shop" className="btn btn-primary">
                <span>Browse Shop</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {savedProducts.map((product) => {
                const defaultVariant = getDefaultVariant(product);
                const stats = getReviewStats(product.id);

                return (
                  <article key={product.id} className="wishlist-card">
                    <Link
                      to={`/product/${product.slug}`}
                      className="wishlist-card__media"
                    >
                      <img src={product.image} alt={product.imageAlt} />
                    </Link>

                    <div className="wishlist-card__body">
                      <span className="wishlist-card__meta">
                        {product.category} · {defaultVariant.label}
                      </span>

                      <h2 className="wishlist-card__title">
                        <Link to={`/product/${product.slug}`}>{product.name}</Link>
                      </h2>

                      <div className="wishlist-card__rating">
                        <StarRating value={stats.average} size={14} />
                        <span className="tabular-nums">
                          {stats.count > 0 ? `${stats.average.toFixed(1)} (${stats.count})` : '0 reviews'}
                        </span>
                      </div>

                      <p className="wishlist-card__price tabular-nums">
                        {formatPrice(defaultVariant.price)}
                      </p>

                      <div className="wishlist-card__actions">
                        <button
                          type="button"
                          className="btn btn-primary wishlist-card__add"
                          onClick={() => handleMoveToCart(product)}
                        >
                          <ShoppingBag size={15} strokeWidth={1.7} aria-hidden="true" />
                          <span>Add to Cart</span>
                        </button>

                        <button
                          type="button"
                          className="wishlist-card__remove"
                          onClick={() => removeFromWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                        >
                          <Trash2 size={15} strokeWidth={1.6} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
