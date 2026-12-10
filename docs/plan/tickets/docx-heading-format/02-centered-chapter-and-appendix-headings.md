# 02 — Centered Chapter and Appendix headings

- **Date:** 2026-12-10
- **Status:** done · unverified: manual Microsoft Word check of Daftar Isi one-line `BAB 2 Arsitektur Sistem` (PRD AC23)
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/docx-heading-format.md

## What to build

The Author renders a draft and every Chapter heading in the docx is centered on two lines: `BAB N` (label in capitals), then the title as written in the draft. `# Bab 2 Arsitektur Sistem` becomes "BAB 2" / "Arsitektur Sistem" in one Heading 1 paragraph, so Daftar Isi keeps one entry per Chapter. The `Lampiran` heading is centered on one line with its text unchanged. Section and Subsection headings stay left-aligned. Draft syntax, page breaks, and Tabel/Gambar numbering per Chapter do not change.

The skill README describes the new Chapter heading layout.

## Acceptance criteria

- [ ] In `document.xml` rendered from the example draft, the Bab 1 heading is a centered Heading 1 paragraph holding `BAB 1`, a line break, then `Pendahuluan` (PRD AC22).
- [ ] The `Lampiran` heading is a centered Heading 1 paragraph holding `Lampiran` unchanged.
- [ ] Heading 2 and Heading 3 paragraphs are not centered.
- [ ] Table and figure captions are still numbered per Chapter.
- [ ] The existing "headings 1-3 and paragraphs appear verbatim" test is updated to the new Chapter text; the scripts test suite passes.
- [ ] Manual, in Microsoft Word after updating fields: Daftar Isi shows `BAB 2 Arsitektur Sistem` as one entry on one line (PRD AC23). If it shows two lines, split the two lines another way inside the renderer while keeping one entry per Chapter.
- [ ] The skill README describes the centered two-line Chapter heading and the centered `Lampiran`.

## Status notes

Review suggestions (ss-code-review-001), not applied:

- [clean:function-size] `skills/tech-doc-generator/scripts/render-docx.mjs:144` — the heading branch of `body()` mixes Chapter-number tracking, page-break rules, and heading layout, and the regex result `m` means a Chapter at depth 1 and an appendix letter at depth 2. Direction: extract the heading paragraph into its own function and name the Chapter number apart from the appendix letter.
- [clean:tests] `skills/tech-doc-generator/scripts/render.test.mjs:47` — one test covers the Chapter heading, `Lampiran`, and the lower levels. Direction: one behaviour-named test per concept.
- [clean:duplication] `skills/tech-doc-generator/scripts/render.test.mjs:48` — `find` repeats the paragraph lookup that `breaksBefore` does at line 109. Direction: one shared lookup helper.
