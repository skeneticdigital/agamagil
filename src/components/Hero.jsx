import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero-carousel" aria-label="Agamagil featured showcase">
      {/* Static Right-Side Signature Hero Photography */}
      <div className="hero-carousel__slides" aria-hidden="true">
        <img
          src={IMAGES.hero.main}
          alt=""
          className="hero-carousel__img"
          fetchPriority="high"
        />
        <div className="hero-carousel__veil" />
      </div>

      {/* Static Editorial Foreground Content */}
      <div className="container hero-carousel__inner">
        <div className="hero-carousel__content">
          <p className="hero-carousel__eyebrow">EVERYDAY PANTRY, MADE WITH CARE</p>
          <h1 className="hero-carousel__title">
            <span className="hero-carousel__title-line">Good things for</span>
            <span className="hero-carousel__title-line">everyday cooking.</span>
          </h1>
          <p className="hero-carousel__lead">
            Small-batch Kangeyam ghee, wood-pressed oils, and slow-ground spices
            crafted for the meals you make every day.
          </p>

          <div className="hero-carousel__actions">
            <Link to="/shop" className="btn hero-carousel__cta">
              <span>Shop pantry staples</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/about" className="btn hero-carousel__ghost">
              Get to know us
            </Link>
          </div>

          <ul className="hero-carousel__notes" aria-label="Brand commitments">
            <li>Traditional methods</li>
            <li>Small batches</li>
            <li>Honest ingredients</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
