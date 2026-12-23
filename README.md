# Madame Poulet – Smart Food Ordering Kiosk

A mobile-first React kiosk demonstration for a fried-chicken restaurant. It includes a sample restaurant menu, public chicken-recipe API content, a persistent local cart, Quebec tax estimates, simulated checkout, and local order history.

**Course:** 420-207-TV – iOS Mobile Application 2  
**Developer:** Jaskirat Kaur  
**Teacher:** Mendel Jacks

> All restaurant menu prices in this student project are demonstration prices in CAD, not official Madame Poulet prices. Orders are simulated locally: no payment is taken and no order is sent to a real restaurant.

## Technologies

- React, JSX and Vite
- Material UI (`ThemeProvider`, `createTheme`, `CssBaseline`)
- React Router DOM
- DummyJSON public recipes endpoint
- Browser LocalStorage
- `vite-plugin-pwa` service worker and web app manifest
- Vercel SPA rewrite configuration

## Features

- Nine chicken restaurant categories with demonstration products and CAD prices
- Category filters, controlled search (minimum two characters), validation and clear-search action
- Food detail pages with quantity and optional sauce choices
- Chicken recipes fetched separately from DummyJSON, with loading, errors, retry, empty state and offline messaging
- Persistent cart, quantity controls, item removal and estimated Quebec sales tax of 14.975%
- Controlled customer-name field and locally simulated checkout
- Order confirmation and persistent order history
- Persistent light/dark theme toggle
- Mobile-first responsive layout
- Installable PWA configuration with generated original 192px and 512px PNG icons

## Public API

- `GET https://dummyjson.com/recipes?limit=0` — recipe inspiration, filtered to chicken/poultry recipes and excluding pizza.
- Checkout is local-only. The DummyJSON cart POST endpoint is intentionally not used, so recipe identifiers are never confused with product identifiers.

## Requirements

Use Node.js 20.19+ or 22.12+ (Vite 8 requirement) and npm. From this directory:

```sh
npm install
npm run dev
npm run build
npm run preview
```

The development and build commands generate the original PNG icons from `scripts/generate-icons.js`. Production output is written to `dist/`.

## Install the PWA

After building, run `npm run preview` and open the local preview in Chrome. Use Chrome's install icon in the address bar or **Menu → Install Madame Poulet Kiosk**. PWA installation is designed for localhost and HTTPS. It has not yet been manually verified on a device/browser in this project; use Chrome DevTools' Application panel to inspect the manifest and service worker before claiming installation success. The shell/static assets are precached, food images use runtime caching, and the recipe endpoint uses network-first caching.

## Deploy to Vercel

1. Push the repository to your GitHub account.
2. In Vercel, import the repository and select the `madame-poulet-kiosk` subdirectory as the project root.
3. Set the build command to `npm run build` and output directory to `dist` (install command: `npm install`).
4. Deploy. `vercel.json` rewrites SPA paths to `index.html`, so refreshing routes such as `/cart` works.
5. Add the actual HTTPS deployment URL here only after verifying it.

**Live deployment:** Not deployed yet.

## Screenshots

No application screenshot has been captured yet. Add a real screenshot here after running the app in Chrome at the requested 390px mobile viewport.

## Sources and AI assistance

- Recipe API: [DummyJSON Recipes](https://dummyjson.com/docs/recipes)
- Food photography: [Unsplash](https://unsplash.com/) image URLs embedded in the sample app. Network access is required until cached.
- Project structure and implementation were developed with AI assistance (GitHub Copilot); the student should review, understand, test and disclose AI-assisted work according to course requirements.

## Suggested Git commit stages

These are suggestions only; no commit history is claimed or created here.

1. `feat: replace pizza concept with chicken restaurant sample menu`
2. `feat: add routed kiosk flows and persistent local checkout`
3. `feat: integrate DummyJSON recipes and offline feedback`
4. `feat: configure PWA assets and Vercel SPA routing`
5. `docs: document setup, testing, sources and deployment`

## Project layout

```text
src/
  components/   Reusable navigation, food cards and API feedback states
  data/         Demonstration restaurant menu
  App.jsx       Theme, routing, state and page flows
  App.css       Responsive kiosk layout
  main.jsx      React entry and service-worker registration
public/         PWA manifest assets, icon and food illustrations
scripts/        Original PNG icon generator
vite.config.js  Vite and PWA configuration
vercel.json     Client-side route fallback
```
