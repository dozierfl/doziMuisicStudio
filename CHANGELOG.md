# Changelog

## Sprint 8.0 — The Great Refactor

- Replaced concept-specific project fields with reusable, versioned `concept`
  and `lyrics` creative assets.
- Added shared helpers for empty assets, current-version content, and version ID
  allocation.
- Added transparent, in-place migration for both legacy multi-project storage
  and the original single-project storage format.
- Preserved legacy current content even when it was missing from version
  history.
- Updated the dashboard, workspace, and version history to use the new concept
  model without visual or API changes.
- Expanded storage tests to cover all supported migration paths.
- Verified the sprint with `npm run verify`.
