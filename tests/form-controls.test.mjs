import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createButton, createCheckbox, createSwitch, createTextInput, createSelect,
  createTabList, createTooltip, createStatusMessage, createLoadingIndicator, createFileDropZone
} from '../components/form-controls.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = String(tagName).toUpperCase();
    this.children = []; this.attributes = {}; this.dataset = {}; this.style = {};
    this.listeners = new Map(); this.className = ''; this.textContent = '';
    this.value = ''; this.checked = false; this.disabled = false; this.hidden = false;
    this.multiple = false; this.files = [];
  }
  append(...children) { this.children.push(...children); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  getAttribute(name) { return this.attributes[name] ?? null; }
  removeAttribute(name) { delete this.attributes[name]; }
  addEventListener(name, callback) {
    const items = this.listeners.get(name) ?? []; items.push(callback); this.listeners.set(name, items);
  }
  dispatch(name, extra = {}) {
    let prevented = false;
    const event = { target: this, currentTarget: this, preventDefault() { prevented = true; }, stopPropagation() {}, ...extra };
    for (const callback of this.listeners.get(name) ?? []) callback(event);
    return { event, defaultPrevented: prevented };
  }
  focus() { this.focused = true; }
  queryByControl(name) {
    if (this.dataset.control === name) return this;
    for (const child of this.children) { const found = child.queryByControl?.(name); if (found) return found; }
    return null;
  }
}
const document = { createElement: tag => new FakeElement(tag) };

test('button supports variants, loading, disabled state and click callback', () => {
  let clicked = 0;
  const button = createButton({ document, label: 'Save', variant: 'primary', onClick: () => clicked++ });
  assert.equal(button.tagName, 'BUTTON');
  assert.equal(button.textContent, 'Save');
  assert.equal(button.getAttribute('type'), 'button');
  button.dispatch('click');
  assert.equal(clicked, 1);
  const loading = createButton({ document, label: 'Saving', loading: true, onClick: () => clicked++ });
  loading.dispatch('click');
  assert.equal(loading.disabled, true);
  assert.equal(clicked, 1);
});

test('checkbox and switch expose native checked state and accessible labels', () => {
  const checkboxChanges = [];
  const checkbox = createCheckbox({ document, id: 'terms', label: 'Accept terms', checked: false, onChange: value => checkboxChanges.push(value) });
  const checkboxInput = checkbox.queryByControl('input');
  assert.equal(checkboxInput.getAttribute('type'), 'checkbox');
  assert.equal(checkboxInput.getAttribute('aria-label'), 'Accept terms');
  checkboxInput.checked = true; checkboxInput.dispatch('change');
  assert.deepEqual(checkboxChanges, [true]);

  const switchChanges = [];
  const toggle = createSwitch({ document, id: 'offline', label: 'Offline mode', checked: true, onChange: value => switchChanges.push(value) });
  const switchInput = toggle.queryByControl('input');
  assert.equal(switchInput.getAttribute('role'), 'switch');
  assert.equal(switchInput.getAttribute('aria-checked'), 'true');
  switchInput.checked = false; switchInput.dispatch('change');
  assert.equal(switchInput.getAttribute('aria-checked'), 'false');
  assert.deepEqual(switchChanges, [false]);
});

test('text input links its label and validation message accessibly', () => {
  const changes = [];
  const field = createTextInput({ document, id: 'title', label: 'Document title', value: 'Draft', errorMessage: 'Title is required', onInput: value => changes.push(value) });
  const input = field.queryByControl('input');
  const error = field.queryByControl('error');
  assert.equal(input.getAttribute('id'), 'title');
  assert.equal(input.getAttribute('aria-invalid'), 'true');
  assert.equal(input.getAttribute('aria-describedby'), error.getAttribute('id'));
  input.value = 'Final'; input.dispatch('input');
  assert.deepEqual(changes, ['Final']);
});

test('select creates labelled options and returns the chosen value', () => {
  const changes = [];
  const field = createSelect({ document, id: 'format', label: 'File format', value: 'docx', options: [{ value: 'docx', label: 'Word document' }, { value: 'odt', label: 'OpenDocument text' }], onChange: value => changes.push(value) });
  const select = field.queryByControl('select');
  assert.equal(select.getAttribute('aria-label'), 'File format');
  assert.equal(select.children.length, 2);
  select.value = 'odt'; select.dispatch('change');
  assert.deepEqual(changes, ['odt']);
});

test('tab list updates selection with click and arrow keys', () => {
  const changes = [];
  const tabs = createTabList({ document, label: 'Document views', selected: 'edit', tabs: [{ id: 'edit', label: 'Edit' }, { id: 'read', label: 'Read' }], onChange: id => changes.push(id) });
  const first = tabs.element.children[0], second = tabs.element.children[1];
  assert.equal(tabs.element.getAttribute('role'), 'tablist');
  assert.equal(first.getAttribute('aria-selected'), 'true');
  second.dispatch('click');
  assert.equal(tabs.getSelected(), 'read');
  assert.equal(first.getAttribute('aria-selected'), 'false');
  assert.deepEqual(changes, ['read']);
  second.dispatch('keydown', { key: 'ArrowLeft' });
  assert.equal(tabs.getSelected(), 'edit');
  assert.equal(first.focused, true);
});

test('tooltip is associated with its trigger and supports show/hide states', () => {
  const trigger = new FakeElement('button');
  const tooltip = createTooltip({ document, trigger, id: 'help-tip', content: 'More information', position: 'bottom' });
  assert.equal(trigger.getAttribute('aria-describedby'), 'help-tip');
  assert.equal(tooltip.element.getAttribute('role'), 'tooltip');
  assert.equal(tooltip.element.hidden, true);
  trigger.dispatch('focus'); assert.equal(tooltip.element.hidden, false);
  trigger.dispatch('blur'); assert.equal(tooltip.element.hidden, true);
});

test('status messages and loading feedback expose live-region semantics', () => {
  const status = createStatusMessage({ document, message: 'Saved', tone: 'success' });
  assert.equal(status.getAttribute('role'), 'status');
  assert.equal(status.getAttribute('aria-live'), 'polite');
  const error = createStatusMessage({ document, message: 'Could not save', tone: 'error' });
  assert.equal(error.getAttribute('role'), 'alert');
  const loading = createLoadingIndicator({ document, label: 'Exporting', progress: 45 });
  assert.equal(loading.getAttribute('role'), 'progressbar');
  assert.equal(loading.getAttribute('aria-valuenow'), '45');
});

test('file drop zone exposes local file input and normalises dropped files', () => {
  let received = [];
  const zone = createFileDropZone({ document, accept: '.pdf,image/png', multiple: true, onFiles: files => received = files });
  const input = zone.queryByControl('input');
  assert.equal(input.getAttribute('type'), 'file');
  assert.equal(input.getAttribute('accept'), '.pdf,image/png');
  assert.equal(input.multiple, true);
  const files = [{ name: 'one.pdf' }, { name: 'two.png' }];
  const drop = zone.dispatch('drop', { dataTransfer: { files } });
  assert.equal(drop.defaultPrevented, true);
  assert.deepEqual(received, files);
});
