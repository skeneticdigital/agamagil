import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import './Hero.css';

const TEXT_ROTATE_MS = 3800;

const HERO_MESSAGES = [
  {
    id: 'everyday-pantry',
    eyebrow: 'EVERYDAY PANTRY, MADE WITH CARE',
    title: 'Good things for\neveryday cooking.',
    subtitle:
      'Small-batch Kangeyam ghee, wood-pressed oils, and slow-ground spices crafted for the meals you make every day.',
    ctaLabel: 'Shop pantry staples',
    ctaTo: '/shop',
  },
  {
    id: 'pure-craft',
    eyebrow: 'WOOD-PRESSED · BILONA CHURNED · SLOW-GROUND',
    title: 'Honest staples\nfor a healthier home.',
    subtitle:
      'Explore 34 authentic essentials across Oils & Ghee, Whole Spices, Masala Powders, and Nuts & Dry Fruits.',
    ctaLabel: 'Browse full catalogue',
    ctaTo: '/shop',
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_MESSAGES.length);
    }, TEXT_ROTATE_MS);
    return () => window.clearInterval(timer);
  }, []);

  const current = HERO_MESSAGES[activeIndex];

  return (
    <section className="hero-carousel" aria-label="Agamagil featured showcase">
      {/* Fixed, Static Right-Side Signature Hero Photography (No Image Sliding) */}
      <div className="hero-carousel__slides" aria-hidden="true">
        <img
          src={IMAGES.hero.main}
          alt=""
          className="hero-carousel__img"
          fetchPriority="high"
        />
        <div className="hero-carousel__veil" />
      </div>

      {/* Foreground Staggered One-by-One Animated Text */}
      <div className="container hero-carousel__inner">
        <div className="hero-carousel__content" key={current.id}>
          <p className="hero-carousel__eyebrow hero-stagger hero-stagger--1">
            {current.eyebrow}
          </p>
          <h1 className="hero-carousel__title">
            {current.title.split('\n').map((line, i) => (
              <span
                key={i}
                className={`hero-carousel__title-line hero-stagger hero-stagger--${i + 2}`}
              >
                {line}
              </span>
            ))}
          </h1>
          <p className="hero-carousel__lead hero-stagger hero-stagger--4">
            {current.subtitle}
          </p>

          <div className="hero-carousel__actions hero-stagger hero-stagger--5">
            <Link to={current.ctaTo} className="btn hero-carousel__cta">
              <span>{current.ctaLabel}</span>
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link to="/about" className="btn hero-carousel__ghost">
              Get to know us
            </Link>
          </div>

          <ul
            className="hero-carousel__notes hero-stagger hero-stagger--6"
            aria-label="Brand commitments"
          >
            <li>Traditional methods</li>
            <li>Small batches</li>
            <li>Honest ingredients</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
