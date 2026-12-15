# Brightdesk Design System

> **Portfolio contract:** This repository follows the [Brightdesk Portfolio Charter](https://github.com/conz20/Brightdesk-suite/blob/main/docs/architecture/BRIGHTDESK_PORTFOLIO_CHARTER.md) alongside its repository-specific requirements.


The canonical visual foundation for the ten Brightdesk Office Suite products.

## Implemented foundations

- `css/tokens.css` defines shared workspace colours, typography, spacing, borders, focus and elevation tokens.
- `css/product-window.css` defines the focused product-window shell used by individual product editions.
- Product-specific accent colours remain owned by each product. The shared shell reads the existing `--bd-accent` token rather than forcing one colour across the portfolio.

## Shared motion foundation

- `css/motion.css` provides opt-in motion primitives for surfaces, interactive controls, overlays, progress feedback and loading indicators.
- `css/tokens.css` defines the common duration and easing scale. Product-window navigation uses the same timing tokens.
- Reduced-motion preferences disable shared transitions and the spinner animation without hiding status or progress information.
- `docs/MOTION_FOUNDATION.md` defines the CSS load order, usage rules and accessibility requirements.

The shared stylesheet is copied into each product's packaged source tree. It is not loaded from a network service at runtime. Consumer repositories must be updated and verified separately.

## Local background-work presentation

The shared UI guidance for queued, running, progress, success, failure, cancellation and interrupted states is in [LOCAL_WORK_PROGRESS_PRESENTATION.md](docs/LOCAL_WORK_PROGRESS_PRESENTATION.md). It reuses this repository's existing motion tokens and reduced-motion rules; job execution, persistence and recovery remain with Common-Libs and the consuming product. See the [portfolio hand-off map](https://github.com/conz20/Brightdesk-suite/blob/main/docs/architecture/REPOSITORY_HANDOFF_MAP.md).

## Product-window behaviour

Each individual product edition receives its product identity from its existing launch argument. In that mode, the window:

- opens directly into the selected product workspace;
- replaces Suite product-management navigation with the product's own labelled navigation rail and removes the generic welcome banner;
- keeps the product name, product icon, local-save state and relevant file actions visible;
- gives the product workspace the remaining window area;
- adapts navigation between a 232 px expanded rail (1008 px and wider) and a 76 px compact icon rail (641–1007 px) within desktop product windows;
- supports Windows, macOS and Linux desktop windows only; no mobile application, mobile edition, mobile build target or mobile navigation mode is part of Brightdesk;
- keeps domain-specific navigation inside the product workspace where that feature exists.

The Suite itself does not receive the product-window class. Its Home, Apps, Files and product-switching experience therefore remains separate.


## Navigation reference

![Brightdesk navigation states](assets/navigation-states.svg)

The Suite uses a fixed 192 px labelled rail with no expand/collapse control. Individual product windows use the adaptive states above. The reference SVG is original Brightdesk design artwork, not a screenshot from a running desktop build.

## Product workspace orientation

| Product | Primary workspace orientation |
| --- | --- |
| Pages | Document page centred in an editing canvas, with document controls and ribbon above |
| Sheets | Formula controls above a full-width spreadsheet grid |
| Decks | Slide navigation on the left, presentation canvas in the centre, slide controls below |
| Notes | Focused note editor with its own formatting controls |
| Database | Table navigation beside the selected table and its records |
| Forms | Form builder and response views with question controls |
| Lists | List navigation beside the selected records table |
| Planner | Planning buckets and task cards arranged as a board |
| To Do | Task views on the left, searchable task list in the main area |
| Workspace | Project navigation and editable project content in a clear content workspace |

These are layout rules, not claims that every planned feature is implemented. Each product README must distinguish working functionality from design artwork and future scope.

## Integration model

The CSS in this repository is the canonical source. Product repositories keep a local copy inside their packaged source tree so the applications remain local-first and do not need a network connection or a runtime dependency on this repository. Changes to the canonical files must be mirrored and verified in each product repository.

## Brand and accessibility rules

Brightdesk uses original product names, icons, colour relationships, layouts and artwork. Familiar productivity conventions are welcome, but do not copy another vendor's logos, proprietary assets, source code or distinctive screen composition. Keep controls keyboard accessible, use visible focus states, respect reduced-motion settings, preserve readable contrast and prevent horizontal overflow at smaller widths.

## Current status

The canonical tokens and product-window shell are now defined in this repository. Consumer integration is reviewed in the individual product repositories; this repository alone does not prove that all ten products have adopted the system.


## Optional formatting colour palette

- `css/formatting-palette.css` provides 242 neutral, locally bundled swatches for document text, fills, borders, highlights and charts.
- It is optional and is not imported by `tokens.css`; workspace colours and product-specific `--bd-accent` values remain unchanged.
- Family names, ordering, product-use boundaries and accessibility responsibilities are documented in [FORMATTING_COLOR_PALETTE.md](docs/FORMATTING_COLOR_PALETTE.md).
- The complete upstream MIT licence and source attribution are retained in `licenses/artcraft-solid-colors-MIT.txt` and `THIRD_PARTY_NOTICES.md`.

## Typography controls

The shared local typography picker is implemented in `components/font-picker.js` and `css/font-picker.css`:

- It consumes the combined local collection from Brightdesk-Type-Preview: approved Brightdesk-Fonts families plus fonts actually installed on the operating system. It does not enumerate fonts itself, read or install files, make network requests, or bundle font binaries.
- It preserves exact operating-system family and face names, and coalesces repeated family records without discarding distinct installed faces.
- It preserves primary category and collection tags from the canonical catalogue, adds a searchable family field and a collection filter (for example Sans Serif, Serif, Display, Handwriting, Monospace, Variable Fonts and International and Script-specific), and leaves unknown categories explicit rather than guessing from filenames.
- It exposes the installed faces for the selected family and creates accessible range controls for declared variable-font axes. The weight axis is represented by the weight input and included in the returned axis settings.
- It provides point size, weight, italic, editable specimen text and a live local preview.
- Catalogue-only families remain visible in the same alphabetical list with a `Download required` state; controls stay disabled until the host confirms local installation. A user-triggered `onDownload` callback delegates to the host's Brightdesk-controlled update flow. The picker never downloads or installs files itself.
- The same searchable catalogue remains browsable in both `offline` and `online` connection modes. Offline mode retains local catalogue search, collection filters and previews; online mode can refresh signed catalogue metadata through the host's `onRefresh` callback and enable approved downloads.
- Non-redistributable entries can use `availability: "publisher-source-required"` with a publisher name and curated source ID. The optional `onOpenSource` callback receives only the family name, publisher name and source ID—never a URL. The host resolves that ID through its approved official-publisher allow-list. This is an external publisher handoff, not a Brightdesk download.
- The host must verify the signed package manifest, licence/redistribution permissions, version and SHA-256 file hashes before updating its trusted local font store.
- `docs/TYPOGRAPHY_CONTROLS.md` documents the integration API and privacy/accessibility boundary; `tests/font-picker.test.js` covers the component without third-party dependencies. The metadata hand-off is merged to `main` in [Brightdesk-Type-Preview PR #5](https://github.com/conz20/Brightdesk-Type-Preview/pull/5) and [Brightdesk-Fonts PR #17](https://github.com/conz20/Brightdesk-Fonts/pull/17).

Load `css/tokens.css` before `css/font-picker.css`, and call `createFontPicker({ document, collection, onChange, onDownload })` with the normalized collection returned by Type Preview. Pages, Sheets and Decks currently have product-owned font controls; Notes has a product-owned selector proposed in an open PR. A repository search found no product imports of the shared `createFontPicker` yet. Its adoption, real Electron rendering with the shared component, assistive-technology checks, complex-script shaping and native verification on Windows/macOS/Linux remain separate gates.

The base shared picker is in `feature/font-picker-system-discovery-2026-11-09`. Installed-face and variable-axis controls are developed in `feature/font-picker-face-and-axis-controls-2026-11-09`. Focused behavioural checks passed in the authoring environment; the new branch still requires the repository's Node.js 26.14.0 `npm run verify` check before it is test-gated.


## GitHub Packages distribution

The reusable design-system JavaScript and CSS sources are prepared as the scoped npm package `@conz20/brightdesk-design-system` on GitHub Packages. The package exposes the font picker at `@conz20/brightdesk-design-system/font-picker` and shared styles through the `./styles/*` export path.

Publishing is release-gated. Pull requests and ordinary pushes run quality checks only. An explicitly published GitHub Release with a `v*` tag triggers `.github/workflows/publish-github-package.yml`, which reruns the Node.js 26.14.0 verification suite before publishing with the repository-scoped `GITHUB_TOKEN`. No personal access token or external registry credential is stored.

The GitHub package is an additional developer/CI distribution route, but no GitHub Package release has been published and no product dependency is pinned to it. Product font CSS and font files are currently checked into the individual app repositories for offline installation. The shared picker source has not yet been vendored/imported into a product. This setup does not publish the package or create the Brightdesk 0.1.0 product release.


## Placeholder components

- `components/placeholder.js` provides a framework-neutral, accessible placeholder for image, document, spreadsheet, presentation, avatar, video, audio and generic-file previews.
- `css/placeholder.css` provides compact, regular and large layouts using shared Brightdesk design tokens.
- The component resolves artwork from local package-relative SVG files. It does not call a remote image service or require network access.
- `docs/PLACEHOLDER_COMPONENTS.md` documents usage, accessibility and offline packaging.
- `tests/placeholder.test.mjs` covers supported types, local asset paths, accessible names, decorative behavior, safe text insertion and invalid options.
- Artwork source paths and Git blob IDs are recorded in `assets/PLACEHOLDER-ASSETS.md`. Brightdesk-Assets remains the canonical source. The eight SVGs are approved for local bundling across Brightdesk Suite and all ten products; the approval and provenance are recorded in its asset manifest and rights register.

Load `css/tokens.css` before `css/placeholder.css`, then import `createPlaceholder` from `@conz20/brightdesk-design-system/placeholder`. Keep the module and `assets/placeholders/` directory together in the packaged application.


## Development runtime

The Brightdesk Design System build and quality checks use **Node.js 26.14.0 LTS**, pinned consistently in the manifest, lockfile and GitHub Actions.

## Shared Email presentation components

The first shared Email composer and batch-review presentation components are developed in `components/email.js` with token-based styles in `css/email.css`.

- `createEmailComposer()` provides sender selection, To/Cc/Bcc fields and chips, subject/body, optional signature selection, attachment metadata, validation/status announcements, review preview and a separate explicit Send confirmation.
- `createEmailBatchReview()` provides a per-message preview, sender/recipient summary, bounded batch confirmation, progress, per-message outcomes and pause/resume/cancel-unsent callbacks.
- Provider capability limits are reflected in the UI. Existing Cc/Bcc recipients are not silently hidden if the selected sender cannot support them; preview is blocked until unsupported entries are removed.
- The component consumes safe sender/attachment display metadata and host callbacks only. It does not authenticate, store credentials, read files, make network requests or deliver email.
- Provider validation and confirmation binding belong to the trusted product process and the shared Common-Libs contract. Actual provider delivery belongs to the separately reviewed Brightdesk-Engine runtime proposal.
- Use `@conz20/brightdesk-design-system/email` and load `css/tokens.css` before `css/email.css`. Desktop products must vendor the exact reviewed source commit locally; do not load the package from a registry at runtime.

See `docs/EMAIL_COMPONENTS.md` for the API, integration example, security boundary and acceptance requirements, and `tests/email.test.mjs` for component behavior coverage.

This work remains a draft source implementation only. Component/test source snapshot `e8c0405c14aafb668829c3de1de28bc4b4a89dc0` passed GitHub-hosted verification on Node.js 26.14.0: 50 tests passed, 0 failed, 0 skipped. Subsequent changes to the README and Email component guide are documentation-only. This does not prove a live provider connection or actual email delivery. Real Electron visual review, keyboard/screen-reader acceptance and packaged Windows/macOS/Linux consumer integration are still required.
## Optional cross-browser baseline

- `css/normalize.css` contains the unbranded normalize.css v8.0.1 browser baseline copied from the ArtCraft v0.41.1 source snapshot.
- It is an optional, explicit stylesheet. It is **not** loaded automatically by `tokens.css`, `motion.css` or any Brightdesk product.
- Products should inspect their own reset and form-control styles before opting in; this older baseline includes legacy browser rules and is not a replacement for product-specific accessibility or layout testing.
- The original normalize.css MIT licence and Nicolas Gallagher / Jonathan Neal copyright are retained in [licenses/normalize.css-MIT.txt](licenses/normalize.css-MIT.txt) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).


## Shared form and interaction controls

components/form-controls.js provides framework-neutral Brightdesk controls for buttons, checkboxes, switches, labelled inputs, selects, keyboard-accessible tabs, tooltips, status messages, loading/progress feedback and local file-drop zones. It uses native DOM controls, existing Brightdesk tokens and no React/Tailwind runtime. Load css/tokens.css before css/form-controls.css; usage and safety are documented in docs/FORM_CONTROLS.md and covered by tests/form-controls.test.mjs.

The file picker's accept list is a user-interface hint only. Product code must perform its own local signature, size and format validation before reading or importing files.


## Optional loading indicators

- `css/three-dots.css` provides the optional, Brightdesk-prefixed typing and bricks dot animations.
- [Loading-dot usage and accessibility](docs/LOADING_DOT_INDICATORS.md) covers the visible status text, decorative markup and reduced-motion fallback.
- The stylesheet inherits `currentColor`, is not loaded globally and requires no JavaScript or network access. Its original MIT attribution and licence are retained in `THIRD_PARTY_NOTICES.md` and `licenses/three-dots-MIT.txt`.

## Project #4 activity notifications

This repository's GitHub Actions workflow sends minimal activity notifications to the Brightdesk Project #4 monitor in `Brightdesk-Assets`. It covers approved repository events, including issues, pull requests, reviews, checks, releases and completed workflows. The sender runs on GitHub-hosted runners with read-only `GITHUB_TOKEN` permissions and uses the separate `BRIGHTDESK_PROJECT4_DISPATCH_TOKEN` secret only to notify `Brightdesk-Assets`. Payloads contain the approved repository name and activity category, not issue or pull-request text, commit messages, file paths, check output, artifacts or customer content.

This is maintainer-only automation, not a customer-facing feature or runtime dependency. Delivery remains inactive until the owner configures the dispatch secret and verifies an end-to-end event.
