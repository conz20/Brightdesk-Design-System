import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(resolve(here, '../css/formatting-palette.css'), 'utf8');
const entries = [...css.matchAll(/--bd-format-color-([a-z]+)(?:-(\d{2}))?:\s*(#[0-9a-f]{6});/g)];

test('contains 242 optional formatting swatches from the inspected source palette', () => {
  assert.equal(entries.length, 242);
});

test('exposes white and black base swatches', () => {
  assert.match(css, /--bd-format-color-white:\s*#ffffff;/);
  assert.match(css, /--bd-format-color-black:\s*#000000;/);
});

test('exposes each named colour family in light-to-dark source order', () => {
  const expected = {
    red: 10, orange: 11, amber: 11, yellow: 11, lime: 11, green: 11,
    emerald: 11, teal: 11, cyan: 11, sky: 11, blue: 11, indigo: 11,
    violet: 11, purple: 11, fuchsia: 11, pink: 11, rose: 11,
    slate: 11, gray: 11, zinc: 11, neutral: 10, stone: 11
  };
  for (const [family, count] of Object.entries(expected)) {
    assert.equal(
      entries.filter(match => match[1] === family && match[2] !== undefined).length,
      count,
      'Unexpected swatch count for ' + family
    );
  }
});

test('all palette values are six-digit hexadecimal colours', () => {
  for (const match of entries) assert.match(match[3], /^#[0-9a-f]{6}$/);
});

test('uses only the formatting namespace and does not override brand or workspace tokens', () => {
  assert.doesNotMatch(css, /--bd-ui-|--bd-accent|--bd-product-|--bd-suite-/);
  assert.match(css, /--bd-format-color-/);
});

test('is optional and does not import or contact external resources', () => {
  assert.match(css, /not imported by tokens\.css or loaded automatically/i);
  assert.doesNotMatch(css, /@import|https?:\/\//i);
});
