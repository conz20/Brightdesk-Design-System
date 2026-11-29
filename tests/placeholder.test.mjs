import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlaceholder, PLACEHOLDER_KINDS } from '../components/placeholder.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.className = '';
    this.textContent = '';
    this.src = '';
    this.alt = '';
    this.draggable = true;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  append(...nodes) {
    this.children.push(...nodes);
  }
}

function createDocument() {
  return { createElement: tagName => new FakeElement(tagName) };
}

test('placeholder kinds cover the Brightdesk media and file preview types', () => {
  assert.deepEqual(PLACEHOLDER_KINDS, [
    'image', 'document', 'spreadsheet', 'presentation',
    'avatar', 'video', 'audio', 'file'
  ]);
  assert.equal(Object.isFrozen(PLACEHOLDER_KINDS), true);
});

test('default placeholder is decorative and resolves to a bundled local SVG', () => {
  const element = createPlaceholder({ document: createDocument() });
  const image = element.children[0];

  assert.equal(element.tagName, 'div');
  assert.equal(element.attributes['data-placeholder-kind'], 'image');
  assert.equal(element.attributes['data-placeholder-size'], 'regular');
  assert.equal(element.attributes['aria-hidden'], 'true');
  assert.match(element.className, /bd-placeholder--image/);
  assert.match(new URL(image.src).pathname, /\/assets\/placeholders\/image\.svg$/);
  assert.equal(image.alt, '');
  assert.equal(image.draggable, false);
  assert.equal(image.attributes.loading, 'lazy');
});

test('semantic placeholder exposes a useful accessible name and visible caption text', () => {
  const element = createPlaceholder({
    document: createDocument(),
    kind: 'document',
    title: 'Document preview',
    description: 'An empty document.',
    size: 'large'
  });

  assert.equal(element.attributes.role, 'img');
  assert.equal(element.attributes['aria-label'], 'Document preview. An empty document.');
  assert.equal(element.attributes['aria-hidden'], undefined);
  assert.equal(element.attributes['data-placeholder-size'], 'large');
  assert.equal(element.children[1].textContent, 'Document preview');
  assert.equal(element.children[2].textContent, 'An empty document.');
});

test('explicit aria label is used when the placeholder is not decorative', () => {
  const element = createPlaceholder({
    document: createDocument(),
    kind: 'avatar',
    decorative: false,
    ariaLabel: 'Default contact image'
  });

  assert.equal(element.attributes.role, 'img');
  assert.equal(element.attributes['aria-label'], 'Default contact image');
});

test('non-decorative placeholders require an accessible name', () => {
  assert.throws(
    () => createPlaceholder({ document: createDocument(), decorative: false }),
    /accessible name/
  );
});

test('placeholder rejects unsupported kinds and sizes', () => {
  assert.throws(
    () => createPlaceholder({ document: createDocument(), kind: 'chart' }),
    /Unsupported placeholder kind/
  );
  assert.throws(
    () => createPlaceholder({ document: createDocument(), size: 'huge' }),
    /Unsupported placeholder size/
  );
});

test('placeholder validates document and custom class input', () => {
  assert.throws(() => createPlaceholder({}), /document.*createElement/);
  assert.throws(
    () => createPlaceholder({ document: createDocument(), className: 'good bad;token' }),
    /className/
  );
});

test('visible labels are assigned with textContent rather than HTML parsing', () => {
  const element = createPlaceholder({
    document: createDocument(),
    title: '<script>not markup</script>'
  });

  assert.equal(element.children[1].textContent, '<script>not markup</script>');
});
