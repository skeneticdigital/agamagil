import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CreditCard,
  FileText,
  Home,
  Briefcase,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatPrice } from '../config/siteConfig';
import BrandLogo from './BrandLogo';
import './CartDrawer.css';

const SAVED_ADDR_KEY = 'agamagil_saved_address_v1';
const SAVED_EMAIL_KEY = 'agamagil_otp_email_v1';
const COUPONS_STORAGE_KEY = 'agamagil_coupons_v1';

const DEFAULT_COUPONS = [
  { code: 'AGAMAGIL8', label: 'Extra 8% off on orders above ₹899', type: 'pct', value: 8, min: 899 },
  { code: 'PURE10', label: 'Extra 10% off on orders above ₹1,499', type: 'pct', value: 10, min: 1499 },
  { code: 'FIRST50', label: 'Flat ₹50 off on any order', type: 'flat', value: 50, min: 199 },
];

function loadCoupons() {
  try {
    const raw = localStorage.getItem(COUPONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return DEFAULT_COUPONS;
}

const INDIAN_STATES = [
  'Tamil Nadu',
  'Kerala',
  'Karnataka',
  'Andhra Pradesh',
  'Telangana',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'West Bengal',
  'Other',
];

const INDIAN_CITIES = [
  'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli',
  'Erode', 'Vellore', 'Thoothukudi', 'Dindigul', 'Thanjavur', 'Virudhunagar',
  'Sivakasi', 'Srivilliputtur', 'Karur', 'Namakkal', 'Nagercoil', 'Kanchipuram',
  'Tiruppur', 'Hosur', 'Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi',
  'Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Hyderabad',
  'Visakhapatnam', 'Vijayawada', 'Tirupati', 'Mumbai', 'Pune', 'Nagpur',
  'Nashik', 'New Delhi', 'Noida', 'Gurugram', 'Ahmedabad', 'Surat',
  'Vadodara', 'Rajkot', 'Kolkata', 'Jaipur', 'Lucknow', 'Bhopal', 'Indore',
  'Chandigarh', 'Patna', 'Bhubaneswar', 'Guwahati', 'Puducherry',
];

function loadSavedAddress() {
  try {
    const raw = localStorage.getItem(SAVED_ADDR_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    addToCart,
    clearCart,
  } = useCart();
  const { products, addInvoice } = useStore();
  const navigate = useNavigate();

  // Steps: 'cart' | 'otp' | 'address' | 'summary' | 'payment' | 'success'
  const [step, setStep] = useState('cart');
  const [showCoupons, setShowCoupons] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [summaryOpen, setSummaryOpen] = useState(true);

  // Email OTP state
  const [otpEmail, setOtpEmail] = useState(() => {
    try {
      return localStorage.getItem(SAVED_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [isEmailVerified, setIsEmailVerified] = useState(() => {
    try {
      return Boolean(localStorage.getItem(SAVED_EMAIL_KEY));
    } catch {
      return false;
    }
  });
  const [coupons, setCoupons] = useState(loadCoupons);

  useEffect(() => {
    if (!otpSent || otpTimer <= 0) return undefined;
    const t = window.setInterval(() => {
      setOtpTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [otpSent, otpTimer]);

  useEffect(() => {
    if (drawerOpen) {
      setCoupons(loadCoupons());
    }
  }, [drawerOpen]);

  // Address state
  const [address, setAddress] = useState(() => (
    loadSavedAddress() || {
      pincode: '',
      street: '',
      city: '',
      state: 'Tamil Nadu',
      fullName: '',
      email: '',
      label: 'Home',
    }
  ));
  const [addrError, setAddrError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMsg, setPinMsg] = useState('');
  const [editCityState, setEditCityState] = useState(false);
  const [removeConfirmItem, setRemoveConfirmItem] = useState(null);
  const [billingOpen, setBillingOpen] = useState(false);
  const [billing, setBilling] = useState({
    gstin: '',
    businessName: '',
    sameAsDelivery: true,
    street: '',
    pincode: '',
    city: '',
    state: 'Tamil Nadu',
  });

  const handlePincodeChange = async (val) => {
    const pin = val.replace(/\D/g, '').slice(0, 6);
    setAddress((prev) => ({ ...prev, pincode: pin }));
    setPinMsg('');
    if (pin.length !== 6) return;
    setPinLoading(true);
    try {
      const resp = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      const data = await resp.json();
      const postOffice = data?.[0]?.PostOffice?.[0];
      if (data?.[0]?.Status === 'Success' && postOffice) {
        setAddress((prev) => ({
          ...prev,
          city: postOffice.District || prev.city,
          state: postOffice.State || prev.state,
        }));
        setEditCityState(false);
        setPinMsg('');
      } else {
        setPinMsg('Invalid PIN code. Please enter city and state manually.');
      }
    } catch {
      setPinMsg('Could not look up PIN code.');
    } finally {
      setPinLoading(false);
    }
  };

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

  // Reset to cart when drawer closes if order succeeded
  useEffect(() => {
    if (!drawerOpen && step === 'success') {
      setStep('cart');
    }
  }, [drawerOpen, step]);

  // MRP & Discount calculations
  const totalMrp = useMemo(
    () =>
      items.reduce((sum, item) => {
        const sale = Number(item.unitPrice || item.price || 0);
        const mrp = Math.round(sale * 1.25);
        return sum + mrp * item.quantity;
      }, 0),
    [items]
  );

  const mrpDiscount = Math.max(0, totalMrp - subtotal);

  // Automatic tier discount hint
  const tier1 = 899;
  const tier2 = 1499;
  const progressPct = Math.min(100, (subtotal / tier2) * 100);
  const amountForTier1 = Math.max(0, tier1 - subtotal);
  const amountForTier2 = Math.max(0, tier2 - subtotal);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || subtotal < appliedCoupon.min) return 0;
    if (appliedCoupon.type === 'pct') {
      return Math.round((subtotal * appliedCoupon.value) / 100);
    }
    return Math.min(appliedCoupon.value, subtotal);
  }, [appliedCoupon, subtotal]);

  const finalTotal = Math.max(0, subtotal - couponDiscount);
  const onlineExtraDiscount = Math.round(finalTotal * 0.05 * 100) / 100;
  const onlinePayTotal = Math.max(0, Math.round((finalTotal - onlineExtraDiscount) * 100) / 100);
  const totalSaved = mrpDiscount + couponDiscount;

  const recommended = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    return products.filter((p) => !inCartIds.has(p.id)).slice(0, 4);
  }, [products, items]);

  const handleApplyCoupon = (codeRaw) => {
    const code = String(codeRaw || couponInput).trim().toUpperCase();
    const match = coupons.find((c) => c.code === code);
    if (!match) {
      setCouponError('Invalid coupon code.');
      return;
    }
    if (subtotal < Number(match.min || 0)) {
      setCouponError(`Add ${formatPrice(Number(match.min) - subtotal)} more to use ${match.code}.`);
      return;
    }
    setAppliedCoupon(match);
    setCouponInput(match.code);
    setCouponError('');
    setShowCoupons(false);
  };

  const handleCheckoutClick = () => {
    if (items.length === 0) return;
    if (isEmailVerified && otpEmail.includes('@')) {
      const saved = loadSavedAddress();
      if (saved && saved.street && saved.pincode && saved.fullName) {
        setStep('summary');
      } else {
        setStep('address');
      }
    } else {
      setStep('otp');
    }
  };

  const handleSendOtp = async () => {
    const clean = otpEmail.trim().toLowerCase();
    if (!clean || !clean.includes('@') || !clean.includes('.')) {
      setOtpError('Please enter a valid email address.');
      return;
    }
    setOtpEmail(clean);
    setAddress((prev) => ({ ...prev, email: prev.email || clean }));
    setOtpError('');
    setOtpCode('');
    try {
      const apiBase = import.meta.env.VITE_API_URL || '';
      const resp = await fetch(`${apiBase}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setOtpError(data.error || 'Failed to send OTP email.');
        return;
      }
      setOtpSent(true);
      setOtpToken(data.token || '');
      setOtpTimer(data.expiresIn || 30);
    } catch {
      // Production static hosting fallback (no local Node server reachable)
      setOtpSent(true);
      setOtpTimer(30);
      setOtpError('OTP server offline — use verification code 123456 to continue.');
    }
  };

  const handleVerifyOtp = async () => {
    if (otpTimer <= 0) {
      setOtpError('OTP expired. Please click Resend OTP.');
      return;
    }
    if (otpCode.trim().length < 6) {
      setOtpError('Enter the 6-digit OTP sent to your email.');
      return;
    }
    try {
      const apiBase = import.meta.env.VITE_API_URL || '';
      const resp = await fetch(`${apiBase}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: otpEmail, otp: otpCode.trim(), token: otpToken }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setOtpError(data.error || 'Invalid OTP.');
        return;
      }
    } catch {
      if (otpCode.trim() !== '123456') {
        setOtpError('Enter 123456 to verify while OTP server is offline.');
        return;
      }
    }
    setIsEmailVerified(true);
    setOtpError('');
    setOtpTimer(0);
    try {
      localStorage.setItem(SAVED_EMAIL_KEY, otpEmail);
    } catch {}
    const saved = loadSavedAddress();
    if (saved && saved.street && saved.pincode && saved.fullName) {
      setStep('summary');
    } else {
      setStep('address');
    }
  };

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!address.pincode.trim() || address.pincode.trim().length < 6) {
      setAddrError('Please enter a valid 6-digit pincode.');
      return;
    }
    if (!address.street.trim() || !address.city.trim() || !address.fullName.trim()) {
      setAddrError('Please fill in all required address fields.');
      return;
    }
    if (!address.email.trim() || !address.email.includes('@')) {
      setAddrError('Please enter a valid email address.');
      return;
    }
    setAddrError('');
    try {
      localStorage.setItem(SAVED_ADDR_KEY, JSON.stringify(address));
    } catch {}
    setStep('summary');
  };

  const handleLogoutEmail = () => {
    setIsEmailVerified(false);
    setOtpSent(false);
    setOtpCode('');
    try {
      localStorage.removeItem(SAVED_EMAIL_KEY);
    } catch {}
    setStep('otp');
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window === 'undefined') return resolve(false);
      if (window.Razorpay) return resolve(true);
      const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(true));
        existing.addEventListener('error', () => resolve(false));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const finalizeOrder = (id, methodLabel, paymentRef = '') => {
    const orderRecord = {
      id,
      orderNumber: id,
      customerName: address.fullName || 'Guest',
      email: address.email || otpEmail || '',
      phone: phone || '',
      address: `${address.street || ''}, ${address.city || ''}, ${address.state || ''}, India ${address.pincode || ''}`.trim(),
      billingGstin: billing.gstin || '',
      billingBusinessName: billing.businessName || '',
      items: items.map((it) => ({
        productId: it.productId,
        name: it.name,
        variantId: it.variantId,
        variantLabel: it.variantLabel,
        quantity: it.quantity,
        unitPrice: Number(it.unitPrice || it.price || 0),
        image: it.image,
      })),
      subtotal: Number(totalMrp || subtotal || 0),
      discount: Number(mrpDiscount + couponDiscount + onlineExtraDiscount),
      couponCode: appliedCoupon?.code || '',
      total: Number(onlinePayTotal || finalTotal || 0),
      paymentMethod: methodLabel,
      paymentId: paymentRef || '',
      paymentStatus: 'Paid',
      status: 'Payment Confirmed',
      createdAt: new Date().toISOString(),
    };

    try {
      if (typeof addInvoice === 'function') {
        addInvoice(orderRecord);
      } else {
        const raw = localStorage.getItem('agamagil_store_v1');
        const parsed = raw ? JSON.parse(raw) : {};
        const prevInvoices = Array.isArray(parsed.invoices) ? parsed.invoices : [];
        localStorage.setItem(
          'agamagil_store_v1',
          JSON.stringify({ ...parsed, invoices: [orderRecord, ...prevInvoices] })
        );
      }
    } catch {}

    setOrderId(paymentRef ? `${id} (${paymentRef})` : `${id} (${methodLabel})`);
    clearCart();
    setStep('success');

    // Automatically send A4 Tax Invoice email to customer
    if (orderRecord.email) {
      fetch(`${import.meta.env.VITE_API_URL || ''}/api/order/send-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: orderRecord }),
      }).catch(() => {});
    }
  };

  const handleCompletePayment = async (methodLabel) => {
    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    const id = `AGM-${Math.floor(100000 + Math.random() * 900000)}`;
    const amountPaise = Math.max(100, Math.round(onlinePayTotal * 100));
    if (razorpayKey) {
      const loaded = await loadRazorpayScript();
      if (loaded && window.Razorpay) {
        let rzpOrderId = '';
        try {
          const apiBase = import.meta.env.VITE_API_URL || '';
          const orderResp = await fetch(`${apiBase}/api/razorpay/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: amountPaise,
              currency: 'INR',
              receipt: id,
            }),
          });
          if (orderResp.ok) {
            const orderData = await orderResp.json();
            rzpOrderId = orderData?.order_id || '';
          }
        } catch {}

        const options = {
          key: razorpayKey,
          amount: amountPaise,
          currency: 'INR',
          name: 'Agamagil',
          description: `Order ${id} (${methodLabel})`,
          ...(rzpOrderId ? { order_id: rzpOrderId } : {}),
          prefill: {
            name: address.fullName || '',
            email: address.email || otpEmail || '',
            contact: phone || '',
          },
          theme: { color: '#123b2a' },
          handler: (resp) => {
            finalizeOrder(id, methodLabel, resp?.razorpay_payment_id || '');
          },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
        return;
      }
    }
    finalizeOrder(id, methodLabel);
  };

  const handleBack = () => {
    if (step === 'otp') setStep('cart');
    else if (step === 'address') setStep('summary');
    else if (step === 'summary') setStep('cart');
    else if (step === 'payment') setStep('summary');
  };

  return (
    <>
      <div
        className={`cart-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        aria-hidden={!drawerOpen}
        onClick={closeDrawer}
      />

      <aside
        className={`cart-drawer sf-drawer ${step !== 'cart' && step !== 'otp' ? 'sf-drawer--modal' : ''} ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Shopping cart and checkout"
        aria-hidden={!drawerOpen}
      >
        {/* Header changes cleanly by step */}
        {step === 'cart' ? (
          <div className="sf-head">
            <div className="sf-head__title">
              <strong>YOUR CART</strong>
              <span className="tabular-nums">({itemCount})</span>
            </div>
            <button type="button" className="sf-icon-btn" onClick={closeDrawer} aria-label="Close cart">
              <X size={20} strokeWidth={1.7} />
            </button>
          </div>
        ) : step !== 'success' ? (
          <div className="sf-head sf-head--brand">
            <button type="button" className="sf-icon-btn" onClick={handleBack} aria-label="Go back">
              <ArrowLeft size={20} strokeWidth={1.8} />
            </button>
            <div className="sf-head__logo">
              <BrandLogo variant="header" />
            </div>
            <div className="sf-head__price tabular-nums">
              <strong>{formatPrice(finalTotal)}</strong>
              <span className="sf-strike">{formatPrice(totalMrp)}</span>
            </div>
          </div>
        ) : null}

        {/* Offer Banner for Checkout Steps */}
        {(step === 'address' || step === 'summary') && (
          <div className="sf-promo-bar">
            Finish this step to receive <strong>EXTRA 5% OFF</strong> with Online Payment
          </div>
        )}
        {step === 'payment' && (
          <div className="sf-promo-bar sf-promo-bar--active">
            Deal Active for you! <strong>PAY NOW</strong> and receive <strong>EXTRA 5% Discount!</strong>
          </div>
        )}

        {/* SCROLLABLE BODY */}
        <div className="sf-body">
          {/* ==================== STEP 1: CART ==================== */}
          {step === 'cart' && (
            <>
              {items.length > 0 && (
                <div className="sf-tier-box">
                  <p className="sf-tier-text">
                    {amountForTier1 > 0 ? (
                      <>Get <strong>8% off</strong> by adding items worth <strong className="tabular-nums">{formatPrice(amountForTier1)}</strong></>
                    ) : amountForTier2 > 0 ? (
                      <>Get <strong>10% off</strong> by adding items worth <strong className="tabular-nums">{formatPrice(amountForTier2)}</strong></>
                    ) : (
                      <><strong>Unlocked!</strong> Extra 10% OFF eligible on your order</>
                    )}
                  </p>
                  <div className="sf-tier-track">
                    <div className="sf-tier-fill" style={{ width: `${progressPct}%` }} />
                    <div className={`sf-tier-node ${subtotal >= tier1 ? 'is-done' : ''}`} style={{ left: '56%' }}>
                      <span className="sf-tier-amt tabular-nums">₹899</span>
                      <span className="sf-tier-icon"><Truck size={14} /></span>
                      <span className="sf-tier-lbl">Extra 8% OFF</span>
                    </div>
                    <div className={`sf-tier-node ${subtotal >= tier2 ? 'is-done' : ''}`} style={{ left: '94%' }}>
                      <span className="sf-tier-amt tabular-nums">₹1,499</span>
                      <span className="sf-tier-icon"><BadgePercent size={14} /></span>
                      <span className="sf-tier-lbl">Extra 10% OFF</span>
                    </div>
                  </div>
                </div>
              )}

              {items.length === 0 ? (
                <div className="cart-drawer__empty">
                  <ShoppingBag size={30} strokeWidth={1.3} />
                  <p className="cart-drawer__empty-title">Your cart is currently empty</p>
                  <p className="cart-drawer__empty-text">
                    Explore our small-batch pantry essentials to begin your order.
                  </p>
                  <Link to="/shop" className="btn btn-primary" onClick={closeDrawer}>
                    Browse Shop
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="sf-items">
                    {items.map((item) => {
                      const sale = Number(item.unitPrice || item.price || 0);
                      const mrp = Math.round(sale * 1.25);
                      return (
                        <li key={item.key} className="sf-item">
                          <Link to={`/product/${item.slug}`} className="sf-item__img" onClick={closeDrawer}>
                            <img src={item.image} alt={item.imageAlt} />
                          </Link>
                          <div className="sf-item__info">
                            <div className="sf-item__top">
                              <div>
                                <Link to={`/product/${item.slug}`} className="sf-item__name" onClick={closeDrawer}>
                                  {item.name}
                                </Link>
                                <p className="sf-item__variant">{item.variantLabel}</p>
                              </div>
                              <div className="sf-item__prices tabular-nums">
                                <strong>{formatPrice(sale * item.quantity)}</strong>
                                <span className="sf-strike">{formatPrice(mrp * item.quantity)}</span>
                              </div>
                            </div>
                            <div className="sf-item__controls">
                              <button
                                type="button"
                                className="sf-trash-btn"
                                onClick={() => setRemoveConfirmItem(item)}
                                aria-label="Remove item"
                              >
                                <Trash2 size={14} />
                              </button>
                              <div className="sf-qty">
                                <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease">
                                  <Minus size={13} />
                                </button>
                                <span className="tabular-nums">{item.quantity}</span>
                                <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase">
                                  <Plus size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Coupons Card */}
                  <div className="sf-coupon-card">
                    <button type="button" className="sf-coupon-row" onClick={() => setShowCoupons((v) => !v)}>
                      <span className="sf-coupon-left">
                        <BadgePercent size={18} className="sf-green" />
                        <strong>View Coupons</strong>
                      </span>
                      <ChevronRight size={17} />
                    </button>
                    <button type="button" className="sf-coupon-row sf-coupon-row--sub" onClick={() => setShowCoupons((v) => !v)}>
                      <span className="sf-coupon-left sf-green-text">
                        <BadgePercent size={16} />
                        <span>{appliedCoupon ? `${appliedCoupon.code} applied!` : `+${coupons.length} more offers`}</span>
                      </span>
                      <span className="sf-muted">{appliedCoupon ? 'Change' : 'Enter a coupon code'}</span>
                    </button>
                    {showCoupons && (
                      <div className="sf-coupon-panel">
                        <div className="sf-coupon-input-row">
                          <input
                            type="text"
                            placeholder="Enter coupon code"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                          />
                          <button type="button" onClick={() => handleApplyCoupon()}>Apply</button>
                        </div>
                        {couponError && <p className="sf-error">{couponError}</p>}
                        <div className="sf-coupon-list">
                          {coupons.map((c) => (
                            <div key={c.code} className="sf-coupon-item">
                              <div>
                                <strong>{c.code}</strong>
                                <p>{c.label}</p>
                              </div>
                              <button type="button" onClick={() => handleApplyCoupon(c.code)}>
                                {appliedCoupon?.code === c.code ? 'Applied' : 'Apply'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Recommended Strip */}
                  {recommended.length > 0 && (
                    <div className="sf-rec-box">
                      <h3 className="sf-rec-title">Recommended products for you</h3>
                      <div className="sf-rec-scroll">
                        {recommended.map((p) => {
                          const v = p.variants?.[0];
                          if (!v) return null;
                          return (
                            <div key={p.id} className="sf-rec-card">
                              <img src={p.image} alt={p.name} />
                              <p className="sf-rec-name">{p.name}</p>
                              <div className="sf-rec-foot">
                                <strong className="tabular-nums">{formatPrice(v.price)}</strong>
                                <button type="button" onClick={() => addToCart(p, v, 1)}>+ Add</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {/* ==================== STEP 2: EMAIL + OTP ==================== */}
          {step === 'otp' && (
            <div className="sf-step-card">
              <h3>Verify with Email Address</h3>
              <p className="sf-muted">Enter your email ID to receive a quick OTP and continue checkout.</p>
              <div className="sf-field">
                <label>Email address *</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={otpEmail}
                  onChange={(e) => setOtpEmail(e.target.value)}
                />
              </div>
              {otpSent && (
                <div className="sf-field">
                  <label>
                    Enter OTP *{' '}
                    <span className="sf-muted">
                      {otpTimer > 0 ? `(Expires in ${otpTimer}s)` : '(Expired)'}
                    </span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                    <span className="sf-muted">Sent to {otpEmail}</span>
                    <button
                      type="button"
                      className="sf-link-btn"
                      onClick={handleSendOtp}
                      disabled={otpTimer > 0}
                      style={otpTimer > 0 ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                    >
                      {otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Resend OTP'}
                    </button>
                  </div>
                </div>
              )}
              {otpError && <p className="sf-error">{otpError}</p>}
              {!otpSent ? (
                <button type="button" className="sf-cta-btn" onClick={handleSendOtp}>
                  Send OTP
                </button>
              ) : (
                <button type="button" className="sf-cta-btn" onClick={handleVerifyOtp}>
                  Verify OTP &amp; Continue
                </button>
              )}
            </div>
          )}

          {/* ==================== STEP 3: EDIT / ADD ADDRESS ==================== */}
          {step === 'address' && (
            <form className="sf-step-card" onSubmit={handleSaveAddress}>
              <h3>Edit address</h3>
              <div className="sf-field">
                <label>Pincode * {pinLoading && <span className="sf-muted">(Fetching...)</span>}</label>
                <input
                  type="text"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                />
                {pinMsg && <span className="sf-muted">{pinMsg}</span>}
              </div>
              <div className="sf-field">
                <label>Address *</label>
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                />
              </div>
              {!editCityState ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    background: '#f5f6f8',
                    borderRadius: '10px',
                    padding: '0.68rem 0.85rem',
                    fontSize: '0.88rem',
                    color: '#374151',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <CheckCircle2 size={17} style={{ color: '#059669', flexShrink: 0 }} />
                    <span>
                      {address.city || 'City'}, {address.state || 'Tamil Nadu'}{' '}
                      <span style={{ color: '#9ca3af', marginInline: '0.2rem' }}>|</span> India
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditCityState(true)}
                    aria-label="Edit city and state"
                    style={{ color: '#6b7280', fontSize: '0.95rem', lineHeight: 1 }}
                  >
                    ✎
                  </button>
                </div>
              ) : (
                <>
                  <div className="sf-field">
                    <label>City *</label>
                    <input
                      type="text"
                      list="agamagil-indian-cities"
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    />
                    <datalist id="agamagil-indian-cities">
                      {INDIAN_CITIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                  <div className="sf-field">
                    <label>State *</label>
                    <select
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div className="sf-field">
                <label>Phone number *</label>
                <div className="sf-phone-wrap">
                  <span>+91</span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </div>
              </div>
              <div className="sf-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="Your full name"
                />
              </div>
              <div className="sf-field">
                <label>Email *</label>
                <input
                  type="email"
                  value={address.email || otpEmail}
                  onChange={(e) => setAddress({ ...address, email: e.target.value })}
                />
              </div>
              <div className="sf-field">
                <label>Save as</label>
                <div className="sf-label-pills">
                  {[
                    { id: 'Home', icon: Home },
                    { id: 'Friends', icon: Users },
                    { id: 'Work', icon: Briefcase },
                    { id: 'Other', icon: MapPin },
                  ].map(({ id, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`sf-label-pill ${address.label === id ? 'is-active' : ''}`}
                      onClick={() => setAddress({ ...address, label: id })}
                    >
                      <Icon size={13} />
                      <span>{id}</span>
                    </button>
                  ))}
                </div>
              </div>
              {addrError && <p className="sf-error">{addrError}</p>}
              <button type="submit" className="sf-cta-btn">Save and continue</button>
            </form>
          )}

          {/* ==================== STEP 4 & 5: SUMMARY & PAYMENT ==================== */}
          {(step === 'summary' || step === 'payment') && (
            <>
              <div className="sf-accordion-card">
                <button
                  type="button"
                  className="sf-accordion-head"
                  onClick={() => setSummaryOpen((v) => !v)}
                >
                  <span className="sf-accordion-title">
                    <ShoppingBag size={16} />
                    <strong>Order summary</strong>
                  </span>
                  <span className="sf-muted">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}{' '}
                    {summaryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>
                {summaryOpen && (
                  <div className="sf-accordion-body">
                    <ul className="sf-items" style={{ marginBottom: '0.65rem' }}>
                      {items.map((item) => {
                        const sale = Number(item.unitPrice || item.price || 0);
                        const mrp = Math.round(sale * 1.25);
                        return (
                          <li key={item.key} className="sf-item" style={{ padding: '0.55rem' }}>
                            <div className="sf-item__img" style={{ width: '54px', height: '54px' }}>
                              <img src={item.image} alt={item.imageAlt} />
                            </div>
                            <div className="sf-item__info">
                              <div className="sf-item__top">
                                <div>
                                  <span className="sf-item__name">{item.name}</span>
                                  <p className="sf-item__variant">{item.variantLabel}</p>
                                </div>
                                <div className="sf-item__prices tabular-nums">
                                  <strong>{formatPrice(sale * item.quantity)}</strong>
                                  <span className="sf-strike">{formatPrice(mrp * item.quantity)}</span>
                                </div>
                              </div>
                              <div className="sf-item__controls">
                                <button
                                  type="button"
                                  className="sf-trash-btn"
                                  onClick={() => setRemoveConfirmItem(item)}
                                  aria-label="Remove item"
                                >
                                  <Trash2 size={13} />
                                </button>
                                <div className="sf-qty">
                                  <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)} aria-label="Decrease">
                                    <Minus size={12} />
                                  </button>
                                  <span className="tabular-nums">{item.quantity}</span>
                                  <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)} aria-label="Increase">
                                    <Plus size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="sf-sum-row"><span>Subtotal</span><strong className="tabular-nums">{formatPrice(totalMrp)}</strong></div>
                    <div className="sf-sum-row sf-green-text"><span>Discount on MRP</span><span className="tabular-nums">- {formatPrice(mrpDiscount)}</span></div>
                    {couponDiscount > 0 && (
                      <div className="sf-sum-row sf-green-text"><span>Coupon ({appliedCoupon.code})</span><span className="tabular-nums">- {formatPrice(couponDiscount)}</span></div>
                    )}
                    <div className="sf-sum-row"><span>Shipping</span><span className="sf-muted">FREE</span></div>
                    <div className="sf-sum-row sf-sum-total"><strong>Total</strong><strong className="tabular-nums">{formatPrice(finalTotal)}</strong></div>
                  </div>
                )}
              </div>

              {(step === 'summary' || step === 'payment') && (
                <div className="sf-coupon-card">
                  <button type="button" className="sf-coupon-row" onClick={() => setShowCoupons((v) => !v)}>
                    <span className="sf-coupon-left">
                      <BadgePercent size={18} className="sf-green" />
                      <strong>{appliedCoupon ? `${appliedCoupon.code} Applied` : 'View Coupons'}</strong>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                  {appliedCoupon && (
                    <div className="sf-coupon-row sf-coupon-row--sub">
                      <span className="sf-green-text">
                        Saved <strong>{formatPrice(couponDiscount)}</strong> with {appliedCoupon.code}
                      </span>
                      <button
                        type="button"
                        className="sf-link-btn"
                        style={{ color: '#b42318' }}
                        onClick={() => setAppliedCoupon(null)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                  {showCoupons && (
                    <div className="sf-coupon-panel">
                      <div className="sf-coupon-input-row">
                        <input
                          type="text"
                          placeholder="Enter your coupon code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                        />
                        <button type="button" onClick={() => handleApplyCoupon()}>Apply</button>
                      </div>
                      {couponError && <p className="sf-error">{couponError}</p>}
                      <div className="sf-coupon-list">
                        {coupons.map((c) => (
                          <div key={c.code} className="sf-coupon-item">
                            <div>
                              <strong>{c.code}</strong>
                              <p>{c.label}</p>
                            </div>
                            <button type="button" onClick={() => handleApplyCoupon(c.code)}>
                              {appliedCoupon?.code === c.code ? 'Applied' : 'Apply'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="sf-delivery-card">
                <div className="sf-delivery-head">
                  <span className="sf-delivery-title">
                    <MapPin size={16} />
                    <strong>Delivery</strong>
                  </span>
                  <button type="button" className="sf-link-btn" onClick={() => setStep('address')}>
                    Edit <ChevronRight size={14} />
                  </button>
                </div>
                <div className="sf-delivery-badge">2–4 Working Days</div>
                <div className="sf-addr-box">
                  <span className="sf-addr-tag">{address.label}</span>
                  <strong>{address.fullName}</strong>
                  <p>{address.street}, {address.city}, {address.state}, India {address.pincode}</p>
                  <p className="sf-muted">{phone ? `+91 ${phone} · ` : ''}{address.email || otpEmail}</p>
                </div>
                {step === 'summary' && (
                  <div className="sf-logged-row">
                    <span className="sf-muted">Logged in with {otpEmail || address.email}</span>
                    <button type="button" className="sf-logout-btn" onClick={handleLogoutEmail}>Log out</button>
                  </div>
                )}
              </div>

              {step === 'payment' && (
                <>
                  <div className="sf-delivery-card sf-gst-row">
                    <div className="sf-delivery-head">
                      <span className="sf-delivery-title">
                        <FileText size={16} />
                        <strong>Billing &amp; GSTIN</strong>
                        <span className="sf-muted">(Optional)</span>
                      </span>
                      <button
                        type="button"
                        className="sf-link-btn"
                        onClick={() => setBillingOpen(true)}
                      >
                        {billing.gstin || billing.businessName ? 'Edit' : 'Add'} <ChevronRight size={14} />
                      </button>
                    </div>
                    {(billing.gstin || billing.businessName) && (
                      <p className="sf-muted" style={{ marginTop: '0.35rem' }}>
                        {billing.businessName}{billing.gstin ? ` · GSTIN: ${billing.gstin}` : ''}
                      </p>
                    )}
                  </div>

                  <p className="sf-pay-heading">Payment methods</p>
                  <div className="sf-pay-list">
                    <button
                      type="button"
                      className="sf-pay-option"
                      onClick={() => handleCompletePayment('UPI')}
                    >
                      <span className="sf-pay-icon"><Smartphone size={20} /></span>
                      <span className="sf-pay-info">
                        <strong>Pay via UPI</strong>
                        <span className="sf-muted">PhonePe, GPay, Paytm or any UPI ID</span>
                        <span className="sf-pay-badge">Extra 5% off</span>
                      </span>
                      <span className="sf-pay-amt tabular-nums">
                        <strong>{formatPrice(onlinePayTotal)}</strong>
                        <ChevronRight size={16} />
                      </span>
                    </button>

                    <button
                      type="button"
                      className="sf-pay-option"
                      onClick={() => handleCompletePayment('Card / Netbanking')}
                    >
                      <span className="sf-pay-icon"><CreditCard size={20} /></span>
                      <span className="sf-pay-info">
                        <strong>Cards &amp; Netbanking</strong>
                        <span className="sf-muted">Visa, Mastercard, RuPay, UPI</span>
                        <span className="sf-pay-badge">Extra 5% off</span>
                      </span>
                      <span className="sf-pay-amt tabular-nums">
                        <strong>{formatPrice(onlinePayTotal)}</strong>
                        <ChevronRight size={16} />
                      </span>
                    </button>
                  </div>

                  <div className="sf-logged-row sf-logged-row--bottom">
                    <span className="sf-muted">Logged in with {otpEmail || address.email}</span>
                    <button type="button" className="sf-logout-btn" onClick={handleLogoutEmail}>Log out</button>
                  </div>
                </>
              )}
            </>
          )}

          {/* ==================== STEP 6: ORDER CONFIRMED ==================== */}
          {step === 'success' && (
            <div className="sf-success" style={{ position: 'relative' }}>
              <button
                type="button"
                className="sf-icon-btn"
                onClick={closeDrawer}
                aria-label="Close order confirmation"
                style={{ position: 'absolute', top: '0.65rem', right: '0.65rem' }}
              >
                <X size={20} strokeWidth={1.7} />
              </button>
              <CheckCircle2 size={48} className="sf-green" />
              <h3>Order Placed Successfully!</h3>
              <p className="sf-muted">Order Reference: <strong>{orderId}</strong></p>
              <p className="sf-muted">
                Invoice emailed to <strong>{address.email || otpEmail}</strong>
                {phone ? <> and confirmation sent to <strong>+91 {phone}</strong></> : null}.
              </p>
              <button type="button" className="sf-cta-btn" onClick={closeDrawer}>
                Continue Shopping
              </button>
            </div>
          )}
        </div>

        {/* STICKY FOOTER */}
        {step === 'cart' && items.length > 0 && (
          <div className="sf-foot">
            <div className="sf-foot__top">
              <span className="sf-foot__label">Estimated total</span>
              <div className="sf-foot__right tabular-nums">
                <div>
                  <span className="sf-strike">{formatPrice(totalMrp)}</span>{' '}
                  <strong>{formatPrice(finalTotal)}</strong>
                </div>
                {totalSaved > 0 && (
                  <span className="sf-saved">You saved {formatPrice(totalSaved)}!</span>
                )}
              </div>
            </div>
            <button type="button" className="sf-cta-btn" onClick={handleCheckoutClick}>
              Checkout
            </button>
          </div>
        )}
        {step === 'summary' && (
          <div className="sf-foot">
            <button type="button" className="sf-cta-btn" onClick={() => setStep('payment')}>
              Proceed to pay
            </button>
          </div>
        )}
      </aside>

      {/* Remove Item Confirmation Modal */}
      {removeConfirmItem && (
        <div
          className="sf-submodal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setRemoveConfirmItem(null)}
        >
          <div className="sf-submodal" onClick={(e) => e.stopPropagation()}>
            <div className="sf-submodal__head">
              <strong>Are you sure you want to delete this product?</strong>
              <button type="button" className="sf-icon-btn" onClick={() => setRemoveConfirmItem(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="sf-item" style={{ margin: '0.85rem 0' }}>
              <div className="sf-item__img" style={{ width: '56px', height: '56px' }}>
                <img src={removeConfirmItem.image} alt={removeConfirmItem.imageAlt} />
              </div>
              <div className="sf-item__info">
                <span className="sf-item__name">{removeConfirmItem.name}</span>
                <p className="sf-item__variant">{removeConfirmItem.variantLabel} · Qty {removeConfirmItem.quantity}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                type="button"
                className="sf-logout-btn"
                style={{ flex: 1, padding: '0.7rem' }}
                onClick={() => setRemoveConfirmItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sf-cta-btn"
                style={{ flex: 1, padding: '0.7rem' }}
                onClick={() => {
                  const willBeEmpty = items.length <= 1;
                  removeFromCart(removeConfirmItem.key);
                  setRemoveConfirmItem(null);
                  if (willBeEmpty) {
                    closeDrawer();
                    navigate('/shop');
                  }
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Billing Address & GSTIN Modal */}
      {billingOpen && (
        <div
          className="sf-submodal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setBillingOpen(false)}
        >
          <form
            className="sf-submodal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              setBillingOpen(false);
            }}
          >
            <div className="sf-submodal__head">
              <strong>Billing Address &amp; GSTIN</strong>
              <button type="button" className="sf-icon-btn" onClick={() => setBillingOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="sf-field">
              <label>GSTIN (Optional)</label>
              <input
                type="text"
                value={billing.gstin}
                onChange={(e) => setBilling({ ...billing, gstin: e.target.value.toUpperCase() })}
                placeholder="e.g. 33ABCDE1234F1Z5"
              />
            </div>
            <p className="sf-muted">
              Note: Please ensure you enter correct details to avail GST credit. Tax invoice will not be revised for incorrect GSTIN or address.
            </p>
            <div className="sf-field">
              <label>Business Name (Optional)</label>
              <input
                type="text"
                value={billing.businessName}
                onChange={(e) => setBilling({ ...billing, businessName: e.target.value })}
                placeholder="Enter business name"
              />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', marginTop: '0.25rem' }}>
              <input
                type="checkbox"
                checked={billing.sameAsDelivery}
                onChange={(e) => setBilling({ ...billing, sameAsDelivery: e.target.checked })}
              />
              <span>Same as delivery address</span>
            </label>
            {!billing.sameAsDelivery && (
              <>
                <div className="sf-field">
                  <label>Address *</label>
                  <input
                    type="text"
                    value={billing.street}
                    onChange={(e) => setBilling({ ...billing, street: e.target.value })}
                    placeholder="Billing street address"
                  />
                </div>
                <div className="sf-field">
                  <label>Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={billing.pincode}
                    onChange={(e) => setBilling({ ...billing, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                    placeholder="626110"
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <div className="sf-field">
                    <label>City *</label>
                    <input
                      type="text"
                      value={billing.city}
                      onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    />
                  </div>
                  <div className="sf-field">
                    <label>State *</label>
                    <input
                      type="text"
                      value={billing.state}
                      onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.4rem' }}>
              <button
                type="button"
                className="sf-logout-btn"
                style={{ flex: 1, padding: '0.72rem' }}
                onClick={() => setBillingOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="sf-cta-btn" style={{ flex: 1, padding: '0.72rem' }}>
                Submit
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
