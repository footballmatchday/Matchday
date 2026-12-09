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

- [ ] **Step 1: Write tests** for local-over-cloud precedence on duplicate IDs, exclusion of deleted IDs from both sources, and preservation of distinct records without IDs.
- [ ] **Step 2: Run** `npm test` and verify the new tests exercise the current helper.
- [ ] **Step 3: Change implementation only if a test demonstrates a real defect.**
- [ ] **Step 4: Run** `npm test` again and verify all tests pass.

### Task 2: Make dependency risk visible in CI

**Files:**
- Modify: `.github/workflows/android.yml`

**Interfaces:**
- Consumes: package lock and npm audit JSON output.
- Produces: concise summaries for all dependency advisories and production-only advisories.

- [ ] **Step 1: Add a non-blocking audit step** after `npm ci`, saving JSON to the runner temp directory.
- [ ] **Step 2: Print only package name, severity, direct/transitive status, advisory title/URL, and suggested fix availability.**
- [ ] **Step 3: Run the Android workflow** and inspect the actual advisory report before changing dependencies.
- [ ] **Step 4: Confirm the normal test and Android build steps still complete.

### Task 3: Verify the audit branch

**Files:**
- All files changed in Tasks 1–2.

- [ ] **Step 1: Run** `npm test`.
- [ ] **Step 2: Run** `npm run build`.
- [ ] **Step 3: Inspect Git diff** for accidental changes to product behavior, credentials, or user data.
- [ ] **Step 4: Keep changes in a pull request until CI passes; do not merge or deploy automatically.**
