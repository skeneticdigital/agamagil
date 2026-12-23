import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import { siteConfig } from '../config/siteConfig';
import './Hero.css';

const SLIDE_DURATION_MS = 5500;

const HERO_SLIDES = [
  {
    id: 'oils-ghee',
    segLabel: 'Oils & Ghee',
    eyebrow: `${siteConfig.brand.taglineTamil} · ${siteConfig.brand.taglineEnglish}`,
    title: 'Pure food staples for a healthier home.',
    subtitle:
      'Wood-pressed groundnut, coconut & sesame oils alongside traditional Kangeyam ghee — crafted without shortcuts.',
    ctaLabel: 'Shop Oils & Ghee',
    ctaTo: '/shop?category=Oils+%26+Ghee',
    image: IMAGES.hero.main,
  },
  {
    id: 'spices-masalas',
    segLabel: 'Spices & Masalas',
    eyebrow: 'Whole Spices · Small-Batch Ground',
    title: 'Whole spices, milled slow to keep their soul.',
    subtitle:
      'From sun-cured Erode turmeric and Tellicherry pepper to home-style sambar and rasam powders with zero added dyes.',
    ctaLabel: 'Explore Spices',
    ctaTo: '/shop?category=Spices',
    image: IMAGES.about.craft,
  },
  {
    id: 'nuts-dry-fruits',
    segLabel: 'Nuts & Dry Fruits',
    eyebrow: 'Hand-Graded · Unbleached & Natural',
    title: 'Everyday kitchen essentials, nothing hidden.',
    subtitle:
      'Explore all 34 honest pantry staples across Oils & Ghee, Spices, Masala Powders, and Nuts & Dry Fruits.',
    ctaLabel: 'Shop All Essentials',
    ctaTo: '/shop',
    image: IMAGES.products.turmeric.gallery[4],
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = HERO_SLIDES[activeIndex];

  return (
    <section
      className="hero-carousel"
      aria-label="Agamagil featured showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background Slides with Smooth Cross-Fade */}
      <div className="hero-carousel__slides" aria-hidden="true">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`hero-carousel__slide ${idx === activeIndex ? 'is-active' : ''}`}
          >
            <img
              src={slide.image}
              alt=""
              className="hero-carousel__img"
              fetchPriority={idx === 0 ? 'high' : 'auto'}
            />
          </div>
        ))}
        <div className="hero-carousel__scrim" />
      </div>

      {/* Foreground Editorial Content */}
      <div className="container hero-carousel__inner">
        <div className="hero-carousel__content" key={currentSlide.id}>
          <p className="hero-carousel__eyebrow">{currentSlide.eyebrow}</p>
          <h1 className="hero-carousel__title">{currentSlide.title}</h1>
          <p className="hero-carousel__lead">{currentSlide.subtitle}</p>

          <div className="hero-carousel__actions">
            <Link to={currentSlide.ctaTo} className="btn hero-carousel__cta">
              <span>{currentSlide.ctaLabel}</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/education" className="btn hero-carousel__ghost">
              Purity Guide
            </Link>
          </div>
        </div>

        {/* GetPured-Style Interactive Multi-Segment Progress Bar (hero__seg) */}
        <div className="hero__segs" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1}: ${slide.segLabel}`}
                className={`hero__seg ${isActive ? 'is-active' : ''} ${
                  isPast ? 'is-past' : ''
                } ${paused ? 'is-paused' : ''}`.trim()}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="hero__seg-meta">
                  <span className="hero__seg-num tabular-nums">0{idx + 1}</span>
                  <span className="hero__seg-label">{slide.segLabel}</span>
                </span>
                <span className="hero__seg-track" aria-hidden="true">
                  <span
                    className="hero__seg-fill"
                    style={{ animationDuration: `${SLIDE_DURATION_MS}ms` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
