/**
 * Centralized Image Asset Registry
 * ---------------------------------------------------------------------------
 * Replace temporary reference photographs by swapping files in /public/images/
 * or updating the paths below.
 *
 * Brand Logo:
 *   /images/agamagil-logo.jpg  (Original logo — 1024x682, aspect ratio 3:2)
 *
 * Product Galleries:
 *   Each product supports 5 gallery images (slots 1–5) on its Product Detail Page.
 */

export const IMAGES = {
  brand: {
    logoPrimary: '/images/agamagil-logo.jpg',
    logoTransparent: '/images/agamagil-logo-transparent.png',
    logoAlt: 'Agamagil — இயற்கையின் உண்மை சுவை',
  },

  hero: {
    main: '/images/hero/hero-pantry.jpg',
    alt: 'Agamagil natural pantry essentials featuring bilona ghee, wood-pressed oil, and slow-ground spices on linen and teak wood',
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
        '/images/products/ghee-3.jpg',
        '/images/products/ghee-4.jpg',
        '/images/products/ghee-5.jpg',
      ],
      alt: 'Traditional Bilona Cow Ghee in a clear glass jar with brushed gold lid',
    },
    girGhee: {
      main: '/images/products/ghee-detail.jpg',
      gallery: [
        '/images/products/ghee-detail.jpg',
        '/images/products/ghee-main.jpg',
        '/images/products/ghee-5.jpg',
        '/images/products/ghee-3.jpg',
        '/images/products/ghee-4.jpg',
      ],
      alt: 'A2 Bilona Gir Cow Ghee in a handmade stoneware bowl with antique brass spoon',
    },
    gingellyOil: {
      main: '/images/products/oil-main.jpg',
      gallery: [
        '/images/products/oil-main.jpg',
        '/images/products/oil-detail.jpg',
        '/images/products/oil-3.jpg',
        '/images/products/oil-4.jpg',
        '/images/products/oil-5.jpg',
      ],
      alt: 'Wood-Pressed Gingelly Oil in a clear glass bottle with warm amber hue',
    },
    groundnutOil: {
      main: '/images/products/oil-3.jpg',
      gallery: [
        '/images/products/oil-3.jpg',
        '/images/products/groundnut-oil-detail.jpg',
        '/images/products/oil-detail.jpg',
        '/images/products/oil-main.jpg',
        '/images/products/oil-4.jpg',
      ],
      alt: 'Cold-Pressed Groundnut Oil pouring gently from a glass bottle into a stoneware dish',
    },
    turmeric: {
      main: '/images/products/turmeric-main.jpg',
      gallery: [
        '/images/products/turmeric-main.jpg',
        '/images/products/turmeric-detail.jpg',
        '/images/products/turmeric-3.jpg',
        '/images/products/turmeric-4.jpg',
        '/images/products/turmeric-5.jpg',
      ],
      alt: 'Slow-Ground Erode Turmeric Powder in a clear glass jar with whole dried turmeric roots',
    },
    redChilli: {
      main: '/images/products/chilli-main.jpg',
      gallery: [
        '/images/products/chilli-main.jpg',
        '/images/products/chilli-detail.jpg',
        '/images/products/oil-5.jpg',
        '/images/products/turmeric-4.jpg',
        '/images/products/ghee-3.jpg',
      ],
      alt: 'Sun-dried whole red chillies in woven spice sacks for slow-ground chilli powder',
    },
    blackPepper: {
      main: '/images/products/pepper-main.jpg',
      gallery: [
        '/images/products/pepper-main.jpg',
        '/images/products/pepper-detail.jpg',
        '/images/products/kalonji-detail.jpg',
        '/images/products/oil-5.jpg',
        '/images/products/turmeric-4.jpg',
      ],
      alt: 'Whole Tellicherry black peppercorns macro photography showing natural ridge texture',
    },
    cinnamon: {
      main: '/images/products/cinnamon-main.jpg',
      gallery: [
        '/images/products/cinnamon-main.jpg',
        '/images/products/oil-5.jpg',
        '/images/products/turmeric-5.jpg',
        '/images/products/turmeric-detail.jpg',
        '/images/products/ghee-4.jpg',
      ],
      alt: 'True Ceylon cinnamon quills beside freshly stone-ground cinnamon powder',
    },
    cardamom: {
      main: '/images/products/cardamom-main.jpg',
      gallery: [
        '/images/products/cardamom-main.jpg',
        '/images/products/oil-5.jpg',
        '/images/products/turmeric-3.jpg',
        '/images/products/turmeric-detail.jpg',
        '/images/products/ghee-4.jpg',
      ],
      alt: 'Whole aromatic Malabar green cardamom pods and freshly ground cardamom',
    },
  },
};
