# Placeholder components

The shared placeholder component provides a small, framework-neutral fallback for unavailable or empty image, document, spreadsheet, presentation, avatar, video, audio and generic-file previews.

## Ownership and files

- Brightdesk-Assets owns the canonical original SVG artwork and its provenance record.
- Brightdesk-Design-System owns the reusable JavaScript component and CSS.
- The eight SVGs in this package are local, byte-for-byte copies of the corresponding Brightdesk-Assets source files. Their source blob IDs are recorded in assets/PLACEHOLDER-ASSETS.md.
- The artwork remains a candidate collection until Brightdesk-Assets completes its rights review and adds approved entries to its asset manifest. Do not ship these candidates in customer installers yet.

## Setup

Load CSS in this order:

1. css/tokens.css
2. css/placeholder.css

Import the component from the package subpath:

    import { createPlaceholder } from '@conz20/brightdesk-design-system/placeholder';

The module and the assets/placeholders directory must keep their relative paths together in the packaged application. The artwork path is resolved relative to the module file, so no CDN, HTTP request, API, storage service or remote runtime is used.

## Examples

Decorative image preview:

    const placeholder = createPlaceholder({ document });
    imageSlot.replaceChildren(placeholder);

A labelled document preview:

    const placeholder = createPlaceholder({
      document,
      kind: 'document',
      title: 'Document preview',
      description: 'No preview is available yet.'
    });

The labelled example exposes an accessible image role and name. The title and description are inserted as text, never parsed as HTML.

## API

createPlaceholder(options) returns a DOM element.

| Option | Default | Description |
| --- | --- | --- |
| document | required | DOM document with createElement(). |
| kind | image | One of image, document, spreadsheet, presentation, avatar, video, audio or file. |
| size | regular | compact, regular or large. |
| title | empty | Optional visible caption title. |
| description | empty | Optional visible caption detail. |
| ariaLabel | derived | Explicit accessible name for a non-decorative placeholder. |
| decorative | inferred | Defaults to true when no accessible name is supplied; otherwise false. |
| className | empty | Optional space-separated CSS class names. |

A non-decorative placeholder must have an accessible name. Decorative art is hidden from assistive technology, and its internal image always has an empty alt attribute to prevent duplicate announcements. Unsupported kinds, sizes, malformed class names and missing DOM documents throw a TypeError.

## Accessibility and visual rules

- Supply meaningful accessible names when the placeholder communicates information.
- Keep decorative placeholders hidden from assistive technology.
- Keep informative labels in product UI, not embedded in the SVG artwork.
- Preserve visible focus and contrast on the surrounding interactive control.
- Respect reduced-motion and forced-colour preferences.
- Do not use placeholder art as evidence of a working feature or a real product screenshot.

## Offline and release boundary

The component uses only local SVG files. It does not download images, call AI providers, upload customer content, use telemetry, or rely on Brightdesk-Services. The eight bundled placeholder SVGs are approved for local distribution in Brightdesk Suite and all ten products; their provenance, SHA-256 values, rights evidence and bundling approval are recorded in Brightdesk-Assets `assets/manifest.json` and `docs/rights/placeholder-artwork-rights.md`.


## Classic-script integration for Electron product windows

For existing renderer pages that use classic script tags, use the browser entry rather than changing the entire product to JavaScript modules:

    <link rel="stylesheet" href="vendor/brightdesk-design-system/css/tokens.css">
    <link rel="stylesheet" href="vendor/brightdesk-design-system/css/placeholder.css">
    <script src="vendor/brightdesk-design-system/components/placeholder.browser.js"></script>

Keep the `assets/placeholders/` folder beside the browser entry under the same local vendor directory. The script registers `window.BrightdeskPlaceholder` and exposes `createPlaceholder()`. Its image URLs are resolved relative to the local script file. It does not need a remote URL, network access, module-loader change or runtime service.

The ESM entry remains available at `@conz20/brightdesk-design-system/placeholder`; the classic browser entry is available at `@conz20/brightdesk-design-system/placeholder/browser`. Both provide the same placeholder kinds and accessible output contract.
