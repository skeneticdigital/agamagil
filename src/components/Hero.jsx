import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import './Hero.css';

const SLIDE_DURATION_MS = 5500;

const HERO_SLIDES = [
  {
    id: 'everyday-pantry',
    segLabel: 'Oils & Ghee',
    eyebrow: 'EVERYDAY PANTRY, MADE WITH CARE',
    title: 'Good things for\neveryday cooking.',
    subtitle:
      'Small-batch ghee, wood-pressed oil and slow-ground spices for the meals you make every day.',
    ctaLabel: 'Shop pantry staples',
    ctaTo: '/shop',
    secondaryLabel: 'Get to know us',
    secondaryTo: '/about',
    image: IMAGES.hero.main,
  },
  {
    id: 'whole-spices',
    segLabel: 'Spices & Masalas',
    eyebrow: 'WHOLE SPICES · SMALL-BATCH GROUND',
    title: 'Pure aroma,\nmilled slow at source.',
    subtitle:
      'Sun-cured Erode turmeric, Tellicherry black pepper, and traditional South Indian masala blends with zero added dyes.',
    ctaLabel: 'Explore spices',
    ctaTo: '/shop?category=Spices',
    secondaryLabel: 'Purity guide',
    secondaryTo: '/education',
    image: IMAGES.about.craft,
  },
  {
    id: 'nuts-dry-fruits',
    segLabel: 'Nuts & Dry Fruits',
    eyebrow: 'HAND-GRADED · UNBLEACHED & NATURAL',
    title: 'Honest staples\nfor a healthier home.',
    subtitle:
      'Explore all 34 authentic essentials across Oils & Ghee, Spices, Masala Powders, and Nuts & Dry Fruits.',
    ctaLabel: 'Browse full catalogue',
    ctaTo: '/shop',
    secondaryLabel: 'Our story',
    secondaryTo: '/about',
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
      {/* Background Slides — Luminous Natural Photography (No Dark Green Scrim) */}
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
        <div className="hero-carousel__veil" />
      </div>

      {/* Foreground Bright Editorial Content */}
      <div className="container hero-carousel__inner">
        <div className="hero-carousel__content" key={currentSlide.id}>
          <p className="hero-carousel__eyebrow">{currentSlide.eyebrow}</p>
          <h1 className="hero-carousel__title">
            {currentSlide.title.split('\n').map((line, i) => (
              <span key={i} className="hero-carousel__title-line">
                {line}
              </span>
            ))}
          </h1>
          <p className="hero-carousel__lead">{currentSlide.subtitle}</p>

          <div className="hero-carousel__actions">
            <Link to={currentSlide.ctaTo} className="btn hero-carousel__cta">
              <span>{currentSlide.ctaLabel}</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to={currentSlide.secondaryTo} className="btn hero-carousel__ghost">
              {currentSlide.secondaryLabel}
            </Link>
          </div>

          <ul className="hero-carousel__notes" aria-label="Brand commitments">
            <li>Traditional methods</li>
            <li>Small batches</li>
            <li>Honest ingredients</li>
          </ul>
        </div>

        {/* Multi-Slide Progress Segments (hero__seg) */}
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
