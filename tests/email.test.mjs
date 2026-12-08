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
    draftId: 'draft-1',
    senderId: 'sender-1',
    to: [{ address: 'reader@example.com', displayName: 'Reader' }],
    cc: [],
    bcc: [],
    subject: 'A Brightdesk document',
    textBody: 'Please see the document attached.',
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
  assert.equal(composer.getDraft().cc.length, 1);
  assert.equal(composer.getDraft().cc[0].address, 'copy@example.com');

  composer.controls.recipientInputs.bcc.value = 'reader@example.com';
  composer.controls.recipientAddButtons.bcc.click();
  assert.equal(composer.getDraft().bcc.length, 1);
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
  const secondRecipient = composer.controls.recipientLists.to.children[1];
  const remove = findControl(secondRecipient, 'remove-recipient');
  assert.ok(remove);
  assert.match(remove.getAttribute('aria-label'), /second@example.com/i);
  remove.click();
  assert.equal(composer.getDraft().to.length, 1);
});

test('Email composer keeps preview data as text and requires separate confirmation before send', () => {
  let previewed = null;
  let sent = null;
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    initialDraft: makeDraft({ textBody: '<script>do not execute</script>' }),
    onPreview: draft => { previewed = draft; },
    onSend: (draft, confirmation) => { sent = { draft, confirmation }; }
  });

  composer.controls.previewButton.click();
  assert.equal(composer.controls.previewPanel.hidden, false);
  assert.equal(previewed.textBody, '<script>do not execute</script>');
  assert.match(collectText(composer.controls.previewPanel), /<script>do not execute<\/script>/);
  assert.equal(composer.controls.sendButton.disabled, true);

  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  assert.equal(composer.controls.sendButton.disabled, false);
  composer.controls.sendButton.click();

  assert.ok(sent);
  assert.equal(sent.confirmation.confirmed, true);
  assert.equal(sent.confirmation.draftId, 'draft-1');
  assert.equal(sent.confirmation.senderId, 'sender-1');
  assert.equal(sent.confirmation.recipientCount, 1);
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

test('no-account fallback previews the message and requires explicit confirmation before opening the mail app', async () => {
  let managed = false;
  let openedDraft = null;
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [],
    initialDraft: makeDraft({ senderId: '', textBody: 'Write this in your email.' }),
    onManageAccounts: () => { managed = true; },
    onOpenMailApp: async draft => { openedDraft = draft; return { ok: true }; }
  });

  assert.equal(composer.controls.senderSelect.disabled, true);
  assert.match(collectText(composer.element), /attachments may need to be added manually/i);
  assert.match(collectText(composer.element), /default mail app.*draft/i);
  assert.match(collectText(composer.element), /mail merge is not available/i);
  composer.controls.manageAccountsButton.click();
  composer.controls.defaultMailButton.click();

  assert.equal(managed, true);
  assert.equal(composer.controls.previewPanel.hidden, false);
  assert.equal(composer.controls.sendButton.textContent, 'Open default mail app');
  assert.equal(composer.controls.sendButton.disabled, true);
  assert.equal(openedDraft, null);

  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  assert.equal(composer.controls.sendButton.disabled, false);
  composer.controls.sendButton.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(openedDraft);
  assert.equal(openedDraft.textBody, 'Write this in your email.');
  assert.match(collectText(composer.controls.status), /draft opened/i);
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
    { draftId: 'draft-1', to: [{ address: 'one@example.com' }], subject: 'First', textBody: 'Hello' },
    { draftId: 'draft-2', to: [{ address: 'two@example.com' }], subject: 'Second', textBody: 'Hello' }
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

test('sender display metadata rejects header control characters', () => {
  assert.throws(() => createEmailComposer({
    document: createDocument(),
    senders: [makeSender({ emailAddress: 'writer@gmail.com\r\nBcc: attacker@example.com' })]
  }), /sender email/);
});

