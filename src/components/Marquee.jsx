import { siteConfig } from '../config/siteConfig';
import './Marquee.css';

/**
 * Editorial Marquee Band — intentionally rendered strictly BELOW the Hero section.
 */
export default function Marquee() {
  const items = siteConfig.marqueeItems;

  return (
    <div className="marquee-band" role="region" aria-label="Brand highlights">
      <div className="marquee-band__viewport">
        <div className="marquee-band__track">
          <div className="marquee-band__group">
            {items.map((text, index) => (
              <span className="marquee-band__item" key={`a-${index}`}>
                <span>{text}</span>
                <span className="marquee-band__dot" aria-hidden="true" />
              </span>
            ))}
          </div>
          <div className="marquee-band__group" aria-hidden="true">
            {items.map((text, index) => (
              <span className="marquee-band__item" key={`b-${index}`}>
                <span>{text}</span>
                <span className="marquee-band__dot" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
