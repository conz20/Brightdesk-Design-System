# Brightdesk Design System — third-party notices

## normalize.css v8.0.1

- Upstream project: https://github.com/necolas/normalize.css
- Upstream version: 8.0.1
- Source included by ArtCraft: `frontend/apps/artcraft/app/src/styles/normalize.css` at ArtCraft tag `artcraft-v0.41.1`.
- Brightdesk file: `css/normalize.css`.
- Original copyright: Copyright © Nicolas Gallagher and Jonathan Neal.
- Licence: MIT. The complete original licence text is in `licenses/normalize.css-MIT.txt`.
- The source file's original version/license header is retained. The file is not branded as ArtCraft or Brightdesk artwork.

This is a standalone browser baseline only. It is not automatically loaded by the Brightdesk Design System and does not change any product's reset behaviour until a product explicitly imports it. Review product form styles, focus states, reduced-motion settings and platform coverage before use.

## three-dots v0.3.2

- Upstream project: https://github.com/nzbin/three-dots
- Upstream revision: tag `v0.3.2`.
- Source location bundled by ArtCraft v0.41.1: `frontend/apps/artcraft/app/src/styles/base.css` (the `.dot-typing` and `.dot-bricks` rules and keyframes).
- Brightdesk adaptation: `css/three-dots.css`; the CSS classes are prefixed with `bd-`, use `currentColor`, and include a static reduced-motion fallback.
- Original copyright: Copyright (c) 2018 Zongbin.
- Licence: MIT. The complete original licence text is in `licenses/three-dots-MIT.txt`.
- Only the two generic loading indicators were selected. Product colours, theme tokens, logos and all other ArtCraft styles were excluded.

The stylesheet is optional and is not globally imported. The visible status text remains the accessible source of meaning; the dots should be marked decorative with `aria-hidden="true"`.


## Optional document-formatting colour swatches

- Source snapshot: `storytold/artcraft`, tag `artcraft-v0.41.1`, immutable commit `07ebde1454d4bc99f0d9add90618fb4d871f6b1d`.
- Source file: `frontend/libs/components/video-editor/src/lib/data/colors/solid.ts` (blob `8a946df4d9d3def774fd5835f6582bc54b495cd2`).
- Brightdesk adaptation: `css/formatting-palette.css` and `docs/FORMATTING_COLOR_PALETTE.md`.
- Original copyright: Copyright (c) 2026 ArtCraft Team and the ArtCraft contributors.
- Licence: MIT. The complete source licence is retained in `licenses/artcraft-solid-colors-MIT.txt`.

Only the 242 solid swatch values are carried into a neutral Brightdesk formatting namespace. The stylesheet is opt-in and does not replace Brightdesk workspace tokens, product accents, theme styling or any branded artwork.
