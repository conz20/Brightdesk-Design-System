# Brightdesk Email presentation components

**Status:** Implementation proposal in review; not a sender or delivery implementation  
**Owner:** Brightdesk Design System  
**Tracking:** [Brightdesk-Design-System issue #26](https://github.com/conz20/Brightdesk-Design-System/issues/26), [Brightdesk Pages issue #241](https://github.com/conz20/Brightdesk-Pages/issues/241), [Common-Libs issue #16](https://github.com/conz20/Brightdesk-Common-Libs/issues/16)  
**Consumer scope:** Pages, Sheets, Decks, Notes, Database, Forms, Lists, Planner, To Do and Workspace

## Purpose

Provide one reusable Brightdesk Email compose, preview and batch-review interface across all ten desktop products. The experience uses familiar productivity conventions while remaining original Brightdesk UI.

This package owns **presentation and local view state only**. It does not connect to a provider, authenticate, store credentials, read attachments, validate delivery authority or send messages.

## Files and exports

- `components/email.js`: framework-neutral DOM components.
- `css/email.css`: responsive, token-based presentation styles.
- `tests/email.test.mjs`: dependency-free fake-DOM behavior and accessibility-contract tests.
- Package export: `@conz20/brightdesk-design-system/email`.
- Styles export: `@conz20/brightdesk-design-system/styles/email.css`.

Keep `css/tokens.css` before `css/email.css`.

## Composer API

```js
import { createEmailComposer } from '@conz20/brightdesk-design-system/email';

const composer = createEmailComposer({
  document,
  senders,                 // safe display metadata supplied by trusted main process
  initialDraft,             // version-1 Common-Libs draft fields
  attachments,              // opaque ID, fileName, contentType and sizeBytes only
  signatures,               // local signature labels/IDs; host applies the chosen content
  capabilities,             // supportsCc, supportsBcc and supportsAttachments
  onChange(draft),
  onPreview(draft),
  onSend(draft, confirmation),
  onManageAccounts(),
  onOpenMailApp(draft),
  onSelectAttachments(draft),
  onRemoveAttachment(attachmentId),
  supportsRichText: false,
  onFormat(command, bodyControl)
});

hostSlot.replaceChildren(composer.element);
```

The component returns `element`, `controls`, `getDraft()`, `getSignatureId()`, `setBody()`, `setAttachments()`, `setSenders()`, `setValidation()` and `setDeliveryResult()`.

### Draft and confirmation contract

Draft data uses the same provider-neutral shape as Common-Libs:

- `draftId`, `senderId`
- `to`, `cc`, `bcc` as arrays of `{ address, displayName? }`
- `subject`, `textBody`, optional `htmlBody`
- `attachments` as `{ attachmentId, fileName, contentType, sizeBytes }`

The final Send button is unavailable until the message is previewed and the user checks the separate confirmation control. The callback receives a confirmation object with `confirmed`, `draftId`, `senderId`, `recipientCount` and `attachmentCount`. The trusted host must bind that callback to the actual user interaction and revalidate the exact draft using Common-Libs. A renderer boolean alone is not a security boundary.

The selected signature ID remains available through `getSignatureId()` for local account/preferences handling. When a selected signature supplies plain text, the component appends it to the text body before preview and includes that exact text in `getDraft()`/`onSend`; the signature ID itself is not sent as an unknown contract field. To avoid a mismatch between preview and delivery, a text signature suppresses the draft's HTML body so the trusted host sends the previewed plain-text version. A product may later add a provider-neutral HTML signature renderer, but it must preview the exact sanitised HTML and text fallback before Send.

### Rich text

The composer defaults to plain text. A product may enable the small formatting toolbar only when it provides an explicit `onFormat` adapter. That adapter must operate on the editor selection using an approved local rich-text model and sanitised HTML output. This component never inserts HTML and never treats untrusted HTML as markup.

### Attachments

This component receives display metadata and opaque IDs only. The trusted host owns the native file picker, file handles, size/type/symlink checks, identity revalidation and actual attachment reads. The component cannot read a path, fetch a URL or access file bytes.

### No connected sender

When no connected sender is supplied, the component explains that an existing provider account is needed and may expose a default-mail-app callback. The UI explicitly warns that attachments may need to be added manually and that bulk mail merge is not available through this fallback.

Provider support, account management and actual sender state remain responsibilities of the trusted product process/runtime.

## Batch API

```js
import { createEmailBatchReview } from '@conz20/brightdesk-design-system/email';

const review = createEmailBatchReview({
  document,
  batchId,
  sender,                   // safe sender display metadata
  messages,                 // one message object per recipient, already reviewed by host
  providerLimits: 'Provider-specific limit summary',
  onConfirm(messages, confirmation),
  onPause(),
  onResume(),
  onCancel()
});

hostSlot.replaceChildren(review.element);
```

The batch UI provides a message list, per-message preview navigation, sender and recipient summary, explicit batch confirmation, progress status, per-message outcomes, pause/resume and cancel-unsent callbacks. The callback confirmation includes `batchId`, `senderId`, `messageCount` and `recipientCount`. Common-Libs must validate the bounded batch and matching confirmation again in the trusted process.

The UI distinguishes provider-accepted, rejected, unknown, cancelled and partial outcomes. **Provider acceptance is not inbox delivery confirmation.** An unknown result must not cause an automatic re-send.

## Accessibility and interaction rules

- All visible fields have programmatic labels.
- Recipient removal buttons name the address and recipient group.
- Validation, send state and batch progress use polite live regions.
- The preview is a separate step; Send is disabled until explicit confirmation.
- Keyboard focus remains on native buttons, fields and checkboxes; products must add focus restoration when embedding/unmounting the component.
- Cc/Bcc are displayed only when the selected provider capability allows them.
- Reduced-motion and forced-colour preferences are respected by CSS.
- Layout reflows to one recipient column on narrower windows without forcing horizontal scrolling.
- Tests use synthetic email addresses and fake DOM only; no real message body, recipient, token or attachment data is used.

## Security boundary

This repository must not add:

- OAuth, SMTP, Gmail/Outlook or other provider clients.
- Passwords, tokens, private/API keys or credential-vault access.
- Filesystem access, native attachment readers or file-byte buffers.
- Network requests, remote assets, analytics or provider polling.
- Automatic sends, silent retries, inbox/contacts/calendar sync or tracking.

Use the versioned contract in Brightdesk Common-Libs and the approved trusted runtime in Brightdesk-Engine. Product renderers receive only display-safe metadata and callbacks; provider operations remain behind the trusted main-process boundary.

## Local packaging and consumer adoption

For each product, vendor `components/email.js` and `css/email.css` into its checked-in source tree from an exact Design-System commit. Preserve the blob SHA and repository/commit provenance in that product's vendor manifest. Load shared tokens before Email CSS. Do not load code from GitHub, a CDN or a package registry at runtime. Do not use an npm registry dependency as a runtime dependency.

Each consumer needs product-specific integration tests for its Send/Email entry points, local document conversion, attachment selection, main/renderer IPC sender validation, final preview, confirmation binding, secure OS credential-vault adapter and packaged Windows/macOS/Linux behavior. The design-system tests do not prove any provider is connected or that email was delivered.

## Validation status

The branch contains component source, styles, tests, package exports and this integration specification. The component/test source snapshot at `e8c0405c14aafb668829c3de1de28bc4b4a89dc0` passed GitHub-hosted Actions run [47971616234](https://github.com/conz20/Brightdesk-Design-System/actions/runs/47971616234) on Node.js 26.14.0: syntax checks passed and `npm test` reported **50 passed, 0 failed, 0 skipped**. The later README and documentation-only updates do not modify component, CSS, package manifest or tests. Real Electron visual inspection, keyboard-only and screen-reader checks, and packaged Windows/macOS/Linux consumer acceptance remain separate gates. No provider runtime, OAuth registration, live email send, consumer adoption or release is claimed.
