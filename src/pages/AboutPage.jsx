import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '../config/images';
import { siteConfig } from '../config/siteConfig';
import Reveal from '../components/Reveal';
import './AboutPage.css';

const BRAND_VALUES = [
  {
    number: '01',
    title: 'Honesty in Every Ingredient',
    description:
      'We believe pantry staples need no disguise. Every jar holds clean, unadorned natural ingredients free from synthetic colours, fillers, or preservatives.',
  },
  {
    number: '02',
    title: 'Respect for Traditional Craft',
    description:
      'Curd-churning, wood-pressing, and slow low-heat grinding are not nostalgia—they exist because gentler methods protect natural aroma, texture, and nourishment.',
  },
  {
    number: '03',
    title: 'Measured Small Batches',
    description:
      'Rather than chasing industrial scale, we focus on thoughtful small-batch preparation so quality and freshness remain consistent from jar to jar.',
  },
  {
    number: '04',
    title: 'Everyday Kitchen Care',
    description:
      'Our products are made for daily family meals—simple, dependable essentials you can cook with and share in complete confidence.',
  },
];

export default function AboutPage() {
  return (
    <div className="page-enter">
      {/* Editorial Intro */}
      <section className="about-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">About Us</span>
          </nav>

          <div className="about-hero__intro">
            <p className="about-hero__tamil">{siteConfig.brand.taglineTamil}</p>
            <h1 className="about-hero__title">
              Returning everyday food to its natural, unhurried roots.
            </h1>
            <p className="about-hero__lead">
              Agamagil stands for quiet authenticity—bringing pure, thoughtfully prepared
              natural kitchen staples crafted with respect for time-honoured methods.
            </p>
          </div>

          <figure className="about-hero__figure">
            <img
              src={IMAGES.about.craft}
              alt={IMAGES.about.alt}
              className="about-hero__image"
            />
          </figure>
        </div>
      </section>

      {/* Brand Story */}
      <Reveal>
        <section className="section section-surface about-story">
        <div className="container about-story__grid">
          <div>
            <span className="eyebrow">Our Story</span>
            <h2 className="section-title">Why Agamagil began</h2>
          </div>

          <div className="about-story__body">
            <p>
              In most kitchens, the simplest ingredients—ghee, cooking oil, and ground
              spices—form the foundation of every meal. Yet finding staples that remain
              genuinely unadulterated has grown increasingly difficult amid fast
              industrial processing and hidden additives.
            </p>
            <p>
              Agamagil was created with a clear purpose: to keep everyday essentials
              clean, honest, and close to nature. Guided by the spirit of{' '}
              <em>{siteConfig.brand.taglineTamil}</em> (the true taste of nature), we
              focus on straightforward sourcing, patient traditional techniques, and
              careful small-batch packing.
            </p>
          </div>
        </div>
        </section>
      </Reveal>

      {/* Brand Values */}
      <Reveal>
        <section className="section about-values" aria-labelledby="about-values-heading">
        <div className="container">
          <div className="section-header-centered">
            <span className="eyebrow">Our Values</span>
            <h2 id="about-values-heading" className="section-title">
              Principles that guide every batch
            </h2>
          </div>

          <div className="about-values__grid">
            {BRAND_VALUES.map((item) => (
              <div key={item.number} className="about-value-card">
                <span className="about-value-card__num tabular-nums">{item.number}</span>
                <h3 className="about-value-card__title">{item.title}</h3>
                <p className="about-value-card__desc">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
        </section>
      </Reveal>

      {/* Quality & Commitment */}
      <Reveal>
        <section className="section section-warm about-commitment">
        <div className="container about-commitment__grid">
          <div className="about-commitment__content">
            <span className="eyebrow">Quality & Commitment</span>
            <h2 className="section-title">
              No shortcuts, no artificial additions—only honest food.
            </h2>
            <p className="about-commitment__text">
              Every jar of ghee, bottle of wood-pressed oil, and tin of slow-ground spice
              is handled with care from raw selection through glass bottling. We keep our
              range focused so every product receives the attention it deserves.
            </p>
            <div className="about-commitment__actions">
              <Link to="/shop" className="btn btn-primary">
                <span>Explore Our Products</span>
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="text-link">
                Get in Touch
              </Link>
            </div>
          </div>

          <div className="about-commitment__media">
            <img
              src={IMAGES.hero.main}
              alt={IMAGES.hero.alt}
              className="about-commitment__image"
              loading="lazy"
            />
          </div>
        </div>
        </section>
      </Reveal>
    </div>
  );
}
