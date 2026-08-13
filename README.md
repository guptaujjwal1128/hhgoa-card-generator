# HH Goa 2026 Card Generator

> ## [Open the live site →](https://hhgoa-card-generator-alpha.vercel.app/)

A mobile-first tool that turns a photo into a branded HH Goa 2026 PFP or Builder ID, ready to download and share on X.

## Features

- Three HH Goa themes: green, pink, and yellow.
- PFP frames with `1200 × 1200` PNG output.
- Builder IDs in landscape (`1280 × 720`) and portrait (`720 × 1280`).
- Searchable custom roles and a five-item tech-stack selector.
- Short Builder titles generated with Gemini.
- Precise photo position and zoom controls.
- JPG, PNG, WebP, AVIF, HEIC, and HEIF uploads up to 15 MB.
- High-quality browser preview and full-resolution download.
- Share on X with a prepared caption and `#FrameInGoa`.
- Public share pages with X/Twitter and Open Graph image previews.
- No login or signup required.

## How it works

1. Upload a photo.
2. Choose a PFP frame or create a Builder ID.
3. Adjust the photo and details.
4. Download the PNG or publish a share link for X.

The original photo stays in the browser. A compressed JPEG of the completed design is uploaded to Google Cloud Storage only when **Share on X** is selected.

## Tech stack

- Next.js 16.3, React 19, and TypeScript.
- Canvas 2D for previews and image exports.
- Gemini 3.1 Flash-Lite for Builder titles.
- Google Cloud Storage for public share images.
- `heic-to`, Zod, Vitest, ESLint, and Prettier.

## Project structure

```text
src/app                         Pages and API routes
src/features/card-generator     UI, state, domain logic, and adapters
src/utils                       Types, text, constants, and theme tokens
src/assets/cards                PFP and Builder artwork
```

The code uses feature-based modules, keeps rendering logic separate from UI components, and shares one Canvas renderer between preview and export.

## Local setup

Requires Node.js 20.19 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Preview and download work without external credentials.

## Environment variables

| Variable                    | Used for                                                |
| --------------------------- | ------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`       | Production origin used in share URLs.                   |
| `GEMINI_API_KEY`            | Builder-title generation.                               |
| `GOOGLE_CLOUD_PROJECT`      | GCP project containing the bucket.                      |
| `GCP_CARD_BUCKET`           | Bucket used for generated share images.                 |
| `GCP_CARD_PUBLIC_BASE_URL`  | Public bucket URL.                                      |
| `GOOGLE_CLOUD_CLIENT_EMAIL` | Service-account email for uploads.                      |
| `GOOGLE_CLOUD_PRIVATE_KEY`  | Service-account private key; preserve `\n` line breaks. |

The service account needs `roles/storage.objectCreator`. Grant `roles/storage.objectViewer` to `allUsers` so social crawlers can load previews. Never expose Gemini or GCP credentials through a `NEXT_PUBLIC_*` variable.

## Commands

```bash
npm run dev           # development server
npm run check         # lint, tests, and production build
npm run test          # unit and API tests
npm run build         # production webpack build
npm start             # serve the production build
```

## Documentation

- [Visual theme](./THEME.md)
- [Agents Guidance](./AGENTS.md)
- [License](./license.txt)
