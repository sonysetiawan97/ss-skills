# Spec: docx heading format

Source: the settled grilling decisions of 10 December 2026 (docx heading format fixes found in the poc-puskarda output), plus `docs/prd.md` R21, R23, R33, R35, R39, R51-R58 and AC13, AC22-AC29, which cover the same feature. This spec is a decision record for a fresh session: it assumes no shared context.

## Problem Statement

The Author reviewed a Technical Document rendered for poc-puskarda and found three format defects:

- Chapter headings are left-aligned and hold the label and the title on one line ("Bab 3 Spesifikasi Teknis"). The Author expects a centered heading with "BAB 3" on one line and the title on the next.
- Points inside a Section are written as unnumbered level-3 headings ("Ingress", "Dlq" under "3.2 API"). The Author expects them numbered "3.2.1 Ingress", "3.2.2 Dlq".
- The docx name prefix (`20261209-1141-`) is hard to read: the Author could not tell what `1141` means.
- The front-page titles (Riwayat Perubahan, Daftar Isi, Daftar Tabel, Daftar Gambar) are plain bold paragraphs, so they appear neither in Daftar Isi nor in the Word navigation pane. They are numbered with lowercase Roman numerals starting at Riwayat Perubahan; the Author expects Daftar Isi to be page I.
- Body text is left-aligned; the Author expects it justified.

## Solution

- The renderer outputs every Chapter heading centered on two lines: `BAB N`, then the title as written in the draft. `Lampiran` is centered on one line. Section and Subsection headings stay left-aligned.
- Every level-3 heading is a numbered Subsection (`3.2.1 Ingress`). The skill writes the number; `check-draft.mjs` rejects a missing or mismatched number, and any heading deeper than level 3.
- The docx name pattern stays `YYYYMMDD-HHmm-<slug>.docx`. The skill README explains the prefix: `HHmm` is local time in 24-hour format.
- The front pages after the cover become Daftar Isi (I), Daftar Tabel (II), Daftar Gambar (III), Riwayat Perubahan (IV), numbered with uppercase Roman numerals that run on with the pages. Their titles become centered Heading 1, so they appear in Daftar Isi and the navigation pane.
- Body paragraphs and list items are justified.

## User Stories

1. As an Author, I want each Chapter heading centered, so that the docx follows the common Indonesian document layout.
2. As an Author, I want "BAB N" and the Chapter title on separate lines, so that the label and the title read as two parts.
3. As an Author, I want the label in capitals ("BAB 1") and the title as written in the draft ("Pendahuluan"), so that only the label is emphasized.
4. As an Author, I want "Lampiran" centered on one line and not capitalized, so that the Appendix heading matches the Chapter headings in position without a label.
5. As an Author, I want Section and Subsection headings to stay left-aligned, so that only first-level headings stand out.
6. As a Primary Reader, I want Daftar Isi to show one line per Chapter ("BAB 2 Arsitektur Sistem"), so that the contents list stays compact.
7. As a Primary Reader, I want every level-3 heading numbered ("3.2.1 Ingress"), so that I can refer to a point by its number.
8. As an Author, I want `check-draft.mjs` to report a level-3 heading without a number, so that the agent cannot forget the number again.
9. As an Author, I want `check-draft.mjs` to report a level-3 number that does not match its parent Section, so that "3.3.1" under "3.2" is caught before review.
10. As an Author, I want `check-draft.mjs` to report any heading deeper than level 3, so that no heading is silently dropped by the renderer.
11. As an Author, I want points that are not important enough for a number written as paragraphs, so that the heading tree only holds numbered parts.
12. As an Author, I want the skill README to explain the docx name prefix with an example, so that I can read the render time from the file name.
13. As a Primary Reader, I want Daftar Isi to start on page I, so that the contents list opens the numbered front pages.
14. As a Primary Reader, I want the front pages in the order Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan, so that the three lists come first and the history follows them.
15. As a Primary Reader, I want the front pages numbered with uppercase Roman numerals (I, II, III, IV) that run on with the pages, so that a two-page Daftar Isi pushes Daftar Tabel to III.
16. As a Primary Reader, I want the four front-page titles listed in Daftar Isi with their page numbers, so that I can find them from the contents list.
17. As a Primary Reader, I want the four front-page titles in the Word navigation pane, so that I can jump to them.
18. As an Author, I want the front-page titles in the same heading style and size as `Lampiran`, so that every first-level title looks the same.
19. As a Primary Reader, I want body paragraphs and list items justified, so that the text block has even edges like a formal document.
20. As a Primary Reader, I want table cells, captions, and code blocks to stay left-aligned, so that narrow columns keep normal word spacing and code keeps its indentation.
21. As an Author, I want existing docx files and drafts left as they are, so that earlier renders stay unchanged; I re-compose old drafts myself.

## Implementation Decisions

- **Draft syntax is unchanged.** A Chapter is still written `# Bab N <title>` and the Appendix `# Lampiran`. Only the renderer changes how they look.
- **Chapter heading in the renderer.** A depth-1 heading that matches the Chapter label and a number becomes one Heading 1 paragraph, centered, with two runs separated by a line break: the label in capitals plus the number, then the rest of the heading text unchanged. One paragraph, not two, so that Daftar Isi gets one entry per Chapter. The capitalized label is produced from the existing label constant (the "Bab" constant stays, because the renderer also uses it to parse the draft).
- **Other depth-1 headings in the body** (`Lampiran`) become a centered Heading 1 paragraph with the text as written.
- **Depth-2 and depth-3 headings** keep the current rendering: left-aligned, Heading 2 and Heading 3.
- **Existing page-break and caption numbering rules are unchanged.** The Chapter number for Tabel/Gambar numbering is still read from the draft heading.
- **New checks in `check-draft.mjs`**, reported in the existing `line: problem: suggestion` form, with exit 1:
  - a `###` heading whose text does not start with `N.N.N `;
  - a `###` heading whose first two number parts differ from the number of the nearest `##` Section above it;
  - any heading of depth 4 or more.
  These checks apply to the body, the same text the other checks scan (outside code blocks).
