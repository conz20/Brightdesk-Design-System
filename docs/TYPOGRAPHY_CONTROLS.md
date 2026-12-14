# Brightdesk typography controls

**Catalogue hand-off (14 December 2026):** [Brightdesk-Fonts PR #17](https://github.com/conz20/Brightdesk-Fonts/pull/17) and [Brightdesk-Type-Preview PR #5](https://github.com/conz20/Brightdesk-Type-Preview/pull/5) are merged to their respective `main` branches. The catalogue contains eight seed families (six Google-origin and two ArtCraft-sourced) and matching inspected face metadata. The Type Preview adapter consumes the catalogue and details, and combines catalogue records with local system/bundled records. Their latest merge-head Actions checks did not provide a passing result: GitHub recorded runner ID 0 and zero steps for those checks. The merges are confirmed, but exact-head CI is not claimed as passing.

## Purpose

Brightdesk-Design-System owns the shared, framework-neutral typography control intended for adoption by the ten Brightdesk products. As of 14 December 2026, no product repository imports `createFontPicker`; Pages, Sheets and Decks currently use product-owned font selectors, and Notes has a selector proposed in an open PR. The component is a local UI layer; it does not enumerate the operating system, read font files, install fonts, or make network requests.

## Current font-discovery contract

The picker accepts normalized local collections from Brightdesk-Type-Preview's `discoverSystemFonts(adapter)` API or the approved Brightdesk-Fonts catalogue adapter:

- `source` must be `system`, `bundled`, `catalogue` or `combined`;
- `families` is an array of family records;
- each family has its exact OS-reported `familyName` and one or more `faces`;
- a catalogue family can carry its original source-approved `category` and `collections` metadata, which are preserved through normalization and merged without duplicating tags;
- each face carries `faceName`, `style`, numeric `weight`, `italic`, `oblique`, and optional variable `axes`.

The picker preserves exact original family and face names (including bundled names such as `Inter`), merges repeated family records case-insensitively without dropping distinct faces, and leaves Microsoft fonts such as Aptos and Segoe UI available whenever they are installed locally. Search and collection filters use the supplied family name, primary category and collection tags; they do not infer categories from filenames. The picker retains all faces for the selected family after filtering. It exposes the installed face list for the chosen family and creates range controls for the face's declared variable axes. It does not bundle or redistribute proprietary font binaries. The normalizer preserves exact family, face and PostScript names as supplied; it does not trim them. It accepts only the documented collection, family, face and axis properties, rejecting paths, checksums, download URLs and other unapproved metadata. Axis tags must be unique, ranges must be finite and ordered, and a declared `wght` default must match the face weight. Optional script and language lists preserve their exact values and reject blanks or duplicates.

### Font availability and optional downloads

Each catalogue family can include:
- `availability: "ready"` when the approved font files are already installed locally;
- `availability: "download-required"` when its package is listed but has not yet been downloaded;
- `packageId` and `version` for a `download-required` family. These are opaque Brightdesk package identifiers, never arbitrary URLs or filesystem paths.

### Online and offline browsing

The picker uses a saved catalogue collection in both modes. The host supplies `connectionMode: "online"` or `connectionMode: "offline"`; the safe default is offline. Search, collection filtering, family discovery and local previews remain available in both modes. Offline mode hides catalogue refresh and disables download and publisher-source actions without removing catalogue entries. Online mode exposes **Check for font updates** only when an `onRefresh` handler is connected; no disabled or misleading refresh action is shown when a product has not integrated a trusted catalogue-update handler. The handler must return a fresh normalized collection only after the host has completed its signed Brightdesk catalogue-update checks. The picker does not make network requests.

The host can change mode after an operating-system/network change with `picker.setConnectionMode("online" | "offline")`. This changes action availability, not the saved catalogue, selected family or locally installed faces. Products must detect connectivity in their trusted host layer and pass the current state; the browser component does not assume that a network is reachable merely because the operating system reports a connection.

### Official publisher source handoff

A family that Brightdesk is not permitted to redistribute can remain discoverable in the catalogue with:
- `availability: "publisher-source-required"`;
- `publisherName`, the publisher's display name;
- `publisherSourceId`, a lowercase, validated opaque ID resolved by the trusted product host;
- `faces: []` because the font is not installed locally and must not be previewed as if it were.

Such a family is visible with an **Official source** status. It is not selectable and no fallback preview is presented as the requested face. In online mode the **Open official source** action calls `onOpenSource({ familyName, publisherName, publisherSourceId })`. The component deliberately does not accept or forward an arbitrary URL. The host must resolve the source ID through a curated, reviewed publisher allow-list and open the official HTTPS page only after the user's explicit click. Offline mode keeps the entry searchable but disables that action. Brightdesk never proxies, caches, downloads or installs the publisher's files. After the user installs a system font outside Brightdesk, native local font discovery can expose its real faces.

The `catalogue` source defaults families to `download-required`; it must provide a safe `packageId` and `version`. The picker displays the family in the same alphabetical list with a **Download required** label. Until the local font package has been verified and installed, the face selector, typography controls and live preview stay disabled for that family. When combining catalogue records with installed system or bundled fonts, the locally installed records take precedence and only their installed faces are exposed as ready.

The picker delegates a user-triggered request through the optional `onDownload({ familyName, packageId, version })` callback. The host application must route this request through Brightdesk's controlled product-update channel. The picker never makes a network request, accepts a remote URL, or writes font files. The host must validate the signed package manifest, licence/redistribution records, SHA-256 hashes and version before installation. After successful local installation, the host returns a fresh `bundled`/`combined` collection to the callback, or calls `setCollection()` with that refreshed local collection. The picker then makes the installed faces available. Downloads are explicit; downloaded fonts remain usable offline. Always recommend downloading updates in advance for the fastest local use.

## API

```js
import { createFontPicker } from './components/font-picker.js';
import './css/tokens.css';
import './css/font-picker.css';

const systemFonts = await discoverSystemFonts(platformAdapter);

const picker = createFontPicker({
  document,
  collection: systemFonts,
  initialValue: {
    familyName: 'Aptos',
    faceName: 'Aptos',
    fontSizePt: 12,
    weight: 400,
    style: 'normal',
    axes: {},
    text: 'The quick brown fox jumps over the lazy dog.'
  },
  onChange(value) {
    // Apply the selected typography to the active product editor.
    // Keep document content local; do not send it to a service.
  },
  onDownload(request) {
    // Delegate to Brightdesk's signed, controlled font-update service.
    // Resolve with a fresh local collection only after verification and installation.
    return brightdeskFontUpdates.downloadAndInstall(request);
  }
});

container.append(picker.element);
```

The consumer obtains `platformAdapter` and `discoverSystemFonts` from Brightdesk-Type-Preview. The picker is not responsible for selecting or launching native helpers.

`createFontPicker()` returns:
- `element`: accessible DOM section containing font family, point size, weight, italic and specimen controls;
- `getValue()`: current `{ familyName, faceName, fontSizePt, weight, style, axes, text }` selection. Variable `wght` is represented by `weight` and included in `axes` when declared; other declared axes receive labelled sliders and are applied to the local preview;
- `setValue(value)`: update the selected control values and emit `onChange`;
- `getAvailability()`: report whether the selected family is `ready`, `download-required` or `none`;
- `setCollection(collection)`: replace catalogue/local font metadata while retaining the chosen family where possible. Newly installed families become usable only when the replacement collection confirms their local availability.

When the local collection is empty, the control shows “No installed fonts were found” and disables typography inputs rather than inventing a fallback font. A catalogue-only family remains visible but its face and editing controls stay disabled until its verified font package is installed locally.

## Accessibility and privacy

Family and installed-face selectors, point size, weight, italic and each available variable-axis slider have programmatic labels, native keyboard behaviour and visible focus styles. The preview and availability status announce changes politely. The component does not include remote font search, telemetry, cloud caching, a hosted preview service, document upload, direct network access or font-file installation. System-font discovery must remain read-only. The host-controlled updater owns package download, signature/licence/hash verification and local installation.

## Verification

Run `npm run verify` with Node.js **26.14.0**. The test suite covers metadata normalization, preservation of Microsoft family names, duplicate family handling, invalid metadata rejection, CSS-family escaping, accessible labels, installed-face selection, variable-axis updates, preserving/clamping selections after a local catalogue refresh, catalogue-only font availability, download gating, Brightdesk update callback handling, local-ready precedence, live preview updates and the empty state.

The component remains a shared foundation; a repository-wide search on 14 December 2026 found no product imports of `createFontPicker` in the ten customer application repositories. Pages, Sheets and Decks currently have product-owned font controls; Notes has a proposed product-owned control in PR #38. The Design System package is not yet published to GitHub Packages and no product dependency is pinned to it. Product integrations, OS-native helper packaging, real desktop rendering, assistive-technology checks, international-script shaping and full Windows/macOS/Linux verification remain separate acceptance gates.
