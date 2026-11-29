const ASSET_FILES = Object.freeze({
  image: 'image.svg',
  document: 'document.svg',
  spreadsheet: 'spreadsheet.svg',
  presentation: 'presentation.svg',
  avatar: 'avatar.svg',
  video: 'video.svg',
  audio: 'audio.svg',
  file: 'file.svg'
});

const SIZES = Object.freeze(['compact', 'regular', 'large']);

export const PLACEHOLDER_KINDS = Object.freeze(Object.keys(ASSET_FILES));

function textOption(value, name) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new TypeError(name + ' must be a string.');
  }
  return value.trim();
}

function assertClassName(value) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string' ||
      !/^[A-Za-z_][A-Za-z0-9_-]*(?:\s+[A-Za-z_][A-Za-z0-9_-]*)*$/.test(value)) {
    throw new TypeError('className must contain space-separated CSS class names.');
  }
  return value.trim();
}

/**
 * Create an accessible placeholder backed by a locally bundled Brightdesk SVG.
 *
 * Copy this module and the assets/placeholders directory together, preserving
 * their relative paths. The default artwork URL is resolved from this module;
 * no network request or remote asset host is used.
 */
export function createPlaceholder(options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('options must be an object.');
  }

  const document = options.document;
  if (!document || typeof document.createElement !== 'function') {
    throw new TypeError('document with createElement() is required.');
  }

  const kind = options.kind === undefined ? 'image' : options.kind;
  if (!Object.hasOwn(ASSET_FILES, kind)) {
    throw new TypeError('Unsupported placeholder kind: ' + String(kind));
  }

  const size = options.size === undefined ? 'regular' : options.size;
  if (!SIZES.includes(size)) {
    throw new TypeError('Unsupported placeholder size: ' + String(size));
  }

  const title = textOption(options.title, 'title');
  const description = textOption(options.description, 'description');
  const explicitLabel = textOption(options.ariaLabel, 'ariaLabel');
  const className = assertClassName(options.className);
  const accessibleName = explicitLabel || [title, description].filter(Boolean).join('. ');
  const decorative = options.decorative === undefined
    ? accessibleName.length === 0
    : options.decorative;

  if (typeof decorative !== 'boolean') {
    throw new TypeError('decorative must be a boolean.');
  }
  if (!decorative && !accessibleName) {
    throw new TypeError('A non-decorative placeholder requires an accessible name.');
  }

  const root = document.createElement('div');
  root.className = [
    'bd-placeholder',
    'bd-placeholder--' + kind,
    'bd-placeholder--' + size,
    className
  ].filter(Boolean).join(' ');
  root.setAttribute('data-placeholder-kind', kind);
  root.setAttribute('data-placeholder-size', size);

  if (decorative) {
    root.setAttribute('aria-hidden', 'true');
  } else {
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', accessibleName);
  }

  const image = document.createElement('img');
  image.src = new URL('../assets/placeholders/' + ASSET_FILES[kind], import.meta.url).href;
  image.alt = '';
  image.draggable = false;
  image.setAttribute('loading', 'lazy');
  image.setAttribute('decoding', 'async');
  image.setAttribute('aria-hidden', 'true');
  root.append(image);

  if (title) {
    const titleElement = document.createElement('span');
    titleElement.className = 'bd-placeholder__title';
    titleElement.textContent = title;
    root.append(titleElement);
  }

  if (description) {
    const descriptionElement = document.createElement('span');
    descriptionElement.className = 'bd-placeholder__description';
    descriptionElement.textContent = description;
    root.append(descriptionElement);
  }

  return root;
}
