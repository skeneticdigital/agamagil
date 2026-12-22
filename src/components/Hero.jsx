import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import { siteConfig } from '../config/siteConfig';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero" aria-label="Agamagil introduction">
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__tagline-row">
            <span className="hero__tamil">{siteConfig.brand.taglineTamil}</span>
            <span className="hero__rule" aria-hidden="true" />
            <span className="eyebrow">{siteConfig.brand.taglineEnglish}</span>
          </p>

          <h1 className="hero__title">
            Pure, honest pantry essentials — crafted the way nature intended.
          </h1>

          <p className="hero__lead">
            From traditionally churned bilona ghee and wood-pressed oils to slow-ground
            single-origin spices, Agamagil brings quiet, unadulterated nourishment back
            to the everyday kitchen.
          </p>

          <div className="hero__actions">
            <Link to="/shop" className="btn btn-primary hero__cta">
              <span>Shop Now</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/about" className="text-link">
              Read Our Story
            </Link>
          </div>

          <dl className="hero__pillars">
            <div className="hero__pillar">
              <dt>Small-Batch Crafted</dt>
              <dd>Prepared patiently without industrial shortcuts</dd>
            </div>
            <div className="hero__pillar">
              <dt>Zero Additives</dt>
              <dd>No synthetic colours, fillers, or preservatives</dd>
            </div>
            <div className="hero__pillar">
              <dt>Honest Sourcing</dt>
              <dd>Clean whole ingredients selected at source</dd>
            </div>
          </dl>
        </div>

        <div className="hero__media">
          <figure className="hero__frame">
            <img
              src={IMAGES.hero.main}
              alt={IMAGES.hero.alt}
              className="hero__image"
              fetchPriority="high"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
