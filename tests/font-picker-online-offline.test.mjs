'use strict';

import test from 'node:test';
import assert from 'node:assert/strict';

import { createFontPicker, normalizeFontFamilies } from '../components/font-picker.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.style = {};
    this.listeners = new Map();
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.hidden = false;
    this.textContent = '';
  }

  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = [...children]; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  addEventListener(name, callback) {
    const callbacks = this.listeners.get(name) ?? [];
    callbacks.push(callback);
    this.listeners.set(name, callbacks);
  }
  dispatch(name) {
    return (this.listeners.get(name) ?? []).map(callback => callback({ target: this }));
  }
  queryByControl(control) {
    if (this.dataset.control === control) return this;
    for (const child of this.children) {
      const match = child.queryByControl?.(control);
      if (match) return match;
    }
    return null;
  }
}

const fakeDocument = { createElement: tagName => new FakeElement(tagName) };

const localFace = {
  faceName: 'Inter Regular',
  style: 'normal',
  weight: 400,
  italic: false,
  oblique: false,
  axes: []
};

function browserCollection() {
  return {
    source: 'combined',
    families: [
      {
        familyName: 'Aptos',
        category: 'System Fonts',
        collections: ['System Fonts', 'Microsoft Compatibility'],
        availability: 'publisher-source-required',
        publisherName: 'Microsoft',
        publisherSourceId: 'microsoft-aptos',
        faces: []
      },
      {
        familyName: 'Inter',
        category: 'Sans Serif',
        collections: ['Sans Serif'],
        faces: [localFace]
      },
      {
        familyName: 'Orbit Sans',
        category: 'Display',
        availability: 'download-required',
        packageId: 'brightdesk:orbit-sans',
        version: '1.0.0',
        faces: [{
          faceName: 'Orbit Sans Regular',
          style: 'normal',
          weight: 400,
          italic: false,
          oblique: false,
          axes: []
        }]
      }
    ]
  };
}

test('normalizes a non-redistributable publisher-source font without inventing local faces or accepting URLs', () => {
  const collection = normalizeFontFamilies(browserCollection());
  const aptos = collection.find(family => family.familyName === 'Aptos');

  assert.deepEqual(aptos, {
    familyName: 'Aptos',
    category: 'System Fonts',
    collections: ['Microsoft Compatibility', 'System Fonts'],
    faces: [],
    availability: 'publisher-source-required',
    publisherName: 'Microsoft',
    publisherSourceId: 'microsoft-aptos'
  });

  const withUrl = browserCollection();
  withUrl.families[0].publisherSourceUrl = 'https://example.invalid/font';
  assert.throws(() => normalizeFontFamilies(withUrl), /unsupported property.*publisherSourceUrl/i);

  const withoutSourceIdentity = browserCollection();
  delete withoutSourceIdentity.families[0].publisherSourceId;
  assert.throws(() => normalizeFontFamilies(withoutSourceIdentity), /publisherSourceId/i);
});

test('offline mode keeps catalogue search and local previews available but disables remote actions', () => {
  const downloadRequests = [];
  const sourceRequests = [];
  const refreshRequests = [];
  const picker = createFontPicker({
    document: fakeDocument,
    collection: browserCollection(),
    connectionMode: 'offline',
    initialValue: { familyName: 'Inter' },
    onDownload: request => downloadRequests.push(request),
    onOpenSource: request => sourceRequests.push(request),
    onRefresh: () => refreshRequests.push(true)
  });

  const mode = picker.element.queryByControl('connection-status');
  const search = picker.element.queryByControl('search');
  const family = picker.element.queryByControl('family');
  const preview = picker.element.queryByControl('preview');
  const refresh = picker.element.queryByControl('refresh');

  assert.match(mode.textContent, /Offline.*saved font catalogue/i);
  assert.equal(refresh.hidden, true);
  assert.equal(family.disabled, false);
  assert.equal(preview.textContent, 'The quick brown fox jumps over the lazy dog.');

  search.value = 'aptos';
  search.dispatch('input');
  assert.deepEqual(family.children.map(option => option.value), ['Aptos']);

  family.value = 'Aptos';
  family.dispatch('change');
  const source = picker.element.queryByControl('open-source');
  assert.equal(source.hidden, false);
  assert.equal(source.disabled, true);
  assert.match(picker.element.queryByControl('availability').textContent, /reconnect/i);

  search.value = 'orbit';
  search.dispatch('input');
  family.value = 'Orbit Sans';
  family.dispatch('change');
  const download = picker.element.queryByControl('download');
  assert.equal(download.hidden, false);
  assert.equal(download.disabled, true);

  assert.deepEqual(downloadRequests, []);
  assert.deepEqual(sourceRequests, []);
  assert.deepEqual(refreshRequests, []);
  assert.equal(picker.getConnectionMode(), 'offline');
});

