# 06 — Integrate and verify

- **Date:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 04 English skill and references, 05 Translate project docs
- **Source:** docs/spec/english-implementation-refactor.md

## What to build
Proof that the refactor changed no behavior and left no Indonesian outside the allowed places. A docx rendered from `example.md` at the pre-refactor commit (through a temporary git worktree) is compared, by the text of `word/document.xml`, with one rendered after the refactor. This ticket changes code only to fix a finding.

## Acceptance criteria
- [ ] All test suites pass.
- [ ] The text of `document.xml` rendered from `example.md` before and after is equal, apart from the English-named keys in the input.
- [ ] A `grep` for Indonesian prose and identifiers outside the allowed places (draft content, docx, label constant, word entries, the reference sample folder) finds nothing.
- [ ] No file refers to a renamed file by its old name.
- [ ] The temporary worktree is removed.
