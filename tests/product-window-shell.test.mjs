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
    const selector = `html.is-product-window .${panel} {`;
    const start = css.indexOf(selector);
    assert.ok(start >= 0, `${panel} must have a bounded product-window scroll rule`);
    const open = css.indexOf('{', start);
    const close = css.indexOf('}', open);
    assert.ok(close > open, `${panel} scroll rule must be closed`);
    const declarations = css.slice(open + 1, close);
    assert.match(declarations, /min-height:\\s*0/i);
    assert.match(declarations, /overflow-y:\\s*auto/i);
  }
});

test('compact navigation preserves the Help link as an icon-only footer item', () => {
  const footerStart = css.indexOf('html.is-product-window .sidebar.is-compact .sidebar-bottom {');
  const otherFooterStart = css.indexOf('html.is-product-window .sidebar.is-compact .sidebar-bottom > :not(.help-nav) {');
  const helpStart = css.indexOf('html.is-product-window .sidebar.is-compact .sidebar-bottom .help-nav {');
  assert.ok(footerStart >= 0, 'compact sidebar must retain its Help footer');
  assert.ok(otherFooterStart > footerStart, 'non-Help footer details may be hidden');
  assert.ok(helpStart > otherFooterStart, 'the Help link must have its own compact layout');
  const footerRule = css.slice(footerStart, css.indexOf('}', footerStart));
  const otherFooterRule = css.slice(otherFooterStart, css.indexOf('}', otherFooterStart));
  assert.match(footerRule, /display:\\s*flex\\s*!important/i);
  assert.match(otherFooterRule, /display:\\s*none\\s*!important/i);
});
