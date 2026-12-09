# 04 — Page layout and style

- **Date:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 01 — Script scaffold and minimal renderer
- **Source:** docs/spec/tech-doc-generator.md
- **Status notes:** Review suggestions: (1) [clean:function-size] `body()` in render-docx.mjs handles headings, numbering, page breaks, and blocks at once; split it when it grows. (2) [clean:duplication] the reset `counter = { table: 0, figure: 0 }` is written three times in `body()`.

## What to build

The docx produced by the renderer follows the layout of PRD R32-R35.

**Page breaks:**
- Every Chapter and Section starts on a new page, except the first Section, which continues directly after its Chapter heading.
- Every front matter part (cover, "Riwayat Perubahan", Table of Contents, List of Tables, List of Figures) and every Appendix starts on a new page.

**Page numbering:**
- The cover has no number.
- "Riwayat Perubahan" through the List of Figures use lowercase Roman numerals.
- Chapters and Appendices use Arabic numerals starting from 1.
- The page header holds the Document Title and the version.

**Style:**
- A4, Arial 11, 1.15 line spacing, 2.54 cm margins.
- Chapter titles 16 pt bold, Section titles 13 pt bold.
- Code blocks use Consolas 9 on a gray background.
- Table headers have a gray background.
- Bulleted and numbered lists, bold, italic, and inline code are rendered as in the markdown.

## Acceptance criteria

- [ ] There is no page break between the Chapter 2 heading and 2.1; there is a page break before 2.2 and before Chapter 3.
- [ ] Every Appendix and every front matter part starts on a new page.
- [ ] The cover part has no numbered footer; the front matter part uses lowercase Roman format; the body part uses Arabic format starting from 1.
- [ ] The page header of the front matter and body parts holds the Document Title and the version from the frontmatter.
- [ ] Paper size, font, spacing, margins, title sizes, code style, and table header background match the description above.
- [ ] Bulleted lists, numbered lists, bold, italic, and inline code appear as in the draft.
- [ ] `node --test` checks page breaks, page number format per part, and the page header content through the docx XML.
