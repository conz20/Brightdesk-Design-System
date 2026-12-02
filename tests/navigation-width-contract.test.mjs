import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const productWindowCss = readFileSync(new URL('../css/product-window.css', import.meta.url), 'utf8');

test('Suite navigation is documented as a separate fixed 76 px rail', () => {
  assert.match(readme, /Suite Home, Apps and Files shell uses its own fixed \*\*76 px\*\* rail/i);
  assert.doesNotMatch(readme, /Suite uses a fixed 192 px labelled rail/i);
});

test('standalone product windows retain their adaptive 232 px and 76 px outer rail', () => {
  assert.match(readme, /232 px expanded \/ 76 px compact/i);
  assert.match(productWindowCss, /--bd-product-navigation-expanded-width, 232px/);
  assert.match(productWindowCss, /--bd-product-navigation-compact-width, 76px/);
});

test('the six contextual workspace sidebars are documented as a separate 192 px desktop column', () => {
  for (const product of ['To Do', 'Lists', 'Forms', 'Planner', 'Database', 'Workspace']) {
    assert.ok(readme.includes(product), product + ' must be included in the inner-sidebar standard');
  }
  assert.match(readme, /separate \*\*192 px\*\* desktop column/i);
  assert.match(readme, /At narrow desktop widths, those inner workspaces stack their navigation above the content/i);
});
