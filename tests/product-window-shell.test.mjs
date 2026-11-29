import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../css/product-window.css', import.meta.url), 'utf8');

test('product-only sidebar toggle stays hidden outside individual product windows', () => {
  const outsideIndex = css.indexOf('html:not(.is-product-window) .sidebar-toggle {');
  assert.ok(outsideIndex >= 0, 'outside product windows the toggle must be explicitly hidden');
  const outsideRule = css.slice(outsideIndex, css.indexOf('}', outsideIndex));
  assert.match(outsideRule, /display:\s*none\s*!important/i);
  const productIndex = css.indexOf('html.is-product-window .sidebar-toggle {');
  assert.ok(productIndex >= 0, 'individual product windows must have a visible toggle rule');
  const productRule = css.slice(productIndex, css.indexOf('}', productIndex));
  assert.match(productRule, /display:\s*grid/i);
});

test('compact product navigation keeps labels available to assistive technology', () => {
  const match = css.match(/html\.is-product-window \.sidebar\.is-compact \.nav > span\s*\{([^}]*)\}/);
  assert.ok(match, 'compact navigation label rule must exist');
  assert.match(match[1], /position:\s*absolute/i);
  assert.match(match[1], /clip:\s*rect\(/i);
  assert.match(match[1], /white-space:\s*nowrap/i);
  assert.doesNotMatch(match[1], /display:\s*none/i);
});

test('desktop product shell contains no mobile navigation or overlay implementation', () => {
  assert.doesNotMatch(css, /is-open-mobile|is-minimal|sidebar-mobile-open|max-width:\s*640px/);
});

test('product shell respects reduced-motion preferences', () => {
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /transition-duration:\s*\.01ms\s*!important/i);
});


test('long product work areas remain vertically reachable inside the product window', () => {
  const panels = ['todo-content', 'lists-main', 'forms-main', 'planner-main', 'database-main', 'workspace-main'];
  for (const panel of panels) {
    const match = css.match(new RegExp(`html\\\\.is-product-window \\\\.${panel}\\\\s*\\\\{([^}]*)\\\\}`));
    assert.ok(match, `${panel} must have a bounded product-window scroll rule`);
    assert.match(match[1], /min-height:\\s*0/i);
    assert.match(match[1], /overflow-y:\\s*auto/i);
  }
});

test('compact navigation preserves the Help link as an icon-only footer item', () => {
  assert.match(css, /html\\.is-product-window \\\.sidebar\\.is-compact \\\.sidebar-bottom\\s*\\{[^}]*display:\\s*flex\\s*!important/s);
  assert.match(css, /html\\.is-product-window \\\.sidebar\\.is-compact \\\.sidebar-bottom > :not\\(\\.help-nav\\)\\s*\\{[^}]*display:\\s*none\\s*!important/s);
  assert.match(css, /html\\.is-product-window \\\.sidebar\\.is-compact \\\.sidebar-bottom \\\.help-nav\\s*\\{/);
});
