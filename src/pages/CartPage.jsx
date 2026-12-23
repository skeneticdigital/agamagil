import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Heart, Plus, Printer, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useStore } from '../context/StoreContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import { openRazorpayCheckout } from '../utils/razorpay';
import './CartPage.css';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addInvoice } = useStore();

  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [discountNotice, setDiscountNotice] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [codOpen, setCodOpen] = useState(false);
  const [codForm, setCodForm] = useState({ name: '', phone: '', address: '' });

  const freeShippingThreshold = siteConfig.brand.freeShippingThreshold;
  const qualifiesFreeShipping = subtotal >= freeShippingThreshold;
  const deliveryFee = qualifiesFreeShipping || subtotal === 0 ? 0 : 60;
  const grandTotal = subtotal + deliveryFee;

  const handleApplyDiscount = (event) => {
    event.preventDefault();
    if (!discountCode.trim()) {
      setDiscountNotice('Enter a valid promo code to apply.');
      return;
    }
    setDiscountNotice('Promo code validation will activate once checkout backend is connected.');
  };

  const handleRazorpayPayment = async (preferredMethod = 'all') => {
    if (items.length === 0 || isPaying) return;
    setPaymentError('');
    setCodOpen(false);
    setIsPaying(true);

    await openRazorpayCheckout({
      amountInRupees: grandTotal,
      items,
      preferredMethod,
      onSuccess: (response) => {
        setIsPaying(false);
        const modeLabel = preferredMethod === 'all' ? 'Razorpay' : `Razorpay (${preferredMethod.toUpperCase()})`;
        const paymentRef = response?.razorpay_payment_id || 'Confirmed';
        const invoice = addInvoice({
          paymentMethod: modeLabel,
          paymentId: paymentRef,
          status: 'Paid',
          customerName: 'Online Customer',
          customerPhone: '',
          customerAddress: '',
          items: items.map((it) => ({
            name: it.name,
            variantLabel: it.variantLabel || '',
            quantity: it.quantity,
            price: it.price,
          })),
          subtotal,
          deliveryFee,
          total: grandTotal,
        });
        setPaymentSuccess({
          mode: modeLabel,
          paymentId: paymentRef,
          invoiceNumber: invoice.invoiceNumber,
          amount: grandTotal,
        });
        clearCart();
      },
      onError: (errMsg) => {
        setIsPaying(false);
        setPaymentError(errMsg);
      },
      onDismiss: () => {
        setIsPaying(false);
      },
    });
  };

  const handleCodSubmit = (event) => {
    event.preventDefault();
    if (!codForm.name.trim() || !codForm.phone.trim() || !codForm.address.trim()) {
      setPaymentError('Please enter your name, phone number, and delivery address for Cash on Delivery.');
      return;
    }
    setPaymentError('');
    const lines = [
      'Hello Agamagil, I would like to place a Cash on Delivery order:',
      '',
      ...items.map((item) => `• ${item.name} x${item.quantity} — ${formatPrice(item.price * item.quantity)}`),
      '',
      `Total: ${formatPrice(grandTotal)}`,
      `Name: ${codForm.name.trim()}`,
      `Phone: ${codForm.phone.trim()}`,
      `Address: ${codForm.address.trim()}`,
    ];
    const invoice = addInvoice({
      paymentMethod: 'Cash on Delivery',
      paymentId: 'COD-WhatsApp',
      status: 'Pending COD',
      customerName: codForm.name.trim(),
      customerPhone: codForm.phone.trim(),
      customerAddress: codForm.address.trim(),
      items: items.map((it) => ({
        name: it.name,
        variantLabel: it.variantLabel || '',
        quantity: it.quantity,
        price: it.price,
      })),
      subtotal,
      deliveryFee,
      total: grandTotal,
    });
    const whatsappUrl = `https://wa.me/919894768496?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setPaymentSuccess({
      mode: 'Cash on Delivery (WhatsApp)',
      paymentId: 'Order sent to +91 9894768496',
      invoiceNumber: invoice.invoiceNumber,
      amount: grandTotal,
    });
    clearCart();
    setCodOpen(false);
  };

  return (
    <div className="page-enter">
      <section className="section cart-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Shopping Cart</span>
          </nav>

          {/* Subtle Top Promo Strip (Reference Layout) */}
          <div className="cart-promo-bar">
            {qualifiesFreeShipping
              ? `FREE SHIPPING UNLOCKED ON YOUR ORDER`
              : `FREE SHIPPING ON ORDERS ABOVE ${formatPrice(freeShippingThreshold)}`}
          </div>

          {paymentSuccess ? (
            <div className="empty-state-box cart-success-box" role="status">
              <CheckCircle2 size={38} strokeWidth={1.6} aria-hidden="true" />
              <h1 className="empty-state-box__title">Thank you for your order!</h1>
              <p className="empty-state-box__text">
                Your {paymentSuccess.mode} order of{' '}
                <strong>{formatPrice(paymentSuccess.amount)}</strong> has been received.
                <br />
                Invoice: <strong className="tabular-nums">{paymentSuccess.invoiceNumber}</strong>
                {' · '}Ref: <span className="tabular-nums">{paymentSuccess.paymentId}</span>
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => window.print()}
                >
                  <Printer size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>Print Invoice</span>
                </button>
                <Link to="/shop" className="btn btn-primary">
                  <span>Continue Shopping</span>
                  <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-state-box">
              <ShoppingBag size={34} strokeWidth={1.35} aria-hidden="true" />
              <h1 className="empty-state-box__title">Your shopping cart is empty</h1>
              <p className="empty-state-box__text">
                Explore our collection of oils, Kangeyam ghee, spices, masala powders,
                and dry fruits to begin your order.
              </p>
              <Link to="/shop" className="btn btn-primary">
                <span>Explore Shop</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="cart-split">
              {/* Left Column: Clean Line Items */}
              <div className="cart-items-col">
                <ul className="cart-list">
                  {items.map((item) => {
                    const saved = isInWishlist(item.productId);
                    return (
                      <li key={item.key} className="cart-item">
                        <div className="cart-item__media">
                          <Link to={`/product/${item.slug}`} className="cart-item__thumb">
                            <img src={item.image} alt={item.imageAlt} />
                          </Link>
                          <button
                            type="button"
                            className={`cart-item__wish ${saved ? 'is-saved' : ''}`}
                            onClick={() => toggleWishlist(item.productId)}
                            aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                          >
                            <Heart
                              size={16}
                              strokeWidth={1.65}
                              fill={saved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>

                        <div className="cart-item__details">
                          <div className="cart-item__top">
                            <div>
                              <span className="cart-item__brand">AGAMAGIL</span>
                              <h2 className="cart-item__name">
                                <Link to={`/product/${item.slug}`}>{item.name}</Link>
                              </h2>
                              <p className="cart-item__price tabular-nums">
                                {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>

                          <dl className="cart-item__specs">
                            <div>
                              <dt>Pack size</dt>
                              <dd>{item.variantLabel}</dd>
                            </div>
                            <div>
                              <dt>Quantity</dt>
                              <dd className="tabular-nums">{item.quantity}</dd>
                            </div>
                            <div>
                              <dt>Total</dt>
                              <dd className="tabular-nums cart-item__spec-total">
                                {formatPrice(item.price * item.quantity)}
                              </dd>
                            </div>
                          </dl>

                          <div className="cart-item__stepper" aria-label={`Quantity for ${item.name}`}>
                            <button
                              type="button"
                              onClick={() =>
                                item.quantity === 1
                                  ? removeFromCart(item.key)
                                  : updateQuantity(item.key, item.quantity - 1)
                              }
                              aria-label={item.quantity === 1 ? 'Remove item' : 'Decrease quantity'}
                            >
                              <Trash2 size={15} strokeWidth={1.6} />
                            </button>
                            <span className="tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={15} strokeWidth={1.7} />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Right Column: Reference Checkout & Payment Panel */}
              <aside className="cart-summary-col" aria-label="Order summary">
                {/* Discounts Row */}
                <div className="cart-discount-row">
                  <span className="cart-discount-row__label">DISCOUNTS</span>
                  <button
                    type="button"
                    className="cart-discount-row__btn"
                    onClick={() => setDiscountOpen((prev) => !prev)}
                  >
                    {discountOpen ? 'CLOSE' : 'ADD'}
                  </button>
                </div>

                {discountOpen && (
                  <form className="cart-discount-form" onSubmit={handleApplyDiscount}>
                    <input
                      type="text"
                      className="form-input"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value)}
                      placeholder="Enter promo code"
                    />
                    <button type="submit" className="btn btn-secondary">
                      Apply
                    </button>
                    {discountNotice && (
                      <p className="cart-discount-form__note">{discountNotice}</p>
                    )}
                  </form>
                )}

                <div className="cart-totals">
                  <div className="cart-totals__row">
                    <span>Order value</span>
                    <span className="tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="cart-totals__row">
                    <span>Estimated delivery fee</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Free' : formatPrice(deliveryFee)}
                    </span>
                  </div>
                  <div className="cart-totals__row cart-totals__row--grand">
                    <strong>TOTAL</strong>
                    <strong className="tabular-nums">{formatPrice(grandTotal)}</strong>
                  </div>
                </div>

                <div className="cart-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-full cart-action-btn"
                    onClick={() => handleRazorpayPayment('all')}
                    disabled={isPaying}
                  >
                    {isPaying ? 'OPENING RAZORPAY...' : 'CONTINUE TO CHECKOUT'}
                  </button>

                  <p className="cart-guest-note">
                    Guest checkout enabled — no sign-in required.
                  </p>

                  <Link
                    to="/account"
                    className="btn btn-secondary btn-full cart-action-btn"
                  >
                    SIGN IN (OPTIONAL)
                  </Link>
                </div>

                {paymentError && (
                  <p className="form-error cart-checkout-notice" role="alert">
                    {paymentError}
                  </p>
                )}

                {codOpen && (
                  <form className="cart-cod-form" onSubmit={handleCodSubmit}>
                    <p className="cart-cod-form__title">Cash on Delivery Details</p>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Full name"
                      value={codForm.name}
                      onChange={(e) => setCodForm((p) => ({ ...p, name: e.target.value }))}
                      required
                    />
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="Mobile number"
                      value={codForm.phone}
                      onChange={(e) => setCodForm((p) => ({ ...p, phone: e.target.value }))}
                      required
                    />
                    <textarea
                      className="form-textarea cart-cod-form__addr"
                      placeholder="Full delivery address with pincode"
                      value={codForm.address}
                      onChange={(e) => setCodForm((p) => ({ ...p, address: e.target.value }))}
                      required
                    />
                    <button type="submit" className="btn btn-primary btn-full cart-action-btn">
                      CONFIRM COD ORDER ON WHATSAPP
                    </button>
                  </form>
                )}

                {/* Clickable Payment Method Logos (Original Brand Icons) */}
                <div className="cart-payments" role="group" aria-label="Choose a payment method">
                  {/* VISA */}
                  <button
                    type="button"
                    className="cart-pay-icon"
                    title="Pay with Visa via Razorpay"
                    onClick={() => handleRazorpayPayment('card')}
                    disabled={isPaying}
                  >
                    <svg viewBox="0 0 56 20" width="44" height="16" aria-label="Pay with Visa">
                      <text
                        x="2"
                        y="16"
                        fill="#1434CB"
                        fontFamily="Arial, Helvetica, sans-serif"
                        fontWeight="800"
                        fontStyle="italic"
                        fontSize="18"
                        letterSpacing="-0.5"
                      >
                        VISA
                      </text>
                    </svg>
                  </button>

                  {/* Mastercard */}
                  <button
                    type="button"
                    className="cart-pay-icon"
                    title="Pay with Mastercard via Razorpay"
                    onClick={() => handleRazorpayPayment('card')}
                    disabled={isPaying}
                  >
                    <svg viewBox="0 0 38 24" width="34" height="22" aria-label="Pay with Mastercard">
                      <circle cx="13" cy="12" r="9.5" fill="#EB001B" />
                      <circle cx="25" cy="12" r="9.5" fill="#F79E1B" />
                      <path
                        d="M19 4.5a9.48 9.48 0 0 0 0 15 9.48 9.48 0 0 0 0-15z"
                        fill="#FF5F00"
                      />
                    </svg>
                  </button>

                  {/* Cash on Delivery */}
                  <button
                    type="button"
                    className={`cart-pay-icon cart-pay-icon--cod ${codOpen ? 'is-active' : ''}`}
                    title="Order with Cash on Delivery"
                    onClick={() => {
                      setPaymentError('');
                      setCodOpen((prev) => !prev);
                    }}
                  >
                    <svg viewBox="0 0 64 24" width="54" height="20" aria-label="Cash on Delivery">
                      <text
                        x="32"
                        y="10"
                        textAnchor="middle"
                        fill="#1A1A1A"
                        fontFamily="Arial, Helvetica, sans-serif"
                        fontWeight="700"
                        fontSize="7.5"
                        letterSpacing="0.4"
                      >
                        CASH ON
                      </text>
                      <text
                        x="32"
                        y="19"
                        textAnchor="middle"
                        fill="#1A1A1A"
                        fontFamily="Arial, Helvetica, sans-serif"
                        fontWeight="700"
                        fontSize="7.5"
                        letterSpacing="0.4"
                      >
                        DELIVERY
                      </text>
                    </svg>
                  </button>

                  {/* UPI */}
                  <button
                    type="button"
                    className="cart-pay-icon"
                    title="Pay with UPI via Razorpay"
                    onClick={() => handleRazorpayPayment('upi')}
                    disabled={isPaying}
                  >
                    <svg viewBox="0 0 68 24" width="56" height="20" aria-label="Pay with UPI">
                      <text
                        x="2"
                        y="17"
                        fill="#4B4F54"
                        fontFamily="Arial, Helvetica, sans-serif"
                        fontWeight="800"
                        fontStyle="italic"
                        fontSize="16"
                        letterSpacing="0.5"
                      >
                        UPI
                      </text>
                      <polygon points="44,5 52,12 44,19" fill="#F37021" />
                      <polygon points="50,5 58,12 50,19" fill="#097939" />
                    </svg>
                  </button>
                </div>

                <div className="cart-fineprint">
                  <p>
                    Prices and delivery costs are not confirmed until you&apos;ve reached
                    the checkout.
                  </p>
                  <p>
                    7 days return support for damaged or incorrect items. Read more
                    about our{' '}
                    <Link to="/return-refund-policy">refund and return policy</Link>.
                  </p>
                  <p>
                    Need help? Please contact{' '}
                    <Link to="/contact">Customer Support</Link>.
                  </p>
                </div>

                <Link to="/shipping-policy" className="cart-delivery-link">
                  DELIVERY AND RETURN OPTIONS
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
