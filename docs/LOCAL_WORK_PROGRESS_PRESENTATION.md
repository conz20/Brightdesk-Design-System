# Local background-work presentation

> **Status:** Design guidance for future product integrations. This document adds no runtime component and does not change any product's job execution or persistence model.

## Ownership

Brightdesk Design System owns reusable presentation patterns for local background work. The Suite architecture, Common-Libs and Engine own the shared processing and metadata boundaries; each product owns its operation, persistence, cancellation and recovery behavior.

See the [portfolio hand-off map](https://github.com/conz20/Brightdesk-suite/blob/main/docs/architecture/REPOSITORY_HANDOFF_MAP.md) and [canonical local media/background-work architecture](https://github.com/conz20/Brightdesk-suite/blob/main/docs/architecture/LOCAL_MEDIA_AND_BACKGROUND_WORK.md).

## States to present

When a product introduces a local long-running operation, its UI should distinguish the contract states:

- **Queued** — waiting to start.
- **Running** — processing is active; show the current stage and progress only when the operation can report it honestly.
- **Succeeded** — completed successfully.
- **Failed** — stopped with a useful, sanitised error and an explicit, validated retry action when retry is safe.
- **Cancelled** — the user or system stopped the operation.
- **Interrupted** — an operation was left running when the app closed or the device restarted; the product must decide whether a validated checkpoint permits resume or whether the user must retry.

The shared Common-Libs job record uses queued, running, succeeded, failed and cancelled. "Interrupted" is a user-facing recovery presentation derived by the product after restart; it is not a new persisted state in the current proposed common contract.

## Presentation rules

1. Use the existing `--bd-motion-progress` and `.bd-motion-progress` foundation for determinate progress where a meaningful value exists.
2. Never invent percentages or imply a time estimate when the operation cannot provide reliable progress.
3. Keep the stage/status text visible and understandable without animation.
4. Make cancellation availability explicit; hide or disable it only when the product operation genuinely cannot be cancelled safely.
5. Offer retry only when the product has validated that retry will not duplicate or corrupt work.
6. Preserve the user's source file and previously committed product data when an operation fails.
7. Use concise, sanitised error text. Do not expose document contents, private local paths, credentials or raw implementation traces.
8. Keep keyboard focus visible and controls keyboard operable. Motion must never be the only status signal.
9. Respect `prefers-reduced-motion: reduce`; progress and completion remain understandable when animation is disabled.
10. Use the canonical motion tokens and opt-in classes in [MOTION_FOUNDATION.md](MOTION_FOUNDATION.md). Do not create a competing timing or animation system.

## Out of scope

- Job scheduling, queues, worker implementation and persistence.
- Product-specific progress semantics, undo, retry safety and recovery decisions.
- Remote job systems, hosted queues, cloud services or provider progress.
- Automatic download of user-selected URLs or any customer-content upload.
- New branding, third-party artwork or application-level feature claims.

## Verification

A product consumer must test normal-motion and reduced-motion presentation, keyboard use, status announcements, cancellation availability, failed/retry states and restart/interrupted states using that product's real local workflow. A design-system test alone does not prove the product integration works.
