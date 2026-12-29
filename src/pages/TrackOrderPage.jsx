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
    const found = orders.find((o) => {
      const oId = String(o.id || o.orderNumber || '').trim().toUpperCase();
      const oEmail = String(o.email || o.customerEmail || '').trim().toLowerCase();
      return oId === cleanOrder && oEmail === cleanEmail;
    });
    if (!found) {
      setResult(null);
      setError('No order found matching that Order Number and Email Address.');
      return;
    }
    setError('');
    setResult({
      orderId: found.id || cleanOrder,
      email: cleanEmail,
      status: found.status || 'Order Confirmed · Preparing for Dispatch',
      eta: '2–4 Working Days',
      total: found.total,
    });
  };

  const handlePrintInvoice = (order, idx = 0) => {
    const win = window.open('', '_blank', 'width=820,height=900');
    if (!win) return;
    const invCode = `inv${String(idx + 1).padStart(3, '0')}`;
    const dateStr = order.createdAt ? new Date(order.createdAt).toLocaleString('en-GB') : new Date().toLocaleString('en-GB');
    const rows = (order.items || [])
      .map((it, i) => {
        const qty = Number(it.quantity || 1);
        const unit = Number(it.unitPrice ?? it.price ?? 0);
        const amt = unit * qty;
        const halfTax = (amt - amt / 1.05) / 2;
        return `
          <tr>
            <td style="padding:8px;border:1px solid #d1d5db;">${i + 1}</td>
            <td style="padding:8px;border:1px solid #d1d5db;"><strong>${it.name || ''}</strong>${it.variantLabel ? ` (${it.variantLabel})` : ''} &times; ${qty}</td>
            <td style="padding:8px;border:1px solid #d1d5db;text-align:right;">${formatPrice(halfTax)}</td>
            <td style="padding:8px;border:1px solid #d1d5db;text-align:right;">${formatPrice(halfTax)}</td>
            <td style="padding:8px;border:1px solid #d1d5db;text-align:right;font-weight:700;">${formatPrice(amt)}</td>
          </tr>`;
      })
      .join('');
    win.document.write(`
      <html>
      <head>
        <title>Tax Invoice ${invCode}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          body { font-family: Arial, sans-serif; color: #111827; margin: 0; padding: 24px; }
        </style>
      </head>
      <body>
        <div style="max-width:740px;margin:0 auto;">
          <div style="text-align:center;margin-bottom:18px;">
            <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;color:#123b2a;">Agamagil</div>
            <div style="font-size:11px;color:#6d2e03;">Pure, Honest Pantry Essentials</div>
          </div>
          <h3 style="font-size:15px;font-weight:700;margin:0 0 12px;">TAX INVOICE (SALES)</h3>
          <div style="display:flex;justify-content:space-between;gap:24px;font-size:12px;line-height:1.6;margin-bottom:16px;">
            <div style="flex:1;">
              <div><strong>Branch</strong></div>
              <div style="font-weight:700;color:#123b2a;">Agamagil</div>
              <div>GSTIN: -</div>
              <div>Address: Kangeyam, Tamil Nadu, India</div>
              <div>State: Tamil Nadu (Code: 33)</div>
              <div>Country: India</div>
              <div>Phone: +91 9894768496</div>
              <div>Website: www.agamagil.com</div>
            </div>
            <div style="flex:1;">
              <div><strong>Customer :</strong></div>
              <div><strong>Billed To</strong></div>
              <div>GSTIN: ${order.billingGstin || '-'}</div>
              <div>Name: ${order.customerName || 'Customer'}</div>
              <div>Email: ${order.email || order.customerEmail || '-'}</div>
              <div>Phone: ${order.phone || order.customerPhone || '-'}</div>
              <div>Address: ${order.address || order.customerAddress || '-'}</div>
              <div><strong>Invoice Number:</strong> ${invCode}</div>
            </div>
          </div>
          <p style="font-size:12px;font-weight:600;margin:0 0 8px;">Date : ${dateStr}</p>
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;">
            <thead>
              <tr style="background:#f9fafb;border-top:1px solid #111827;border-bottom:1px solid #111827;">
                <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">S.NO</th>
                <th style="padding:8px;border:1px solid #d1d5db;text-align:left;">Item Name</th>
                <th style="padding:8px;border:1px solid #d1d5db;text-align:right;">CGST (2.5%)</th>
                <th style="padding:8px;border:1px solid #d1d5db;text-align:right;">SGST (2.5%)</th>
                <th style="padding:8px;border:1px solid #d1d5db;text-align:right;">Amount</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid #111827;border-bottom:1px solid #d1d5db;padding:10px 0;font-weight:700;font-size:13px;margin-bottom:16px;">
            <span>PAYMENT: ${order.paymentMethod || 'ONLINE'}${order.paymentId ? ` (${order.paymentId})` : ''}</span>
            <span>PAYABLE NET AMOUNT : ${formatPrice(Number(order.total || 0))}</span>
          </div>
          <div style="font-size:11px;color:#4b5563;line-height:1.55;">
            <div style="font-weight:700;color:#111827;margin-bottom:4px;">Terms &amp; Conditions</div>
            <div>1. Goods once sold are eligible for return/replacement only as per our Refund &amp; Return Policy.</div>
            <div>2. Please inspect the package upon delivery and contact shop@agamagil.com within 7 days for any issues.</div>
            <div>3. All disputes are subject to Kangeyam / Tamil Nadu jurisdiction.</div>
          </div>
        </div>
        <script>window.print();</script>
      </body>
      </html>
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
                if (matchedOrders === null) {
                  return (
                    <div style={{ textAlign: 'center', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '1.75rem 1.25rem' }}>
                      <Package size={28} style={{ color: '#007558', margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '0.88rem', color: '#4b5563' }}>
                        Enter your email address and click <strong>Check My Orders</strong> to view your orders and invoices.
                      </p>
                    </div>
                  );
                }
                const displayOrders = matchedOrders;
                if (displayOrders.length === 0) {
                  return (
                    <div style={{ textAlign: 'center', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '2.25rem 1.25rem' }}>
                      <Package size={32} style={{ color: '#007558', margin: '0 auto 0.75rem' }} />
                      <p style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                        No orders found for that email address.
                      </p>
                      <p style={{ fontSize: '0.86rem', color: '#6b7280', marginBottom: '1.25rem' }}>
                        Once you complete a purchase, your orders and invoices will appear here.
                      </p>
                      <Link to="/shop" className="btn btn-primary">Shop Now</Link>
                    </div>
                  );
                }
                return displayOrders.map((order, idx) => (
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
                      onClick={() => handlePrintInvoice(order, idx)}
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
