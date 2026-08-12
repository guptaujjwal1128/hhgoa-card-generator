# HH Goa 2026 Card Generator

A mobile-first web tool for turning a photo into a branded HH Goa 2026 PFP frame or Builder ID. Graphics are rendered locally in the browser, downloadable as full-resolution PNGs, and publishable through share pages with X/Twitter and Open Graph image previews.

## Features

### PFP Frame

- Green, pink, and yellow HH Goa frame artwork.
- Square `1200 × 1200` output.
- Automatic cover crop with precise X, Y, and zoom controls.

### Builder ID

- Green, pink, and yellow card artwork.
- Landscape `1280 × 720` and portrait `720 × 1280` outputs.
- Random Builder ID generated once when Builder mode is first selected and retained while editing.
- Required name and searchable/custom role fields, each limited to 25 characters.
- Searchable multi-select tech stack with custom entries and a five-item limit.
- Automatic Gemini-generated Builder title with manual regeneration.

### Shared experience

- JPG, PNG, WebP, AVIF, HEIC, and HEIF uploads up to 15 MB.
- Large images normalized to a maximum 4096 px working dimension.
- High-quality live Canvas preview using the same renderer as export.
- Full-resolution PNG download.
- Share on X with a prepared caption, public share URL, and `#FrameInGoa`.
- Public JPEGs stored in Google Cloud Storage.
- Share pages with `og:image`, `twitter:image`, exact card dimensions, a visible card, and download link.
- Responsive desktop and mobile layouts.
- No Team Frame, account system, or advanced free-form editor.

## Architecture

The project uses a feature-based structure with a functional core and small adapters:

```text
Upload + fields
      ↓
useCardGenerator
      ├── image decoder and crop calculations
      ├── Gemini title API
      └── Canvas renderer
              ├── live preview
              ├── PNG download
              └── compressed JPEG
                         ↓
                  POST /api/cards
                         ↓
              Google Cloud Storage
                         ↓
              /share/[id] → X / OG preview
```

- `src/app` — pages and server-side API routes.
- `src/features/card-generator` — UI, orchestration hook, pure domain functions, and external adapters.
- `src/utils` — shared types, text, constants, theme tokens, validation, and template coordinates.
- `src/assets/cards` — supplied PFP and Builder artwork.

The original photo stays in the browser. Only the completed, compressed share JPEG is uploaded when the user selects **Share on X**.

## Technology

- Next.js 16.3 App Router, React 19, and strict TypeScript.
- Canvas 2D for preview and image export.
- Gemini 3.1 Flash-Lite with minimal thinking and a 32-token output cap.
- `heic-to` for iPhone HEIC/HEIF conversion.
- Zod for form and API validation.
- Google Cloud Storage for generated share images.
- Vitest, ESLint, and Prettier for verification.

## Local setup

Requires Node.js 20.19 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Preview and PNG download work without external credentials. Gemini credentials are required for generated titles, and GCP credentials are required for public sharing.

### Environment variables

| Variable                    | Purpose                                                                          |
| --------------------------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`       | Public deployment origin used in generated share URLs, without a trailing slash. |
| `GEMINI_API_KEY`            | Server-only key for Builder title generation.                                    |
| `GOOGLE_CLOUD_PROJECT`      | GCP project containing the card bucket.                                          |
| `GCP_CARD_BUCKET`           | Bucket name used for generated JPEGs.                                            |
| `GCP_CARD_PUBLIC_BASE_URL`  | Public bucket base URL, normally `https://storage.googleapis.com/<bucket>`.      |
| `GOOGLE_CLOUD_CLIENT_EMAIL` | Service-account email used by the server to upload cards.                        |
| `GOOGLE_CLOUD_PRIVATE_KEY`  | Service-account private key; preserve embedded `\n` line breaks.                 |

The bucket must grant `roles/storage.objectViewer` to `allUsers` so social crawlers can fetch the generated images. Use a dedicated bucket containing only generated share cards, and configure an object lifecycle rule if cards should expire.

Never expose the Gemini key or GCP service-account credentials through `NEXT_PUBLIC_*` variables.

## Commands

```bash
npm run dev           # start development
npm run format        # format files
npm run format:check  # verify formatting
npm run lint          # run ESLint
npm run test          # run unit and API tests
npm run build         # create the production webpack build
npm run check         # lint, test, and build
npm start             # serve a completed production build
```

The project explicitly builds with webpack because the current Turbopack release incorrectly reports the large client hook as an unresolved module during production builds.

## Project references

- [THEME.md](./THEME.md) — concise visual system and source-of-truth location.
- [plan.md](./plan.md) — implementation architecture and decisions.
- [AGENTS.md](./AGENTS.md) — repository-specific coding-agent rules.
- [license.txt](./license.txt) — project license.
