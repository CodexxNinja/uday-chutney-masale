# Uday Masale (`uday-chutney-masale`)

Official web storefront for **Uday Chutney and Masale (Uday Masale)** — *Tastemakers Since 1988*, based in Phulewadi, Kolhapur, Maharashtra.

## Features

- **Premium Heritage Storefront**
  - Deep burgundy, warm cream, and champagne-gold UI with responsive desktop, tablet, and mobile layouts.
  - Clean page-name endpoints (`/home`, `/shop`, `/our-story`, `/contact`, `/product?id=...`, `/basket`) with automatic `/home` fallback redirects for unknown or modified paths.
  - Animated infinite trust marquee, floating **Brand Showcase** with crossfading campaign posters, and full-resolution lightbox preview.
  - Marathi heritage story (*परंपरा १९८८ पासून*) with scroll-reveal animations in `/our-story`.

- **Dynamic Product Catalogue**
  - Powered by local JSON (`data/products.json`) across 4 categories (*Chutney Masalas*, *Kolhapuri Specials*, *Everyday Masalas*, *Chilli Powder*).
  - Live search (global navbar search modal + shop filter), category chips, sorting, and selectable pack weights (`100g`, `1kg`, `20g`, `1 Pack`).
  - Individual product detail pages (`/product?id=...`) with weight selector, quantity stepper, live line total, and related products.

- **Persistent Shopping Basket**
  - Add, remove, adjust quantities, and switch pack weights directly in the slide-over Basket drawer or `/basket` checkout page.
  - Automatic subtotal and grand-total calculation persisted in `localStorage` (`udayCart`), with animated add/remove feedback on the floating cart button.

- **Direct WhatsApp Ordering**
  - Automatically formats a compact, owner-friendly WhatsApp order message with customer details, product names, selected weights, quantities, prices, and total amount.
  - Opens the owner's WhatsApp chat (`wa.me/919860461773`) with the pre-filled message for direct availability and delivery confirmation.

## Project Structure

```text
uday-chutney-masale/
├── index.html          # /home — Hero, marquee, featured products, heritage, live showcase
├── shop.html           # /shop — Search, category filters, sorting, product grid
├── product.html        # /product?id=... — Product detail, weight variants, WhatsApp CTA
├── about.html          # /our-story — Marathi brand story, product gallery, ad posters
├── contact.html        # /contact — Phone, WhatsApp, email, Google Maps embed
├── checkout.html       # /basket — Basket summary, delivery form, WhatsApp preview
├── server.py           # Lightweight Python HTTP server with clean routes & /home redirect
├── data/
│   └── products.json   # Categories, products, variants, and pricing data
├── css/
│   ├── style.css       # Core design system & components
│   ├── responsive.css  # Tablet & mobile breakpoints
│   └── animations.css  # Keyframes, scroll reveal, cart add/remove animations
├── js/
│   ├── config.js       # Business details & WhatsApp order message formatter
│   ├── cart.js         # localStorage cart state & animations
│   ├── products.js     # JSON loader & interactive product cards
│   ├── components.js   # Shared navbar, basket drawer, search modal, footer, lightbox
│   ├── app.js          # Homepage initialization & live showcase
│   ├── shop.js         # Shop filtering & sorting
│   ├── product.js      # Product detail page logic
│   ├── about.js        # Story scroll-reveal & gallery
│   ├── contact.js      # Contact info & map embed
│   └── checkout.js     # Basket checkout & WhatsApp message preview
└── images/
    ├── banners/        # 10 full-resolution Uday Masale advertisement banners
    ├── logo/           # Brand logo & rounded favicon
    └── products/       # Latest product packaging images
```

## Running Locally

```bash
python server.py
```

Then open **http://localhost:8080/home** in your browser.

---
© 2027 Uday Masale. All Rights Reserved. | created by @paradkarvarad
