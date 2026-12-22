/**
 * Centralized Image Asset Registry
 * ---------------------------------------------------------------------------
 * Replace temporary reference photographs by swapping the files in
 * /public/images/ or updating the paths below.
 *
 * Brand Logo:
 *   /images/agamagil-logo.jpg  (Original logo — 1024x682, aspect ratio 3:2)
 *
 * Recommended replacement ratios:
 *   - Hero photograph:     4:3 or 5:4 landscape (min 1400px wide)
 *   - Product main/detail: 4:5 portrait (min 1000x1250px, consistent across products)
 *   - About craft image:   16:10 landscape (min 1400px wide)
 */

export const IMAGES = {
  brand: {
    logoPrimary: '/images/agamagil-logo.jpg',
    logoAlt: 'Agamagil — இயற்கையின் உண்மை சுவை',
  },

  hero: {
    main: '/images/hero/hero-pantry.jpg',
    alt: 'Agamagil natural pantry collection featuring pure golden ghee, wood-pressed oil, and slow-ground heritage turmeric on linen and teak wood',
  },

  about: {
    craft: '/images/about/about-craft.jpg',
    alt: 'Traditional stone mortar, sun-dried whole spices, and natural ingredients prepared in morning daylight',
  },

  products: {
    ghee: {
      main: '/images/products/ghee-main.jpg',
      gallery: [
        '/images/products/ghee-main.jpg',
        '/images/products/ghee-detail.jpg',
      ],
      alt: 'Traditional A2 Bilona Cow Ghee in a clear glass jar with brushed gold lid',
    },
    oil: {
      main: '/images/products/oil-main.jpg',
      gallery: [
        '/images/products/oil-main.jpg',
        '/images/products/oil-detail.jpg',
      ],
      alt: 'Wood-Pressed Gingelly Oil in a clear glass bottle with warm amber hue',
    },
    turmeric: {
      main: '/images/products/turmeric-main.jpg',
      gallery: [
        '/images/products/turmeric-main.jpg',
        '/images/products/turmeric-detail.jpg',
      ],
      alt: 'Slow-Ground Erode Turmeric Powder in a clear glass jar with whole dried turmeric roots',
    },
  },
};