test('online mode can refresh the catalogue and delegates external publisher opening without receiving a URL', async () => {
  const sourceRequests = [];
  const updated = {
    source: 'combined',
    families: [
      { familyName: 'Inter', category: 'Sans Serif', faces: [localFace] },
      {
        familyName: 'Aptos',
        category: 'System Fonts',
        availability: 'publisher-source-required',
        publisherName: 'Microsoft',
        publisherSourceId: 'microsoft-aptos',
        faces: []
      },
      { familyName: 'Noto Serif', category: 'Serif', faces: [localFace] }
    ]
  };
  let refreshCount = 0;
  const picker = createFontPicker({
    document: fakeDocument,
    collection: browserCollection(),
    connectionMode: 'online',
    initialValue: { familyName: 'Aptos' },
    onRefresh: async () => {
      refreshCount += 1;
      return updated;
    },
    onOpenSource: request => sourceRequests.push(request)
  });

  const status = picker.element.queryByControl('connection-status');
  const refresh = picker.element.queryByControl('refresh');
  const source = picker.element.queryByControl('open-source');

  assert.match(status.textContent, /Online.*font catalogue/i);
  assert.equal(refresh.hidden, false);
  assert.equal(refresh.disabled, false);
  assert.equal(source.disabled, false);
  assert.match(picker.element.queryByControl('availability').textContent, /Microsoft/);

  source.dispatch('click');
  assert.deepEqual(sourceRequests, [{
    familyName: 'Aptos',
    publisherName: 'Microsoft',
    publisherSourceId: 'microsoft-aptos'
  }]);
  assert.equal(Object.hasOwn(sourceRequests[0], 'url'), false);

  const request = refresh.dispatch('click')[0];
  await request;
  assert.equal(refreshCount, 1);
  assert.ok(picker.element.queryByControl('family').children.some(option => option.value === 'Noto Serif'));
  assert.match(picker.element.queryByControl('availability').textContent, /refreshed/i);
});

test('discards a pending online catalogue refresh when the picker switches offline', async () => {
  let finishRefresh;
  const picker = createFontPicker({
    document: fakeDocument,
    collection: browserCollection(),
    connectionMode: 'online',
    initialValue: { familyName: 'Inter' },
    onRefresh: () => new Promise(resolve => { finishRefresh = resolve; })
  });

  const refresh = picker.element.queryByControl('refresh');
  const pending = refresh.dispatch('click')[0];
  assert.equal(picker.element.queryByControl('connection-status').textContent.includes('Online'), true);

  picker.setConnectionMode('offline');
  finishRefresh({
    source: 'combined',
    families: [
      { familyName: 'Inter', category: 'Sans Serif', faces: [localFace] },
      { familyName: 'Remote Stale Font', category: 'Display', faces: [localFace] }
    ]
  });
  await pending;

  assert.equal(picker.getConnectionMode(), 'offline');
  assert.equal(picker.element.queryByControl('family').children.some(option => option.value === 'Remote Stale Font'), false);
  assert.match(picker.element.queryByControl('connection-status').textContent, /Offline/i);
  assert.doesNotMatch(picker.element.queryByControl('availability').textContent, /refreshed/i);
});

test('offline transition hides catalogue refresh and disables publisher and Brightdesk downloads', () => {
  const picker = createFontPicker({
    document: fakeDocument,
    collection: browserCollection(),
    connectionMode: 'online',
    initialValue: { familyName: 'Orbit Sans' },
    onRefresh: () => {},
    onDownload: () => {},
    onOpenSource: () => {}
  });

  const refresh = picker.element.queryByControl('refresh');
  const download = picker.element.queryByControl('download');
  assert.equal(refresh.hidden, false);
  assert.equal(download.disabled, false);

  picker.setConnectionMode('offline');
  assert.equal(picker.getConnectionMode(), 'offline');
  assert.equal(refresh.hidden, true);
  assert.equal(download.disabled, true);
  assert.match(picker.element.queryByControl('connection-status').textContent, /Offline/i);

  assert.throws(() => picker.setConnectionMode('connected'), /online or offline/i);
});


test('online browsing does not show a catalogue refresh control without a trusted host handler', () => {
  const picker = createFontPicker({
    document: fakeDocument,
    collection: browserCollection(),
    connectionMode: 'online'
  });

  assert.equal(picker.element.queryByControl('refresh').hidden, true);
  assert.equal(picker.element.queryByControl('download').hidden, true);
  assert.match(picker.element.queryByControl('connection-status').textContent, /updates are not connected/i);
  assert.doesNotMatch(picker.element.queryByControl('connection-status').textContent, /check for updates/i);
  assert.equal(picker.getConnectionMode(), 'online');
});
