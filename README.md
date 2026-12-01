# Bebinator

> Credits: this project is based on the original work by [**Little Things PH**](https://www.facebook.com/littlethingsph). All credit goes to the original owner.

A layered avatar maker. Pick a different outfit, face, hat and accessory for
each of the 20 character layers, recolor hair and clothing, then download the
result as a PNG.

Rebuilt from Create React App on **Vite 8** with **React 19** and **Tailwind CSS 4**.
The old `reactstrap`, `react-slick`, `merge-images` and Bootstrap dependencies
are gone: the UI is Tailwind utilities, the carousels are native scroll
containers, and image export uses the Canvas API.

## Requirements

- Node.js 20.19+ or 22.12+

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173).

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests once (Vitest + jsdom) |
| `npm run test:watch` | Run the tests in watch mode |

## How it works

- `src/doll-manifest.json` defines each layer's name, stacking order (`zIndex`)
  and number of variants.
- `public/assets/<layer>/<layer><n>.png` holds the artwork. All files are served
  from `public/`, untouched by the bundler.
- `src/lib/doll.js` builds asset URLs, generates random/cleared selections and
  flattens the chosen layers into a downloadable PNG using a `<canvas>`.
- `src/components/DollPreview.jsx` stacks the selected images on screen.
- `src/components/CategoryCarousel.jsx` renders a five-item paged selector for
  each layer (arrow buttons, scroll snapping and page dots).
- `src/styles.css` imports Tailwind and defines the project's colors in
  `@theme`; the plugin in `vite.config.js` compiles the utilities used in JSX.
- `src/lib/recolor.js` reads a layer into a canvas once, detects its main hue,
  and maps matching pixels onto a chosen hue while preserving shading and
  alpha. Results are cached and reused by both the preview and the PNG export.
  The files in `public/assets/` are never modified.
- Recolorable layers (hair, tops, dress, bottom, hat, cape, scarf) get a row of
  preset swatches, a custom color picker and a reset button in their header.

Buttons: **DOWNLOAD PNG** downloads `doll.png`, **CLEAR** resets to the base body and
restores original colors, and **RANDOM** picks a new combination and generates a
new random color for every recolorable layer.

Recoloring targets the main (red) hue of each layer: black outlines and white
highlights stay unchanged, and accent pixels in other hues keep their color.

## Deployment

Any static host works. Set a Vite `base` in `vite.config.js` if the app is served
from a subpath; asset URLs are derived from `import.meta.env.BASE_URL`.
