import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmailComposer, createEmailBatchReview } from '../components/email.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.value = '';
    this.type = '';
    this.disabled = false;
    this.hidden = false;
    this.checked = false;
    this.max = '';
    this.min = '';
    this.step = '';
    this.maxLength = 0;
    this.id = '';
    this.htmlFor = '';
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name];
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  replaceChildren(...nodes) {
    this.children = [...nodes];
  }

  addEventListener(name, callback) {
    (this.listeners[name] ||= []).push(callback);
  }

  dispatch(name, detail = {}) {
    for (const callback of this.listeners[name] || []) {
      callback({
        target: this,
        currentTarget: this,
        preventDefault() {},
        ...detail
      });
    }
  }

  click() {
    if (!this.disabled) this.dispatch('click');
  }
}

function createDocument() {
  return { createElement: tagName => new FakeElement(tagName) };
}

function findControl(root, name) {
  if (root?.dataset?.control === name) return root;
  for (const child of root?.children || []) {
    const found = findControl(child, name);
    if (found) return found;
  }
  return null;
}

function collectText(element) {
  return [
    element?.textContent || '',
    ...(element?.children || []).map(collectText)
  ].join(' ');
}

function makeSender(overrides = {}) {
  return {
    id: 'sender-1',
    emailAddress: 'writer@gmail.com',
    displayName: 'Brightdesk Writer',
    providerId: 'gmail',
    connectionState: 'connected',
    ...overrides
  };
}

function makeDraft(overrides = {}) {
  return {
    senderId: 'sender-1',
    recipients: {
      to: [{ address: 'reader@example.com', displayName: 'Reader' }],
      cc: [],
      bcc: []
    },
    subject: 'A Brightdesk document',
    body: 'Please see the document attached.',
    signatureId: '',
    attachments: [],
    ...overrides
  };
}

test('Email composer requires a DOM document and valid callbacks', () => {
  assert.throws(() => createEmailComposer({}), /document.*createElement/);
  assert.throws(() => createEmailComposer({
    document: createDocument(),
    onSend: 'not a function'
  }), /onSend/);
});

test('Email composer exposes labelled sender, recipient, subject and body controls', () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    initialDraft: makeDraft()
  });

  assert.equal(composer.element.tagName, 'section');
  assert.equal(composer.element.getAttribute('aria-labelledby') !== undefined, true);
  assert.equal(composer.controls.senderSelect.getAttribute('aria-label'), 'From');
  assert.equal(composer.controls.recipientInputs.to.getAttribute('aria-label'), 'To');
  assert.equal(composer.controls.recipientInputs.cc.getAttribute('aria-label'), 'Cc');
  assert.equal(composer.controls.recipientInputs.bcc.getAttribute('aria-label'), 'Bcc');
  assert.equal(composer.controls.subjectInput.getAttribute('aria-label'), 'Subject');
  assert.equal(composer.controls.bodyInput.getAttribute('aria-label'), 'Message body');
  assert.equal(composer.controls.senderSelect.value, 'sender-1');
});

test('recipient entry adds chips, keeps groups separate and warns about duplicates', () => {
  const changes = [];
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    initialDraft: makeDraft(),
    onChange: draft => changes.push(draft)
  });

  composer.controls.recipientInputs.cc.value = 'copy@example.com';
  composer.controls.recipientAddButtons.cc.click();
  assert.equal(composer.getDraft().recipients.cc.length, 1);
  assert.equal(composer.getDraft().recipients.cc[0].address, 'copy@example.com');

  composer.controls.recipientInputs.bcc.value = 'reader@example.com';
  composer.controls.recipientAddButtons.bcc.click();
  assert.equal(composer.getDraft().recipients.bcc.length, 1);
  assert.match(collectText(composer.controls.status), /duplicate/i);
  assert.equal(changes.length >= 2, true);
});

test('recipient chips can be removed with an accessible action', () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    initialDraft: makeDraft()
  });

  composer.controls.recipientInputs.to.value = 'second@example.com';
  composer.controls.recipientAddButtons.to.click();
  const remove = findControl(composer.controls.recipientLists.to, 'remove-recipient');
  assert.ok(remove);
  assert.match(remove.getAttribute('aria-label'), /second@example.com/i);
  remove.click();
  assert.equal(composer.getDraft().recipients.to.length, 1);
});

