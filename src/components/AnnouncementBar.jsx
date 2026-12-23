import { Leaf, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import './AnnouncementBar.css';

const ICONS = {
  truck: Truck,
  leaf: Leaf,
  shield: ShieldCheck,
  sparkles: Sparkles,
};

/**
 * Top Dark Forest Green Announcement Marquee — rendered ABOVE the main Header.
 * Seamless continuous horizontal loop with zero gaps.
 */
export default function AnnouncementBar() {
  const items = siteConfig.announcementItems;

  const renderGroup = (prefix) => (
    <div className="announcement-bar__group" aria-hidden={prefix === 'b'}>
      {items.map((item, idx) => {
        const Icon = ICONS[item.icon] || Leaf;
        return (
          <span key={`${prefix}-${idx}`} className="announcement-bar__item">
            <Icon size={14} strokeWidth={1.7} className="announcement-bar__icon" aria-hidden="true" />
            <span>{item.text}</span>
            <span className="announcement-bar__sep" aria-hidden="true">|</span>
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="announcement-bar" role="region" aria-label="Store announcements">
      <div className="announcement-bar__viewport">
        <div className="announcement-bar__track">
          {renderGroup('a')}
          {renderGroup('b')}
        </div>
      </div>
    </div>
  );
}
