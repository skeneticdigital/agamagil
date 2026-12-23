import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import { siteConfig } from '../config/siteConfig';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero-banner" aria-label="Agamagil showcase">
      <div className="hero-banner__bg" aria-hidden="true">
        <img
          src={IMAGES.hero.main}
          alt=""
          className="hero-banner__img"
          fetchPriority="high"
        />
        <div className="hero-banner__scrim" />
      </div>

      <div className="container hero-banner__inner">
        <div className="hero-banner__content">
          <p className="hero-banner__eyebrow">
            <span className="hero-banner__tamil">{siteConfig.brand.taglineTamil}</span>
            <span className="hero-banner__dot" aria-hidden="true" />
            <span>{siteConfig.brand.taglineEnglish}</span>
          </p>

          <h1 className="hero-banner__title">
            Honest food, left the way nature made it.
          </h1>

          <p className="hero-banner__lead">
            Small-batch bilona ghee, wood-pressed oils, and slow-ground heritage
            spices — crafted patiently for everyday family cooking.
          </p>

          <div className="hero-banner__actions">
            <Link to="/shop" className="btn hero-banner__btn-primary">
              <span>Shop Collection</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/education" className="btn hero-banner__btn-ghost">
              Purity Guide
            </Link>
          </div>
        </div>

        <div className="hero-banner__categories" aria-label="Browse by category">
          <Link to="/shop?category=Oils+%26+Ghee" className="hero-banner__cat-link">
            <span>01</span>
            <strong>Oils &amp; Ghee</strong>
          </Link>
          <Link to="/shop?category=Spices" className="hero-banner__cat-link">
            <span>02</span>
            <strong>Spices</strong>
          </Link>
          <Link to="/shop?category=Masala+Powders" className="hero-banner__cat-link">
            <span>03</span>
            <strong>Masala Powders</strong>
          </Link>
          <Link to="/shop?category=Nuts+%26+Dry+Fruits" className="hero-banner__cat-link">
            <span>04</span>
            <strong>Nuts &amp; Dry Fruits</strong>
          </Link>
        </div>
      </div>
    </section>
  );
}
