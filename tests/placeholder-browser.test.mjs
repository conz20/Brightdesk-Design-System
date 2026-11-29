import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../components/placeholder.browser.js', import.meta.url), 'utf8');

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.className = '';
    this.textContent = '';
    this.draggable = true;
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  append(...nodes) {
    this.children.push(...nodes);
  }
}

function loadBrowserComponent() {
  const document = {
    baseURI: 'file:///demo/src/index.html',
    currentScript: { src: 'file:///demo/src/vendor/brightdesk-design-system/placeholder.browser.js' },
    createElement: tagName => new FakeElement(tagName)
  };
  const context = { document, URL, console };
  vm.runInNewContext(source, context, { filename: 'placeholder.browser.js' });
  return { api: context.BrightdeskPlaceholder, document };
}

test('browser entry exposes the same eight placeholder kinds', () => {
  const { api } = loadBrowserComponent();
  assert.deepEqual(Array.from(api.kinds), [
    'image', 'document', 'spreadsheet', 'presentation', 'avatar', 'video', 'audio', 'file'
  ]);
});

test('browser component resolves artwork relative to its own local script', () => {
  const { api } = loadBrowserComponent();
  const element = api.createPlaceholder({ kind: 'spreadsheet' });
  const image = element.children[0];

  assert.equal(element.attributes['aria-hidden'], 'true');
  assert.match(image.src, /^file:\/\/\/demo\/src\/vendor\/brightdesk-design-system\/assets\/placeholders\/spreadsheet\.svg$/);
  assert.equal(image.alt, '');
  assert.equal(image.attributes.loading, 'lazy');
});

test('browser component exposes accessible names for informative placeholders', () => {
  const { api, document } = loadBrowserComponent();
  const element = api.createPlaceholder({
    document,
    kind: 'document',
    title: 'Document preview',
    description: 'No preview is available.'
  });

  assert.equal(element.attributes.role, 'img');
  assert.equal(element.attributes['aria-label'], 'Document preview. No preview is available.');
  assert.equal(element.children[1].textContent, 'Document preview');
});

test('browser component rejects missing accessible names and unsupported types', () => {
  const { api } = loadBrowserComponent();
  assert.throws(() => api.createPlaceholder({ decorative: false }), /accessible name/);
  assert.throws(() => api.createPlaceholder({ kind: 'chart' }), /Unsupported placeholder kind/);
});

test('browser component inserts user-facing text without HTML parsing', () => {
  const { api } = loadBrowserComponent();
  const element = api.createPlaceholder({ title: '<script>not markup</script>' });
  assert.equal(element.children[1].textContent, '<script>not markup</script>');
});
