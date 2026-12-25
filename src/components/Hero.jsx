import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import './Hero.css';

const LINE_1 = 'Good things for';
const LINE_2 = 'everyday cooking.';

export default function Hero() {
  const [typedCount, setTypedCount] = useState(0);
  const totalChars = LINE_1.length + LINE_2.length;

  useEffect(() => {
    if (typedCount >= totalChars) return undefined;
    const timer = window.setTimeout(() => {
      setTypedCount((prev) => prev + 1);
    }, 55);
    return () => window.clearTimeout(timer);
  }, [typedCount, totalChars]);

  const shownLine1 = LINE_1.slice(0, Math.min(typedCount, LINE_1.length));
  const shownLine2 =
    typedCount > LINE_1.length ? LINE_2.slice(0, typedCount - LINE_1.length) : '';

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

      {/* Foreground Letter-by-Letter Editorial Content */}
      <div className="container hero-carousel__inner">
        <div className="hero-carousel__content">
          <p className="hero-carousel__eyebrow">EVERYDAY PANTRY, MADE WITH CARE</p>
          <h1 className="hero-carousel__title" aria-label={`${LINE_1} ${LINE_2}`}>
            <span className="hero-carousel__title-line">
              {shownLine1}
              {typedCount < LINE_1.length && <span className="hero-cursor" aria-hidden="true">|</span>}
            </span>
            <span className="hero-carousel__title-line">
              {shownLine2}
              {typedCount >= LINE_1.length && typedCount < totalChars && (
                <span className="hero-cursor" aria-hidden="true">|</span>
              )}
            </span>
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
