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
} from 'lucide-react';
import {
  SAMPLE_PRODUCTS,
  getDefaultVariant,
  getProductBySlug,
} from '../data/products';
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
  const product = getProductBySlug(slug);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { getReviewStats } = useReviews();

  const [selectedVariantId, setSelectedVariantId] = useState(
    product ? getDefaultVariant(product).id : ''
  );
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('description');
  const [pinCode, setPinCode] = useState('');
  const [pinMessage, setPinMessage] = useState('');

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

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ||
    product.variants[0];
  const saved = isInWishlist(product.id);
  const stats = getReviewStats(product.id);
  const relatedProducts = SAMPLE_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAddToCart = () => {
    addToCart(product, activeVariant, quantity, { openDrawer: true });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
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
                {product.gallery.map((imgSrc, index) => (
                  <button
                    key={`${imgSrc}-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={activeImageIndex === index}
                    aria-label={`View image ${index + 1} of ${product.gallery.length} for ${product.name}`}
                    className={`pdp-thumb ${activeImageIndex === index ? 'is-active' : ''}`}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={imgSrc} alt="" loading="lazy" />
                  </button>
                ))}
              </div>

              <div className="pdp-stage">
                <img
                  src={product.gallery[activeImageIndex] || product.image}
                  alt={product.imageAlt}
                  className="pdp-stage__img"
                />

                {product.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="pdp-stage__nav pdp-stage__nav--prev"
                      onClick={() =>
                        setActiveImageIndex((prev) =>
                          prev === 0 ? product.gallery.length - 1 : prev - 1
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
                          prev === product.gallery.length - 1 ? 0 : prev + 1
                        )
                      }
                      aria-label="Next product image"
                    >
                      <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                    <span className="pdp-stage__counter tabular-nums" aria-live="polite">
                      {activeImageIndex + 1} / {product.gallery.length}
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

              <p className="pdp-lead">{product.shortDescription}</p>

              {/* Variant Selector Cards (Matching GetPured's Clean Radio Cards) */}
              <div className="pdp-variants" role="radiogroup" aria-label="Select pack size">
                {product.variants.map((variant) => {
                  const isSelected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={!variant.inStock}
                      className={`pdp-variant ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setSelectedVariantId(variant.id)}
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
                        {!variant.inStock && (
                          <span className="pdp-variant__soldout">Sold Out</span>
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
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} strokeWidth={1.8} />
                  </button>
                  <span className="tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} strokeWidth={1.8} />
                  </button>
                </div>

                <button
                  type="button"
                  className={`btn btn-primary pdp-add-btn ${justAdded ? 'is-added' : ''}`}
                  onClick={handleAddToCart}
                >
                  {justAdded ? (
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
              <div className="pdp-highlights" aria-label="Product purity highlights">
                {product.highlights.map((item) => {
                  const Icon = HIGHLIGHT_ICONS[item.icon] || Leaf;
                  return (
                    <div key={item.label} className="pdp-highlight">
                      <Icon size={20} strokeWidth={1.45} aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>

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

              {/* Expandable Product Information Accordions */}
              <div className="pdp-accordions">
                <div className="pdp-accordion">
                  <button
                    type="button"
                    className="pdp-accordion__trigger"
                    aria-expanded={openAccordion === 'description'}
                    onClick={() => toggleAccordion('description')}
                  >
                    <span>Description & Craft</span>
                    <ChevronDown
                      size={17}
                      strokeWidth={1.6}
                      className={openAccordion === 'description' ? 'is-open' : ''}
                    />
                  </button>
                  {openAccordion === 'description' && (
                    <div className="pdp-accordion__panel">
                      <p>{product.fullDescription}</p>
                      <p className="pdp-accordion__note">{product.details.originNote}</p>
                    </div>
                  )}
                </div>

                <div className="pdp-accordion">
                  <button
                    type="button"
                    className="pdp-accordion__trigger"
                    aria-expanded={openAccordion === 'ingredients'}
                    onClick={() => toggleAccordion('ingredients')}
                  >
                    <span>Ingredients & Storage</span>
                    <ChevronDown
                      size={17}
                      strokeWidth={1.6}
                      className={openAccordion === 'ingredients' ? 'is-open' : ''}
                    />
                  </button>
                  {openAccordion === 'ingredients' && (
                    <div className="pdp-accordion__panel">
                      <p>
                        <strong>Ingredients:</strong> {product.details.ingredients}
                      </p>
                      <p>
                        <strong>Storage:</strong> {product.details.storage}
                      </p>
                      <p>
                        <strong>Best Before:</strong> {product.details.shelfLife}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pdp-accordion">
                  <button
                    type="button"
                    className="pdp-accordion__trigger"
                    aria-expanded={openAccordion === 'shipping'}
                    onClick={() => toggleAccordion('shipping')}
                  >
                    <span>Packaging & Shipping</span>
                    <ChevronDown
                      size={17}
                      strokeWidth={1.6}
                      className={openAccordion === 'shipping' ? 'is-open' : ''}
                    />
                  </button>
                  {openAccordion === 'shipping' && (
                    <div className="pdp-accordion__panel">
                      <p>
                        Packed securely in food-grade glass to preserve natural aroma and
                        purity in transit. Detailed dispatch timelines and regional
                        shipping terms are listed in our{' '}
                        <Link to="/shipping-policy" className="text-link">
                          Shipping Policy
                        </Link>
                        .
                      </p>
                    </div>
                  )}
                </div>
              </div>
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
  );
}
