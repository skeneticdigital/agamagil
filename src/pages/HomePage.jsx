import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import Hero from '../components/Hero';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import Reveal from '../components/Reveal';
import { useStore } from '../context/StoreContext';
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
      'Packed cleanly with zero synthetic colours, artificial flavouring, or chemical preservatives.',
  },
];

const FEATURED_REVIEWS = [
  {
    id: 'home-rev-1',
    author: 'Meenakshi Sundaram',
    product: 'Kangeyam Ghee',
    rating: 5,
    quote:
      'The aroma reminds me of homemade ghee prepared in our grandmother’s kitchen. Distinct grainy texture and tastes wonderfully clean with warm rice and dal.',
  },
  {
    id: 'home-rev-2',
    author: 'Revathi Balasubramanian',
    product: 'Sesame Oil',
    rating: 5,
    quote:
      'Authentic nutty fragrance the moment you open the bottle. Works beautifully for idli podi, tamarind curries, and everyday South Indian cooking.',
  },
  {
    id: 'home-rev-3',
    author: 'Lakshmi Venkataraman',
    product: 'Turmeric Powder',
    rating: 5,
    quote:
      'Rich natural ochre colour and unmistakable fresh-root fragrance. Half a pinch gives both sambar and warm turmeric milk incredible depth.',
  },
  {
    id: 'home-rev-4',
    author: 'Karthik Natarajan',
    product: 'Groundnut Oil',
    rating: 5,
    quote:
      'Light, clean, and never greasy even for deep frying. You can immediately tell it is genuinely wood-pressed without any chemical refining.',
  },
  {
    id: 'home-rev-5',
    author: 'Priya Subramanian',
    product: 'Sambar Powder',
    rating: 5,
    quote:
      'Balanced roast and fresh coriander-fenugreek aroma. It tastes just like freshly ground homemade sambar podi without being overly spicy.',
  },
  {
    id: 'home-rev-6',
    author: 'Anandhi Krishnan',
    product: 'Cashews & Almonds',
    rating: 5,
    quote:
      'Crisp, sweet, and noticeably fresh compared to regular store packs. Our whole family enjoys them for morning soaking and festive sweets.',
  },
];

const STRAIGHT_ANSWERS = [
  {
    q: 'Are Agamagil oils wood-pressed and completely unrefined?',
    a: 'Yes. Our Groundnut, Coconut, and Sesame oils are cold-extracted in traditional wooden presses without refining, bleaching, deodorising, or chemical solvents.',
  },
  {
    q: 'How is Kangeyam Ghee prepared?',
    a: 'It is prepared using the traditional bilona method—culturing whole milk into curd, churning gently for butter, and slow-simmering over a low flame for natural grainy texture.',
  },
  {
    q: 'Do your spices or masala powders contain artificial colours or preservatives?',
    a: 'Never. All our whole spices and small-batch masala powders are milled from cleaned, sun-cured ingredients with zero synthetic dyes, fillers, or preservatives.',
  },
  {
    q: 'How should I store Agamagil products at home?',
    a: 'Keep all jars and bottles tightly closed in a cool, dry cupboard away from direct sunlight and stove steam, and always use a clean, dry spoon.',
  },
];

