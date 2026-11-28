# Brightdesk Security Policy

**Repository:** Brightdesk-Design-System  
**Owner model:** Owner-controlled; repository access requires explicit approval for this repository and task.

## Supported versions

The Brightdesk 0.1.0 release is in preparation. Security fixes are assessed against the default `main` branch and the exact affected commit. Shared design-system releases must identify their source revision and bundled asset versions.

## Reporting a vulnerability

Do not publish vulnerability details, exploit steps, credentials, private data or unreleased security information in public issues, pull requests, discussions or commits.

- **Public repositories:** Use GitHub's **Security → Report a vulnerability** option only when it is visible and enabled. A `SECURITY.md` file alone does not enable private vulnerability reporting.
- **If private reporting is unavailable:** Request a private reporting route without technical details, exploit code, secrets or sensitive material.
- **Private repositories:** Use an owner-approved private channel. Do not copy private source, design files or build output to an unapproved external service.

No bug bounty or fixed response-time commitment is offered. Use synthetic examples and never attach personal information, tokens, signing keys or recovery codes.

## Scope and asset provenance

This policy covers design tokens, components, themes, original icons, SVG artwork, typography, accessibility specifications, design documentation, dependencies and packaged assets.

Keep original Brightdesk artwork distinguishable from third-party assets. Record the source, exact version, licence, required attribution, modification/embedding permissions and SHA-256 digest for third-party resources. Do not infer redistribution rights from free download access. Quarantine assets with incomplete provenance or unclear licence terms.

Customer-facing products must use approved original Brightdesk assets and must not imply Microsoft, Adobe or other third-party affiliation.

## Response and handling

- Treat reports as confidential and share details only with people explicitly approved by the project owner.
- Preserve the minimum non-sensitive evidence needed to investigate.
- Revoke or rotate exposed credentials; removing them from a later commit is not sufficient.
- Record affected asset/component, provenance, fix commit and verification.
- Coordinate public disclosure only after the issue and fix have been assessed.

## Repository access

A report, issue, pull request, fork or contribution does not grant repository access. CODEOWNERS requests review but does not enforce it unless a matching branch rule requires code-owner approval.

## Release security

Do not publish design assets until their source and licence evidence are complete. Include required third-party notices with distributed packages. Do not claim trademark registration or ownership merely because an SVG or copyright mark exists.
