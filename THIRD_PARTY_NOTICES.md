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