export default function HomePage() {
  const { products, categories, faqs, reviews } = useStore();
  const [openFaq, setOpenFaq] = useState(0);

  const categoryCards = categories.map((cat) => {
    const firstProd = products.find((p) => p.category === cat.name);
    const count = products.filter((p) => p.category === cat.name).length;
    return {
      ...cat,
      image: firstProd?.image || IMAGES.about.craft,
      count,
    };
  });

  const mostLovedProducts = products.slice(0, 6);

  return (
    <div className="page-enter">
      {/* 1. Static Right-Side Editorial Hero */}
      <Hero />

      {/* 2. Shop by Staple (GetPured-Style Image Cards with Dark Green Bar & Hover Arrow) */}
      <Reveal>
        <section className="section home-categories" aria-labelledby="home-categories-heading">
          <div className="container">
            <div className="section-header-centered home-staple-header">
              <h2 id="home-categories-heading" className="section-title home-staple-title">
                SHOP BY CATEGORY
              </h2>
            </div>

            <div className="home-cat-grid">
              {categoryCards.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="home-cat-card"
                >
                  <div className="home-cat-card__media">
                    <img src={cat.image} alt={cat.name} loading="lazy" />
                  </div>
                  <div className="home-cat-card__bar">
                    <span className="home-cat-card__title">{cat.name}</span>
                    <ArrowRight
                      size={15}
                      strokeWidth={1.8}
                      className="home-cat-card__arrow"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 3. Customer Picks Horizontal Strip (Compact GetPured Style) */}
      <Reveal>
        <section className="section home-products" aria-labelledby="home-picks-heading">
          <div className="container">
            <div className="section-header">
              <div>
                <span className="eyebrow">Featured Collection</span>
                <h2 id="home-picks-heading" className="section-title home-picks-title">
                  SIGNATURE ESSENTIALS
                </h2>
              </div>
              <Link to="/shop" className="text-link">
                <span>View All</span>
                <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </Link>
            </div>

            <div className="home-picks-scroll">
              {products.slice(0, 8).map((product) => (
                <div key={product.id} className="home-picks-item">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4. Boxed "Our Approach" Editorial Card */}
      <Reveal>
        <section className="section home-story" aria-labelledby="home-story-heading">
          <div className="container">
            <div className="home-story__box">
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
                  deserve the same care and honesty once found in family kitchens. Instead
                  of rushing extraction with high heat or masking shortcuts with additives,
                  we focus on clean raw materials and patient preparation.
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
          </div>
        </section>
      </Reveal>

      {/* 5. Three-Step Craft Process Band */}
      <Reveal>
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
      </Reveal>

      {/* 6. GetPured-Style Customer Reviews Band (Dark Forest Green) */}
      <Reveal>
        <section className="section home-reviews" aria-labelledby="home-reviews-heading">
          <div className="container">
            <div className="home-reviews__header">
              <div>
                <span className="eyebrow home-reviews__eyebrow">Customer Reviews</span>
                <h2 id="home-reviews-heading" className="section-title home-reviews__title">
                  Trusted in everyday kitchens
                </h2>
              </div>
              <div className="home-reviews__badge">
                <StarRating value={5} size={16} />
                <span className="tabular-nums">5.0 Average Rating</span>
              </div>
            </div>

            <div className="home-reviews__marquee" aria-label="Customer testimonials marquee">
              <div className="home-reviews__track">
                {[0, 1].map((dupIndex) => (
                  <div
                    key={dupIndex}
                    className="home-reviews__group"
                    aria-hidden={dupIndex === 1}
                  >
                    {reviews.map((review) => (
                      <article
                        key={`${dupIndex}-${review.id}`}
                        className="home-review-card"
                      >
                        <StarRating value={review.rating} size={15} />
                        <p className="home-review-card__quote">“{review.quote}”</p>
                        <div className="home-review-card__foot">
                          <strong className="home-review-card__author">{review.author}</strong>
                          <span className="home-review-card__product">{review.product}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 7. GetPured-Style "Straight Answers" — FAQs Section */}
      <Reveal>
        <section className="section home-faq" aria-labelledby="home-faq-heading">
          <div className="container home-faq__grid">
            <div className="home-faq__intro">
              <span className="eyebrow">FAQs</span>
              <h2 id="home-faq-heading" className="section-title">
                Straight answers
              </h2>
              <p className="home-faq__lead">
                Honest, clear answers about how our oils, ghee, spices, and masala
                powders are sourced, prepared, and stored.
              </p>
              <Link to="/faqs" className="text-link home-faq__all-link">
                <span>View all FAQs</span>
                <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
              </Link>
            </div>

            <div className="home-faq__list">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className="home-faq-item">
                    <button
                      type="button"
                      className="home-faq-item__trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      {isOpen ? (
                        <Minus size={17} strokeWidth={1.7} aria-hidden="true" />
                      ) : (
                        <Plus size={17} strokeWidth={1.7} aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && <p className="home-faq-item__answer">{item.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 8. Quiet Brand Closing Invitation */}
      <Reveal>
        <section className="section section-surface home-closing" aria-label="Explore Agamagil">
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
      </Reveal>
    </div>
  );
}
