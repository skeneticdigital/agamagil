import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Minus, Plus, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../config/siteConfig';
import { getDefaultVariant } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useReviews } from '../context/ReviewContext';
import StarRating from './StarRating';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { getReviewStats } = useReviews();
  const [justAdded, setJustAdded] = useState(false);
  const [qty, setQty] = useState(1);

  const defaultVariant = getDefaultVariant(product);
  const saved = isInWishlist(product.id);
  const stats = getReviewStats(product.id);

  // Business rule: if ANY weight variant has 0 stock, the entire product is Sold Out
  const variantStocks = (product.variants || []).map((v) =>
    typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10
  );
  const totalStock = variantStocks.length > 0 ? variantStocks.reduce((a, b) => a + b, 0) : 10;
  const hasSoldOutVariant = variantStocks.length > 0 && variantStocks.some((s) => s <= 0);
  const isSoldOut = hasSoldOutVariant || totalStock <= 0;
  const lowStockCount = !isSoldOut && totalStock <= 5 ? totalStock : null;

  const handleAddToCart = () => {
    if (isSoldOut) return;
    addToCart(product, defaultVariant, qty, { openDrawer: true });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link
          to={`/product/${product.slug}`}
          className="product-card__image-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.imageAlt}
            className="product-card__image"
            loading="lazy"
          />
        </Link>

        <button
          type="button"
          className={`product-card__wishlist ${saved ? 'is-saved' : ''}`}
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
        >
          <Heart
            size={18}
            strokeWidth={1.6}
            fill={saved ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="product-card__body">
        <div className="product-card__title-row">
          <h3 className="product-card__title">
            <Link to={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          {isSoldOut ? (
            <span className="product-card__stock-badge is-out">Sold out</span>
          ) : lowStockCount !== null ? (
            <span className="product-card__stock-badge is-low tabular-nums">
              Only {lowStockCount} left
            </span>
          ) : null}
        </div>
        {product.tamilName && (
          <p className="product-card__tamil">{product.tamilName}</p>
        )}

        <div className="product-card__rating">
          <StarRating value={stats.average} size={14} />
          <span className="product-card__rating-text tabular-nums">
            {stats.count > 0
              ? `${stats.average.toFixed(1)} (${stats.count})`
              : 'No reviews yet'}
          </span>
        </div>

        <div className="product-card__footer">
          <div className="product-card__price-group">
            <span className="product-card__price-prefix">Starts at</span>
            <span className="product-card__price tabular-nums">
              {formatPrice(defaultVariant.price)}
            </span>
          </div>

          <div className="product-card__actions">
            {!isSoldOut && (
              <div className="product-card__qty" aria-label="Select quantity">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={12} strokeWidth={2} />
                </button>
                <span className="tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(totalStock, q + 1))}
                  disabled={qty >= totalStock}
                  aria-label="Increase quantity"
                >
                  <Plus size={12} strokeWidth={2} />
                </button>
              </div>
            )}

            <button
              type="button"
              className={`btn btn-primary product-card__cta ${justAdded ? 'is-added' : ''}`}
              onClick={handleAddToCart}
              disabled={isSoldOut}
            >
            {justAdded ? (
              <>
                <Check size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag size={15} strokeWidth={1.7} aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
