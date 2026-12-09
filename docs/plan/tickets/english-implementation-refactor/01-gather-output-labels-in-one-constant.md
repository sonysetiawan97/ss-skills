# 01 — Gather output labels in one constant

- **Date:** 2026-12-09
- **Status:** done
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/english-implementation-refactor.md
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Suggestions:**
  - [clean:speculative-generality] render-docx.mjs:149 — `new RegExp(`^${LABEL.bab} ...`)` does not escape the label; fine for "Bab", breaks if a label gains regex characters.
  - [clean:duplication] render-docx.mjs:151-152 — `LABEL.x.length + 2` encodes the `": "` separator length twice; name it once.
  - unverified: acceptance criterion 3 (document.xml text identical before/after) not diffed by reviewer; 15 existing tests pass unchanged.

## What to build
Every Indonesian label the renderer puts in the docx (cover labels, list titles, "Bab", table column names, and similar) lives in one named constant instead of scattered string literals. Structure detection that matches Indonesian text (for example recognizing "Bab N" headings) reads the same constant. Rendering behavior does not change. This is the prefactor for ticket 02.

## Acceptance criteria
- [ ] The renderer has one named constant holding all Indonesian output labels; no label literal remains elsewhere in the renderer logic.
- [ ] The existing test suite passes unchanged.
- [ ] The text of `document.xml` rendered from `example.md` equals the text before the change.
