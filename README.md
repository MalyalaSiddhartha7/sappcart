# SappCart

SappCart is a responsive student e-commerce project built with React and TypeScript. It uses the DummyJSON Products API for product discovery and runs without a backend. Cart, wishlist, checkout session state and placed orders are managed in the browser.

## Features

- Responsive home, product catalog, product detail, cart and wishlist pages
- Product loading, API error, empty, invalid-route and broken-image states
- Stock-aware cart quantities, `DEMO10` coupon, paise-based totals and delivery calculation
- Validated Indian delivery address and multi-step checkout
- Simulated payment success and failure with retry; no payment gateway or card fields
- LocalStorage persistence for cart, wishlist and order history
- Order confirmation and order history pages
- Keyboard skip link, visible focus styles, labeled controls and descriptive product image text

## Technology

- React 19, TypeScript 7 and Vite 8
- Tailwind CSS 3 and the SappCart responsive design system
- Redux Toolkit and React Redux for local application state
- TanStack Query for API server state
- Axios and DummyJSON Products API
- React Router, React Hook Form and Zod
- Lucide React
- Vitest, React Testing Library, user-event and Node's built-in test runner

## Requirements

- Node.js 24 or newer
- npm

## Setup

```sh
npm install
npm run dev
```

Vite prints the local development URL after startup. No environment variables or backend service are required.

## Commands

```sh
npm run dev       # Start Vite development server
npm test          # Run Vitest/RTL journeys and model tests
npm run lint      # Run Oxlint
npm run build     # Type-check and create the production build in dist/
npm run preview   # Preview the production build locally
```

## API

SappCart reads product data from [DummyJSON Products](https://dummyjson.com/docs/products):

- `GET https://dummyjson.com/products?limit=30` for the catalog
- `GET https://dummyjson.com/products/:id` for detail, cart and wishlist products

TanStack Query caches product queries for 60 seconds. Redux stores product IDs and cart quantities, not API product records. Axios requests use a 12 second timeout.

## Browser persistence

The app stores these versioned keys in LocalStorage:

- `sappcart.cart.v1` — product IDs, quantities and coupon code
- `sappcart.wishlist.v1` — product IDs
- `sappcart.orders.v1` — confirmed order snapshots

Invalid JSON and malformed entries are safely discarded. Product details and prices are re-read through TanStack Query; monetary cart totals are recalculated from current API product data.

## Deployment preparation

The Vercel project should use the repository root, the Vite framework preset, `npm run build` as the build command and `dist` as the output directory. [vercel.json](./vercel.json) rewrites client-side routes to `index.html`, so routes such as `/products/1`, `/checkout` and `/orders` continue to load after a direct visit or refresh.

To verify a local production build before connecting GitHub or Vercel:

```sh
npm run build
npm run preview
```

Then open a nested route directly in the preview. No deployment has been performed.
