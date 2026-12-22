import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { siteConfig } from '../config/siteConfig';
import './Footer.css';

const QUICK_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Education', to: '/education' },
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

function SocialIcon({ id }) {
  if (id === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (id === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
        <path d="M12 2.2C6.59 2.2 2.2 6.59 2.2 12c0 4.89 3.58 8.95 8.27 9.68v-6.85H7.98V12h2.49V9.84c0-2.46 1.46-3.82 3.7-3.82 1.07 0 2.19.19 2.19.19v2.41h-1.24c-1.22 0-1.6.76-1.6 1.54V12h2.72l-.44 2.83h-2.28v6.85C18.22 20.95 21.8 16.89 21.8 12c0-5.41-4.39-9.8-9.8-9.8z" />
      </svg>
    );
  }
  if (id === 'youtube') {
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="14" rx="4" />
        <polygon points="10,9.2 15.5,12 10,14.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return null;
}

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { contact } = siteConfig;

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

        {/* Right Column: Contact Details & Socials */}
        <div className="site-footer__col site-footer__contact-col">
          <h3 className="site-footer__heading">Contact</h3>
          <ul className="site-footer__contact-list">
            <li>
              <a
                href={`tel:${contact.phoneHref}`}
                className="site-footer__contact-link tabular-nums"
              >
                <Phone size={15} strokeWidth={1.7} aria-hidden="true" />
                <span>{contact.phone}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="site-footer__contact-link"
              >
                <Mail size={15} strokeWidth={1.7} aria-hidden="true" />
                <span>{contact.email}</span>
              </a>
            </li>
          </ul>

          <div className="site-footer__socials-block">
            <h4 className="site-footer__sub-heading">Socials</h4>
            <div className="site-footer__social-icons" aria-label="Social media">
              {siteConfig.social.map((network) =>
                network.url ? (
                  <a
                    key={network.id}
                    href={network.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-footer__social-icon"
                    aria-label={network.label}
                    title={network.label}
                  >
                    <SocialIcon id={network.id} />
                  </a>
                ) : (
                  <Link
                    key={network.id}
                    to="/contact"
                    className="site-footer__social-icon"
                    aria-label={network.label}
                    title={network.label}
                  >
                    <SocialIcon id={network.id} />
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Bar: Copyright | Legal Links | Skenetic Digital Credit */}
      <div className="site-footer__bottom">
        <div className="container site-footer__bottom-inner">
          <p className="site-footer__copyright">
            &copy; {currentYear} {siteConfig.brand.name}. All Rights Reserved.
          </p>

          <nav className="site-footer__legal" aria-label="Legal policies">
            {LEGAL_LINKS.map((item) => (
              <Link key={item.to} to={item.to} className="site-footer__legal-link">
                {item.label}
              </Link>
            ))}
          </nav>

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
