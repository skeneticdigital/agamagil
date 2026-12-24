import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Printer, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatPrice, siteConfig } from '../config/siteConfig';
import { openRazorpayCheckout } from '../utils/razorpay';
import './CheckoutPage.css';

const CUSTOMER_STORAGE_KEY = 'agamagil_customer_v1';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { addInvoice } = useStore();

  const [customer] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState('');
  const [orderDone, setOrderDone] = useState(null);

  const freeShippingThreshold = siteConfig.brand.freeShippingThreshold;
  const deliveryFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 60;
  const grandTotal = subtotal + deliveryFee;

  const startPayment = async (modeLabel) => {
    if (items.length === 0 || isPaying) return;
    setError('');
    setIsPaying(true);

    await openRazorpayCheckout({
      amountInRupees: grandTotal,
      items,
      preferredMethod: 'all',
      onSuccess: (response) => {
        setIsPaying(false);
        const ref = response?.razorpay_payment_id || 'Confirmed';
        const invoice = addInvoice({
          paymentMethod: `Razorpay (${modeLabel})`,
          paymentId: ref,
          status: 'Paid',
          customerName: customer?.name || (modeLabel === 'Guest' ? 'Guest Customer' : 'Customer'),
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
        setOrderDone({
          invoiceNumber: invoice.invoiceNumber,
          paymentId: ref,
          amount: grandTotal,
          mode: modeLabel,
        });
        clearCart();
      },
      onError: (msg) => {
        setIsPaying(false);
        setError(msg);
      },
      onDismiss: () => {
        setIsPaying(false);
      },
    });
  };

  if (orderDone) {
    return (
      <div className="page-enter">
        <section className="section checkout-page">
          <div className="container checkout-narrow">
            <div className="empty-state-box" role="status">
              <CheckCircle2 size={38} strokeWidth={1.6} />
              <h1 className="empty-state-box__title">Order Confirmed!</h1>
              <p className="empty-state-box__text">
                Thank you for shopping with Agamagil. Your {orderDone.mode} order of{' '}
                <strong>{formatPrice(orderDone.amount)}</strong> is confirmed.
                <br />
                Invoice: <strong className="tabular-nums">{orderDone.invoiceNumber}</strong>
                {' · '}Ref: <span className="tabular-nums">{orderDone.paymentId}</span>
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
                <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
                  <Printer size={15} />
                  <span>Print Invoice</span>
                </button>
                <Link to="/shop" className="btn btn-primary">
                  <span>Continue Shopping</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page-enter">
        <section className="section checkout-page">
          <div className="container checkout-narrow">
            <div className="empty-state-box">
              <ShoppingBag size={34} strokeWidth={1.4} />
              <h1 className="empty-state-box__title">Your cart is empty</h1>
              <p className="empty-state-box__text">Add pantry essentials to your cart before proceeding to checkout.</p>
              <Link to="/shop" className="btn btn-primary">
                <span>Browse Shop</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <section className="section checkout-page">
        <div className="container checkout-narrow">
          <h1 className="checkout-heading">CHECKOUT</h1>

          <div className="checkout-welcome">
            <p className="checkout-welcome__label">Welcome</p>
            <p className="checkout-welcome__email">
              {customer?.email || 'Ready to complete your Agamagil order'}
            </p>
            <p className="checkout-welcome__summary tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)} item(s) · Total {formatPrice(grandTotal)}
            </p>
          </div>

          <div className="checkout-block">
            <h2 className="checkout-block__title">NEW CUSTOMER CHECKOUT</h2>
            <p className="checkout-block__desc">
              Access member-exclusive benefits now, it&apos;s free.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-full checkout-btn"
              onClick={() => startPayment('Member')}
              disabled={isPaying}
            >
              {isPaying ? 'OPENING RAZORPAY...' : 'CONTINUE TO CHECKOUT'}
            </button>
          </div>

          <div className="checkout-block checkout-block--guest">
            <h2 className="checkout-block__title">Guest Checkout</h2>
            <p className="checkout-block__desc">
              Complete your order quickly with UPI, Cards, Netbanking, or Wallets — no sign-in required.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-full checkout-btn"
              onClick={() => startPayment('Guest')}
              disabled={isPaying}
            >
              {isPaying ? 'OPENING RAZORPAY...' : 'CHECKOUT AS GUEST'}
            </button>
          </div>

          {error && (
            <p className="form-error" role="alert" style={{ marginTop: '1rem' }}>
              {error}
            </p>
          )}

          <div className="checkout-alt-link">
            <Link to="/account">USE ANOTHER EMAIL ADDRESS</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
