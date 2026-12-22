import { Fragment, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CircleUserRound, Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import './Header.css';

const PRIMARY_NAV = [
  { label: 'Shop', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const DRAWER_NAV = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/shop' },
  { label: 'Ghee', to: '/product/traditional-bilona-cow-ghee' },
  { label: 'Oils', to: '/product/wood-pressed-gingelly-oil' },
  { label: 'Spices', to: '/product/slow-ground-erode-turmeric' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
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
      <header className={`site-header ${isScrolled ? 'site-header--scrolled' : ''}`}>
        <div className="container site-header__inner">
          {/* Left: Bordered 3-Line Menu Trigger + Desktop Pill Navigation */}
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

            <nav className="site-header__nav-pill" aria-label="Primary navigation">
              {PRIMARY_NAV.map((item, index) => (
                <Fragment key={item.to}>
                  {index > 0 && (
                    <span className="site-header__nav-sep" aria-hidden="true" />
                  )}
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `site-header__nav-link ${isActive ? 'site-header__nav-link--active' : ''}`
                    }
                  >
                    {item.label}
                  </NavLink>
                </Fragment>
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

      {/* Floating Editorial Menu Drawer (Desktop & Mobile) */}
      <div
        className={`nav-drawer-backdrop ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
      />
      <aside
        id="site-navigation-drawer"
        className={`nav-drawer ${menuOpen ? 'is-open' : ''}`}
        aria-label="Site navigation menu"
        aria-hidden={!menuOpen}
      >
        <div className="nav-drawer__top">
          <button
            type="button"
            className="nav-drawer__close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={19} strokeWidth={1.7} aria-hidden="true" />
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

        <div className="nav-drawer__divider" aria-hidden="true" />

        <div className="nav-drawer__account">
          <Link to="/account" className="nav-drawer__account-link">
            <CircleUserRound size={20} strokeWidth={1.65} aria-hidden="true" />
            <span>Log in / Sign up</span>
          </Link>
        </div>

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
