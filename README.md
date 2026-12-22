# Agamagil — E-Commerce Storefront

Official React + Vite e-commerce frontend for **Agamagil** (*இயற்கையின் உண்மை சுவை — The True Taste of Nature*).

## Quick Start

```bash
npm install
npm run dev
```

## Production Build (`dist/`)

```bash
npm run build
```

The ready-to-deploy static frontend bundle (including SPA rewrite rules `.htaccess` and `_redirects`) is output to `./dist`.

## Customization Guide

- **Brand details, contact info, marquee copy & WhatsApp toggle:** `src/config/siteConfig.js`
- **Centralized image paths:** `src/config/images.js` (assets stored in `public/images/`)
- **Product catalog (names, variants, prices, descriptions):** `src/data/products.js`
- **Brand color tokens & typography (`Fraunces`, `Georgia`, `Sont`):** `src/styles/tokens.css`
- **Legal policies (Privacy, Terms, Refund & Return, Shipping):** `src/pages/PolicyPage.jsx`
