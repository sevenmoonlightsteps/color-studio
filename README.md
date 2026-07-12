# Color Studio

A self-contained, client-side color tools web app. No backend, no tracking.

**Live demo:** [aurealis.ca/demos/color-palette](https://aurealis.ca/demos/color-palette)

## Features

- **Color Picker & Converter** -- live two-way conversion between HEX, RGB, HSL, and OKLCH. Copy any format to clipboard.
- **Palette Generator** -- complementary, analogous, triadic, shades, and tints schemes from any base color.
- **WCAG Contrast Checker** -- foreground/background contrast ratio with AA/AAA pass/fail badges for normal and large text. Live preview.
- **Image Palette Extraction** -- drag-and-drop an image; median-cut algorithm extracts 6 dominant colors via canvas pixel sampling.
- **Export** -- CSS custom properties, JSON, or Tailwind config snippet. Copy or download.

## Color Library Choice

Uses [colord](https://github.com/omgovich/colord) v2.9.3 for HEX/RGB/HSL parsing and serialisation.
colord is well-tested, edge-case-correct (hue wrapping, clamping), and small (1.7 kB gzipped).

OKLCH conversion is hand-rolled from the CSS Color 4 spec (sRGB -> linear -> XYZ-D65 -> Oklab -> OKLCH),
because colord v2.9.3 ships no oklch plugin. The math is 30 lines in `src/lib/color.ts` and is fully auditable.

WCAG relative luminance and contrast ratio are hand-rolled (two spec formulas; no library needed).

## Stack

- Vite 8 + React 19 + TypeScript 6
- Tailwind CSS 4 (via `@tailwindcss/vite`)
- colord 2.9.3 for HEX/RGB/HSL
- Vitest 4 for unit tests

## Development

```bash
npm install
npm run dev        # dev server at localhost:5173
npm test           # run unit tests (vitest)
npm run build      # production build to dist/
```

## Deploy to Cloudflare Pages

The `wrangler.toml` points the build output at `dist/`. In the Cloudflare Pages dashboard:

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: 20 or later

Or deploy via Wrangler CLI:

```bash
npx wrangler pages deploy dist --project-name color-studio
```

The `public/_redirects` file handles SPA routing (all paths -> `index.html`).

## Project Structure

```
src/
  lib/
    color.ts       -- all color math (parsing, OKLCH, WCAG, schemes, median-cut, export)
    color.test.ts  -- 25 unit tests
  hooks/
    useColorState.ts  -- shared color state hook
  components/
    ColorPicker.tsx   -- HEX/RGB/HSL/OKLCH converter
    PaletteGenerator.tsx  -- scheme generation
    ContrastChecker.tsx   -- WCAG checker
    ImagePalette.tsx      -- image extraction
    PaletteExport.tsx     -- CSS/JSON/Tailwind export
  App.tsx          -- tab shell
  main.tsx
  index.css        -- Tailwind base layer (dark theme)
```

## Tests

```
25 tests, 0 failures

- parseHex: valid/invalid, round-trip
- fromRgb/fromHsl/fromOklch: white, black, round-trip, hue wrapping
- relativeLuminance: white=1, black=0
- contrastRatio: black/white=21:1, white/white=1:1, symmetric, known pair
- wcagCheck: all-pass (black/white), all-fail (low contrast)
- generateScheme: all 5 scheme types, color counts, hue relationships
- export helpers: CSS, JSON, Tailwind output structure
```

---

Built by [Gabriel Geronimo](https://github.com/sevenmoonlightsteps) - senior full-stack & applied-AI developer. More tools and live demos at [aurealis.ca](https://aurealis.ca).
