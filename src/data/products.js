import { IMAGES } from '../config/images';

/**
 * Sample Product Catalog — 9 GetPured-Inspired Dummy Pantry Essentials
 * ---------------------------------------------------------------------------
 * Temporary sample product data organized cleanly across Ghee, Oils, and Spices.
 * Replace product names, variants, prices, descriptions, and image paths anytime.
 */

export const PRODUCT_CATEGORIES = ['All', 'Ghee', 'Oils', 'Spices'];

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
      { id: 'ghee-250ml', label: '250 ml', unitNote: '₹278.00 per 100 ml', price: 695, inStock: true },
      { id: 'ghee-500ml', label: '500 ml', unitNote: '₹249.00 per 100 ml', price: 1245, inStock: true },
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
    image: IMAGES.products.gingellyOil.main,
    gallery: IMAGES.products.gingellyOil.gallery,
    imageAlt: IMAGES.products.gingellyOil.alt,
    variants: [
      { id: 'oil-500ml', label: '500 ml', unitNote: '₹77.00 per 100 ml', price: 385, inStock: true },
      { id: 'oil-1000ml', label: '1000 ml', unitNote: '₹72.50 per 100 ml', price: 725, inStock: true },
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
      { id: 'turmeric-200g', label: '200 g', unitNote: '₹122.50 per 100 g', price: 245, inStock: true },
      { id: 'turmeric-400g', label: '400 g', unitNote: '₹112.50 per 100 g', price: 450, inStock: true },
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
  {
    id: 'agamagil-gir-cow-ghee',
    slug: 'a2-bilona-gir-cow-ghee',
    name: 'A2 Bilona Gir Cow Ghee',
    subtitle: 'Free-Grazing Gir Milk · Hand-Churned Curd',
    category: 'Ghee',
    shortDescription:
      'Rich, naturally golden A2 Gir cow ghee prepared in small batches from cultured curd butter over a gentle flame.',
    fullDescription:
      'Crafted from whole A2 Gir cow milk cultured overnight into curd and churned using traditional wooden bilona paddles, this golden ghee offers deep caramelised warmth and soft natural granulation. Ideal for everyday dal, dosas, warm rice, and traditional family recipes.',
    image: IMAGES.products.girGhee.main,
    gallery: IMAGES.products.girGhee.gallery,
    imageAlt: IMAGES.products.girGhee.alt,
    variants: [
      { id: 'gir-250ml', label: '250 ml', unitNote: '₹318.00 per 100 ml', price: 795, inStock: true },
      { id: 'gir-500ml', label: '500 ml', unitNote: '₹289.00 per 100 ml', price: 1445, inStock: true },
    ],
    defaultVariantId: 'gir-500ml',
    highlights: [
      { icon: 'droplet', label: 'A2 Gir Cow Curd' },
      { icon: 'palette', label: 'No Added Colours' },
      { icon: 'flask', label: 'No Added Chemicals' },
      { icon: 'leaf', label: 'Small-Batch Glass Jar' },
    ],
    details: {
      ingredients: '100% Pure A2 Gir Cow Milk Fat.',
      storage: 'Store tightly sealed at room temperature away from moisture and direct heat.',
      shelfLife: '9 months from date of packing.',
      originNote: 'Sample product details — ready to update with farm source and batch notes.',
    },
    initialReviews: [
      {
        id: 'rev-gir-1',
        author: 'Senthil Kumar',
        date: '2026-12-05',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Deep aroma and clean danedar grain. Noticeably richer taste with zero oily afterfeel.',
      },
    ],
  },
  {
    id: 'agamagil-groundnut-oil',
    slug: 'cold-pressed-groundnut-oil',
    name: 'Cold-Pressed Groundnut Oil',
    subtitle: 'Wood-Pressed Whole Peanuts · Unrefined',
    category: 'Oils',
    shortDescription:
      'Naturally sweet, nutty everyday cooking oil cold-pressed from sun-dried whole groundnuts without refining.',
    fullDescription:
      'Slowly pressed in a traditional wooden ghani from hand-sorted whole groundnuts, our Cold-Pressed Groundnut Oil preserves its delicate nutty sweetness and high natural cooking stability. Free from mineral oil blends, bleaching agents, or solvent extraction.',
    image: IMAGES.products.groundnutOil.main,
    gallery: IMAGES.products.groundnutOil.gallery,
    imageAlt: IMAGES.products.groundnutOil.alt,
    variants: [
      { id: 'gnut-500ml', label: '500 ml', unitNote: '₹69.00 per 100 ml', price: 345, inStock: true },
      { id: 'gnut-1000ml', label: '1000 ml', unitNote: '₹64.50 per 100 ml', price: 645, inStock: true },
    ],
    defaultVariantId: 'gnut-1000ml',
    highlights: [
      { icon: 'droplet', label: 'Single Cold-Press' },
      { icon: 'palette', label: 'Unbleached & Unrefined' },
      { icon: 'flask', label: 'Zero Hexane Solvents' },
      { icon: 'leaf', label: 'Naturally Gravity-Filtered' },
    ],
    details: {
      ingredients: '100% Unrefined Cold-Pressed Groundnut (Peanut) Oil.',
      storage: 'Keep closed in a cool, dark cabinet away from direct stove heat.',
      shelfLife: '6 months from date of pressing.',
      originNote: 'Sample product details — ready to update with peanut variety and pressing batch.',
    },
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
  },
  {
    id: 'agamagil-red-chilli',
    slug: 'slow-ground-guntur-chilli-powder',
    name: 'Slow-Ground Red Chilli Powder',
    subtitle: 'Sun-Dried Whole Chillies · Stem-Removed',
    category: 'Spices',
    shortDescription:
      'Vibrant, naturally balanced red chilli powder ground slowly from whole sun-dried pods with zero artificial dye.',
    fullDescription:
      'Selected from mature sun-dried whole red chillies cleaned of stems and dust, our Red Chilli Powder is slow-milled at low heat to protect natural capsaicin warmth and rich colour. Completely free from artificial red dyes, oil polishing, or starch fillers.',
    image: IMAGES.products.redChilli.main,
    gallery: IMAGES.products.redChilli.gallery,
    imageAlt: IMAGES.products.redChilli.alt,
    variants: [
      { id: 'chilli-200g', label: '200 g', unitNote: '₹117.50 per 100 g', price: 235, inStock: true },
      { id: 'chilli-400g', label: '400 g', unitNote: '₹107.50 per 100 g', price: 430, inStock: true },
    ],
    defaultVariantId: 'chilli-200g',
    highlights: [
      { icon: 'sun', label: 'Sun-Dried Whole Pods' },
      { icon: 'palette', label: 'Zero Artificial Dyes' },
      { icon: 'flask', label: 'No Brick Dust or Starch' },
      { icon: 'leaf', label: 'Low-Heat Slow Milled' },
    ],
    details: {
      ingredients: '100% Pure Slow-Ground Dried Red Chillies.',
      storage: 'Store airtight in a cool, dry shelf. Always use a dry spoon.',
      shelfLife: '12 months from date of grinding.',
      originNote: 'Sample product details — ready to update with farm origin and spice grade.',
    },
    initialReviews: [
      {
        id: 'rev-chilli-1',
        author: 'Arunachalam M.',
        date: '2026-12-01',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Clean natural red hue and balanced heat—much fresher than supermarket packets.',
      },
    ],
  },
  {
    id: 'agamagil-black-pepper',
    slug: 'tellicherry-whole-black-pepper',
    name: 'Tellicherry Whole Black Pepper',
    subtitle: 'Sun-Dried Bold Peppercorns · Estate Harvest',
    category: 'Spices',
    shortDescription:
      'Bold, intensely aromatic whole black peppercorns harvested at peak maturity and sun-dried naturally.',
    fullDescription:
      'Left on the vine until full-bodied and rich in natural piperine, our Tellicherry Whole Black Peppercorns are hand-cleaned and sun-dried to lock in crisp citrusy-woody spice notes. Perfect for fresh cracking into rasam, pongal, soups, and everyday tempering.',
    image: IMAGES.products.blackPepper.main,
    gallery: IMAGES.products.blackPepper.gallery,
    imageAlt: IMAGES.products.blackPepper.alt,
    variants: [
      { id: 'pepper-100g', label: '100 g', unitNote: '₹245.00 per 100 g', price: 245, inStock: true },
      { id: 'pepper-250g', label: '250 g', unitNote: '₹226.00 per 100 g', price: 565, inStock: true },
    ],
    defaultVariantId: 'pepper-100g',
    highlights: [
      { icon: 'sun', label: 'Naturally Sun-Dried' },
      { icon: 'palette', label: 'Zero Oil Polishing' },
      { icon: 'flask', label: 'No Papaya Seed Fillers' },
      { icon: 'leaf', label: 'Bold Whole Grade' },
    ],
    details: {
      ingredients: '100% Pure Whole Black Peppercorns.',
      storage: 'Keep tightly sealed in a cool, dry jar to retain natural volatile oils.',
      shelfLife: '18 months from date of packing.',
      originNote: 'Sample product details — ready to update with estate harvest details.',
    },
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
  },
  {
    id: 'agamagil-ceylon-cinnamon',
    slug: 'slow-ground-ceylon-cinnamon',
    name: 'True Ceylon Cinnamon Powder',
    subtitle: 'Delicate Inner Bark Quills · Freshly Milled',
    category: 'Spices',
    shortDescription:
      'Warm, subtly sweet true cinnamon ground slowly from rolled Ceylon inner bark quills—never harsh cassia.',
    fullDescription:
      'Milled gently in small batches from authentic multi-layered Ceylon cinnamon quills, this delicate spice brings gentle floral warmth and natural sweetness to masala chai, biryanis, stews, and baked dishes without the harsh bite of common cassia bark.',
    image: IMAGES.products.cinnamon.main,
    gallery: IMAGES.products.cinnamon.gallery,
    imageAlt: IMAGES.products.cinnamon.alt,
    variants: [
      { id: 'cinn-100g', label: '100 g', unitNote: '₹295.00 per 100 g', price: 295, inStock: true },
      { id: 'cinn-200g', label: '200 g', unitNote: '₹272.50 per 100 g', price: 545, inStock: true },
    ],
    defaultVariantId: 'cinn-100g',
    highlights: [
      { icon: 'sun', label: 'True Ceylon Bark' },
      { icon: 'palette', label: 'No Cassia Blending' },
      { icon: 'flask', label: 'Zero Anti-Caking Agents' },
      { icon: 'leaf', label: 'Small-Batch Fresh Grind' },
    ],
    details: {
      ingredients: '100% Pure Slow-Ground True Ceylon Cinnamon Bark.',
      storage: 'Store airtight away from sunlight and humidity to preserve delicate aroma.',
      shelfLife: '12 months from date of milling.',
      originNote: 'Sample product details — ready to update with quill grade and origin notes.',
    },
    initialReviews: [
      {
        id: 'rev-cinn-1',
        author: 'Priya Venkatesh',
        date: '2026-12-14',
        rating: 5,
        criteria: { valueForMoney: 4, durability: 5, deliverySpeed: 5 },
        comment: 'Soft sweet fragrance completely different from supermarket cassia powder. Lovely in morning coffee and payasam.',
      },
    ],
  },
  {
    id: 'agamagil-green-cardamom',
    slug: 'malabar-green-cardamom',
    name: 'Malabar Whole Green Cardamom',
    subtitle: 'Hand-Picked Bold Pods · Aromatic Harvest',
    category: 'Spices',
    shortDescription:
      'Plump, naturally green whole cardamom pods packed with fragrant dark seeds for tea, sweets, and festive cooking.',
    fullDescription:
      'Hand-harvested and shade-cured to protect their natural emerald skin and sweet eucalyptus-citrus oil notes, our Malabar Whole Green Cardamom pods bring fresh, lingering aroma to filter tea, payasam, and rich spice blends.',
    image: IMAGES.products.cardamom.main,
    gallery: IMAGES.products.cardamom.gallery,
    imageAlt: IMAGES.products.cardamom.alt,
    variants: [
      { id: 'card-50g', label: '50 g', unitNote: '₹490.00 per 100 g', price: 245, inStock: true },
      { id: 'card-100g', label: '100 g', unitNote: '₹465.00 per 100 g', price: 465, inStock: true },
    ],
    defaultVariantId: 'card-100g',
    highlights: [
      { icon: 'sun', label: 'Shade-Cured Pods' },
      { icon: 'palette', label: 'No Artificial Green Dye' },
      { icon: 'flask', label: 'Unbleached Whole Grade' },
      { icon: 'leaf', label: 'High Essential Oil Aroma' },
    ],
    details: {
      ingredients: '100% Pure Whole Green Cardamom Pods.',
      storage: 'Keep in an airtight glass jar in a cool, dry place.',
      shelfLife: '12 months from date of packing.',
      originNote: 'Sample product details — ready to update with harvest lot details.',
    },
    initialReviews: [
      {
        id: 'rev-card-1',
        author: 'Gayathri Ramesh',
        date: '2026-12-16',
        rating: 5,
        criteria: { valueForMoney: 5, durability: 5, deliverySpeed: 5 },
        comment: 'Fresh bold pods filled with dark aromatic seeds—just one pod scents an entire pot of masala chai.',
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