test('Email composer keeps preview data as text and requires separate confirmation before send', () => {
  let previewed = null;
  let sent = null;
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    initialDraft: makeDraft({ body: '<script>do not execute</script>' }),
    onPreview: draft => { previewed = draft; },
    onSend: (draft, confirmation) => { sent = { draft, confirmation }; }
  });

  composer.controls.previewButton.click();
  assert.equal(composer.controls.previewPanel.hidden, false);
  assert.equal(previewed.body, '<script>do not execute</script>');
  assert.match(collectText(composer.controls.previewPanel), /<script>do not execute<\/script>/);
  assert.equal(composer.controls.sendButton.disabled, true);

  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  assert.equal(composer.controls.sendButton.disabled, false);
  composer.controls.sendButton.click();

  assert.ok(sent);
  assert.equal(sent.confirmation.confirmed, true);
  assert.equal(sent.confirmation.senderId, 'sender-1');
});

test('formatting controls are available only when the product supplies a formatting adapter', () => {
  const commands = [];
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    supportsRichText: true,
    onFormat: command => commands.push(command)
  });
  assert.ok(composer.controls.formatButtons.bold);
  composer.controls.formatButtons.bold.click();
  assert.deepEqual(commands, ['bold']);

  const plain = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()]
  });
  assert.equal(plain.controls.formatToolbar.hidden, true);
});

test('attachments are display-only metadata and can be removed by the host callback', () => {
  let removed = null;
  let selected = false;
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    attachments: [{
      attachmentId: 'att-1',
      fileName: 'report.docx',
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: 2048
    }],
    onRemoveAttachment: attachmentId => { removed = attachmentId; },
    onSelectAttachments: () => { selected = true; }
  });

  assert.equal(composer.getDraft().attachments[0].fileName, 'report.docx');
  assert.equal('filePath' in composer.getDraft().attachments[0], false);
  composer.controls.selectAttachmentsButton.click();
  assert.equal(selected, true);
  findControl(composer.controls.attachmentList, 'remove-attachment').click();
  assert.equal(removed, 'att-1');
});

test('no-account fallback explains attachment and batch limitations', () => {
  let managed = false;
  let opened = false;
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [],
    onManageAccounts: () => { managed = true; },
    onOpenMailApp: draft => { opened = Boolean(draft); }
  });

  assert.equal(composer.controls.senderSelect.disabled, true);
  assert.match(collectText(composer.element), /attachments may need to be added manually/i);
  assert.match(collectText(composer.element), /mail merge is not available/i);
  composer.controls.manageAccountsButton.click();
  composer.controls.defaultMailButton.click();
  assert.equal(managed, true);
  assert.equal(opened, true);
});

test('validation errors and provider outcomes are announced without overstating delivery', () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()]
  });

  composer.setValidation({
    errors: [{ code: 'EMAIL_INVALID_ADDRESS', message: 'Check the recipient address.' }],
    warnings: [{ code: 'EMAIL_DUPLICATE_RECIPIENT', message: 'A recipient appears more than once.' }]
  });
  assert.match(collectText(composer.controls.validation), /Check the recipient address/);
  assert.match(collectText(composer.controls.validation), /appears more than once/);

  composer.setDeliveryResult({ status: 'accepted' });
  assert.match(collectText(composer.controls.status), /provider accepted/i);
  assert.match(collectText(composer.controls.status), /inbox delivery is not confirmed/i);

  composer.setDeliveryResult({ status: 'unknown' });
  assert.match(collectText(composer.controls.status), /could not confirm/i);
});

test('batch review requires a separate confirmation and reports per-message outcomes', () => {
  let confirmed = null;
  let paused = false;
  let cancelled = false;
  const messages = [
    { draftId: 'draft-1', to: [{ address: 'one@example.com' }], subject: 'First', body: 'Hello' },
    { draftId: 'draft-2', to: [{ address: 'two@example.com' }], subject: 'Second', body: 'Hello' }
  ];
  const batch = createEmailBatchReview({
    document: createDocument(),
    sender: makeSender(),
    messages,
    onConfirm: (items, confirmation) => { confirmed = { items, confirmation }; },
    onPause: () => { paused = true; },
    onCancel: () => { cancelled = true; }
  });

  assert.equal(batch.controls.confirmButton.disabled, true);
  batch.controls.confirmCheckbox.checked = true;
  batch.controls.confirmCheckbox.dispatch('change');
  batch.controls.confirmButton.click();
  assert.ok(confirmed);
  assert.equal(confirmed.confirmation.confirmed, true);

  batch.setProgress({
    state: 'sending',
    completed: 1,
    accepted: 1,
    rejected: 0,
    unknown: 0,
    cancelled: 0,
    results: [{ draftId: 'draft-1', status: 'accepted' }]
  });
  assert.match(collectText(batch.controls.progressStatus), /1 of 2/i);
  assert.match(collectText(batch.controls.messageList), /provider accepted/i);
  batch.controls.pauseButton.click();
  batch.controls.cancelButton.click();
  assert.equal(paused, true);
  assert.equal(cancelled, true);
});
