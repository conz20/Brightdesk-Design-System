# Formatting colour palette

`css/formatting-palette.css` provides 242 optional colour swatches for product formatting controls. The palette is for user-selected text colour, shape fills, borders, highlights, charts and similar document content. It is **not** the Brightdesk workspace or brand colour system.

## Loading

Load the optional file only in a product or formatting surface that needs swatches:

```css
@import "@conz20/brightdesk-design-system/styles/formatting-palette.css";
```

The canonical `css/tokens.css` does not import this file. Importing the palette does not change any existing workspace or product accent token.

## Variables

The palette includes `--bd-format-color-white` and `--bd-format-color-black`, plus hue families:

`red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `fuchsia`, `pink`, `rose`, `slate`, `gray`, `zinc`, `neutral` and `stone`.

Each family uses light-to-dark two-digit positions, for example:

```css
color: var(--bd-format-color-blue-06);
background: var(--bd-format-color-amber-02);
border-color: var(--bd-format-color-slate-08);
```

The position numbers describe the source order within a family; they are not a claim that each family has a standard Tailwind shade number. Red and neutral contain ten entries; the other families contain eleven.

## Product rules

- Pages, Sheets and Decks may use these variables for document content and formatting controls.
- The owning product decides the visible swatch UI, current selection, accessibility labels, contrast checks and document serialization.
- Do not use these tokens to replace `--bd-ui-*` workspace tokens or any product's `--bd-accent`.
- The file is optional, local and contains no network imports, font files, logos or external image assets.

## Source and licence

The hue swatch values were adapted from the solid colour array in ArtCraft v0.41.1 at immutable source commit `07ebde1454d4bc99f0d9add90618fb4d871f6b1d`, file `frontend/libs/components/video-editor/src/lib/data/colors/solid.ts` (blob `8a946df4d9d3def774fd5835f6582bc54b495cd2`). The complete source MIT notice is retained at `licenses/artcraft-solid-colors-MIT.txt` and attribution is recorded in `THIRD_PARTY_NOTICES.md`.
