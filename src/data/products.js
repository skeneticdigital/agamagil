import { IMAGES } from '../config/images';

/**
 * Sample Product Catalog — Exactly 3 Sample Products
 * ---------------------------------------------------------------------------
 * Temporary sample product information designed for effortless replacement
 * once your final catalog details and original product photography are ready.
 */

export const SAMPLE_PRODUCTS = [
  {
    id: 'agamagil-a2-bilona-ghee',
    slug: 'traditional-bilona-cow-ghee',
    name: 'Traditional Bilona Cow Ghee',
    subtitle: 'Cultured Curd-Churned · Small Batch',
    category: 'Ghee',
    shortDescription:
      'Slowly simmered from hand-churned cultured butter for a rich, naturally grainy texture and warm nutty aroma.',
    fullDescription:
      'Prepared using the patient bilona method, our Traditional Bilona Cow Ghee begins with whole native cow milk cultured naturally into curd, churned gently for butter, and slow-clarified over a low flame. Free from artificial colour, flavouring, or preservatives, every jar delivers authentic warmth to everyday cooking.',
    image: IMAGES.products.ghee.main,
    gallery: IMAGES.products.ghee.gallery,
    imageAlt: IMAGES.products.ghee.alt,
    variants: [
      {
        id: 'ghee-250ml',
        label: '250 ml',
        unitNote: '₹278.00 per 100 ml',
        price: 695,
        inStock: true,
      },
      {
        id: 'ghee-500ml',
        label: '500 ml',
        unitNote: '₹249.00 per 100 ml',
        price: 1245,
        inStock: true,
      },
    ],
    defaultVariantId: 'ghee-500ml',
    highlights: [
      { icon: 'droplet', label: 'Cultured Curd Bilona' },
      { icon: 'palette', label: 'No Added Colours' },
      { icon: 'flask', label: 'No Added Chemicals' },
      { icon: 'leaf', label: 'No Preservatives' },
    ],
    details: {
      ingredients: '100% Pure Cow Milk Fat (Clarified Butter).',
      storage:
        'Store in a cool, dry place away from direct sunlight. Always use a clean, dry spoon. Natural granulation may vary with ambient temperature.',
      shelfLife: '9 months from date of packing in sealed glass jar.',
      originNote: 'Sample product details — ready to update with batch origin and testing notes.',
    },
    initialReviews: [
      {
        id: 'rev-ghee-1',
        author: 'Meenakshi Sundaram',
        date: '2026-11-18',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment:
          'The aroma reminds me of homemade ghee prepared in our grandmother’s kitchen. Distinct grainy texture and tastes wonderfully clean with steamed rice and dal.',
      },
      {
        id: 'rev-ghee-2',
        author: 'Karthik Rajendran',
        date: '2026-12-02',
        rating: 5,
        criteria: { valueForMoney: 4, durability: 5, deliverySpeed: 5 },
        comment:
          'Packed carefully in sturdy glass without any leakage. You can tell immediately from the fragrance and light finish that there are no shortcuts.',
      },
      {
        id: 'rev-ghee-3',
        author: 'Ananya Krishnan',
        date: '2026-12-11',
        rating: 4,
        criteria: { valueForMoney: 4, durability: 5, deliverySpeed: 4 },
        comment:
          'Very pure taste and rich golden hue. A small spoon goes a long way in everyday tempering.',
      },
    ],
  },
  {
    id: 'agamagil-wood-pressed-oil',
    slug: 'wood-pressed-gingelly-oil',
    name: 'Wood-Pressed Gingelly Oil',
    subtitle: 'Traditional Chekku Extraction · Unrefined',
    category: 'Oils',
    shortDescription:
      'Cold-extracted from sun-dried sesame seeds in a slow-turning wooden press to preserve natural aroma and nutrients.',
    fullDescription:
      'Extracted gently at ambient temperature using a traditional wooden chekku press, our Wood-Pressed Gingelly Oil retains the deep, earthy character of carefully cleaned sesame seeds. Left completely unrefined and naturally settled without bleaching, deodorising, or chemical solvents.',
    image: IMAGES.products.oil.main,
    gallery: IMAGES.products.oil.gallery,
    imageAlt: IMAGES.products.oil.alt,
    variants: [
      {
        id: 'oil-500ml',
        label: '500 ml',
        unitNote: '₹77.00 per 100 ml',
        price: 385,
        inStock: true,
      },
      {
        id: 'oil-1000ml',
        label: '1000 ml',
        unitNote: '₹72.50 per 100 ml',
        price: 725,
        inStock: true,
      },
    ],
    defaultVariantId: 'oil-500ml',
    highlights: [
      { icon: 'droplet', label: 'Wood-Pressed Unrefined' },
      { icon: 'palette', label: 'No Added Colours' },
      { icon: 'flask', label: 'Zero Chemical Solvents' },
      { icon: 'leaf', label: 'Naturally Settled' },
    ],
    details: {
      ingredients: '100% Unrefined Wood-Pressed Sesame (Gingelly) Oil.',
      storage:
        'Keep tightly capped in a cool, dark cupboard away from stove heat. Mild natural sediment at the base is a sign of unrefined filtration.',
      shelfLife: '6 months from date of extraction.',
      originNote: 'Sample product details — ready to update with seed source and pressing notes.',
    },
    initialReviews: [
      {
        id: 'rev-oil-1',
        author: 'Revathi Balasubramanian',
        date: '2026-11-24',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment:
          'Authentic nutty fragrance the moment you open the bottle. Works beautifully for idli podi, tamarind curries, and everyday South Indian cooking.',
      },
      {
        id: 'rev-oil-2',
        author: 'Pradeep Narayanan',
        date: '2026-12-08',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 4 },
        comment:
          'Clean, unrefined oil that feels noticeably lighter after meals compared to commercial refined oils. Glad it comes in a glass bottle.',
      },
    ],
  },
  {
    id: 'agamagil-erode-turmeric',
    slug: 'slow-ground-erode-turmeric',
    name: 'Slow-Ground Erode Turmeric',
    subtitle: 'Single-Origin Whole Rhizomes · Low-Heat Milled',
    category: 'Spices',
    shortDescription:
      'Finely milled at low temperatures from sun-cured whole turmeric fingers to lock in natural oils and vibrant golden warmth.',
    fullDescription:
      'Sourced from mature sun-cured turmeric rhizomes and stone-milled slowly in small batches to avoid heat loss, our Slow-Ground Erode Turmeric preserves natural volatile oils and earthy fragrance. Never polished with synthetic dyes or mixed with fillers—just clean, potent single-origin spice.',
    image: IMAGES.products.turmeric.main,
    gallery: IMAGES.products.turmeric.gallery,
    imageAlt: IMAGES.products.turmeric.alt,
    variants: [
      {
        id: 'turmeric-200g',
        label: '200 g',
        unitNote: '₹122.50 per 100 g',
        price: 245,
        inStock: true,
      },
      {
        id: 'turmeric-400g',
        label: '400 g',
        unitNote: '₹112.50 per 100 g',
        price: 450,
        inStock: true,
      },
    ],
    defaultVariantId: 'turmeric-200g',
    highlights: [
      { icon: 'sun', label: 'Whole Sun-Cured Roots' },
      { icon: 'palette', label: 'No Synthetic Dyes' },
      { icon: 'flask', label: 'Zero Fillers or Starch' },
      { icon: 'leaf', label: 'Slow Low-Heat Milled' },
    ],
    details: {
      ingredients: '100% Pure Slow-Ground Turmeric Rhizome Powder.',
      storage:
        'Store airtight in a cool, dry place away from moisture and direct sunlight to preserve natural aroma and colour.',
      shelfLife: '12 months from date of grinding.',
      originNote: 'Sample product details — ready to update with harvest origin and curcumin test details.',
    },
    initialReviews: [
      {
        id: 'rev-turmeric-1',
        author: 'Lakshmi Venkataraman',
        date: '2026-11-29',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment:
          'Rich natural ochre colour and unmistakable fresh-root fragrance. Half a pinch gives both sambar and warm turmeric milk incredible depth.',
      },
    ],
  },
];

export function getProductBySlug(slug) {
  return SAMPLE_PRODUCTS.find((item) => item.slug === slug) || null;
}

export function getProductById(id) {
  return SAMPLE_PRODUCTS.find((item) => item.id === id) || null;
}

export function getDefaultVariant(product) {
  return (
    product.variants.find((v) => v.id === product.defaultVariantId) ||
    product.variants[0]
  );
}
