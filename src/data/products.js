import { IMAGES } from '../config/images.js';

/**
 * Official Agamagil Product Catalogue
 * 4 Categories · 34 Products (English & Tamil names)
 * ---------------------------------------------------------------------------
 * Temporary reference photography is mapped from /public/images/products/
 * so every product renders cleanly with a 5-image gallery until original
 * product shoots are swapped in.
 */

export const PRODUCT_CATEGORIES = [
  'All',
  'Oils & Ghee',
  'Spices',
  'Masala Powders',
  'Nuts & Dry Fruits',
];

export const CATEGORY_META = {
  'Oils & Ghee': {
    tamil: 'எண்ணெய்கள் மற்றும் நெய்',
    description: 'Traditional wood-pressed oils and authentic Kangeyam ghee crafted without refining or additives.',
  },
  Spices: {
    tamil: 'மசாலாப் பொருட்கள்',
    description: 'Whole aromatic spices hand-cleaned and sun-dried to preserve natural essential oils.',
  },
  'Masala Powders': {
    tamil: 'மசாலா பொடிகள்',
    description: 'Small-batch, slow-ground single spices and traditional South Indian masala blends.',
  },
  'Nuts & Dry Fruits': {
    tamil: 'பருப்புகள் மற்றும் உலர் பழங்கள்',
    description: 'Carefully graded whole nuts, dry fruits, and wholesome makhana for everyday nourishment.',
  },
};

const HIGHLIGHTS = {
  oil: [
    { icon: 'droplet', label: 'Wood-Pressed Unrefined' },
    { icon: 'palette', label: 'No Added Colours' },
    { icon: 'flask', label: 'Zero Chemical Solvents' },
    { icon: 'leaf', label: 'Naturally Settled' },
  ],
  ghee: [
    { icon: 'droplet', label: 'Traditional Bilona' },
    { icon: 'palette', label: 'No Added Colours' },
    { icon: 'flask', label: 'No Added Chemicals' },
    { icon: 'leaf', label: 'No Preservatives' },
  ],
  spice: [
    { icon: 'sun', label: 'Naturally Sun-Dried' },
    { icon: 'palette', label: 'Zero Artificial Dyes' },
    { icon: 'flask', label: 'No Fillers or Polish' },
    { icon: 'leaf', label: 'Whole Aromatic Grade' },
  ],
  masala: [
    { icon: 'sun', label: 'Whole Roasted Spices' },
    { icon: 'palette', label: 'No Synthetic Colours' },
    { icon: 'flask', label: 'Zero Preservatives' },
    { icon: 'leaf', label: 'Small-Batch Milled' },
  ],
  nuts: [
    { icon: 'sun', label: 'Carefully Hand-Graded' },
    { icon: 'palette', label: 'Unbleached & Natural' },
    { icon: 'flask', label: 'Zero Preservatives' },
    { icon: 'leaf', label: 'Freshly Packed' },
  ],
};

function makeProduct({
  id,
  slug,
  name,
  tamilName,
  subtitle,
  category,
  shortDescription,
  fullDescription,
  imageSet,
  variants,
  highlightType,
  ingredients,
  storage,
  shelfLife,
  initialReviews = [],
}) {
  return {
    id,
    slug,
    name,
    tamilName,
    subtitle,
    category,
    shortDescription,
    fullDescription,
    image: imageSet.main,
    gallery: imageSet.gallery,
    imageAlt: `${name} (${tamilName}) — Agamagil ${category}`,
    variants,
    defaultVariantId: variants[0].id,
    highlights: HIGHLIGHTS[highlightType] || HIGHLIGHTS.spice,
    details: {
      ingredients,
      storage,
      shelfLife,
      originNote: 'Sample product details — ready to update with batch origin and testing notes.',
    },
    initialReviews,
  };
}

