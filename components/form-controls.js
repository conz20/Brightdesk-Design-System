const BUTTON_VARIANTS = new Set(['primary', 'secondary', 'subtle', 'destructive', 'ghost']);
let generatedId = 0;
function requireDocument(document) {
  if (!document || typeof document.createElement !== 'function') throw new TypeError('Brightdesk Design System: document.createElement() is required.');
}
function requireText(value, name) {
  if (typeof value !== 'string' || value.trim() === '') throw new TypeError('Brightdesk Design System: ' + name + ' must be a non-empty string.');
  return value.trim();
}
function createElement(document, tag, className, control) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (control) element.dataset.control = control;
  return element;
}
function assignId(value, prefix) { return value || prefix + '-' + (++generatedId); }
function setBooleanAttribute(element, name, value) {
  if (value) element.setAttribute(name, 'true');
  else element.removeAttribute(name);
}
export function createButton({ document, label, variant = 'primary', type = 'button', disabled = false, loading = false, className = '', onClick } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  if (!BUTTON_VARIANTS.has(variant)) throw new TypeError('Unsupported button variant.');
  if (onClick !== undefined && typeof onClick !== 'function') throw new TypeError('onClick must be a function.');
  if (!['button', 'submit', 'reset'].includes(type)) throw new TypeError('Invalid button type.');
  const button = createElement(document, 'button', ['bd-button', 'bd-button--' + variant, className].filter(Boolean).join(' '), 'button');
  button.setAttribute('type', type);
  button.textContent = text;
  button.disabled = Boolean(disabled || loading);
  setBooleanAttribute(button, 'aria-busy', Boolean(loading));
  if (loading) button.setAttribute('data-state', 'loading');
  button.addEventListener('click', event => { if (!button.disabled && onClick) onClick(event); });
  return button;
}
export function createCheckbox({ document, id, label, checked = false, disabled = false, className = '', onChange } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  if (onChange !== undefined && typeof onChange !== 'function') throw new TypeError('onChange must be a function.');
  const inputId = assignId(id, 'bd-checkbox');
  const root = createElement(document, 'label', ['bd-checkbox', className].filter(Boolean).join(' '), 'checkbox');
  const input = createElement(document, 'input', 'bd-checkbox__input', 'input');
  input.setAttribute('type', 'checkbox');
  input.setAttribute('id', inputId);
  input.setAttribute('aria-label', text);
  input.checked = Boolean(checked);
  input.disabled = Boolean(disabled);
  const caption = createElement(document, 'span', 'bd-checkbox__label');
  caption.textContent = text;
  root.append(input, caption);
  input.addEventListener('change', event => { if (onChange) onChange(Boolean(input.checked), event); });
  return root;
}
export function createSwitch(options = {}) {
  const root = createCheckbox({ ...options, className: ['bd-switch', options.className].filter(Boolean).join(' ') });
  const input = root.children[0];
  input.setAttribute('role', 'switch');
  input.setAttribute('aria-checked', String(Boolean(input.checked)));
  input.addEventListener('change', () => input.setAttribute('aria-checked', String(Boolean(input.checked))));
  root.dataset.control = 'switch';
  return root;
}
export function createTextInput({ document, id, label, value = '', type = 'text', placeholder = '', disabled = false, errorMessage = '', className = '', onInput } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  if (onInput !== undefined && typeof onInput !== 'function') throw new TypeError('onInput must be a function.');
  if (typeof value !== 'string') throw new TypeError('value must be a string.');
  if (typeof placeholder !== 'string') throw new TypeError('placeholder must be a string.');
  if (!['text', 'search', 'email', 'url', 'tel', 'password', 'number'].includes(type)) throw new TypeError('Unsupported input type.');
  const inputId = assignId(id, 'bd-input');
  const root = createElement(document, 'div', ['bd-field', className].filter(Boolean).join(' '), 'field');
  const labelElement = createElement(document, 'label', 'bd-field__label');
  labelElement.textContent = text;
  labelElement.setAttribute('for', inputId);
  const input = createElement(document, 'input', 'bd-field__input', 'input');
  input.setAttribute('id', inputId);
  input.setAttribute('type', type);
  input.value = value;
  input.disabled = Boolean(disabled);
  if (placeholder) input.setAttribute('placeholder', placeholder);
  let errorElement = null;
  if (errorMessage) {
    const message = requireText(errorMessage, 'errorMessage');
    const errorId = inputId + '-error';
    errorElement = createElement(document, 'span', 'bd-field__error', 'error');
    errorElement.setAttribute('id', errorId);
    errorElement.setAttribute('role', 'alert');
    errorElement.textContent = message;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', errorId);
  }
  input.addEventListener('input', event => { if (onInput) onInput(input.value, event); });
  root.append(labelElement, input);
  if (errorElement) root.append(errorElement);
  return root;
}
export function createSelect({ document, id, label, options, value, disabled = false, className = '', onChange } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  if (!Array.isArray(options) || options.length === 0) throw new TypeError('options must be a non-empty array.');
  if (onChange !== undefined && typeof onChange !== 'function') throw new TypeError('onChange must be a function.');
  const inputId = assignId(id, 'bd-select');
  const root = createElement(document, 'div', ['bd-field', 'bd-field--select', className].filter(Boolean).join(' '), 'select-field');
  const labelElement = createElement(document, 'label', 'bd-field__label');
  labelElement.textContent = text;
  labelElement.setAttribute('for', inputId);
  const select = createElement(document, 'select', 'bd-field__select', 'select');
  select.setAttribute('id', inputId);
  select.setAttribute('aria-label', text);
  select.disabled = Boolean(disabled);
  const seen = new Set();
  for (const [index, option] of options.entries()) {
    if (!option || (typeof option.value !== 'string' && typeof option.value !== 'number')) throw new TypeError('options[' + index + '].value must be a string or number.');
    const optionValue = String(option.value);
    if (seen.has(optionValue)) throw new TypeError('Select option values must be unique.');
    seen.add(optionValue);
    const optionLabel = requireText(option.label, 'options[' + index + '].label');
    const optionElement = createElement(document, 'option');
    optionElement.value = optionValue;
    optionElement.textContent = optionLabel;
    optionElement.disabled = Boolean(option.disabled);
    select.append(optionElement);
  }
  const selectedValue = value === undefined ? String(options[0].value) : String(value);
  if (!seen.has(selectedValue)) throw new TypeError('value must match one of the available option values.');
  select.value = selectedValue;
  select.addEventListener('change', event => { if (onChange) onChange(select.value, event); });
  root.append(labelElement, select);
  return root;
}
export function createTabList({ document, label, tabs, selected, onChange } = {}) {
  requireDocument(document);
  const accessibleName = requireText(label, 'label');
  if (!Array.isArray(tabs) || tabs.length === 0) throw new TypeError('tabs must be a non-empty array.');
  if (onChange !== undefined && typeof onChange !== 'function') throw new TypeError('onChange must be a function.');
  const ids = new Set();
  const normalized = tabs.map((tab, index) => {
    if (!tab || typeof tab.id !== 'string' || !tab.id) throw new TypeError('tabs[' + index + '].id is required.');
    if (ids.has(tab.id)) throw new TypeError('Tab ids must be unique.');
    ids.add(tab.id);
    return { id: tab.id, label: requireText(tab.label, 'tabs[' + index + '].label'), disabled: Boolean(tab.disabled) };
  });
  const enabled = normalized.filter(tab => !tab.disabled);
  if (!enabled.length) throw new TypeError('At least one tab must be enabled.');
  let selectedId = enabled.some(tab => tab.id === selected) ? selected : enabled[0].id;
  const root = createElement(document, 'div', 'bd-tabs', 'tabs');
  root.setAttribute('role', 'tablist');
  root.setAttribute('aria-label', accessibleName);
  const buttons = new Map();
  function update(nextId, notify = true) {
    if (!enabled.some(tab => tab.id === nextId)) return;
    selectedId = nextId;
    for (const tab of normalized) {
      const button = buttons.get(tab.id);
      button.setAttribute('aria-selected', String(tab.id === selectedId));
      button.setAttribute('tabindex', tab.id === selectedId ? '0' : '-1');
    }
    if (notify && onChange) onChange(selectedId);
  }
  for (const tab of normalized) {
    const button = createElement(document, 'button', 'bd-tabs__tab', 'tab');
    button.setAttribute('type', 'button');
    button.setAttribute('role', 'tab');
    button.setAttribute('id', tab.id);
    button.setAttribute('aria-selected', String(tab.id === selectedId));
    button.setAttribute('tabindex', tab.id === selectedId ? '0' : '-1');
    button.disabled = tab.disabled;
    button.textContent = tab.label;
    button.addEventListener('click', () => update(tab.id));
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault?.();
      const index = enabled.findIndex(item => item.id === selectedId);
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
        : (index + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length;
      const next = enabled[nextIndex];
      update(next.id);
      buttons.get(next.id).focus();
    });
    buttons.set(tab.id, button);
    root.append(button);
  }
  return { element: root, getSelected: () => selectedId, setSelected: id => update(id), getTab: id => buttons.get(id) ?? null };
}
export function createTooltip({ document, trigger, content, id, position = 'top' } = {}) {
  requireDocument(document);
  if (!trigger || typeof trigger.addEventListener !== 'function' || typeof trigger.setAttribute !== 'function') throw new TypeError('trigger must be an element supporting attributes and events.');
  const text = requireText(content, 'content');
  const tooltipId = assignId(id, 'bd-tooltip');
  if (!['top', 'right', 'bottom', 'left'].includes(position)) throw new TypeError('Invalid tooltip position.');
  const element = createElement(document, 'span', 'bd-tooltip', 'tooltip');
  element.setAttribute('id', tooltipId);
  element.setAttribute('role', 'tooltip');
  element.setAttribute('data-position', position);
  element.textContent = text;
  element.hidden = true;
  const existing = trigger.getAttribute('aria-describedby');
  const descriptions = new Set((existing || '').split(/\s+/).filter(Boolean));
  descriptions.add(tooltipId);
  trigger.setAttribute('aria-describedby', [...descriptions].join(' '));
  const show = () => { element.hidden = false; };
  const hide = () => { element.hidden = true; };
  trigger.addEventListener('mouseenter', show);
  trigger.addEventListener('focus', show);
  trigger.addEventListener('mouseleave', hide);
  trigger.addEventListener('blur', hide);
  return { element, show, hide };
}
export function createStatusMessage({ document, message, tone = 'info', className = '' } = {}) {
  requireDocument(document);
  const text = requireText(message, 'message');
  if (!['info', 'success', 'warning', 'error'].includes(tone)) throw new TypeError('Invalid status tone.');
  const element = createElement(document, 'div', ['bd-status', 'bd-status--' + tone, className].filter(Boolean).join(' '), 'status');
  element.setAttribute('role', tone === 'error' ? 'alert' : 'status');
  element.setAttribute('aria-live', tone === 'error' ? 'assertive' : 'polite');
  element.textContent = text;
  return element;
}
export function createLoadingIndicator({ document, label = 'Loading', progress, className = '' } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  const element = createElement(document, 'div', ['bd-loading', className].filter(Boolean).join(' '), 'loading');
  const determinate = progress !== undefined && progress !== null;
  if (determinate && (!Number.isFinite(progress) || progress < 0 || progress > 100)) throw new TypeError('progress must be a number from 0 to 100.');
  element.setAttribute('role', determinate ? 'progressbar' : 'status');
  element.setAttribute('aria-label', text);
  element.setAttribute('aria-live', 'polite');
  if (determinate) {
    element.setAttribute('aria-valuemin', '0');
    element.setAttribute('aria-valuemax', '100');
    element.setAttribute('aria-valuenow', String(Math.round(progress)));
  }
  const spinner = createElement(document, 'span', 'bd-loading__indicator');
  spinner.setAttribute('aria-hidden', 'true');
  const caption = createElement(document, 'span', 'bd-loading__label');
  caption.textContent = text;
  element.append(spinner, caption);
  return element;
}
export function createFileDropZone({ document, accept = '', multiple = false, disabled = false, label = 'Choose local files or drop them here', onFiles } = {}) {
  requireDocument(document);
  const text = requireText(label, 'label');
  if (typeof accept !== 'string') throw new TypeError('accept must be a string.');
  if (onFiles !== undefined && typeof onFiles !== 'function') throw new TypeError('onFiles must be a function.');
  const root = createElement(document, 'div', 'bd-file-drop-zone', 'file-drop-zone');
  const labelElement = createElement(document, 'label', 'bd-file-drop-zone__label');
  const input = createElement(document, 'input', 'bd-file-drop-zone__input', 'input');
  input.setAttribute('type', 'file');
  input.setAttribute('aria-label', text);
  if (accept) input.setAttribute('accept', accept);
  input.multiple = Boolean(multiple);
  input.disabled = Boolean(disabled);
  const caption = createElement(document, 'span', 'bd-file-drop-zone__text');
  caption.textContent = text;
  labelElement.append(input, caption);
  root.append(labelElement);
  const emit = files => {
    const selectedFiles = Array.from(files || []);
    if (selectedFiles.length && onFiles && !input.disabled) onFiles(selectedFiles);
  };
  input.addEventListener('change', () => emit(input.files));
  root.addEventListener('dragover', event => {
    if (input.disabled) return;
    event.preventDefault?.();
    root.setAttribute('data-state', 'dragging');
  });
  root.addEventListener('dragleave', () => root.setAttribute('data-state', 'idle'));
  root.addEventListener('drop', event => {
    event.preventDefault?.();
    root.setAttribute('data-state', 'idle');
    if (!input.disabled) emit(event.dataTransfer?.files);
  });
  return root;
}
