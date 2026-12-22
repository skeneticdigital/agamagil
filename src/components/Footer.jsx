import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import { siteConfig } from '../config/siteConfig';
import './Footer.css';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
];

const SUPPORT_LINKS = [
  { label: 'My Account', to: '/account' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Cart', to: '/cart' },
  { label: 'FAQs', to: '/faqs' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
  { label: 'Refund & Return Policy', to: '/return-refund-policy' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container site-footer__main">
        {/* Left: Original Brand Logo & Short Brand Description */}
        <div className="site-footer__brand">
          <Link to="/" className="site-footer__logo-link" aria-label="Agamagil Home">
            <BrandLogo variant="footer" />
          </Link>
          <p className="site-footer__desc">{siteConfig.brand.shortDescription}</p>
          <p className="site-footer__tamil">{siteConfig.brand.taglineTamil}</p>
        </div>

        {/* Middle Columns */}
        <div className="site-footer__col">
          <h3 className="site-footer__heading">Quick Links</h3>
          <ul className="site-footer__list">
            {QUICK_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="site-footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">Customer Support</h3>
          <ul className="site-footer__list">
            {SUPPORT_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="site-footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">Legal</h3>
          <ul className="site-footer__list">
            {LEGAL_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="site-footer__link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="site-footer__bottom">
        <div className="container site-footer__bottom-inner">
          <p className="site-footer__copyright">
            &copy; {currentYear} {siteConfig.brand.name}. All Rights Reserved.
          </p>

          <div className="site-footer__social" aria-label="Social media">
            {siteConfig.social.map((network) =>
              network.url ? (
                <a
                  key={network.id}
                  href={network.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-footer__social-link"
                >
                  {network.label}
                </a>
              ) : (
                <Link
                  key={network.id}
                  to="/contact"
                  className="site-footer__social-link"
                  title={`${network.label} link to be updated`}
                >
                  {network.label}
                </Link>
              )
            )}
          </div>

          <p className="site-footer__credit">
            {siteConfig.developerCredit.prefix}{' '}
            <a
              href={siteConfig.developerCredit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__credit-link"
            >
              {siteConfig.developerCredit.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
