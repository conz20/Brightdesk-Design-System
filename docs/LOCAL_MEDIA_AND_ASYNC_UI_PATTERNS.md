# Local media and shared interaction pattern review

**Reviewed source:** `storytold/artcraft`, tag `artcraft-v0.41.1`, commit `07ebde1454d4bc99f0d9add90618fb4d871f6b1d`.

## Existing Brightdesk foundation

Brightdesk-Design-System already owns the canonical tokens, product-window layout, focus treatment, reduced-motion rules, local progress presentation and shared accessible controls. It also has Brightdesk-native file drop and typography controls. These remain authoritative; the ArtCraft interface is not a replacement design system.

## Source components examined

- `frontend/libs/components/file-uploader/`: React drag/drop file-uploader UI built around a third-party drag/drop package. It is not copied; Brightdesk already has its own local file-drop control and package/security policy.
- `frontend/libs/components/video-editor/src/lib/components/ui/font-picker.tsx`: editor-specific font control. Its associated font workflow includes remote Google Fonts lookup and editor state. It is not suitable for Brightdesk's offline local font contract.
- `frontend/libs/components/video-editor/src/lib/commands/`: command and batch-command foundation. A framework-neutral adaptation is proposed separately in Common-Libs PR #24; it is not part of this repository's UI component set.
- `artcraft-native/src/backend/media_cache.rs`: egui/texture and remote-media cache behaviour. It is not compatible with Brightdesk's Electron renderer or offline boundary and is not copied.

## Patterns to preserve in Brightdesk

For new local import and preview interfaces, use the existing Brightdesk controls and make the lifecycle explicit: selected locally, validating, processing, ready, failed, cancelled and interrupted. Keep errors actionable and avoid implying that a file is accepted just because a drop event occurred.

Any preview UI must disclose when no installed font or preview renderer is available. Keep keyboard navigation, accessible names, visible focus, reduced-motion support and bounded progress presentation consistent with this repository's existing rules.

## Exclusions

Do not introduce ArtCraft CSS, React components, logos, colours, type styling, third-party drag/drop dependencies, remote font APIs, CDN media URLs, provider-specific generation controls or egui textures. Do not replace existing Brightdesk forms or drop zones with an unreviewed upstream widget.

## Adoption status

No ArtCraft UI component or theme asset was copied to this repository. This is a compatibility review. Any future component adaptation must be a small Brightdesk-native implementation with its own regression and accessibility tests.