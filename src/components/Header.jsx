import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, Truck, X } from 'lucide-react';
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
