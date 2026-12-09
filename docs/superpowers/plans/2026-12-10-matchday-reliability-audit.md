# MATCHDAY Reliability Audit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve MATCHDAY's automated verification and expose dependency/security risks without changing user data, authentication behavior, or existing product features.

**Architecture:** Keep the existing single-page HTML, Capacitor build, Node test runner, GitHub Actions, and Supabase project. Add focused regression tests and non-blocking dependency-audit reporting first; use the resulting evidence to decide any dependency updates separately.

**Tech Stack:** Node.js 22, node:test, npm audit, GitHub Actions, Capacitor 7, Supabase.

**Spec:** This plan and the existing MATCHDAY requirements documented in the repository and current product behavior.

## Global Constraints
- Do not restart or migrate the application.
- Do not delete or rewrite user data, auth accounts, local storage, Supabase rows, Storage files, or Premium entitlements.
- Do not change live Supabase schema, RLS, Edge Functions, auth settings, billing, or production deployment in this audit branch.
- Do not use `npm audit fix --force` or unpinned dependency ranges.
- Keep the existing `npm test` and `npm run build` commands compatible.
- Keep the existing app features and Capacitor identifiers unchanged.

## Review Focus
- Cloud/local merge precedence and deleted-record handling must remain deterministic.
- Records without IDs must not be silently lost by the merge helper.
- Dependency audit findings must be visible without masking or blocking the Android build.
- The audit workflow must not print secrets or user data.
- Existing build and app guardrails must continue to pass.

---

### Task 1: Add focused data merge regression tests

**Files:**
- Create: `tests/data-merge.test.cjs`
- Read-only dependency: `data-merge.js`

**Interfaces:**
- Consumes: `mergeRecordsById(cloudRows, localRows, deletedIds)`
- Produces: regression coverage for duplicate IDs, deleted IDs, and id-less rows.

- [x] **Step 1: Write tests** for local-over-cloud precedence on duplicate IDs, exclusion of deleted IDs from both sources, and preservation of distinct records without IDs.
- [x] **Step 2: Run** `npm test` and verify the new tests exercise the current helper.
- [x] **Step 3: Change implementation only if a test demonstrates a real defect.** No helper change was needed; existing behavior passed the new cases.
- [x] **Step 4: Run** `npm test` again and verify all tests pass.

### Task 2: Make dependency risk visible in CI

**Files:**
- Modify: `.github/workflows/android.yml`

**Interfaces:**
- Consumes: package lock and npm audit JSON output.
- Produces: concise summaries for all dependency advisories and production-only advisories.

- [x] **Step 1: Add a non-blocking audit step** after `npm ci`, saving JSON to the runner temp directory.
- [x] **Step 2: Print only package name, severity, direct/transitive status, advisory title/URL, and suggested fix availability.**
- [x] **Step 3: Run the Android workflow** and inspect the actual advisory report before changing dependencies.
- [x] **Step 4: Confirm the normal test and Android build steps still complete.

### Task 3: Verify the audit branch

**Files:**
- All files changed in Tasks 1–2.

- [x] **Step 1: Run** `npm test` — 13 tests passed, 0 failed.
- [x] **Step 2: Run** `npm run build` — completed successfully in GitHub Actions.
- [x] **Step 3: Inspect Git diff** — changes are limited to tests, CI reporting, and this plan; no app behavior, credentials, or user data changed.
- [x] **Step 4: Keep changes in a pull request until CI passes; do not merge or deploy automatically.** PR #223 remains open and unmerged.

## Dependency audit findings (2026-12-09)

- All dependencies: 3 advisories — 1 high and 2 critical.
- Production dependencies only: 0 advisories.
- Direct development/build dependencies affected: `@capacitor/android` (critical) and `@capacitor/cli` (high).
- Transitive dependency affected: `tar` (critical), through the Capacitor CLI dependency tree.
- npm reports a compatible patch path at Capacitor `7.6.11`. Do not hand-edit the lockfile; perform the update with npm, then run the full Android build and regression suite in a separate dependency-update change.
- These advisories are reported, not fixed, by this audit PR. The Android build tooling still needs a verified security update before release.
