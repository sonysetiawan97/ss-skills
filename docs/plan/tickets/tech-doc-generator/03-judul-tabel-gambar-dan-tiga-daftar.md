# 03 — Numbered table and figure captions and three lists

- **Date:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 01 — Script scaffold and minimal renderer
- **Source:** docs/spec/tech-doc-generator.md
- **Status notes:** Review suggestions: (1) [clean:function-size] `body()` in render-docx.mjs:68 handles captions, numbering, and tables at once; split it when it grows. (2) [clean:duplication] the reset `counter = { table: 0, figure: 0 }` is written three times in `body()`.

## What to build

The Author writes a `table: <caption>` line above a table and a `figure: <caption>` line below a figure. The renderer turns them into Table Captions and Figure Captions numbered per Chapter (Tabel 3.2, Gambar 2.1), with the paragraph styles "Judul Tabel" and "Judul Gambar". Markdown tables are rendered as docx tables. In this ticket a figure may still be a placeholder; inserting the PNG is in ticket 05.

The front matter pages after the cover hold, in order:
- "Riwayat Perubahan" from the table under `# Riwayat Perubahan` in the draft. This table has no Table Caption and is not in the List of Tables.
- The Table of Contents, a TOC field for level 1-3 headings.
- The List of Tables and the List of Figures, style-based TOC fields for the styles "Judul Tabel" and "Judul Gambar".

The docx is set so that Microsoft Word offers to update the fields when the file is opened.

## Acceptance criteria

- [ ] The table caption comes before its table in the document XML, and the figure caption comes after its figure.
- [ ] Numbers restart per Chapter: the first table in Chapter 3 is numbered 3.1 even though Chapter 2 holds a table. Tables and figures in an Appendix are also numbered in a consistent way.
- [ ] Tables on the cover and in "Riwayat Perubahan" are not numbered and do not use the style "Judul Tabel".
- [ ] The document XML holds three TOC fields: one for level 1-3 headings, one based on the style "Judul Tabel", and one based on the style "Judul Gambar".
- [ ] The document settings ask Word to update fields on open.
- [ ] `node --test` checks the order and numbers of captions, the three TOC fields, and that the "Riwayat Perubahan" table has no caption.
