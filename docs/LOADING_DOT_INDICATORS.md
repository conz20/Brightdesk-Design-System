# Optional loading-dot indicators

Brightdesk Design System includes two optional, single-element loading indicators adapted from the MIT-licensed `three-dots` v0.3.2 library:

- `.bd-dot-typing` animates three dots in sequence.
- `.bd-dot-bricks` animates a compact three-dot block pattern.

The stylesheet is standalone at `css/three-dots.css`. It does not require JavaScript, a component framework, a network request or a font asset. The class names are Brightdesk-prefixed to avoid collisions, and the indicators inherit `currentColor` so products can use their own approved text/status colour.

## Example

```html
<div role="status" aria-live="polite">
  <span>Saving locally…</span>
  <span class="bd-dot-typing" aria-hidden="true"></span>
</div>
```

Use visible status text for the actual meaning. The decorative dot element should be hidden from assistive technology with `aria-hidden="true"`; the animation itself is not an accessible status message.

## Reduced motion

The stylesheet includes a `prefers-reduced-motion: reduce` rule. It stops both animations and leaves a static three-dot indicator. Do not remove this rule or use animation as the only way to communicate progress, success or failure.

## Source and licence

The two patterns are present in ArtCraft v0.41.1's shared stylesheet and originate from [three-dots v0.3.2](https://github.com/nzbin/three-dots/tree/v0.3.2). Brightdesk keeps the original copyright and complete MIT licence at `licenses/three-dots-MIT.txt`; the source and licence are also listed in `THIRD_PARTY_NOTICES.md`.

Only these two generic loading patterns are included. ArtCraft theme colours, fonts, product naming, wordmark, service icons and unrelated styles are not part of this stylesheet.

## Loading order

Load `css/tokens.css` first if the surrounding status container uses Brightdesk tokens, then load `css/three-dots.css`. The stylesheet is optional and is not injected globally; a product should import it only where an inline animated status adds useful information.
