import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Mail, Menu, ShoppingBag, Truck, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './Header.css';

const HEADER_NAV = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const DRAWER_NAV = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/shop' },
  { label: 'Oils & Ghee', to: '/shop?category=Oils+%26+Ghee' },
  { label: 'Spices', to: '/shop?category=Spices' },
  { label: 'Masala Powders', to: '/shop?category=Masala+Powders' },
  { label: 'Nuts & Dry Fruits', to: '/shop?category=Nuts+%26+Dry+Fruits' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(() => {
    try {
      return localStorage.getItem('agamagil_email_notify_enabled_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [notifyEmail, setNotifyEmail] = useState(() => {
    try {
      return localStorage.getItem('agamagil_otp_email_v1') || '';
    } catch {
      return '';
    }
  });
  const [notifyMsg, setNotifyMsg] = useState('');
  const { itemCount, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isTransparent = isHome && !isScrolled;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`site-header ${isTransparent ? 'site-header--overlay' : ''} ${
          isScrolled ? 'site-header--scrolled' : ''
        }`.trim()}
      >
        <div className="container site-header__inner">
          {/* Left: Mobile Hamburger + Desktop Brand Logo */}
          <div className="site-header__left">
            <button
              type="button"
              className="site-header__menu-btn"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="site-navigation-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <Menu size={20} strokeWidth={1.7} aria-hidden="true" />
            </button>

            <Link to="/" className="site-header__logo-link" aria-label="Agamagil Home">
              <BrandLogo variant="header" />
            </Link>
          </div>

          {/* Center: Full Horizontal Navigation (Matches Reference Screenshot) */}
          <nav className="site-header__nav" aria-label="Primary navigation">
            {HEADER_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `site-header__nav-link ${item.isPill ? 'site-header__nav-link--pill' : ''} ${
                    isActive ? 'site-header__nav-link--active' : ''
                  }`.trim()
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Minimal Utility Icons */}
          <div className="site-header__right">
            <Link
              to="/wishlist"
              className={`site-header__icon-link ${location.pathname === '/wishlist' ? 'site-header__icon-link--active' : ''}`}
              aria-label={`Wishlist (${wishlistCount} saved)`}
            >
              <Heart size={20} strokeWidth={1.6} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="site-header__count tabular-nums" aria-hidden="true">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="site-header__icon-link"
              aria-label={`Shopping Cart (${itemCount} items)`}
            >
              <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />
              <span
                className={`site-header__count tabular-nums ${itemCount === 0 ? 'site-header__count--muted' : ''}`}
                aria-hidden="true"
              >
                {itemCount}
              </span>
            </button>

            <Link
              to="/track-order"
              className={`site-header__nav-link ${location.pathname === '/track-order' ? 'site-header__nav-link--active' : ''}`}
              style={{
                whiteSpace: 'nowrap',
                fontSize: '0.84rem',
                fontWeight: 500,
                color: '#123b2a',
                textDecoration: 'underline',
                textUnderlineOffset: '4px',
              }}
            >
              Track Order
            </Link>
          </div>
        </div>
      </header>

      {notifyOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.52)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          role="dialog"
          aria-modal="true"
          onClick={() => setNotifyOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const clean = notifyEmail.trim().toLowerCase();
              if (!clean || !clean.includes('@')) {
                setNotifyMsg('Please enter a valid email address.');
                return;
              }
              try {
                const raw = localStorage.getItem('agamagil_subscribers_v1');
                const list = raw ? JSON.parse(raw) : [];
                if (!list.includes(clean)) {
                  localStorage.setItem('agamagil_subscribers_v1', JSON.stringify([clean, ...list]));
                }
              } catch {}
              setNotifyMsg('Subscribed! You will receive all Agamagil updates & offers by email.');
              setNotifyEmail('');
            }}
            style={{
              width: 'min(400px, 100%)',
              background: '#fdf8f0',
              borderRadius: '14px',
              padding: '1.5rem',
              border: '1px solid rgba(18,59,42,0.16)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.22)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: '#123b2a' }}>
                Get Updates &amp; Offers
              </strong>
              <button type="button" onClick={() => setNotifyOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: '0.84rem', color: '#5a4b3c', lineHeight: 1.45 }}>
              Enter your email address to receive notifications about new products, offers, and coupon codes.
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '12px',
                padding: '0.85rem 1rem',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.92rem', color: '#374151', fontWeight: 500 }}>
                <Mail size={17} style={{ color: '#6b7280' }} />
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
                  const savedEmail = (notifyEmail || localStorage.getItem('agamagil_otp_email_v1') || '').trim().toLowerCase();
                  try {
                    localStorage.setItem('agamagil_email_notify_enabled_v1', String(next));
                    if (next && savedEmail) {
                      const raw = localStorage.getItem('agamagil_subscribers_v1');
                      const list = raw ? JSON.parse(raw) : [];
                      if (!list.includes(savedEmail)) {
                        localStorage.setItem('agamagil_subscribers_v1', JSON.stringify([savedEmail, ...list]));
                      }
                      setNotifyEmail(savedEmail);
                      setNotifyMsg(`Notifications enabled for ${savedEmail}`);
                    } else if (!next) {
                      setNotifyMsg('Email notifications turned off.');
                    } else {
                      setNotifyMsg('Enter your email below to enable notifications.');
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
            {notifyEnabled && !notifyEmail && (
              <input
                type="email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="Enter your email address"
                className="form-input"
                required
              />
            )}
            {notifyMsg && (
              <p style={{ fontSize: '0.82rem', color: notifyEnabled ? '#15803d' : '#6b7280' }}>
                {notifyMsg}
              </p>
            )}
            {notifyEnabled && !localStorage.getItem('agamagil_otp_email_v1') && (
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Save Email
              </button>
            )}
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <div
        className={`nav-drawer-backdrop ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
      />
      <aside
        id="site-navigation-drawer"
        className={`nav-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation menu"
        aria-hidden={!menuOpen}
      >
        <div className="nav-drawer__top">
          <button
            type="button"
            className="nav-drawer__close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>

        <nav className="nav-drawer__nav">
          {DRAWER_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-drawer__link ${isActive ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-drawer__brand">
          <Link
            to="/"
            className="nav-drawer__brand-link"
            onClick={() => setMenuOpen(false)}
            aria-label="Agamagil Home"
          >
            <BrandLogo variant="drawer" />
          </Link>
        </div>
      </aside>
    </>
  );
}
