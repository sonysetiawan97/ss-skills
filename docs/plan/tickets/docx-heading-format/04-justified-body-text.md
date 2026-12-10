# 04 — Justified body text

- **Date:** 2026-12-10
- **Status:** done
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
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

Review suggestions (ss-code-review-001), not applied:

- [clean:duplication] `render-docx.mjs:70,76`: the rule "body text is justified" is written twice. Direction: one `bodyParagraph` helper that both `paragraphOf` and `list` call.
- [clean:tests] `render.test.mjs:134`: `justified` renders the fixture again on every call and repeats the lookup of `find` in the chapter heading test. Direction: render each fixture once and share one paragraph lookup helper.
