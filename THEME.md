# HH Goa Theme

The interface follows HH Goa's tropical, retro-poster visual language: editorial display type, technical mono copy, saturated flat colors, strong outlines, playful artwork, and compact offset shadows.

The runtime source of truth is [`src/utils/theme.ts`](./src/utils/theme.ts). Global CSS variables are derived from it in [`src/app/layout.tsx`](./src/app/layout.tsx); shared UI copy and layout constants live in their respective files under `src/utils`.

## Colors

| Token        | Value     | Primary use                               |
| ------------ | --------- | ----------------------------------------- |
| Green        | `#0B6839` | Page background, outlines, primary text   |
| Yellow       | `#FEE101` | Main accent, focus state, primary actions |
| Warm yellow  | `#F9DC01` | Supporting yellow variation               |
| Muted yellow | `#EDD723` | Secondary yellow detail                   |
| Pink         | `#FF0080` | Accent actions and highlights             |
| Cream        | `#FFFBE8` | Light panels and readable surfaces        |
| White        | `#FFFFFF` | Text on dark surfaces                     |
| Black        | `#000000` | Strong contrast and offset shadows        |
| Destructive  | `#DC2626` | Error states                              |

## Typography

- **Imbue:** uppercase editorial headings and display moments.
- **Victor Mono:** body text, labels, fields, counters, and controls.
- Use bold, high-contrast hierarchy; keep supporting copy compact and readable.

## Shape and depth

- Radius scale: `0`, `6px`, `8px`, `10px`, and full pill.
- Borders: solid `1–3px`, usually deep green.
- Shadows: minimal; use crisp offset shadows for poster-like cards and a yellow glow for primary CTAs.
- Controls and small actions may be rounded or pill-shaped; preview canvases remain visually raw with no decorative border or shadow.

## Layout and interaction

- Use a 4 px spacing foundation with generous section separation.
- Desktop uses controls beside a sticky preview; mobile stacks the complete flow.
- Use yellow focus rings with clear keyboard visibility.
- Keep hover and active motion brief and subtle.
- Preserve consistent sizing between searchable role and tech-stack controls.

## Card artwork

- Supplied PFP and Builder artwork lives under `src/assets/cards`.
- User content is rendered into defined photo and text slots from `src/utils/templates.ts`.
- Do not add UI decoration around the Canvas preview; it must accurately represent the downloadable image.