export const SAMPLE_PRODUCTS = [
  /* =========================================================================
     1. OILS & GHEE (எண்ணெய்கள் மற்றும் நெய்) — 4 Products
     ========================================================================= */
  makeProduct({
    id: 'agamagil-groundnut-oil',
    slug: 'groundnut-oil',
    name: 'Groundnut Oil',
    tamilName: 'கடலை எண்ணெய்',
    subtitle: 'Wood-Pressed Whole Peanuts · Unrefined',
    category: 'Oils & Ghee',
    shortDescription:
      'Naturally sweet, nutty everyday cooking oil wood-pressed from sun-dried whole groundnuts without refining.',
    fullDescription:
      'Slowly pressed in a traditional wooden chekku from hand-sorted whole groundnuts, our Groundnut Oil preserves its delicate nutty sweetness and high natural cooking stability. Free from mineral oil blends, bleaching agents, or solvent extraction.',
    imageSet: IMAGES.products.groundnutOil,
    variants: [
      { id: 'gnut-500ml', label: '500 ml', unitNote: '₹69.00 per 100 ml', price: 345, inStock: true },
      { id: 'gnut-1000ml', label: '1000 ml', unitNote: '₹64.50 per 100 ml', price: 645, inStock: true },
    ],
    highlightType: 'oil',
    ingredients: '100% Unrefined Wood-Pressed Groundnut (Peanut) Oil.',
    storage: 'Store tightly capped in a cool, dark cabinet away from direct stove heat.',
    shelfLife: '6 months from date of extraction.',
    initialReviews: [
      {
        id: 'rev-gnut-1',
        author: 'Divya Natarajan',
        date: '2026-12-09',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 4 },
        comment: 'Wonderful mild roasted-peanut aroma. Great for daily stir-fries, dosa, and shallow frying.',
      },
    ],
  }),

  makeProduct({
    id: 'agamagil-coconut-oil',
    slug: 'coconut-oil',
    name: 'Coconut Oil',
    tamilName: 'தேங்காய் எண்ணெய்',
    subtitle: 'Cold-Pressed Sun-Dried Copra · Pure & Clear',
    category: 'Oils & Ghee',
    shortDescription:
      'Fragrant, unrefined coconut oil wood-pressed from sulphur-free sun-dried copra for cooking and everyday care.',
    fullDescription:
      'Extracted gently at ambient temperature from naturally sun-dried, sulphur-free copra, our Coconut Oil retains its crisp tropical aroma and clean taste. Never bleached, deodorised, or mixed with mineral oils.',
    imageSet: {
      main: IMAGES.products.gingellyOil.gallery[1],
      gallery: [
        IMAGES.products.gingellyOil.gallery[1],
        IMAGES.products.gingellyOil.gallery[0],
        IMAGES.products.gingellyOil.gallery[2],
        IMAGES.products.gingellyOil.gallery[3],
        IMAGES.products.gingellyOil.gallery[4],
      ],
    },
    variants: [
      { id: 'coco-500ml', label: '500 ml', unitNote: '₹65.00 per 100 ml', price: 325, inStock: true },
      { id: 'coco-1000ml', label: '1000 ml', unitNote: '₹61.00 per 100 ml', price: 610, inStock: true },
    ],
    highlightType: 'oil',
    ingredients: '100% Unrefined Wood-Pressed Coconut Oil.',
    storage: 'Store in a cool, dry place. Natural solidification below 24°C is a sign of purity.',
    shelfLife: '9 months from date of extraction.',
  }),

  makeProduct({
    id: 'agamagil-sesame-oil',
    slug: 'sesame-oil',
    name: 'Sesame Oil',
    tamilName: 'நல்லெண்ணெய்',
    subtitle: 'Traditional Chekku Extraction · Unrefined',
    category: 'Oils & Ghee',
    shortDescription:
      'Cold-extracted from sun-dried sesame seeds in a slow-turning wooden press to preserve rich aroma and nutrients.',
    fullDescription:
      'Extracted gently at ambient temperature using a traditional wooden chekku press, our Sesame Oil (Nallennai) retains the deep, earthy character of carefully cleaned sesame seeds. Left completely unrefined and naturally settled.',
    imageSet: IMAGES.products.gingellyOil,
    variants: [
      { id: 'sesame-500ml', label: '500 ml', unitNote: '₹77.00 per 100 ml', price: 385, inStock: true },
      { id: 'sesame-1000ml', label: '1000 ml', unitNote: '₹72.50 per 100 ml', price: 725, inStock: true },
    ],
    highlightType: 'oil',
    ingredients: '100% Unrefined Wood-Pressed Sesame (Gingelly) Oil.',
    storage: 'Keep tightly capped away from stove heat. Mild natural sediment is normal.',
    shelfLife: '6 months from date of extraction.',
    initialReviews: [
      {
        id: 'rev-oil-1',
        author: 'Revathi Balasubramanian',
        date: '2026-11-24',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Authentic nutty fragrance the moment you open the bottle. Works beautifully for idli podi and tamarind curries.',
      },
    ],
  }),

  makeProduct({
    id: 'agamagil-kangeyam-ghee',
    slug: 'kangeyam-ghee',
    name: 'Kangeyam Ghee',
    tamilName: 'காங்கேயம் நெய்',
    subtitle: 'Native Kangeyam Cow Milk · Traditional Bilona',
    category: 'Oils & Ghee',
    shortDescription:
      'Slowly simmered from hand-churned cultured Kangeyam cow butter for a rich, naturally grainy texture and warm aroma.',
    fullDescription:
      'Prepared using the patient bilona method from native Kangeyam cow milk, cultured naturally into curd, churned gently for butter, and slow-clarified over a low flame. Free from artificial colour, flavouring, or preservatives.',
    imageSet: IMAGES.products.ghee,
    variants: [
      { id: 'kangeyam-250ml', label: '250 ml', unitNote: '₹298.00 per 100 ml', price: 745, inStock: true },
      { id: 'kangeyam-500ml', label: '500 ml', unitNote: '₹279.00 per 100 ml', price: 1395, inStock: true },
    ],
    highlightType: 'ghee',
    ingredients: '100% Pure Kangeyam Cow Milk Fat (Clarified Butter).',
    storage: 'Store in a cool, dry place away from sunlight. Always use a clean, dry spoon.',
    shelfLife: '9 months from date of packing.',
    initialReviews: [
      {
        id: 'rev-ghee-1',
        author: 'Meenakshi Sundaram',
        date: '2026-11-18',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'The aroma reminds me of homemade ghee prepared in our grandmother’s kitchen. Distinct grainy texture and clean taste.',
      },
    ],
  }),

  /* =========================================================================
     2. SPICES (மசாலாப் பொருட்கள்) — 14 Products
     ========================================================================= */
  makeProduct({
    id: 'agamagil-cloves',
    slug: 'cloves',
    name: 'Cloves',
    tamilName: 'கிராம்பு',
    subtitle: 'Whole Hand-Picked Buds · Rich Essential Oil',
    category: 'Spices',
    shortDescription: 'Plump, oil-rich whole cloves carefully sun-dried for warm, sweet-pungent aroma in biryanis and spice blends.',
    fullDescription:
      'Hand-selected whole clove buds with intact heads and high natural eugenol oil content. Ideal for biryanis, masala chai, garam masala, and slow-simmered gravies.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'cloves-50g', label: '50 g', unitNote: '₹250.00 per 100 g', price: 125, inStock: true },
      { id: 'cloves-100g', label: '100 g', unitNote: '₹230.00 per 100 g', price: 230, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Dried Cloves.',
    storage: 'Keep airtight in a cool, dry jar away from moisture.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-cardamom',
    slug: 'cardamom',
    name: 'Cardamom',
    tamilName: 'ஏலக்காய்',
    subtitle: 'Hand-Picked Bold Green Pods · Aromatic Harvest',
    category: 'Spices',
    shortDescription: 'Plump, naturally green whole cardamom pods packed with fragrant dark seeds for tea, sweets, and festive cooking.',
    fullDescription:
      'Hand-harvested and shade-cured to protect their natural emerald skin and sweet eucalyptus-citrus oil notes, our whole green cardamom pods bring fresh aroma to filter tea, payasam, and biryanis.',
    imageSet: IMAGES.products.cardamom,
    variants: [
      { id: 'cardamom-50g', label: '50 g', unitNote: '₹490.00 per 100 g', price: 245, inStock: true },
      { id: 'cardamom-100g', label: '100 g', unitNote: '₹465.00 per 100 g', price: 465, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Green Cardamom Pods.',
    storage: 'Keep in an airtight glass jar in a cool, dry place.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-cinnamon',
    slug: 'cinnamon',
    name: 'Cinnamon',
    tamilName: 'பட்டை',
    subtitle: 'Delicate Inner Bark Quills · Warm & Aromatic',
    category: 'Spices',
    shortDescription: 'Warm, subtly sweet whole cinnamon quills harvested from delicate inner bark for biryanis, curries, and infusions.',
    fullDescription:
      'Carefully rolled, naturally dried cinnamon quills delivering gentle floral warmth and natural sweetness without artificial flavouring or harsh additives.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'cinnamon-50g', label: '50 g', unitNote: '₹290.00 per 100 g', price: 145, inStock: true },
      { id: 'cinnamon-100g', label: '100 g', unitNote: '₹275.00 per 100 g', price: 275, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Cinnamon Bark Quills.',
    storage: 'Store airtight away from sunlight and humidity.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-star-anise',
    slug: 'star-anise',
    name: 'Star Anise',
    tamilName: 'அன்னாசிப்பூ',
    subtitle: 'Whole Sun-Dried Stars · Sweet Licorice Aroma',
    category: 'Spices',
    shortDescription: 'Intact, fragrant whole star anise pods that lend deep warm-sweet notes to biryanis, kurmas, and spiced teas.',
    fullDescription:
      'Naturally sun-cured whole star anise pods selected for intact petals and rich anethole fragrance, bringing authentic depth to traditional South Indian biryanis and spice blends.',
    imageSet: IMAGES.products.pepperDetailSet || IMAGES.products.blackPepper,
    variants: [
      { id: 'staranise-50g', label: '50 g', unitNote: '₹260.00 per 100 g', price: 130, inStock: true },
      { id: 'staranise-100g', label: '100 g', unitNote: '₹245.00 per 100 g', price: 245, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Dried Star Anise.',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-nutmeg',
    slug: 'nutmeg',
    name: 'Nutmeg',
    tamilName: 'ஜாதிக்காய்',
    subtitle: 'Whole Aromatic Seeds · Freshly Gratable',
    category: 'Spices',
    shortDescription: 'Dense, fragrant whole nutmeg seeds ideal for fresh grating into payasam, biryanis, and warming masala blends.',
    fullDescription:
      'Carefully cured whole nutmeg seeds that retain their rich sweet-woody aroma until freshly grated into desserts, gravies, and traditional home remedies.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'nutmeg-50g', label: '50 g', unitNote: '₹280.00 per 100 g', price: 140, inStock: true },
      { id: 'nutmeg-100g', label: '100 g', unitNote: '₹265.00 per 100 g', price: 265, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Nutmeg Seeds.',
    storage: 'Store in a tightly sealed jar away from moisture.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-mace',
    slug: 'mace',
    name: 'Mace',
    tamilName: 'ஜாதிபத்திரி',
    subtitle: 'Delicate Crimson-Amber Arils · Estate Grade',
    category: 'Spices',
    shortDescription: 'Fragrant whole mace blades offering delicate, warm floral-spice complexity to biryanis and rich gravies.',
    fullDescription:
      'Sun-dried whole mace arils gently separated from mature nutmeg fruit, prized for their subtle, refined aroma in traditional biryanis, kormas, and garam masala.',
    imageSet: IMAGES.products.redChilli,
    variants: [
      { id: 'mace-25g', label: '25 g', unitNote: '₹580.00 per 100 g', price: 145, inStock: true },
      { id: 'mace-50g', label: '50 g', unitNote: '₹550.00 per 100 g', price: 275, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Dried Mace (Javitri).',
    storage: 'Store airtight in a cool, dry place away from direct light.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-cumin',
    slug: 'cumin',
    name: 'Cumin',
    tamilName: 'சீரகம்',
    subtitle: 'Cleaned Whole Seeds · Unpolished & Aromatic',
    category: 'Spices',
    shortDescription: 'Crisp, naturally earthy whole cumin seeds for everyday tempering, rasam, jeera water, and homemade masalas.',
    fullDescription:
      'Machine-cleaned and hand-sorted whole cumin seeds free from dust, artificial colouring, or husk fillers. Releases rich, warm fragrance the moment it hits warm ghee or oil.',
    imageSet: IMAGES.products.blackPepper,
    variants: [
      { id: 'cumin-100g', label: '100 g', unitNote: '₹115.00 per 100 g', price: 115, inStock: true },
      { id: 'cumin-250g', label: '250 g', unitNote: '₹106.00 per 100 g', price: 265, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Cumin Seeds (Jeera).',
    storage: 'Store in an airtight container in a cool, dry place.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-fennel',
    slug: 'fennel',
    name: 'Fennel',
    tamilName: 'சோம்பு',
    subtitle: 'Sweet Green Whole Seeds · Uncoloured',
    category: 'Spices',
    shortDescription: 'Naturally sweet, crisp whole fennel seeds ideal for South Indian kurmas, tempering, and after-meal digestion.',
    fullDescription:
      'Clean, naturally green whole fennel seeds free from synthetic green dye. Delivers refreshing sweet-anise aroma to curries, biryanis, and roasted spice blends.',
    imageSet: IMAGES.products.cardamom,
    variants: [
      { id: 'fennel-100g', label: '100 g', unitNote: '₹95.00 per 100 g', price: 95, inStock: true },
      { id: 'fennel-250g', label: '250 g', unitNote: '₹88.00 per 100 g', price: 220, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Fennel Seeds (Saunf).',
    storage: 'Keep tightly sealed away from humidity.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-fenugreek',
    slug: 'fenugreek',
    name: 'Fenugreek',
    tamilName: 'வெந்தயம்',
    subtitle: 'Golden Whole Seeds · Everyday Tempering Staple',
    category: 'Spices',
    shortDescription: 'Plump golden fenugreek seeds prized for sambar, kara kuzhambu, pickles, and traditional idli-dosa batter.',
    fullDescription:
      'Clean, uniform whole fenugreek seeds harvested at peak maturity. Adds characteristic nutty-bittersweet depth to South Indian tempering, sambar powders, and pickles.',
    imageSet: IMAGES.products.turmeric,
    variants: [
      { id: 'fenugreek-100g', label: '100 g', unitNote: '₹75.00 per 100 g', price: 75, inStock: true },
      { id: 'fenugreek-250g', label: '250 g', unitNote: '₹68.00 per 100 g', price: 170, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Fenugreek Seeds (Methi).',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-mustard',
    slug: 'mustard',
    name: 'Mustard',
    tamilName: 'கடுகு',
    subtitle: 'Small Dark Seeds · Clean Tadka Essential',
    category: 'Spices',
    shortDescription: 'Clean, sharp whole black mustard seeds that crackle cleanly for authentic South Indian tempering and pickles.',
    fullDescription:
      'Carefully cleaned small-grain mustard seeds free from stones, dust, or oil polishing. Essential for daily tadka across chutneys, sambar, poriyal, and rasam.',
    imageSet: {
      main: IMAGES.products.blackPepper.gallery[2],
      gallery: [
        IMAGES.products.blackPepper.gallery[2],
        IMAGES.products.blackPepper.gallery[0],
        IMAGES.products.blackPepper.gallery[1],
        IMAGES.products.blackPepper.gallery[3],
        IMAGES.products.blackPepper.gallery[4],
      ],
    },
    variants: [
      { id: 'mustard-100g', label: '100 g', unitNote: '₹65.00 per 100 g', price: 65, inStock: true },
      { id: 'mustard-250g', label: '250 g', unitNote: '₹58.00 per 100 g', price: 145, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Mustard Seeds.',
    storage: 'Keep tightly sealed in a cool, dry jar.',
    shelfLife: '18 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-black-stone-flower',
    slug: 'black-stone-flower',
    name: 'Black Stone Flower',
    tamilName: 'கல்பாசி',
    subtitle: 'Authentic Kalpasi · Chettinad Aroma Spice',
    category: 'Spices',
    shortDescription: 'Clean, sun-dried black stone flower (kalpasi) that unlocks unmistakable woody, smoky warmth in Chettinad gravies.',
    fullDescription:
      'Hand-cleaned whole black stone flower prized in Tamil and Chettinad cuisine. A tiny pinch toasted in oil releases rich, earthy fragrance across biryanis, salna, and meat or vegetable kurmas.',
    imageSet: {
      main: IMAGES.products.blackPepper.gallery[2],
      gallery: [
        IMAGES.products.blackPepper.gallery[2],
        IMAGES.products.blackPepper.gallery[3],
        IMAGES.products.blackPepper.gallery[0],
        IMAGES.products.blackPepper.gallery[1],
        IMAGES.products.blackPepper.gallery[4],
      ],
    },
    variants: [
      { id: 'kalpasi-50g', label: '50 g', unitNote: '₹240.00 per 100 g', price: 120, inStock: true },
      { id: 'kalpasi-100g', label: '100 g', unitNote: '₹225.00 per 100 g', price: 225, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Dried Black Stone Flower (Kalpasi).',
    storage: 'Store dry and airtight away from humidity.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-bay-leaf',
    slug: 'bay-leaf',
    name: 'Bay Leaf',
    tamilName: 'பிரியாணி இலை',
    subtitle: 'Whole Sun-Dried Leaves · Fragrant & Intact',
    category: 'Spices',
    shortDescription: 'Whole, gently dried aromatic bay leaves that infuse biryanis, pulaos, and slow-cooked curries with herbal warmth.',
    fullDescription:
      'Selected intact bay leaves dried naturally to preserve their delicate herbal-cinnamon scent. Adds subtle balance to rice dishes, stews, and homemade garam masala.',
    imageSet: IMAGES.products.cardamom,
    variants: [
      { id: 'bayleaf-50g', label: '50 g', unitNote: '₹150.00 per 100 g', price: 75, inStock: true },
      { id: 'bayleaf-100g', label: '100 g', unitNote: '₹135.00 per 100 g', price: 135, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Dried Bay Leaves.',
    storage: 'Store in an airtight container away from direct sunlight.',
    shelfLife: '12 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-black-pepper',
    slug: 'black-pepper',
    name: 'Black Pepper',
    tamilName: 'மிளகு',
    subtitle: 'Bold Whole Peppercorns · Sun-Dried Harvest',
    category: 'Spices',
    shortDescription: 'Bold, intensely aromatic whole black peppercorns harvested at peak maturity and sun-dried naturally.',
    fullDescription:
      'Left on the vine until full-bodied and rich in natural piperine, our whole black peppercorns are hand-cleaned and sun-dried for crisp warmth in rasam, pongal, soups, and tempering.',
    imageSet: IMAGES.products.blackPepper,
    variants: [
      { id: 'pepper-100g', label: '100 g', unitNote: '₹245.00 per 100 g', price: 245, inStock: true },
      { id: 'pepper-250g', label: '250 g', unitNote: '₹226.00 per 100 g', price: 565, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Whole Black Peppercorns.',
    storage: 'Keep tightly sealed in a cool, dry jar to retain natural volatile oils.',
    shelfLife: '18 months from date of packing.',
    initialReviews: [
      {
        id: 'rev-pepper-1',
        author: 'Nithya Subramanian',
        date: '2026-12-10',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Uniform bold peppercorns with incredible aroma as soon as you crush them for rasam.',
      },
    ],
  }),

  makeProduct({
    id: 'agamagil-malabar-tamarind',
    slug: 'malabar-tamarind-kokum',
    name: 'Malabar Tamarind (Kokum)',
    tamilName: 'கொடம்புளி',
    subtitle: 'Traditional Smoke-Dried Kudampuli · Natural Tang',
    category: 'Spices',
    shortDescription: 'Authentic sun-and-smoke-cured Malabar tamarind (kudampuli) bringing deep fruity tang to traditional coastal curries.',
    fullDescription:
      'Naturally cured whole Malabar tamarind rinds valued for their clean, bright acidity and smoky depth in South Indian fish curries, rasams, and tangy gravies.',
    imageSet: IMAGES.products.redChilli,
    variants: [
      { id: 'kokum-100g', label: '100 g', unitNote: '₹165.00 per 100 g', price: 165, inStock: true },
      { id: 'kokum-250g', label: '250 g', unitNote: '₹154.00 per 100 g', price: 385, inStock: true },
    ],
    highlightType: 'spice',
    ingredients: '100% Pure Dried Malabar Tamarind (Garcinia gummi-gutta).',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '12 months from date of packing.',
  }),

  /* =========================================================================
     3. MASALA POWDERS (மசாலா பொடிகள்) — 9 Products
     ========================================================================= */
  makeProduct({
    id: 'agamagil-chilli-powder',
    slug: 'chilli-powder',
    name: 'Chilli Powder',
    tamilName: 'மிளகாய்த்தூள்',
    subtitle: 'Sun-Dried Whole Chillies · Low-Heat Milled',
    category: 'Masala Powders',
    shortDescription: 'Vibrant, naturally balanced red chilli powder ground slowly from whole sun-dried pods with zero artificial dye.',
    fullDescription:
      'Selected from mature sun-dried whole red chillies cleaned of stems and dust, our Chilli Powder is slow-milled at low heat to protect natural warmth and rich colour.',
    imageSet: IMAGES.products.redChilli,
    variants: [
      { id: 'chilli-200g', label: '200 g', unitNote: '₹117.50 per 100 g', price: 235, inStock: true },
      { id: 'chilli-400g', label: '400 g', unitNote: '₹107.50 per 100 g', price: 430, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: '100% Pure Slow-Ground Dried Red Chillies.',
    storage: 'Store airtight in a cool, dry shelf. Always use a dry spoon.',
    shelfLife: '12 months from date of grinding.',
  }),

  makeProduct({
    id: 'agamagil-turmeric-powder',
    slug: 'turmeric-powder',
    name: 'Turmeric Powder',
    tamilName: 'மஞ்சள் தூள்',
    subtitle: 'Single-Origin Whole Rhizomes · Low-Heat Milled',
    category: 'Masala Powders',
    shortDescription: 'Finely milled at low temperatures from sun-cured whole turmeric fingers to lock in natural oils and golden warmth.',
    fullDescription:
      'Sourced from mature sun-cured turmeric rhizomes and milled slowly in small batches to avoid heat loss, our Turmeric Powder preserves natural volatile oils and earthy fragrance without synthetic dyes.',
    imageSet: IMAGES.products.turmeric,
    variants: [
      { id: 'turmeric-200g', label: '200 g', unitNote: '₹122.50 per 100 g', price: 245, inStock: true },
      { id: 'turmeric-400g', label: '400 g', unitNote: '₹112.50 per 100 g', price: 450, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: '100% Pure Slow-Ground Turmeric Rhizome Powder.',
    storage: 'Store airtight away from moisture and direct sunlight.',
    shelfLife: '12 months from date of grinding.',
    initialReviews: [
      {
        id: 'rev-turmeric-1',
        author: 'Lakshmi Venkataraman',
        date: '2026-11-29',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Rich natural ochre colour and unmistakable fresh-root fragrance.',
      },
    ],
  }),

  makeProduct({
    id: 'agamagil-black-pepper-powder',
    slug: 'black-pepper-powder',
    name: 'Black Pepper Powder',
    tamilName: 'மிளகுத் தூள்',
    subtitle: 'Freshly Milled Bold Peppercorns · Coarse-Fine',
    category: 'Masala Powders',
    shortDescription: 'Aromatic black pepper powder freshly ground in small batches from bold whole peppercorns with zero fillers.',
    fullDescription:
      'Slow-milled from sun-dried whole black peppercorns to preserve bright, sharp piperine warmth without scorched notes or husk adulteration.',
    imageSet: {
      main: IMAGES.products.blackPepper.gallery[1],
      gallery: [
        IMAGES.products.blackPepper.gallery[1],
        IMAGES.products.blackPepper.gallery[0],
        IMAGES.products.blackPepper.gallery[2],
        IMAGES.products.blackPepper.gallery[3],
        IMAGES.products.blackPepper.gallery[4],
      ],
    },
    variants: [
      { id: 'pepper-pwd-100g', label: '100 g', unitNote: '₹255.00 per 100 g', price: 255, inStock: true },
      { id: 'pepper-pwd-200g', label: '200 g', unitNote: '₹240.00 per 100 g', price: 480, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: '100% Pure Ground Black Peppercorns.',
    storage: 'Keep tightly closed in a cool, dry place.',
    shelfLife: '12 months from date of grinding.',
  }),

  makeProduct({
    id: 'agamagil-chaat-masala',
    slug: 'chaat-masala',
    name: 'Chaat Masala',
    tamilName: 'சாட் மசாலா',
    subtitle: 'Tangy Roasted Spice Blend · Small Batch',
    category: 'Masala Powders',
    shortDescription: 'Bright, zesty blend of roasted cumin, dry mango, black salt, and spices for fruits, snacks, and raitas.',
    fullDescription:
      'Balanced small-batch chaat masala crafted from dry-roasted whole spices, natural amchur, and black salt—free from artificial flavour enhancers or anti-caking chemicals.',
    imageSet: {
      main: IMAGES.products.turmeric.gallery[1],
      gallery: [
        IMAGES.products.turmeric.gallery[1],
        IMAGES.products.turmeric.gallery[4],
        IMAGES.products.redChilli.gallery[0],
        IMAGES.products.blackPepper.gallery[1],
        IMAGES.products.turmeric.gallery[3],
      ],
    },
    variants: [
      { id: 'chaat-100g', label: '100 g', unitNote: '₹125.00 per 100 g', price: 125, inStock: true },
      { id: 'chaat-200g', label: '200 g', unitNote: '₹115.00 per 100 g', price: 230, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: 'Dry Mango, Roasted Cumin, Black Salt, Coriander, Black Pepper, Ginger, Chilli, Hing.',
    storage: 'Store airtight in a dry place; always use a dry spoon.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-paneer-butter-masala',
    slug: 'paneer-butter-masala',
    name: 'Paneer Butter Masala',
    tamilName: 'பன்னீர் பட்டர் மசாலா',
    subtitle: 'Aromatic Rich Gravy Blend · Home-Style',
    category: 'Masala Powders',
    shortDescription: 'Warm, gently spiced blend of whole aromatics crafted for creamy, restaurant-quality home paneer gravies.',
    fullDescription:
      'Prepared from slow-roasted coriander, Kashmiri chilli, cardamom, cinnamon, cloves, and kasuri methi—bringing rich, balanced flavour to everyday paneer and vegetable gravies without artificial colour.',
    imageSet: IMAGES.products.redChilli,
    variants: [
      { id: 'pbm-100g', label: '100 g', unitNote: '₹145.00 per 100 g', price: 145, inStock: true },
      { id: 'pbm-200g', label: '200 g', unitNote: '₹135.00 per 100 g', price: 270, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: 'Coriander, Red Chilli, Cumin, Cardamom, Cinnamon, Cloves, Nutmeg, Kasuri Methi, Turmeric.',
    storage: 'Store airtight away from moisture and direct light.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-sambar-powder',
    slug: 'sambar-powder',
    name: 'Sambar Powder',
    tamilName: 'சாம்பார் பொடி',
    subtitle: 'Traditional Tamil Kitchen Blend · Slow-Roasted',
    category: 'Masala Powders',
    shortDescription: 'Authentic home-style sambar podi roasted in small batches from coriander, red chillies, lentils, and fenugreek.',
    fullDescription:
      'Crafted using time-honoured Tamil proportions—dry-roasted coriander seeds, sun-dried chillies, toor & chana dal, fenugreek, cumin, turmeric, and curry leaves ground slowly for lingering aroma.',
    imageSet: {
      main: IMAGES.products.turmeric.gallery[4],
      gallery: [
        IMAGES.products.turmeric.gallery[4],
        IMAGES.products.turmeric.gallery[1],
        IMAGES.products.redChilli.gallery[1],
        IMAGES.products.turmeric.gallery[3],
        IMAGES.products.ghee.gallery[2],
      ],
    },
    variants: [
      { id: 'sambar-200g', label: '200 g', unitNote: '₹110.00 per 100 g', price: 220, inStock: true },
      { id: 'sambar-400g', label: '400 g', unitNote: '₹102.50 per 100 g', price: 410, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: 'Coriander, Red Chilli, Toor Dal, Chana Dal, Fenugreek, Cumin, Turmeric, Pepper, Curry Leaves, Hing.',
    storage: 'Keep tightly sealed in a cool, dry place.',
    shelfLife: '9 months from date of grinding.',
  }),

  makeProduct({
    id: 'agamagil-coriander-powder',
    slug: 'coriander-powder',
    name: 'Coriander Powder',
    tamilName: 'மல்லித்தூள்',
    subtitle: 'Whole Sun-Dried Dhania · Low-Heat Milled',
    category: 'Masala Powders',
    shortDescription: 'Fresh, citrusy coriander powder slow-milled from whole cleaned coriander seeds for everyday kuzhambu and curries.',
    fullDescription:
      'Milled gently at low temperatures from aromatic whole coriander seeds to retain natural sweet-citrus essential oils and fresh green-brown hue.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'coriander-200g', label: '200 g', unitNote: '₹85.00 per 100 g', price: 170, inStock: true },
      { id: 'coriander-400g', label: '400 g', unitNote: '₹78.75 per 100 g', price: 315, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: '100% Pure Slow-Ground Coriander Seeds.',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '12 months from date of grinding.',
  }),

  makeProduct({
    id: 'agamagil-rasam-powder',
    slug: 'rasam-powder',
    name: 'Rasam Powder',
    tamilName: 'ரசப்பொடி',
    subtitle: 'Pepper-Cumin Comfort Blend · Small Batch',
    category: 'Masala Powders',
    shortDescription: 'Warm, comforting South Indian rasam podi freshly ground from bold black pepper, cumin, coriander, and toor dal.',
    fullDescription:
      'Slow-roasted and coarsely ground in small batches so the sharp warmth of black pepper and earthy cumin blooms immediately in simmering tomato or tamarind rasam.',
    imageSet: {
      main: IMAGES.products.turmeric.gallery[1],
      gallery: [
        IMAGES.products.turmeric.gallery[1],
        IMAGES.products.blackPepper.gallery[0],
        IMAGES.products.redChilli.gallery[1],
        IMAGES.products.turmeric.gallery[4],
        IMAGES.products.ghee.gallery[2],
      ],
    },
    variants: [
      { id: 'rasam-100g', label: '100 g', unitNote: '₹135.00 per 100 g', price: 135, inStock: true },
      { id: 'rasam-200g', label: '200 g', unitNote: '₹125.00 per 100 g', price: 250, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: 'Coriander, Toor Dal, Black Pepper, Cumin, Red Chilli, Fenugreek, Turmeric, Curry Leaves, Hing.',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '9 months from date of grinding.',
  }),

  makeProduct({
    id: 'agamagil-garam-masala',
    slug: 'garam-masala',
    name: 'Garam Masala',
    tamilName: 'கரம் மசாலா',
    subtitle: 'Whole Aromatic Spices · Freshly Ground',
    category: 'Masala Powders',
    shortDescription: 'Rich, balanced garam masala blended from whole cinnamon, cardamom, cloves, star anise, mace, and black pepper.',
    fullDescription:
      'Crafted strictly from whole, dry-roasted aromatic spices with zero filler husks—just a pinch at the end of cooking elevates kurmas, biryanis, and everyday gravies.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'garam-100g', label: '100 g', unitNote: '₹165.00 per 100 g', price: 165, inStock: true },
      { id: 'garam-200g', label: '200 g', unitNote: '₹155.00 per 100 g', price: 310, inStock: true },
    ],
    highlightType: 'masala',
    ingredients: 'Coriander, Cumin, Black Pepper, Cinnamon, Cloves, Cardamom, Star Anise, Nutmeg, Mace, Bay Leaf.',
    storage: 'Keep tightly closed away from heat and moisture.',
    shelfLife: '9 months from date of grinding.',
  }),

  /* =========================================================================
     4. NUTS & DRY FRUITS (பருப்புகள் மற்றும் உலர் பழங்கள்) — 7 Products
     ========================================================================= */
  makeProduct({
    id: 'agamagil-almonds',
    slug: 'almonds',
    name: 'Almonds',
    tamilName: 'பாதாம்',
    subtitle: 'Whole Natural Kernels · Crunchy & Unbleached',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Crisp, naturally sweet whole almonds carefully graded for daily soaking, snacking, and traditional sweets.',
    fullDescription:
      'Hand-graded whole natural almonds packed fresh without oil glazing, artificial polishing, or preservatives. Ideal for morning soaked almonds, badam milk, and everyday snacking.',
    imageSet: {
      main: IMAGES.products.groundnutOil.gallery[1],
      gallery: [
        IMAGES.products.groundnutOil.gallery[1],
        IMAGES.products.gingellyOil.gallery[4],
        IMAGES.products.ghee.gallery[3],
        IMAGES.products.turmeric.gallery[3],
        IMAGES.products.ghee.gallery[1],
      ],
    },
    variants: [
      { id: 'almonds-250g', label: '250 g', unitNote: '₹118.00 per 100 g', price: 295, inStock: true },
      { id: 'almonds-500g', label: '500 g', unitNote: '₹112.00 per 100 g', price: 560, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Whole Almonds.',
    storage: 'Store airtight in a cool, dry place or refrigerate for extended crunch.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-cashews',
    slug: 'cashews',
    name: 'Cashews',
    tamilName: 'முந்திரி',
    subtitle: 'Whole Creamy Kernels · W240 Grade',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Plump, creamy whole cashews ideal for payasam, pongal tempering, rich gravies, and wholesome snacking.',
    fullDescription:
      'Carefully sorted whole cashew kernels with natural buttery sweetness and crisp bite—completely unroasted, unsalted, and free from preservatives.',
    imageSet: {
      main: IMAGES.products.groundnutOil.gallery[1],
      gallery: [
        IMAGES.products.groundnutOil.gallery[1],
        IMAGES.products.gingellyOil.gallery[1],
        IMAGES.products.ghee.gallery[4],
        IMAGES.products.ghee.gallery[3],
        IMAGES.products.gingellyOil.gallery[4],
      ],
    },
    variants: [
      { id: 'cashews-250g', label: '250 g', unitNote: '₹134.00 per 100 g', price: 335, inStock: true },
      { id: 'cashews-500g', label: '500 g', unitNote: '₹128.00 per 100 g', price: 640, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Whole Cashew Kernels.',
    storage: 'Store airtight in a cool, dry place.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-pistachios',
    slug: 'pistachios',
    name: 'Pistachios',
    tamilName: 'பிஸ்தா',
    subtitle: 'Naturally Opened · Lightly Roasted',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Vibrant, naturally crunchy pistachios perfect for everyday snacking, kheer, and festive mithai.',
    fullDescription:
      'Selected plump pistachios with naturally split shells and rich nutty flavour—free from artificial green colouring or heavy oil coatings.',
    imageSet: IMAGES.products.cardamom,
    variants: [
      { id: 'pistachios-200g', label: '200 g', unitNote: '₹172.50 per 100 g', price: 345, inStock: true },
      { id: 'pistachios-400g', label: '400 g', unitNote: '₹165.00 per 100 g', price: 660, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Pistachios.',
    storage: 'Keep tightly sealed in a cool, dry place.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-walnuts',
    slug: 'walnuts',
    name: 'Walnuts',
    tamilName: 'வால்நட்',
    subtitle: 'Whole Light Halves · Naturally Rich',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Fresh, light-coloured walnut halves with mild buttery taste and natural crispness—zero bitterness.',
    fullDescription:
      'Carefully shelled whole walnut halves packed fresh to preserve delicate natural oils and clean flavour for daily nutrition and baking.',
    imageSet: {
      main: IMAGES.products.groundnutOil.gallery[1],
      gallery: [
        IMAGES.products.groundnutOil.gallery[1],
        IMAGES.products.gingellyOil.gallery[4],
        IMAGES.products.cinnamon.gallery[0],
        IMAGES.products.ghee.gallery[3],
        IMAGES.products.turmeric.gallery[3],
      ],
    },
    variants: [
      { id: 'walnuts-200g', label: '200 g', unitNote: '₹165.00 per 100 g', price: 330, inStock: true },
      { id: 'walnuts-400g', label: '400 g', unitNote: '₹157.50 per 100 g', price: 630, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Shelled Walnut Kernels.',
    storage: 'Store airtight in a cool place; refrigeration recommended in warm climates.',
    shelfLife: '6 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-dates',
    slug: 'dates',
    name: 'Dates',
    tamilName: 'பேரீச்சம்பழம்',
    subtitle: 'Soft Natural Dates · Zero Added Sugar',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Naturally soft, caramel-sweet whole dates with zero added sugar syrup or artificial glazing.',
    fullDescription:
      'Carefully selected fleshy whole dates offering wholesome natural sweetness for daily energy, smoothies, and traditional sweets.',
    imageSet: IMAGES.products.cinnamon,
    variants: [
      { id: 'dates-250g', label: '250 g', unitNote: '₹94.00 per 100 g', price: 235, inStock: true },
      { id: 'dates-500g', label: '500 g', unitNote: '₹88.00 per 100 g', price: 440, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Whole Dates.',
    storage: 'Store in a cool, dry place; refrigerate after opening.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-figs',
    slug: 'figs',
    name: 'Figs',
    tamilName: 'அத்திப்பழம்',
    subtitle: 'Sun-Dried Whole Anjeer · Naturally Sweet',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Plump, fibre-rich sun-dried figs (anjeer) with natural honeyed sweetness and zero sulphur treatment.',
    fullDescription:
      'Gently sun-dried whole figs free from added sugar or chemical bleaching—wholesome for overnight soaking, snacking, and traditional desserts.',
    imageSet: {
      main: IMAGES.products.groundnutOil.gallery[1],
      gallery: [
        IMAGES.products.groundnutOil.gallery[1],
        IMAGES.products.turmeric.gallery[2],
        IMAGES.products.gingellyOil.gallery[4],
        IMAGES.products.ghee.gallery[3],
        IMAGES.products.cinnamon.gallery[0],
      ],
    },
    variants: [
      { id: 'figs-200g', label: '200 g', unitNote: '₹172.50 per 100 g', price: 345, inStock: true },
      { id: 'figs-400g', label: '400 g', unitNote: '₹165.00 per 100 g', price: 660, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Sun-Dried Whole Figs (Anjeer).',
    storage: 'Keep sealed in a cool, dry place.',
    shelfLife: '9 months from date of packing.',
  }),

  makeProduct({
    id: 'agamagil-makhana',
    slug: 'makhana',
    name: 'Makhana',
    tamilName: 'மகானா',
    subtitle: 'Hand-Popped Fox Nuts · Light & Crisp',
    category: 'Nuts & Dry Fruits',
    shortDescription: 'Large, airy hand-popped lotus seeds (phool makhana) ideal for ghee-roasting, kheer, and light evening snacks.',
    fullDescription:
      'Carefully graded large-size raw phool makhana free from moisture and broken bits—roasts crisply in a spoon of Kangeyam ghee with black pepper and salt.',
    imageSet: {
      main: IMAGES.products.ghee.gallery[4],
      gallery: [
        IMAGES.products.ghee.gallery[4],
        IMAGES.products.ghee.gallery[1],
        IMAGES.products.gingellyOil.gallery[4],
        IMAGES.products.groundnutOil.gallery[1],
        IMAGES.products.ghee.gallery[3],
      ],
    },
    variants: [
      { id: 'makhana-100g', label: '100 g', unitNote: '₹185.00 per 100 g', price: 185, inStock: true },
      { id: 'makhana-250g', label: '250 g', unitNote: '₹174.00 per 100 g', price: 435, inStock: true },
    ],
    highlightType: 'nuts',
    ingredients: '100% Natural Raw Popped Lotus Seeds (Makhana).',
    storage: 'Store strictly airtight to preserve crispness.',
    shelfLife: '9 months from date of packing.',
  }),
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
