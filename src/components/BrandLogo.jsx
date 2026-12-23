import { IMAGES } from '../config/images';
import './BrandLogo.css';

/**
 * Displays the exact original Agamagil brand logo using the lossless
 * alpha-transparent PNG so it blends seamlessly onto #F1EEE3 and Hero surfaces.
 */
export default function BrandLogo({ variant = 'header', className = '' }) {
  return (
    <span className={`brand-logo brand-logo--${variant} ${className}`.trim()}>
      <img
        src={IMAGES.brand.logoTransparent}
        alt={IMAGES.brand.logoAlt}
        width="1024"
        height="682"
        className="brand-logo__img"
        decoding="async"
      />
    </span>
  );
}
