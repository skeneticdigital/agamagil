import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import './CartDrawer.css';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  const remainingForFreeShipping = Math.max(
    0,
    siteConfig.brand.freeShippingThreshold - subtotal
  );

  return (
    <>
      <div
        className={`cart-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        aria-hidden={!drawerOpen}
        onClick={closeDrawer}
      />

      <aside
        className={`cart-drawer ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Shopping cart summary"
        aria-hidden={!drawerOpen}
      >
        <div className="cart-drawer__head">
          <div className="cart-drawer__title-row">
            <h2 className="cart-drawer__title">Your Cart</h2>
            <span className="cart-drawer__count tabular-nums">({itemCount})</span>
          </div>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
          >
            <X size={20} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__shipping">
            {remainingForFreeShipping > 0 ? (
              <span>
                Add <strong className="tabular-nums">{formatPrice(remainingForFreeShipping)}</strong> more for
                complimentary shipping over {formatPrice(siteConfig.brand.freeShippingThreshold)}.
              </span>
            ) : (
              <span className="cart-drawer__shipping-unlocked">
                Your order qualifies for complimentary shipping.
              </span>
            )}
          </div>
        )}

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <ShoppingBag size={30} strokeWidth={1.3} aria-hidden="true" />
              <p className="cart-drawer__empty-title">Your cart is currently empty</p>
              <p className="cart-drawer__empty-text">
                Explore our small-batch pantry essentials to begin your order.
              </p>
              <Link to="/shop" className="btn btn-primary" onClick={closeDrawer}>
                Browse Shop
              </Link>
            </div>
          ) : (
            <ul className="cart-drawer__list">
              {items.map((item) => (
                <li key={item.key} className="cart-drawer__item">
                  <Link
                    to={`/product/${item.slug}`}
                    className="cart-drawer__thumb"
                    onClick={closeDrawer}
                  >
                    <img src={item.image} alt={item.imageAlt} />
                  </Link>

                  <div className="cart-drawer__info">
                    <div className="cart-drawer__info-top">
                      <div>
                        <Link
                          to={`/product/${item.slug}`}
                          className="cart-drawer__item-name"
                          onClick={closeDrawer}
                        >
                          {item.name}
                        </Link>
                        <p className="cart-drawer__item-variant">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        className="cart-drawer__remove"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`Remove ${item.name} (${item.variantLabel})`}
                      >
                        <Trash2 size={15} strokeWidth={1.6} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="cart-drawer__info-bottom">
                      <div className="cart-drawer__qty" aria-label="Quantity">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} strokeWidth={1.8} />
                        </button>
                        <span className="tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} strokeWidth={1.8} />
                        </button>
                      </div>

                      <span className="cart-drawer__line-price tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__foot">
            <div className="cart-drawer__subtotal">
              <span>Subtotal</span>
              <strong className="tabular-nums">{formatPrice(subtotal)}</strong>
            </div>
            <p className="cart-drawer__note">
              Taxes and shipping details calculated at checkout.
            </p>
            <div className="cart-drawer__actions">
              <Link
                to="/cart"
                className="btn btn-primary btn-full"
                onClick={closeDrawer}
              >
                View Cart
              </Link>
              <button
                type="button"
                className="btn btn-subtle btn-full"
                onClick={closeDrawer}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