test('unsupported Cc and Bcc recipients remain visible and must be removed before preview', () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    capabilities: { supportsCc: false, supportsBcc: false },
    initialDraft: makeDraft({
      cc: [{ address: 'copy@example.com' }],
      bcc: [{ address: 'blind@example.com' }]
    }),
    onSend: () => {}
  });

  assert.equal(composer.controls.recipientSections.cc.hidden, false);
  assert.equal(composer.controls.recipientSections.bcc.hidden, false);
  assert.equal(composer.controls.recipientInputs.cc.disabled, true);
  assert.equal(composer.controls.recipientInputs.bcc.disabled, true);
  composer.controls.previewButton.click();
  assert.match(collectText(composer.controls.status), /does not support/i);
  assert.equal(composer.controls.previewPanel.hidden, true);
});

test('batch review rejects Cc or Bcc data that the selected sender cannot send', () => {
  assert.throws(() => createEmailBatchReview({
    document: createDocument(),
    sender: makeSender(),
    capabilities: { supportsCc: false },
    messages: [{
      draftId: 'draft-1',
      to: [{ address: 'one@example.com' }],
      cc: [{ address: 'copy@example.com' }],
      textBody: 'Hello'
    }],
    onConfirm: () => {}
  }), /does not support Cc/);
});

test('batch review previews Cc, Bcc and attachment metadata before confirmation', () => {
  const batch = createEmailBatchReview({
    document: createDocument(),
    sender: makeSender(),
    messages: [{
      draftId: 'draft-1',
      to: [{ address: 'one@example.com' }],
      cc: [{ address: 'copy@example.com' }],
      bcc: [{ address: 'blind@example.com' }],
      subject: 'A document',
      textBody: 'Please review.',
      attachments: [{
        attachmentId: 'att-1',
        fileName: 'report.pdf',
        contentType: 'application/pdf',
        sizeBytes: 1024
      }]
    }],
    onConfirm: () => {}
  });
  const preview = collectText(batch.controls.previewPanel);
  assert.match(preview, /Cc: copy@example.com/);
  assert.match(preview, /Bcc: blind@example.com/);
  assert.match(preview, /report.pdf/);
});

test('selected local text signature appears in preview and final draft payload', () => {
  let sent = null;
  const newline = String.fromCharCode(10);
  const signatureText = ['Regards,', 'Brightdesk Writer'].join(newline);
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [makeSender()],
    signatures: [{ id: 'sig-work', label: 'Work', text: signatureText }],
    initialDraft: makeDraft({ signatureId: 'sig-work' }),
    onSend: (draft, confirmation) => { sent = { draft, confirmation }; }
  });

  composer.controls.previewButton.click();
  assert.match(collectText(composer.controls.previewPanel), /Regards,/);
  assert.equal(
    composer.getDraft().textBody,
    ['Please see the document attached.', signatureText].join(newline + newline)
  );
  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  composer.controls.sendButton.click();
  assert.ok(sent);
  assert.equal(
    sent.draft.textBody,
    ['Please see the document attached.', signatureText].join(newline + newline)
  );
  assert.equal('signatureId' in sent.draft, false);
});

test('default mail-app fallback reports a host rejection instead of claiming it opened', async () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [],
    initialDraft: makeDraft({ senderId: '' }),
    onOpenMailApp: async () => ({
      ok: false,
      message: 'The default mail app could not be opened.'
    })
  });

  composer.controls.defaultMailButton.click();
  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  composer.controls.sendButton.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(collectText(composer.controls.status), /default mail app could not be opened/i);
});

test('default mail-app fallback tells the user to add attachments manually after a successful handoff', async () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [],
    initialDraft: makeDraft({ senderId: '' }),
    attachments: [{
      attachmentId: 'att-1',
      fileName: 'report.docx',
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      sizeBytes: 2048
    }],
    onOpenMailApp: async () => ({
      ok: true,
      attachmentsRequireManualAdd: true
    })
  });

  composer.controls.defaultMailButton.click();
  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  composer.controls.sendButton.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(collectText(composer.controls.status), /add.*attachments manually/i);
});

test('default mail-app fallback reports rejected promises without an unhandled error', async () => {
  const composer = createEmailComposer({
    document: createDocument(),
    senders: [],
    initialDraft: makeDraft({ senderId: '' }),
    onOpenMailApp: () => Promise.reject(new Error('No mail handler'))
  });

  composer.controls.defaultMailButton.click();
  composer.controls.confirmCheckbox.checked = true;
  composer.controls.confirmCheckbox.dispatch('change');
  composer.controls.sendButton.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.match(collectText(composer.controls.status), /could not open your default mail app/i);
});
