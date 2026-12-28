import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplet,
  FlaskConical,
  Heart,
  Leaf,
  Minus,
  Palette,
  Plus,
  ShoppingBag,
  Sun,
  Trash2,
} from 'lucide-react';
import { getDefaultVariant } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useReviews } from '../context/ReviewContext';
import StarRating from '../components/StarRating';
import ReviewSection from '../components/ReviewSection';
import ProductCard from '../components/ProductCard';
import './ProductDetailPage.css';

const HIGHLIGHT_ICONS = {
  droplet: Droplet,
  palette: Palette,
  flask: FlaskConical,
  leaf: Leaf,
  sun: Sun,
};

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { products: SAMPLE_PRODUCTS } = useStore();
  const product = SAMPLE_PRODUCTS.find((p) => p.slug === slug);

  const { items: cartItems, addToCart, clearCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { getReviewStats } = useReviews();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product ? getDefaultVariant(product).id : ''
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('ingredients');
  const [pinCode, setPinCode] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [soldOutPopupVariant, setSoldOutPopupVariant] = useState(null);
  const [buyNowConfirmOpen, setBuyNowConfirmOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedVariantId(getDefaultVariant(product).id);
    setActiveImageIndex(0);
    setQuantity(1);
    setJustAdded(false);
    setPinCode('');
    setPinMessage('');
  }, [product]);

  if (!product) {
    return (
      <section className="section page-enter">
        <div className="container-narrow pdp-not-found">
          <span className="eyebrow">Product Unavailable</span>
          <h1 className="section-title">We could not find that product.</h1>
          <p className="pdp-not-found__text">
            The product link may have changed or been removed. Browse our current
            collection in the shop.
          </p>
          <Link to="/shop" className="btn btn-primary">
            Return to Shop
          </Link>
        </div>
      </section>
    );
  }

  const gallery =
    Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery.slice(0, 5)
      : [product.image];
  const highlights = Array.isArray(product.highlights) ? product.highlights : [];
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const variantStocks = (product.variants || []).map((v) =>
    typeof v.stock === 'number' ? v.stock : v.inStock === false ? 0 : 10
  );
  const hasAnySoldOutVariant = variantStocks.length > 0 && variantStocks.some((s) => s <= 0);
  const activeStock =
    typeof activeVariant?.stock === 'number'
      ? activeVariant.stock
      : activeVariant?.inStock === false
        ? 0
        : 10;
  const isSoldOut = hasAnySoldOutVariant || activeStock <= 0;
  const saved = isInWishlist(product.id);
  const stats = getReviewStats(product.id);
  const relatedProducts = SAMPLE_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAddToCart = () => {
    if (isSoldOut) return;
    const safeQty = Math.min(quantity, activeStock);
    addToCart(product, { ...activeVariant, stock: activeStock }, safeQty, { openDrawer: true });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleBuyNow = () => {
    if (isSoldOut) return;
    if (cartItems.length > 0) {
      setBuyNowConfirmOpen(true);
      return;
    }
    const safeQty = Math.min(quantity, activeStock);
    addToCart(product, { ...activeVariant, stock: activeStock }, safeQty, { openDrawer: true });
  };

  const handlePinCheck = (event) => {
    event.preventDefault();
    const cleaned = pinCode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      setPinMessage('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    setPinMessage(
      `PIN ${cleaned} noted. Live serviceability and delivery estimates will be confirmed once shipping integration is connected.`
    );
  };

  const toggleAccordion = (key) => {
    setOpenAccordion((prev) => (prev === key ? '' : key));
  };

  return (
    <>
      {buyNowConfirmOpen && (
        <div
          className="pdp-soldout-backdrop"
          style={{ position: 'fixed', inset: 0, zIndex: 1200 }}
          role="dialog"
          aria-modal="true"
          onClick={() => setBuyNowConfirmOpen(false)}
        >
          <div className="pdp-soldout-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="pdp-soldout-modal__title">Items Already in Your Cart</h2>
            <p className="pdp-soldout-modal__text">
              You have {cartItems.length} item(s) in your cart. Would you like to include them with{' '}
              <strong>{product.name}</strong> or buy this product only?
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const safeQty = Math.min(quantity, activeStock);
                  addToCart(product, { ...activeVariant, stock: activeStock }, safeQty, { openDrawer: true });
                  setBuyNowConfirmOpen(false);
                }}
              >
                Continue with Existing Cart
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  const safeQty = Math.min(quantity, activeStock);
                  clearCart();
                  addToCart(product, { ...activeVariant, stock: activeStock }, safeQty, { openDrawer: true });
                  setBuyNowConfirmOpen(false);
                }}
              >
                Buy This Product Only
              </button>
            </div>
          </div>
        </div>
      )}
      {soldOutPopupVariant && (
        <div
          className="pdp-soldout-backdrop"
          style={{ position: 'fixed', inset: 0, zIndex: 1200 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-soldout-title"
          onClick={() => setSoldOutPopupVariant(null)}
        >
          <div className="pdp-soldout-modal" onClick={(e) => e.stopPropagation()}>
            <h2 id="pdp-soldout-title" className="pdp-soldout-modal__title">
              Currently Sold Out
            </h2>
            <p className="pdp-soldout-modal__text">
              Sorry! This weight ({soldOutPopupVariant.label}) is currently Sold Out.
              Please choose another available weight option.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSoldOutPopupVariant(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
      <div className="page-enter">
      <section className="pdp-section">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <Link to="/shop">Shop</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">{product.name}</span>
          </nav>

          {/* Main Product Split Showcase (Inspired by GetPured PDP) */}
          <div className="pdp-grid">
            {/* Left: Vertical 5-Image Thumbnails + Large Editorial Product Image */}
            <div className="pdp-gallery">
              <div className="pdp-thumbs" role="tablist" aria-label="Product gallery">
                {gallery.map((imgSrc, index) => (
                  <button
                    key={`${imgSrc}-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={activeImageIndex === index}
                    aria-label={`View image ${index + 1} of ${gallery.length} for ${product.name}`}
                    className={`pdp-thumb ${activeImageIndex === index ? 'is-active' : ''}`}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={imgSrc} alt="" loading="lazy" />
                  </button>
                ))}
              </div>

              <div className="pdp-stage">
                <img
                  src={gallery[activeImageIndex] || product.image}
                  alt={product.imageAlt || product.name}
                  className="pdp-stage__img"
                />

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="pdp-stage__nav pdp-stage__nav--prev"
                      onClick={() =>
                        setActiveImageIndex((prev) =>
                          prev === 0 ? gallery.length - 1 : prev - 1
                        )
                      }
                      aria-label="Previous product image"
                    >
                      <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="pdp-stage__nav pdp-stage__nav--next"
                      onClick={() =>
                        setActiveImageIndex((prev) =>
                          prev === gallery.length - 1 ? 0 : prev + 1
                        )
                      }
                      aria-label="Next product image"
                    >
                      <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span className="pdp-stage__counter tabular-nums" aria-live="polite">
                      {activeImageIndex + 1} / {gallery.length}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Right: Product Info, Variants, Quantity, Cart/Wishlist, Highlights */}
            <div className="pdp-info">
              <span className="eyebrow">{product.subtitle}</span>
              <h1 className="pdp-title">{product.name}</h1>

              <div className="pdp-rating-row">
                <StarRating value={stats.average} size={16} />
                <span className="pdp-rating-score tabular-nums">
                  {stats.count > 0 ? stats.average.toFixed(1) : '0.0'}
                </span>
                <a href="#customer-reviews" className="pdp-rating-link tabular-nums">
                  {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
                </a>
              </div>

              {/* Variant Selector Cards (Matching GetPured's Clean Radio Cards) */}
              <div className="pdp-variants" role="radiogroup" aria-label="Select pack size">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant.id;
                  const vStock =
                    typeof variant.stock === 'number'
                      ? variant.stock
                      : variant.inStock === false
                        ? 0
                        : 10;
                  const vSoldOut = isSoldOut || vStock <= 0;
                  const vLow = !vSoldOut && vStock > 0 && vStock <= 5;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-disabled={vSoldOut}
                      className={`pdp-variant ${isSelected ? 'is-selected' : ''} ${vSoldOut ? 'is-soldout' : ''}`}
                      onClick={() => {
                        if (vSoldOut) {
                          setSoldOutPopupVariant(variant);
                          return;
                        }
                        setSelectedVariantId(variant.id);
                        setQuantity(1);
                      }}
                    >
                      <span className="pdp-variant__left">
                        <span className="pdp-variant__radio" aria-hidden="true">
                          {isSelected && <span className="pdp-variant__radio-dot" />}
                        </span>
                        <span className="pdp-variant__meta">
                          <span className="pdp-variant__label">{variant.label}</span>
                          <span className="pdp-variant__unit tabular-nums">
                            {variant.unitNote}
                          </span>
                        </span>
                      </span>

                      <span className="pdp-variant__right">
                        <span className="pdp-variant__price tabular-nums">
                          {formatPrice(variant.price)}
                        </span>
                        {vSoldOut && (
                          <span className="pdp-variant__soldout">Sold Out</span>
                        )}
                        {vLow && (
                          <span className="pdp-variant__lowstock tabular-nums">
                            Only {vStock} left
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Quantity Stepper + Add to Cart + Wishlist */}
              <div className="pdp-purchase-row">
                <div className="pdp-qty" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={isSoldOut}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} strokeWidth={1.8} />
                  </button>
                  <span className="tabular-nums">{isSoldOut ? 0 : quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(activeStock, q + 1))}
                    disabled={isSoldOut || quantity >= activeStock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} strokeWidth={1.8} />
                  </button>
                </div>

                <button
                  type="button"
                  className="pdp-wishlist-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isSoldOut || quantity <= 1}
                  aria-label="Decrease quantity by 1"
                  title="Remove 1 quantity"
                >
                  <Trash2 size={17} strokeWidth={1.7} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className={`btn btn-primary pdp-add-btn ${justAdded ? 'is-added' : ''}`}
                  onClick={handleAddToCart}
                  disabled={isSoldOut}
                >
                  {isSoldOut ? (
                    <span>Sold Out</span>
                  ) : justAdded ? (
                    <>
                      <Check size={17} strokeWidth={1.9} aria-hidden="true" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={17} strokeWidth={1.65} aria-hidden="true" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="btn btn-secondary pdp-add-btn"
                  onClick={handleBuyNow}
                  disabled={isSoldOut}
                >
                  <span>Buy Now</span>
                </button>

                <button
                  type="button"
                  className={`pdp-wishlist-btn ${saved ? 'is-saved' : ''}`}
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
                  aria-pressed={saved}
                >
                  <Heart
                    size={19}
                    strokeWidth={1.6}
                    fill={saved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* 4-Column Purity Highlights Strip (Inspired by GetPured PDP) */}
              {highlights.length > 0 && (
                <div className="pdp-highlights" aria-label="Product purity highlights">
                  {highlights.map((item) => {
                    const Icon = HIGHLIGHT_ICONS[item.icon] || Leaf;
                    return (
                      <div key={item.label} className="pdp-highlight">
                        <Icon size={20} strokeWidth={1.45} aria-hidden="true" />
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* PIN Code Serviceability Check */}
              <form className="pdp-pin" onSubmit={handlePinCheck}>
                <div className="pdp-pin__row">
                  <label htmlFor="pdp-pincode" className="sr-only">
                    6-digit PIN code
                  </label>
                  <input
                    id="pdp-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="form-input pdp-pin__input"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="6-digit PIN code"
                  />
                  <button type="submit" className="btn btn-subtle pdp-pin__btn">
                    Check
                  </button>
                </div>
                <p className="pdp-pin__sub">
                  Complimentary shipping on orders over{' '}
                  {formatPrice(siteConfig.brand.freeShippingThreshold)}.
                </p>
                {pinMessage && <p className="pdp-pin__result">{pinMessage}</p>}
              </form>

            </div>
          </div>

          {/* Dedicated Customer Reviews Section (Exact Reference Layout) */}
          <ReviewSection product={product} />
        </div>
      </section>

      {/* Related Products Strip */}
      <section className="section pdp-related" aria-labelledby="pdp-related-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">Complete Your Pantry</span>
              <h2 id="pdp-related-heading" className="section-title">
                You may also like
              </h2>
            </div>
            <Link to="/shop" className="text-link">
              View All
            </Link>
          </div>

          <div className="pdp-related__grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </div>
    </>
  );
}
