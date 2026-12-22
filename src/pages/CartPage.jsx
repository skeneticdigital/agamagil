import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import './CartPage.css';

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeFromCart, clearCart } =
    useCart();
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  const freeShippingThreshold = siteConfig.brand.freeShippingThreshold;
  const qualifiesFreeShipping = subtotal >= freeShippingThreshold;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="page-enter">
      <section className="section cart-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Shopping Cart</span>
          </nav>

          <div className="cart-page__header">
            <div>
              <span className="eyebrow">Your Order</span>
              <h1 className="section-title">Shopping Cart</h1>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                className="cart-page__clear"
                onClick={() => {
                  clearCart();
                  setCheckoutNotice(false);
                }}
              >
                Clear Cart
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="empty-state-box">
              <ShoppingBag size={34} strokeWidth={1.35} aria-hidden="true" />
              <h2 className="empty-state-box__title">Your shopping cart is empty</h2>
              <p className="empty-state-box__text">
                Explore our collection of small-batch bilona ghee, wood-pressed oils, and
                slow-ground spices to add items to your cart.
              </p>
              <Link to="/shop" className="btn btn-primary">
                <span>Explore Shop</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              {/* Line Items Table */}
              <div className="cart-items-panel">
                <div className="cart-items-head" aria-hidden="true">
                  <span>Product</span>
                  <span>Quantity</span>
                  <span className="cart-items-head__total">Total</span>
                </div>

                <ul className="cart-list">
                  {items.map((item) => (
                    <li key={item.key} className="cart-row">
                      <div className="cart-row__product">
                        <Link
                          to={`/product/${item.slug}`}
                          className="cart-row__thumb"
                        >
                          <img src={item.image} alt={item.imageAlt} />
                        </Link>
                        <div className="cart-row__meta">
                          <Link
                            to={`/product/${item.slug}`}
                            className="cart-row__name"
                          >
                            {item.name}
                          </Link>
                          <p className="cart-row__variant">Pack size: {item.variantLabel}</p>
                          <p className="cart-row__unit tabular-nums">
                            {formatPrice(item.price)} each
                          </p>
                          <button
                            type="button"
                            className="cart-row__remove"
                            onClick={() => removeFromCart(item.key)}
                          >
                            <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <div className="cart-row__qty">
                        <div className="cart-qty-control" aria-label={`Quantity for ${item.name}`}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} strokeWidth={1.8} />
                          </button>
                          <span className="tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} strokeWidth={1.8} />
                          </button>
                        </div>
                      </div>

                      <div className="cart-row__total tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cart-items-foot">
                  <Link to="/shop" className="text-link">
                    Continue Shopping
                  </Link>
                </div>
              </div>

              {/* Order Summary Card */}
              <aside className="cart-summary" aria-label="Order summary">
                <h2 className="cart-summary__title">Order Summary</h2>

                <div className="cart-summary__rows">
                  <div className="cart-summary__row">
                    <span>Items ({itemCount})</span>
                    <span className="tabular-nums">{formatPrice(subtotal)}</span>
                  </div>

                  <div className="cart-summary__row">
                    <span>Shipping</span>
                    <span className={qualifiesFreeShipping ? 'cart-summary__free' : ''}>
                      {qualifiesFreeShipping ? 'Complimentary' : 'Calculated at checkout'}
                    </span>
                  </div>
                </div>

                {!qualifiesFreeShipping && (
                  <p className="cart-summary__shipping-tip">
                    Add{' '}
                    <strong className="tabular-nums">
                      {formatPrice(remainingForFreeShipping)}
                    </strong>{' '}
                    more to qualify for complimentary shipping over{' '}
                    {formatPrice(freeShippingThreshold)}.
                  </p>
                )}

                <div className="cart-summary__total">
                  <span>Estimated Total</span>
                  <strong className="tabular-nums">{formatPrice(subtotal)}</strong>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-full cart-summary__checkout"
                  onClick={() => setCheckoutNotice(true)}
                >
                  Proceed to Checkout
                </button>

                {checkoutNotice && (
                  <p className="form-notice cart-summary__notice" role="status">
                    Online payment and order processing are not yet connected on this
                    storefront preview. Your cart items and totals are ready for backend
                    checkout integration.
                  </p>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
