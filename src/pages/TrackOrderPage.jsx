import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, Mail, Package, ShoppingBag, Truck } from 'lucide-react';
import { formatPrice } from '../config/siteConfig';
import './SupportPages.css';

function loadOrders() {
  try {
    const raw = localStorage.getItem('agamagil_store_v1');
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed?.invoices) ? parsed.invoices : [];
  } catch {
    return [];
  }
}

export default function TrackOrderPage() {
  const [tab, setTab] = useState('track'); // 'track' | 'orders'
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [lookupQuery, setLookupQuery] = useState('');
  const [matchedOrders, setMatchedOrders] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [notifyEnabled, setNotifyEnabled] = useState(() => {
    try {
      return localStorage.getItem('agamagil_email_notify_enabled_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [notifyMsg, setNotifyMsg] = useState('');

  const orders = loadOrders();

  const handleTrackOrder = (e) => {
    e.preventDefault();
    const cleanOrder = orderNumber.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanOrder) {
      setError('Please enter your order number.');
      setResult(null);
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      setResult(null);
      return;
    }
    setError('');
    const found = orders.find(
      (o) => String(o.id || '').toUpperCase() === cleanOrder
    );
    setResult({
      orderId: found?.id || cleanOrder,
      email: cleanEmail,
      status: found?.status || 'Order Confirmed · Preparing for Dispatch',
      eta: '2–4 Working Days',
      total: found?.total,
    });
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

  return (
    <div className="page-enter">
      <section className="section">
        <div
          className="container"
          style={{
            maxWidth: '520px',
            margin: '0 auto',
            padding: '2rem 1.25rem 3.5rem',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setTab('track')}
              className={`btn ${tab === 'track' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, whiteSpace: 'nowrap', paddingInline: '0.75rem' }}
            >
              <Truck size={15} />
              <span>Track Order</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('orders')}
              className={`btn ${tab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ flex: 1, whiteSpace: 'nowrap', paddingInline: '0.75rem' }}
            >
              <ShoppingBag size={15} />
              <span>My Orders</span>
            </button>
          </div>

          {/* Email Notifications Toggle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              marginBottom: '1.75rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#374151', fontWeight: 500 }}>
              <Mail size={16} style={{ color: '#6b7280' }} />
              <span>Email</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={notifyEnabled}
              aria-label="Enable email notifications"
              onClick={() => {
                const next = !notifyEnabled;
                setNotifyEnabled(next);
                try {
                  localStorage.setItem('agamagil_email_notify_enabled_v1', String(next));
                  const savedEmail = (email || localStorage.getItem('agamagil_otp_email_v1') || '').trim().toLowerCase();
                  if (next && savedEmail) {
                    const raw = localStorage.getItem('agamagil_subscribers_v1');
                    const list = raw ? JSON.parse(raw) : [];
                    if (!list.includes(savedEmail)) {
                      localStorage.setItem('agamagil_subscribers_v1', JSON.stringify([savedEmail, ...list]));
                    }
                    setNotifyMsg(`Notifications enabled for ${savedEmail}`);
                  } else if (next) {
                    setNotifyMsg('Notifications enabled! Enter your email below.');
                  } else {
                    setNotifyMsg('Email notifications turned off.');
                  }
                } catch {}
              }}
              style={{
                width: '44px',
                height: '24px',
                borderRadius: '999px',
                border: `1.5px solid ${notifyEnabled ? '#123b2a' : '#d1d5db'}`,
                background: notifyEnabled ? '#123b2a' : '#ffffff',
                position: 'relative',
                cursor: 'pointer',
                transition: 'all 180ms ease',
                padding: 0,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  left: notifyEnabled ? '22px' : '2px',
                  width: '17px',
                  height: '17px',
                  borderRadius: '50%',
                  background: notifyEnabled ? '#ffffff' : '#6b7280',
                  transition: 'left 180ms ease',
                }}
              />
            </button>
          </div>
          {notifyMsg && (
            <p style={{ fontSize: '0.8rem', color: notifyEnabled ? '#15803d' : '#6b7280', marginTop: '-1.2rem', marginBottom: '1.25rem' }}>
              {notifyMsg}
            </p>
          )}

          {tab === 'track' ? (
            <>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.85rem, 4vw, 2.4rem)',
                  fontWeight: 400,
                  letterSpacing: '0.08em',
                  color: '#111827',
                  marginBottom: '0.85rem',
                  textTransform: 'uppercase',
                }}
              >
                TRACK YOUR ORDER
              </h1>
              <p style={{ fontSize: '0.94rem', color: '#4b5563', marginBottom: '2.25rem', lineHeight: 1.55 }}>
                Enter your order number and email address to check the current status of your shipment.
              </p>

              <form
                onSubmit={handleTrackOrder}
                style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1.65rem' }}
              >
                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: '#111827', marginBottom: '0.35rem' }}>
                    ORDER NUMBER
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. AGM-123456"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    style={{ width: '100%', border: 'none', borderBottom: '1px solid #d1d5db', padding: '0.55rem 0', fontSize: '0.95rem', background: 'transparent', outline: 'none' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', color: '#111827', marginBottom: '0.35rem' }}>
                    EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: '100%', border: 'none', borderBottom: '1px solid #d1d5db', padding: '0.55rem 0', fontSize: '0.95rem', background: 'transparent', outline: 'none' }}
                  />
                </div>

                {error && <p style={{ color: '#b42318', fontSize: '0.84rem', marginTop: '-0.7rem' }}>{error}</p>}

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#007558',
                    color: '#ffffff',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    letterSpacing: '0.1em',
                    padding: '0.92rem 1rem',
                    border: 'none',
                    borderRadius: '2px',
                    cursor: 'pointer',
                  }}
                >
                  TRACK ORDER
                </button>
              </form>

              {result && (
                <div style={{ marginTop: '2rem', textAlign: 'left', background: '#ffffff', border: '1px solid #d1fae5', borderRadius: '10px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#007558' }}>
                    <CheckCircle2 size={20} />
                    <strong>Order {result.orderId}</strong>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: '#374151', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Package size={15} />
                    <span>{result.status}</span>
                  </p>
                  <p style={{ fontSize: '0.84rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Truck size={15} />
                    <span>Estimated Delivery: {result.eta}</span>
                  </p>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.85rem, 4vw, 2.3rem)',
                  fontWeight: 400,
                  textAlign: 'center',
                  color: '#111827',
                  marginBottom: '0.5rem',
                }}
              >
                My Orders
              </h1>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = lookupQuery.trim().toLowerCase();
                  if (!q) return;
                  const hits = orders.filter((o) => {
                    const e1 = String(o.email || o.customerEmail || '').toLowerCase();
                    const p1 = String(o.phone || o.customerPhone || '').replace(/\D/g, '');
                    const qp = q.replace(/\D/g, '');
                    return (e1 && e1 === q) || (qp.length >= 6 && p1.includes(qp));
                  });
                  setMatchedOrders(hits);
                }}
                style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}
              >
                <input
                  type="email"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Enter your email address"
                  className="form-input"
                  style={{ flex: 1 }}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
                  Check My Orders
                </button>
              </form>
              {(() => {
                const displayOrders = matchedOrders !== null ? matchedOrders : orders;
                if (displayOrders.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2.25rem 1.25rem' }}>
                      <Package size={32} style={{ color: '#007558', margin: '0 auto 0.75rem' }} />
                      <p style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                        {matchedOrders !== null ? 'No orders found for that email / mobile number.' : 'You haven\u0027t placed any orders yet.'}
                      </p>
                      <p style={{ fontSize: '0.86rem', color: '#6b7280', marginBottom: '1.25rem' }}>
                        Once you complete a purchase, your orders and invoices will appear here.
                      </p>
                      <Link to="/shop" className="btn btn-primary">Shop Now</Link>
                    </div>
                  );
                }
                return displayOrders.map((order) => (
                  <div key={order.id} style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: '#123b2a' }}>{order.id}</strong>
                      <strong>{formatPrice(order.total || 0)}</strong>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: '#6b7280' }}>
                      Status: <strong>{order.status || 'Confirmed'}</strong> · Payment: <strong>{order.paymentStatus || 'Paid'}</strong>
                    </p>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handlePrintInvoice(order)}
                      style={{ alignSelf: 'flex-start', marginTop: '0.25rem' }}
                    >
                      <FileText size={14} />
                      <span>Download Invoice</span>
                    </button>
                  </div>
                ));
              })()}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
