import { Link } from 'react-router-dom';
import { Droplet, Flame, Leaf, Sparkles } from 'lucide-react';
import './CategoryStrip.css';

const CATEGORIES = [
  {
    name: 'Oils & Ghee',
    tamil: 'எண்ணெய்கள் & நெய்',
    to: '/shop?category=Oils+%26+Ghee',
    icon: Droplet,
  },
  {
    name: 'Spices',
    tamil: 'மசாலாப் பொருட்கள்',
    to: '/shop?category=Spices',
    icon: Flame,
  },
  {
    name: 'Masala Powders',
    tamil: 'மசாலா பொடிகள்',
    to: '/shop?category=Masala+Powders',
    icon: Sparkles,
  },
  {
    name: 'Nuts & Dry Fruits',
    tamil: 'பருப்புகள் & உலர் பழங்கள்',
    to: '/shop?category=Nuts+%26+Dry+Fruits',
    icon: Leaf,
  },
];

/**
 * Horizontal "Shop by Category" editorial strip inspired by the reference screenshot.
 * Uses warm cream surface, dark forest green icons/text, subtle vertical dividers,
 * and clean horizontal scrolling on compact screens.
 */
export default function CategoryStrip() {
  return (
    <section className="category-strip-section" aria-label="Shop by category">
      <div className="container">
        <div className="category-strip">
          <div className="category-strip__heading">
            <span className="category-strip__eyebrow">Explore</span>
            <h2 className="category-strip__title">Shop by Category</h2>
          </div>

          <div className="category-strip__list">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link key={cat.name} to={cat.to} className="category-strip__item">
                  <span className="category-strip__icon" aria-hidden="true">
                    <Icon size={22} strokeWidth={1.5} />
                  </span>
                  <span className="category-strip__label">{cat.name}</span>
                  <span className="category-strip__tamil">{cat.tamil}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
