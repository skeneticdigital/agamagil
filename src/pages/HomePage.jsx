import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import ProductCard from '../components/ProductCard';
import { SAMPLE_PRODUCTS } from '../data/products';
import { IMAGES } from '../config/images';
import { siteConfig } from '../config/siteConfig';
import './HomePage.css';

const CRAFT_STEPS = [
  {
    number: '01',
    title: 'Careful Selection',
    description:
      'Every batch begins with whole, clean natural ingredients selected for aroma, maturity, and purity rather than volume.',
  },
  {
    number: '02',
    title: 'Slow Traditional Preparation',
    description:
      'Whether curd-churning ghee, wood-pressing seeds, or low-heat milling spices, we respect the pace that protects natural goodness.',
  },
  {
    number: '03',
    title: 'Honest Small-Batch Packing',
    description:
      'Packed in clean glass containers with zero synthetic colours, artificial flavouring, or chemical preservatives.',
  },
];

export default function HomePage() {
  return (
    <div className="page-enter">
      {/* 1. Hero Section (No Marquee Above) */}
      <Hero />

      {/* 2. Marquee Immediately Below Hero */}
      <Marquee />

      {/* 3. Featured Products — Exactly Three Sample Products */}
      <section className="section home-products" aria-labelledby="home-products-heading">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="eyebrow">The Pantry Collection</span>
              <h2 id="home-products-heading" className="section-title">
                Everyday essentials, kept pure
              </h2>
              <p className="section-subtitle">
                Three foundational kitchen staples prepared in small batches for honest
                aroma, nourishment, and authentic taste.
              </p>
            </div>
            <Link to="/shop" className="text-link">
              <span>View All Products</span>
              <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>

          <div className="products-grid">
            {SAMPLE_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} showDescription={false} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Brand Philosophy & Storytelling Band */}
      <section className="section section-warm home-story" aria-labelledby="home-story-heading">
        <div className="container home-story__grid">
          <div className="home-story__media">
            <img
              src={IMAGES.about.craft}
              alt={IMAGES.about.alt}
              className="home-story__image"
              loading="lazy"
            />
          </div>

          <div className="home-story__content">
            <span className="eyebrow">Our Approach</span>
            <h2 id="home-story-heading" className="section-title">
              Food should never make you second-guess what is inside.
            </h2>
            <p className="home-story__text">
              Agamagil was shaped around a simple belief: everyday cooking ingredients
              deserve the same care and honesty once found in family kitchens. Instead of
              rushing extraction with high heat or masking shortcuts with additives, we
              focus on clean raw materials and patient preparation.
            </p>

            <ul className="home-story__list">
              <li>
                <h3 className="support-heading">Single-minded purity</h3>
                <p>No synthetic dyes, no mineral oils, and no hidden fillers—ever.</p>
              </li>
              <li>
                <h3 className="support-heading">Time-tested methods</h3>
                <p>Traditional bilona churning, wood-pressing, and slow low-heat grinding.</p>
              </li>
              <li>
                <h3 className="support-heading">Consistent freshness</h3>
                <p>Prepared in measured small batches so every jar reaches your kitchen fresh.</p>
              </li>
            </ul>

            <div className="home-story__cta">
              <Link to="/about" className="btn btn-secondary">
                Learn About Agamagil
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Three-Step Craft Process Band */}
      <section className="section section-surface home-process" aria-labelledby="home-process-heading">
        <div className="container">
          <div className="section-header-centered">
            <span className="eyebrow">How It Is Made</span>
            <h2 id="home-process-heading" className="section-title">
              Patient craft from source to jar
            </h2>
          </div>

          <div className="home-process__grid">
            {CRAFT_STEPS.map((step) => (
              <div key={step.number} className="home-process__card">
                <span className="home-process__num tabular-nums">{step.number}</span>
                <h3 className="home-process__title">{step.title}</h3>
                <p className="home-process__desc">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quiet Brand Closing Invitation */}
      <section className="section home-closing" aria-label="Explore Agamagil">
        <div className="container-narrow home-closing__inner">
          <p className="home-closing__tamil">{siteConfig.brand.taglineTamil}</p>
          <blockquote className="home-closing__quote">
            “When ingredients are left honest and unhurried, the simplest everyday meal
            tastes complete.”
          </blockquote>
          <Link to="/shop" className="btn btn-primary">
            Explore the Shop
          </Link>
        </div>
      </section>
    </div>
  );
}
