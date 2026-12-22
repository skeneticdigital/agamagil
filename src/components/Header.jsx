import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { siteConfig } from '../config/siteConfig';
import './Header.css';

const PRIMARY_NAV = [
  { label: 'Shop', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container site-header__inner">
          {/* Left: Desktop Navigation & Mobile Hamburger */}
          <div className="site-header__left">
            <button
              type="button"
              className="site-header__menu-toggle"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? (
                <X size={22} strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Menu size={22} strokeWidth={1.6} aria-hidden="true" />
              )}
            </button>

            <nav className="site-header__nav" aria-label="Primary navigation">
              {PRIMARY_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `site-header__nav-link ${isActive ? 'site-header__nav-link--active' : ''}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* Center: Exact Horizontally Centered Brand Logo */}
          <div className="site-header__center">
            <Link to="/" className="site-header__logo-link" aria-label="Agamagil Home">
              <BrandLogo variant="header" />
            </Link>
          </div>

          {/* Right: Minimal Utility Icons (No Individual Backgrounds) */}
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

            <Link
              to="/cart"
              className={`site-header__icon-link ${location.pathname === '/cart' ? 'site-header__icon-link--active' : ''}`}
              aria-label={`Shopping Cart (${itemCount} items)`}
            >
              <ShoppingBag size={20} strokeWidth={1.6} aria-hidden="true" />
              <span
                className={`site-header__count tabular-nums ${itemCount === 0 ? 'site-header__count--muted' : ''}`}
                aria-hidden="true"
              >
                {itemCount}
              </span>
            </Link>

            <Link
              to="/account"
              className={`site-header__icon-link ${location.pathname === '/account' ? 'site-header__icon-link--active' : ''}`}
              aria-label="Account and Login"
            >
              <User size={20} strokeWidth={1.6} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Slide-Over Drawer */}
      <div
        className={`mobile-drawer-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-hidden={!mobileMenuOpen}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside
        id="mobile-navigation-drawer"
        className={`mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-drawer__head">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} aria-label="Agamagil Home">
            <BrandLogo variant="drawer" />
          </Link>
          <button
            type="button"
            className="mobile-drawer__close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={22} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <nav className="mobile-drawer__nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `mobile-drawer__link ${isActive ? 'is-active' : ''}`
            }
          >
            Home
          </NavLink>
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `mobile-drawer__link ${isActive ? 'is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mobile-drawer__secondary">
          <Link to="/wishlist" className="mobile-drawer__sublink">
            <Heart size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>Wishlist ({wishlistCount})</span>
          </Link>
          <Link to="/cart" className="mobile-drawer__sublink">
            <ShoppingBag size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>Shopping Cart ({itemCount})</span>
          </Link>
          <Link to="/account" className="mobile-drawer__sublink">
            <User size={17} strokeWidth={1.6} aria-hidden="true" />
            <span>Login / Account</span>
          </Link>
        </div>

        <div className="mobile-drawer__foot">
          <p className="mobile-drawer__tagline">{siteConfig.brand.taglineTamil}</p>
          <p className="mobile-drawer__subtagline">{siteConfig.brand.taglineEnglish}</p>
        </div>
      </aside>
    </>
  );
}
