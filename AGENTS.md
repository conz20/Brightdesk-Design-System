# Brightdesk Design System contributor instructions

## Repository purpose and portfolio

Brightdesk Design System is the shared visual, typography, motion, interaction and accessibility foundation for the Brightdesk desktop products. It is shared engineering infrastructure, not a customer product.

The customer portfolio contains exactly ten products: Pages, Sheets, Decks, Notes, Database, Forms, Lists, Planner, To Do and Workspace. Brightdesk Office Suite is their shared desktop experience, not an eleventh product. Brightdesk-AI is private internal engineering tooling, not a product. Brightdesk-Wiki is the separate Help website. Brightdesk-Services is optional owner-operated experimental infrastructure and must not become a customer runtime dependency.

Do not introduce Outlook, OneDrive, Teams or other unapproved products. Do not reclassify shared infrastructure as a customer product.

## Toolchains and compatibility

Use Node.js **26.14.0 LTS** for package scripts, tests, validation and CI. This repository does not use Rust, Electron or electron-builder; do not add them merely to match other repositories.

Keep `package.json`, `package-lock.json`, README instructions and workflow pins aligned. Before future changes, check the official stable upstream version and security advisories. Use stable releases only; exclude Alpha, Beta, Release Candidate, Nightly and other prereleases. Update code, tests, runtime pins and documentation together. Do not downgrade a toolchain or weaken checks to force a pass.

## Design-system responsibilities

- Own reusable design tokens, themes, shared components, typography controls, icon and artwork integration, focus states, keyboard behaviour, reduced-motion handling and accessibility foundations.
- Keep Suite navigation, outer product-window navigation and contextual navigation within individual product workspaces distinct. A shared component update must not silently collapse these separate roles.
- Preserve the approved original Brightdesk branding and each product's distinct identity.
- Keep shared components framework-neutral where designed to be reusable. Do not introduce a framework or runtime dependency without a demonstrated need and compatibility review.
- Keep the font picker local-first. It may display installed system fonts and approved locally installed/bundled Brightdesk fonts. A catalogue entry without an installed verified face must not be presented as immediately usable.
- Any download/install UI must call an explicit consumer-provided action. The design system must not implement its own third-party font download, remote font server, OS-level installation, privilege elevation or background network request.
- Do not claim consumer-product adoption merely because a component exists in this repository. Verify product wiring separately.

## Customer and privacy commitments

Brightdesk is free forever. Do not add subscriptions, trials, paid tiers, billing, customer accounts, sign-in, passwords, profiles, activation codes or licence servers.

Do not add telemetry, analytics, advertising, crash reporting, customer-content uploads, cloud storage, cloud synchronisation, hosted collaboration or remote processing of customer documents or text. Customer product internet access is limited to official Brightdesk product updates and Brightdesk-controlled language-resource discovery, download and update. Do not add third-party runtime dictionary or font downloads.

The design system must not depend on Brightdesk-Services, Brightdesk-AI, hosted previews or other optional services to work.

## Brand and third-party assets

Use original Brightdesk names, code, interface design, icons, SVGs, fonts and artwork. Microsoft is a capability and workflow reference, not a source of copied code, logos, proprietary assets or distinctive trade dress. Adobe is a capability reference only; never install, bundle, depend on, integrate with or require Adobe software or services.

Free download availability does not prove redistribution, embedding or modification rights. For third-party fonts, icons, illustrations and other assets, require exact source, version, licence, attribution, reserved-name and SHA-256 evidence. Keep uncertain assets out of customer packages. Preserve third-party notices in distributed packages.

## Development and verification

- Work from current `main` on dedicated feature branches and use pull requests.
- Read this guide, the README and relevant design, typography, accessibility and asset-licensing documentation before changing behaviour.
- Add regression tests for component behaviour, API validation, focus/keyboard interaction, responsive states, reduced motion and typography axes.
- Run `npm ci --no-audit --no-fund` and `npm run verify` on Node.js 26.14.0 for code/configuration changes.
- Add `npm pack --dry-run` when changing package contents or publishing configuration; this inspects output and does not publish.
- Keep quality CI read-only. Do not add workflows that publish, push source changes or modify release assets from ordinary PR runs.
- Do not create a release or publish a package without an explicitly published, owner-approved release tag and the repository's release safeguards.
- Do not change repository visibility, permissions, branch protection, secrets, billing, Actions spending limits or hosted/self-hosted runner registration without explicit owner approval.
- Do not claim accessibility, native app rendering, cross-platform behaviour or portfolio-wide adoption without exact evidence from the relevant consumer and environment.
