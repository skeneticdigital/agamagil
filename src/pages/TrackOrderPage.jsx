import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Package, ShoppingBag, Truck } from 'lucide-react';
import { formatPrice } from '../config/siteConfig';
import './SupportPages.css';

const ORDER_STEPS = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function loadLocalOrders(email) {
  try {
    const raw = localStorage.getItem('agamagil_store_v1');
    const parsed = raw ? JSON.parse(raw) : null;
    const invoices = Array.isArray(parsed?.invoices) ? parsed.invoices : [];
    const target = String(email || '').trim().toLowerCase();
    return invoices.filter((inv) => {
      if (!target) return false;
      const e = String(inv.email || inv.customerEmail || '').trim().toLowerCase();
      return !e || e === target;
    });
  } catch {
    return [];
  }
}

export default function TrackOrderPage() {
  const [activeTab, setActiveTab] = useState('track'); // 'track' | 'orders'
  const [email, setEmail] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [verifiedEmail, setVerifiedEmail] = useState(() => {
    try {
      return localStorage.getItem('agamagil_otp_email_v1') || '';
    } catch {
      return '';
    }
  });
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!otpSent || otpTimer <= 0) return undefined;
    const t = window.setInterval(() => {
      setOtpTimer((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [otpSent, otpTimer]);

  useEffect(() => {
    if (verifiedEmail) {
      const list = loadLocalOrders(verifiedEmail);
      setOrders(list);
      if (list.length > 0 && !selectedOrder) setSelectedOrder(list[0]);
    }
  }, [verifiedEmail]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const resp = await fetch(`${apiBase}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Failed to send OTP.');
        return;
      }
      setEmail(clean);
      setOtpSent(true);
      setOtpCode('');
      setOtpTimer(data.expiresIn || 30);
    } catch {
      setError('Could not reach OTP server. Make sure the backend is running.');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpTimer <= 0) {
      setError('OTP expired. Please click Resend OTP.');
      return;
    }
    if (otpCode.trim().length < 6) {
      setError('Enter the 6-digit OTP sent to your email.');
      return;
    }
    setError('');
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:4000';
      const resp = await fetch(`${apiBase}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || 'Invalid OTP.');
        return;
      }
      setVerifiedEmail(email);
      try {
        localStorage.setItem('agamagil_otp_email_v1', email);
      } catch {}
    } catch {
      setError('Could not reach OTP server.');
    }
  };

  const handlePrintInvoice = (order) => {
    const win = window.open('', '_blank', 'width=720,height=800');
    if (!win) return;
    const rows = (order.items || [])
      .map(
        (it) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${it.name} (${it.variantLabel || ''})</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:center">${it.quantity || 1}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${formatPrice((it.unitPrice || it.price || 0) * (it.quantity || 1))}</td></tr>`
      )
      .join('');
    win.document.write(`
      <html><head><title>Invoice ${order.id}</title></head>
      <body style="font-family:Arial,sans-serif;padding:32px;color:#123b2a">
        <h2 style="margin-top:0">Agamagil — Tax Invoice</h2>
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Email:</strong> ${verifiedEmail}</p>
        <p><strong>Payment Status:</strong> ${order.paymentStatus || 'Paid'}</p>
        <table style="width:100%;border-collapse:collapse;margin-top:16px">
          <thead><tr><th style="text-align:left;padding:8px;border-bottom:2px solid #123b2a">Item</th><th style="padding:8px;border-bottom:2px solid #123b2a">Qty</th><th style="text-align:right;padding:8px;border-bottom:2px solid #123b2a">Amount</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <h3 style="text-align:right;margin-top:18px">Total: ${formatPrice(order.total || 0)}</h3>
        <script>window.print();</script>
      </body></html>
    `);
    win.document.close();
  };

  const handleSignOut = () => {
    setVerifiedEmail('');
    setOtpSent(false);
    setOtpCode('');
    setOrders([]);
    setSelectedOrder(null);
    try {
      localStorage.removeItem('agamagil_otp_email_v1');
    } catch {}
  };

  return (
    <div className="page-enter">
      <section className="section">
        <div className="container" style={{ maxWidth: '720px', margin: '0 auto', padding: '1.5rem 1rem 3.5rem' }}>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.9rem, 4vw, 2.5rem)',
              fontWeight: 400,
              textAlign: 'center',
              color: 'var(--color-forest)',
              marginBottom: '1.25rem',
            }}
          >
            {activeTab === 'track' ? 'Track Order' : 'My Orders'}
          </h1>

          {/* Tabs: Track Order & My Orders */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', marginBottom: '2rem' }}>
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              className={`btn ${activeTab === 'track' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <Truck size={15} />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            >
              <ShoppingBag size={15} />
              <span>My Orders</span>
            </button>
          </div>

          {!verifiedEmail ? (
            <div style={{ maxWidth: '460px', margin: '0 auto', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '14px', padding: '1.75rem' }}>
              <p style={{ fontSize: '0.92rem', color: '#4b5563', marginBottom: '1.25rem', textAlign: 'center' }}>
                Verify the email address used during checkout to access your orders and tracking status.
              </p>
              <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '0.35rem' }}>
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="form-input"
                    required
                  />
                </div>
                {otpSent && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.06em', marginBottom: '0.35rem' }}>
                      6-DIGIT OTP {otpTimer > 0 ? `(Expires in ${otpTimer}s)` : '(Expired)'}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Enter 6-digit OTP"
                      className="form-input"
                      required
                    />
                    <div style={{ textAlign: 'right', marginTop: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpTimer > 0}
                        style={{ fontSize: '0.78rem', color: '#123b2a', fontWeight: 600, opacity: otpTimer > 0 ? 0.5 : 1 }}
                      >
                        {otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                )}
                {error && <p style={{ color: '#b42318', fontSize: '0.84rem' }}>{error}</p>}
                <button type="submit" className="btn btn-primary">
                  {otpSent ? 'Verify OTP & Continue' : 'Continue'}
                </button>
              </form>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.86rem', color: '#4b5563' }}>
                <span>Verified: <strong>{verifiedEmail}</strong></span>
                <button type="button" className="btn btn-secondary" onClick={handleSignOut} style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}>
                  Change Email
                </button>
              </div>

              {orders.length === 0 ? (
                <div style={{ textAlign: 'center', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '14px', padding: '2.5rem 1.25rem' }}>
                  <Package size={32} style={{ color: '#123b2a', margin: '0 auto 0.75rem' }} />
                  <p style={{ fontWeight: 600, marginBottom: '0.35rem' }}>No orders found for this email yet.</p>
                  <p style={{ fontSize: '0.86rem', color: '#6b7280', marginBottom: '1.25rem' }}>
                    Once you complete an order, it will appear here with live tracking and invoice downloads.
                  </p>
                  <Link to="/shop" className="btn btn-primary">Shop Now</Link>
                </div>
              ) : activeTab === 'track' ? (
                <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '14px', padding: '1.5rem' }}>
                  {orders.length > 1 && (
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, marginRight: '0.5rem' }}>Select Order:</label>
                      <select
                        className="form-input"
                        value={selectedOrder?.id || ''}
                        onChange={(e) => setSelectedOrder(orders.find((o) => o.id === e.target.value) || orders[0])}
                        style={{ maxWidth: '240px', display: 'inline-block' }}
                      >
                        {orders.map((o) => (
                          <option key={o.id} value={o.id}>{o.id} — {formatPrice(o.total || 0)}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  {selectedOrder && (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                        <div>
                          <strong style={{ color: '#123b2a', fontSize: '1.05rem' }}>Order {selectedOrder.id}</strong>
                          <p style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                            Payment: <strong>{selectedOrder.paymentStatus || 'Paid'}</strong> · Total: <strong>{formatPrice(selectedOrder.total || 0)}</strong>
                          </p>
                        </div>
                        <button type="button" className="btn btn-secondary" onClick={() => handlePrintInvoice(selectedOrder)}>
                          <FileText size={15} />
                          <span>Download Invoice</span>
                        </button>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {ORDER_STEPS.map((st, idx) => {
                          const currentIdx = Math.max(0, ORDER_STEPS.indexOf(selectedOrder.status || 'Payment Confirmed'));
                          const done = idx <= currentIdx;
                          return (
                            <div key={st} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: done ? '#123b2a' : '#9ca3af', fontWeight: done ? 600 : 400, fontSize: '0.88rem' }}>
                              <CheckCircle2 size={17} />
                              <span>{st}</span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {orders.map((order) => (
                    <div key={order.id} style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '14px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <strong style={{ color: '#123b2a' }}>{order.id}</strong>
                          <span style={{ fontSize: '0.8rem', color: '#6b7280', marginLeft: '0.6rem' }}>
                            {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''}
                          </span>
                        </div>
                        <strong>{formatPrice(order.total || 0)}</strong>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: '#4b5563' }}>
                        Status: <strong>{order.status || 'Payment Confirmed'}</strong> · Payment: <strong>{order.paymentStatus || 'Paid'}</strong>
                      </p>
                      <div style={{ display: 'flex', gap: '0.6rem', marginTop: '0.35rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={() => { setSelectedOrder(order); setActiveTab('track'); }}>
                          Track Order
                        </button>
                        <button type="button" className="btn btn-primary" onClick={() => handlePrintInvoice(order)}>
                          <FileText size={15} />
                          <span>Download Invoice</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
