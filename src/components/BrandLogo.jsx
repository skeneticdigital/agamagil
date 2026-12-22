import { IMAGES } from '../config/images';
import './BrandLogo.css';

/**
 * Displays the exact original Agamagil brand logo without modifying or stretching it.
 * Uses a gentle edge feather solely on the outer empty margin so the logo blends
 * seamlessly into the #FAE7D9 header and footer surfaces.
 */
export default function BrandLogo({ variant = 'header', className = '' }) {
  return (
    <span className={`brand-logo brand-logo--${variant} ${className}`.trim()}>
      <img
        src={IMAGES.brand.logoPrimary}
        alt={IMAGES.brand.logoAlt}
        width="1024"
        height="682"
        className="brand-logo__img"
        decoding="async"
      />
    </span>
  );
}
