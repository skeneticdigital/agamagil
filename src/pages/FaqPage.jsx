import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import './SupportPages.css';

const FAQ_ITEMS = [
  {
    q: 'How should I store Agamagil ghee, oils, and spices?',
    a: 'Keep all glass jars and bottles tightly closed in a cool, dry place away from direct sunlight and moisture. Always use a clean, dry spoon for ghee and spices.',
  },
  {
    q: 'Do your products contain any added colours or preservatives?',
    a: 'No. Our focus is on pure, unadulterated pantry staples prepared without synthetic dyes, chemical solvents, or artificial preservatives.',
  },
  {
    q: 'How can I place an order or enquire about bulk quantities?',
    a: 'You can add products to your cart directly on the website. For specific enquiries, please reach out via our Contact Us page.',
  },
  {
    q: 'Where can I read shipping and return details?',
    a: 'Official shipping timelines and return terms will be published on our dedicated Shipping Policy and Return & Refund Policy pages.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="page-enter">
      <section className="section support-page">
        <div className="container-narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">FAQs</span>
          </nav>

          <span className="eyebrow">Customer Support</span>
          <h1 className="support-page__title">Frequently Asked Questions</h1>
          <p className="support-page__lead">
            Helpful answers regarding product storage, ingredients, and shopping with
            Agamagil.
          </p>

          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="faq-item">
                  <button
                    type="button"
                    className="faq-item__trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.6}
                      className={isOpen ? 'is-open' : ''}
                    />
                  </button>
                  {isOpen && <p className="faq-item__answer">{item.a}</p>}
                </div>
              );
            })}
          </div>

          <div className="support-page__cta">
            <p>Still have a question?</p>
            <Link to="/contact" className="btn btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
