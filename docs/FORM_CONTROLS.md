# Shared form and interaction controls

Status: implemented framework-neutral component set.

## Purpose

components/form-controls.js provides native-DOM controls that use Brightdesk design tokens rather than a React, Tailwind or component-framework runtime. Each application can vendor the same module and stylesheet into its packaged local source tree.

Load css/tokens.css first, then css/form-controls.css. The module performs no network requests, does not fetch remote assets and does not contain product/provider identities.

## Exports

- createButton({ document, label, variant, type, disabled, loading, onClick })
- createCheckbox({ document, id, label, checked, disabled, onChange })
- createSwitch({ document, id, label, checked, disabled, onChange })
- createTextInput({ document, id, label, value, type, placeholder, disabled, errorMessage, onInput })
- createSelect({ document, id, label, options, value, disabled, onChange })
- createTabList({ document, label, tabs, selected, onChange })
- createTooltip({ document, trigger, content, id, position })
- createStatusMessage({ document, message, tone })
- createLoadingIndicator({ document, label, progress })
- createFileDropZone({ document, accept, multiple, disabled, label, onFiles })

The functions return native DOM elements (or a small controller object for tab lists and tooltips). All user-visible text is assigned with textContent; callers must not pass untrusted HTML.

## Safety and accessibility boundaries

- Native buttons, input, select, labels, keyboard focus and live-region semantics are used where available.
- Tab lists implement arrow-key, Home and End navigation and maintain aria-selected / roving tabindex state.
- Errors are associated with their input through aria-describedby and aria-invalid.
- Loading indicators preserve an accessible label. Reduced-motion preferences disable spinner animation.
- The file drop-zone accept value is only a file-picker hint. It is not file validation or a security boundary. Consumers must check byte signatures, size limits, dimensions, archive structure and supported-format rules before opening or importing a selected file.
- All file input is local and user-selected. The component never uploads or fetches file contents.
- Each product must provide its own real handlers and state. A control without a valid operation must not be shown as an active command.

## Tests

tests/form-controls.test.mjs covers native element roles/attributes, state updates, callbacks, keyboard tab navigation, live regions, tooltip visibility and file-drop event normalisation without third-party dependencies.
