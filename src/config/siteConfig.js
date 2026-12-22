/**
 * Centralized Site & Brand Configuration for Agamagil
 * Update contact details, social links, marquee messages, or review criteria here.
 */

export const siteConfig = {
  brand: {
    name: 'Agamagil',
    legalName: 'AGAMAGIL',
    tamilName: 'அகமகிழ்',
    taglineTamil: 'இயற்கையின் உண்மை சுவை',
    taglineEnglish: 'The True Taste of Nature',
    website: 'https://agamagil.com',
    shortDescription:
      'Pure, honest pantry essentials crafted in small batches using time-honoured methods and unadulterated natural ingredients.',
    currency: 'INR',
    currencySymbol: '₹',
    freeShippingThreshold: 999,
  },

  /**
   * Sample marquee items — displayed strictly BELOW the Hero section.
   */
  marqueeItems: [
    'Crafted in Small Batches',
    '100% Natural & Unadulterated',
    'Traditional Preparation Methods',
    'No Added Colours or Preservatives',
    'The True Taste of Nature',
    'Thoughtfully Sourced Ingredients',
  ],

  /**
   * Verified brand contact details.
   * Populate whatsappNumber (digits with country code, e.g. "919894768496")
   * only when you want the floating WhatsApp button enabled.
   */
  contact: {
    email: 'shop@agamagil.com',
    phone: '+91 9894768496',
    phoneHref: '+919894768496',
    website: 'https://agamagil.com',
    whatsappNumber: '',
    whatsappPrefillMessage:
      'Hello Agamagil, I would like to know more about your products.',
  },

  /**
   * Social media URLs — add live profile URLs when ready.
   */
  social: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
    { id: 'youtube', label: 'YouTube', url: '' },
  ],

  /**
   * Multi-criteria review fields matching the customer review reference design.
   */
  reviewCriteria: [
    { key: 'valueForMoney', label: 'Value for money' },
    { key: 'durability', label: 'Quality & freshness' },
    { key: 'deliverySpeed', label: 'Delivery speed' },
  ],

  developerCredit: {
    prefix: 'Crafted by',
    name: 'Skenetic Digital',
    url: 'https://skeneticdigital.com/',
  },
};

export function formatPrice(amount) {
  return `${siteConfig.brand.currencySymbol}${Number(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
