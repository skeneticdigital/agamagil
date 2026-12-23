import { IMAGES } from '../config/images';
import './BrandLogo.css';

/**
 * Displays the exact original Agamagil brand logo without modifying or stretching it.
 * Uses the alpha-transparent PNG when merged over the Hero banner, and the original
 * logo on the solid #FAE7D9 header/footer surfaces.
 */
export default function BrandLogo({
  variant = 'header',
  transparent = false,
  className = '',
}) {
  return (
    <span className={`brand-logo brand-logo--${variant} ${className}`.trim()}>
      <img
        src={transparent ? IMAGES.brand.logoTransparent : IMAGES.brand.logoPrimary}
        alt={IMAGES.brand.logoAlt}
        width="1024"
        height="682"
        className={`brand-logo__img ${transparent ? 'brand-logo__img--transparent' : ''}`.trim()}
        decoding="async"
      />
    </span>
  );
}
