# 04 — Justified body text

- **Date:** 2026-12-10
- **Status:** ready
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/docx-heading-format.md

## What to build

The Author renders a draft and the body paragraphs and list items (bulleted and numbered, all levels) in the docx are justified. Table cells, Table Captions, Figure Captions, code blocks, headings, and the cover keep their current alignment.

The skill README mentions that body text is justified.

## Acceptance criteria

- [ ] In `document.xml` rendered from the example draft, body paragraphs and list items are justified (PRD AC29).
- [ ] Table cells, captions, and code-block lines are not justified.
- [ ] The scripts test suite passes.
- [ ] The skill README mentions justified body text.
