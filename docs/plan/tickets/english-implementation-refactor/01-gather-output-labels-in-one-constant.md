# 01 — Gather output labels in one constant

- **Date:** 2026-12-09
- **Status:** ready
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/english-implementation-refactor.md

## What to build
Every Indonesian label the renderer puts in the docx (cover labels, list titles, "Bab", table column names, and similar) lives in one named constant instead of scattered string literals. Structure detection that matches Indonesian text (for example recognizing "Bab N" headings) reads the same constant. Rendering behavior does not change. This is the prefactor for ticket 02.

## Acceptance criteria
- [ ] The renderer has one named constant holding all Indonesian output labels; no label literal remains elsewhere in the renderer logic.
- [ ] The existing test suite passes unchanged.
- [ ] The text of `document.xml` rendered from `contoh.md` equals the text before the change.
