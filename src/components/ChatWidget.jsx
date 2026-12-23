import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, X } from 'lucide-react';
import { SAMPLE_PRODUCTS } from '../data/products';
import { formatPrice, siteConfig } from '../config/siteConfig';
import './ChatWidget.css';

const QUICK_PROMPTS = [
  'Oils & Ghee',
  'Best Sellers',
  'Shipping & COD',
  'Bulk / Gifting',
];

function getProductPrice(product) {
  return product?.variants?.[0]?.price ?? product?.price ?? 0;
}

function getProductPack(product) {
  return product?.variants?.[0]?.label || '';
}

function generateReply(rawInput) {
  const q = rawInput.toLowerCase().trim();

  // 1. Price / budget filter (e.g. "under 300", "below 500")
  const underMatch = q.match(/(?:under|below|less than|within|upto|up to)\s*₹?\s*(\d+)/);
  if (underMatch) {
    const budget = Number(underMatch[1]);
    const affordable = SAMPLE_PRODUCTS.filter((p) => getProductPrice(p) <= budget).slice(0, 4);
    if (affordable.length > 0) {
      return {
        text: `Here are popular Agamagil essentials priced under ${formatPrice(budget)}:`,
        products: affordable,
        link: { to: '/shop', label: 'View full collection' },
      };
    }
    return {
      text: `Our products start from ${formatPrice(
        Math.min(...SAMPLE_PRODUCTS.map(getProductPrice))
      )}. Browse the shop to explore all pack sizes:`,
      link: { to: '/shop', label: 'Browse Shop' },
    };
  }

  // 2. Direct product match (English, Tamil, or multi-word partial)
  const matchedProducts = SAMPLE_PRODUCTS.filter((p) => {
    const nameLower = p.name.toLowerCase();
    const tamilLower = (p.tamilName || '').toLowerCase();
    if (q.includes(nameLower) || (tamilLower && q.includes(tamilLower))) {
      return true;
    }
    const words = nameLower.split(/\s+/).filter((w) => w.length >= 4 && !['powder', 'masala', 'black'].includes(w));
    return words.some((w) => q.includes(w));
  }).slice(0, 4);

  if (matchedProducts.length > 0) {
    const first = matchedProducts[0];
    const extraInfo =
      matchedProducts.length === 1 && (first.shelfLife || first.storage)
        ? ` Shelf life: ${first.shelfLife || '6–12 months'}. ${first.storage || ''}`
        : '';
    return {
      text: `Here ${matchedProducts.length === 1 ? 'is what' : 'are the items'} I found in our Agamagil pantry:${extraInfo}`,
      products: matchedProducts,
    };
  }

  // 3. Dish / cooking-use recommendations
  if (q.includes('biryani') || q.includes('pulao') || q.includes('garam')) {
    const picks = SAMPLE_PRODUCTS.filter((p) =>
      ['cloves', 'cardamom', 'cinnamon', 'star-anise', 'bay-leaf', 'garam-masala'].includes(p.slug)
    ).slice(0, 4);
    return {
      text: 'For aromatic biryani & pulao, our whole heritage spices and small-batch Garam Masala pair wonderfully:',
      products: picks,
    };
  }

  if (q.includes('sambar') || q.includes('rasam') || q.includes('idli') || q.includes('dosa') || q.includes('south indian')) {
    const picks = SAMPLE_PRODUCTS.filter((p) =>
      ['sambar-powder', 'rasam-powder', 'sesame-oil', 'kangeyam-ghee'].includes(p.slug)
    );
    return {
      text: 'For authentic South Indian everyday cooking, here are our most-loved staples:',
      products: picks,
    };
  }

  if (q.includes('fry') || q.includes('cooking oil') || q.includes('marachekku') || q.includes('wood') || q.includes('cold press')) {
    const picks = SAMPLE_PRODUCTS.filter((p) => p.category === 'Oils & Ghee');
    return {
      text: 'All Agamagil oils are traditional wood-pressed (marachekku) and completely unrefined—no chemical solvents, bleaching, or deodorising:',
      products: picks,
    };
  }

  if (q.includes('best') || q.includes('popular') || q.includes('recommend') || q.includes('top') || q.includes('favourite')) {
    const picks = SAMPLE_PRODUCTS.filter((p) =>
      ['kangeyam-ghee', 'groundnut-oil', 'turmeric-powder', 'sambar-powder'].includes(p.slug)
    );
    return {
      text: 'Our customer favourites across everyday kitchens:',
      products: picks,
    };
  }

  // 4. Category queries (English + Tanglish)
  if (q.includes('oil') || q.includes('ghee') || q.includes('ennai') || q.includes('nei')) {
    const items = SAMPLE_PRODUCTS.filter((p) => p.category === 'Oils & Ghee');
    return {
      text: 'Our Oils & Ghee collection includes wood-pressed Groundnut, Coconut, and Sesame oils plus traditional bilona Kangeyam Ghee:',
      products: items,
    };
  }

  if (q.includes('masala') || q.includes('powder') || q.includes('podi')) {
    const items = SAMPLE_PRODUCTS.filter((p) => p.category === 'Masala Powders').slice(0, 4);
    return {
      text: 'We mill 9 small-batch Masala Powders from whole sun-dried spices with zero artificial colours or fillers:',
      products: items,
      link: { to: '/shop', label: 'See all 9 Masala Powders' },
    };
  }

  if (q.includes('spice') || q.includes('whole')) {
    const items = SAMPLE_PRODUCTS.filter((p) => p.category === 'Spices').slice(0, 4);
    return {
      text: 'We offer 14 whole aromatic Spices—hand-cleaned and naturally sun-dried:',
      products: items,
      link: { to: '/shop', label: 'See all 14 Spices' },
    };
  }

  if (q.includes('nut') || q.includes('dry') || q.includes('snack') || q.includes('makhana') || q.includes('sweet')) {
    const items = SAMPLE_PRODUCTS.filter((p) => p.category === 'Nuts & Dry Fruits').slice(0, 4);
    return {
      text: 'Our Nuts & Dry Fruits collection has 7 crisp, unbleached, naturally fresh varieties:',
      products: items,
      link: { to: '/shop', label: 'See all 7 Nuts & Dry Fruits' },
    };
  }

  // 5. Quality, purity, storage, shelf life
  if (q.includes('pure') || q.includes('purity') || q.includes('organic') || q.includes('chemical') || q.includes('preservative') || q.includes('natural') || q.includes('quality')) {
    return {
      text: 'Every Agamagil product is made in small batches with zero synthetic colours, zero chemical preservatives, and zero refining. Oils are wood-pressed, ghee is traditional bilona-churned, and spices are low-heat milled.',
      link: { to: '/about', label: 'Read Our Story' },
    };
  }

  if (q.includes('store') || q.includes('storage') || q.includes('shelf') || q.includes('expiry') || q.includes('fresh')) {
    return {
      text: 'Store all jars and bottles tightly closed in a cool, dry cupboard away from direct sunlight and stove steam, and always use a clean dry spoon. Typical shelf life is 6–12 months depending on the product.',
      link: { to: '/faqs', label: 'View All FAQs' },
    };
  }

  // 6. Health & nutrition
  if (q.includes('health') || q.includes('benefit') || q.includes('diet') || q.includes('immunity') || q.includes('kids') || q.includes('baby') || q.includes('hair') || q.includes('skin')) {
    return {
      text: 'Because our staples are unrefined and additive-free, they retain their natural nutrients—Kangeyam bilona ghee supports gentle digestion, wood-pressed coconut oil works for both cooking and hair/skin care, and pure turmeric & dry fruits support daily family nutrition.',
      link: { to: '/shop', label: 'Explore Natural Staples' },
    };
  }

  // 7. How to order / cart / checkout
  if (q.includes('how to order') || q.includes('epdi order') || q.includes('buy') || q.includes('checkout') || q.includes('cart')) {
    return {
      text: 'Ordering is simple: 1) Pick your products on the Shop page and click Add to Cart, 2) Open your Cart, and 3) Pay instantly via Razorpay (UPI, Visa, Mastercard) or choose Cash on Delivery.',
      link: { to: '/shop', label: 'Start Shopping' },
    };
  }

  // 8. Shipping & delivery
  if (q.includes('ship') || q.includes('deliver') || q.includes('free') || q.includes('track') || q.includes('days') || q.includes('time')) {
    return {
      text: `Orders above ${formatPrice(siteConfig.brand.freeShippingThreshold)} get Free Shipping across India. Orders below that carry a ₹60 delivery fee. Dispatch is handled promptly with tracking updates shared on your registered number.`,
      link: { to: '/shipping-policy', label: 'View Shipping Policy' },
    };
  }

  // 9. Payments (Razorpay, UPI, COD, Cards)
  if (q.includes('pay') || q.includes('razorpay') || q.includes('upi') || q.includes('gpay') || q.includes('phonepe') || q.includes('paytm') || q.includes('cod') || q.includes('cash') || q.includes('card') || q.includes('visa')) {
    return {
      text: 'We accept secure online payments via Razorpay (UPI / GPay / PhonePe / Paytm, Visa, Mastercard, Netbanking, Wallets) as well as Cash on Delivery (COD). You can also click any payment icon directly on the Cart page.',
      link: { to: '/cart', label: 'Open Shopping Cart' },
    };
  }

  // 10. Returns, refunds, cancellations
  if (q.includes('return') || q.includes('refund') || q.includes('cancel') || q.includes('damage') || q.includes('wrong') || q.includes('replace')) {
    return {
      text: 'We offer 7-day return or replacement support for damaged, defective, or incorrect items. Cancellations can be requested before dispatch, and approved refunds are credited within 5–10 business days.',
      link: { to: '/return-refund-policy', label: 'Return & Refund Policy' },
    };
  }

  // 11. Bulk / wholesale / gifting
  if (q.includes('bulk') || q.includes('wholesale') || q.includes('gift') || q.includes('wedding') || q.includes('corporate') || q.includes('combo')) {
    return {
      text: `Yes! We handle bulk kitchen orders, festive hampers, and wedding/corporate gifting. Message us directly on WhatsApp at ${siteConfig.contact.phone} or email ${siteConfig.contact.email} for custom pricing.`,
      link: { to: '/contact', label: 'Enquire on Contact Page' },
    };
  }

  // 12. Contact / location / support
  if (q.includes('contact') || q.includes('phone') || q.includes('number') || q.includes('whatsapp') || q.includes('call') || q.includes('email') || q.includes('mail') || q.includes('support') || q.includes('help')) {
    return {
      text: `Reach Agamagil Customer Care at ${siteConfig.contact.phone} (Call / WhatsApp) or email ${siteConfig.contact.email}. We reply to every message within 24 hours.`,
      link: { to: '/contact', label: 'Open Contact Page' },
    };
  }

  // 13. About brand / Tamil meaning
  if (q.includes('agamagil') || q.includes('about') || q.includes('meaning') || q.includes('brand') || q.includes('who are you') || q.includes('story')) {
    return {
      text: 'Agamagil (அகமகிழ் — இயற்கையின் உண்மை சுவை) brings honest, small-batch pantry staples—wood-pressed oils, bilona Kangeyam ghee, heritage spices, masala powders, and fresh dry fruits—straight to everyday family kitchens.',
      link: { to: '/about', label: 'Discover Our Story' },
    };
  }

  // 14. Greetings & polite closings
  if (/^(hi|hello|hey|vanakkam|namaste|good morning|good evening|good afternoon)/.test(q)) {
    return {
      text: 'Vanakkam! Welcome to Agamagil. Ask me anything about our 34 products, prices, wood-pressed oils, Kangeyam ghee, shipping, Razorpay/COD payments, or bulk orders.',
    };
  }

  if (q.includes('thank') || q.includes('nandri') || q.includes('ok') || q.includes('great') || q.includes('bye')) {
    return {
      text: 'You are most welcome! Feel free to ask anytime—wishing you warm, flavourful cooking with Agamagil.',
    };
  }

  // 15. Smart fallback for any other question
  return {
    text: `Great question! I can help with all 34 Agamagil products (Oils & Ghee, Spices, Masala Powders, Nuts & Dry Fruits), prices, purity, shipping, Razorpay/COD payments, and bulk orders. For anything specific, our team is also available on WhatsApp at ${siteConfig.contact.phone}.`,
    link: { to: '/shop', label: 'Explore All 34 Products' },
  };
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Vanakkam! I am the Agamagil AI Assistant. Ask me anything about our products, prices, purity, shipping, or payments.',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const reply = generateReply(trimmed);
    const botMsg = { id: `b-${Date.now() + 1}`, role: 'bot', ...reply };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="Agamagil AI Assistant">
          <div className="chat-panel__head">
            <div className="chat-panel__brand">
              <div>
                <p className="chat-panel__title">Agamagil AI Assistant</p>
                <p className="chat-panel__status">Online • Instant Pantry Help</p>
              </div>
            </div>
            <button
              type="button"
              className="chat-panel__close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>

          <div className="chat-panel__body">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-msg chat-msg--${msg.role}`}>
                <p className="chat-msg__text">{msg.text}</p>

                {msg.products && msg.products.length > 0 && (
                  <div className="chat-msg__products">
                    {msg.products.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.slug}`}
                        className="chat-product-chip"
                        onClick={() => setOpen(false)}
                      >
                        <span className="chat-product-chip__info">
                          <span className="chat-product-chip__name">{p.name}</span>
                          {getProductPack(p) && (
                            <span className="chat-product-chip__pack">{getProductPack(p)}</span>
                          )}
                        </span>
                        <strong className="chat-product-chip__price tabular-nums">
                          {formatPrice(getProductPrice(p))}
                        </strong>
                      </Link>
                    ))}
                  </div>
                )}

                {msg.link && (
                  <Link
                    to={msg.link.to}
                    className="chat-msg__link"
                    onClick={() => setOpen(false)}
                  >
                    {msg.link.label} →
                  </Link>
                )}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="chat-panel__quick">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chat-quick-btn"
                onClick={() => sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form className="chat-panel__form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chat-panel__input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about Agamagil..."
              aria-label="Type your message"
            />
            <button
              type="submit"
              className="chat-panel__send"
              aria-label="Send message"
            >
              <Send size={16} strokeWidth={1.8} />
            </button>
          </form>
        </div>
      )}

      {/* Sleek Circular Floating AI Assistant Button */}
      <button
        type="button"
        className={`chat-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Agamagil AI Assistant' : 'Open Agamagil AI Assistant'}
        aria-expanded={open}
        title="Agamagil AI Assistant"
      >
        {open ? (
          <X size={22} strokeWidth={1.8} />
        ) : (
          <Bot size={24} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