- **`SKILL.md` step 5** extends the numbered-title rule with the Subsection example `### 3.2.1 Ingress`, states that a point not worth a number is a paragraph, and forbids `####`.
- **Skill README** explains the docx name prefix, for example "`20261209-1141` = 9 Desember 2026 pukul 11.41 (24 jam)". `SKILL.md` step 8 keeps its `date +%Y%m%d-%H%M` command unchanged.
- **Front pages in the renderer.** After the cover, the front-page section holds, in order: Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan (with its table). The section's page numbers use uppercase Roman numerals starting at I. Each part still starts on a new page.
- **Front-page titles** are Heading 1 paragraphs, centered, one line, text unchanged, using the same Heading 1 style as `Lampiran` (replacing the current 14 pt bold plain paragraph). Because Daftar Isi collects Heading 1-3, the four titles, including "Daftar Isi" itself, appear in it; this is accepted.
- **Body text alignment.** Body paragraphs and list items (all levels, bulleted and numbered) are justified. Table cells, Table Captions, Figure Captions, code blocks, headings, and the cover keep their current alignment.
- **Draft order is unchanged.** The draft still opens with `# Riwayat Perubahan`; the renderer moves it after Daftar Gambar.
- **Glossary**: Subsection ("Sub-subbab") and the Chapter output label "BAB" are already in `GLOSSARY.md`.

## Testing Decisions

- Tests check external behavior only: the exit code and finding lines of `check-draft.mjs`, and the text and attributes of `word/document.xml` produced by `render-docx.mjs`. They do not call internal functions.
- **Seam 1: `check-draft.mjs` CLI** (AC24). A new fixture draft holds `### Ingress` under `## 3.2 API`, `### 3.3.1 Dlq` under `## 3.2 API`, and one `####` heading. The test expects exit 1 and three findings on the right lines. The clean fixture, which holds a correct `### N.N.N` heading, must still report nothing. Prior art: "problem draft: exit 1, seven findings on the right lines" in `check-draft.test.mjs`.
- **Seam 2: `render-docx.mjs` CLI** (AC22). The test renders `example.md` and checks in `document.xml`:
  - the Chapter heading paragraph is Heading 1, centered, holds `BAB 1`, a line break, then `Pendahuluan`;
  - the `Lampiran` heading paragraph is Heading 1, centered, holds `Lampiran` unchanged;
  - Heading 2 and Heading 3 paragraphs are not centered.
  - the front pages after the cover are, in order, Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan, each title a centered Heading 1 paragraph (AC26, AC27);
  - the front-page section uses uppercase Roman page numbers starting at 1 (AC26);
  - body paragraphs and list items are justified, while table cells, captions, and code-block lines are not (AC29).
  Prior art: "headings 1-3 and paragraphs appear verbatim", "page breaks: ...", and "sections: cover without footer, front pages lower-roman, ..." in `render.test.mjs`. The verbatim test currently expects `|Bab 1 Pendahuluan|`, and the sections test expects lowercase Roman; both change because the behavior changes.
- The whole suite (`npm test` in the scripts folder) passes after the change.
- **Manual checks**: AC23 (Daftar Isi shows `BAB N <title>` on one line after updating fields) and AC28 (Daftar Isi lists the four front-page titles with I-IV, and the navigation pane shows them) need Microsoft Word; AC25 (README explains the prefix) is checked by reading the README.

## Out of Scope

- Changing the docx name pattern. The Author considered `YYMMDDHHmm_<slug>` and `YYYY-MM-DD_HH-mm_<slug>`, and kept `YYYYMMDD-HHmm-<slug>`.
- Renaming earlier docx files or editing existing drafts, including the poc-puskarda draft. The Author re-composes it with the skill.
- Capitalizing the Chapter title or "Lampiran".
- Centering Section or Subsection headings.
- Headings deeper than level 3.
- Subsections in the Appendix (for example `A.1`): not discussed; neither required nor checked.
- Justifying table cells, captions, or code blocks.
- Removing the "Daftar Isi" entry from Daftar Isi itself.
- Moving `# Riwayat Perubahan` in the draft; only the rendered order changes.

## Further Notes

- Unproven assumption (PRD Constraints): Microsoft Word shows a heading that holds a line break as one line in Daftar Isi. Verify it by opening a rendered docx in Word and updating the fields. If Word shows two lines, the renderer must split the two lines another way (for example a style separator) while keeping one Daftar Isi entry per Chapter; that change stays inside the renderer.
- The skill README describes the front pages as "angka Romawi kecil, mulai dari i" with "judul tengah tebal 14 pt"; update it to the new order, uppercase Roman numerals, and Heading 1 titles, and mention that body text is justified.
- The renderer currently ignores headings of depth 4 or more without a warning. The new `check-draft.mjs` rule prevents such headings from reaching the renderer; the renderer itself is not changed for this.
