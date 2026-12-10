# Spec: tech-doc-generator

Source: the settled grilling decisions, plus `/docs/prd.md` when it covers the same feature. This spec is a decision record for a fresh session: it assumes no shared context.

Other sources: `GLOSSARY.md`, `docs/adr/0001-satu-skill-umum-dengan-rujukan-per-jenis-repo.md`, and the confirmation of the seams and the shape of the Interim Draft on 9 December 2026. PRD requirements are cited as R<n>.

## Problem Statement

A Developer needs to compose a Technical Document as a docx for every backend project. The document must have a fixed structure, be written in Indonesian Standard Register, and have content that is correct according to the code. Today the order of Chapters, the register, the Table and Figure Captions, and the table of contents depend on who writes them, and the content easily drifts from the code.

## Solution

The Author runs the `tech-doc-generator` skill in the project repository. The skill works in this order:

1. Show the Initial Summary.
2. Read the Data Sources in read-only mode, and ask when the information for a part is not found.
3. Write the Interim Draft following the Backend Template and the Standard Register rules.
4. Check the draft with `check-draft.mjs` until it is clean.
5. Stop at the Review Gate.
6. After approval, render a timestamped docx with `render-docx.mjs`.

The resulting docx holds the cover, "Riwayat Perubahan", a Table of Contents, List of Tables, and List of Figures that Word fills, "Bab 1" to "Bab 5", and "Lampiran A". The same skill will later also serve frontend (ADR 0001); this version is backend only.

## User Stories

1. As an Author, I want to run one skill in any backend repository, whatever its programming language, so that I do not need a different skill per project.
2. As an Author, I want to see the Initial Summary before the skill writes anything, so that I can correct the identity, title, services, and Data Sources first.
3. As an Author, I want my identity taken from `git config`, so that I do not type it every time.
4. As an Author, I want to be asked when my identity is ambiguous, so that the cover does not hold an account name or an empty field.
5. As an Author, I want a default Document Title "Dokumen Teknis Backend" that I can change to "Dokumen Teknis <application name>", so that the title fits the project's habit.
6. As an Author, I want to be asked for the application name when the `README` title and the repository name are ambiguous, so that the cover holds the correct name.
7. As an Author, I want the organization to be optional, so that a personal project does not hold an organization name.
8. As an Author in a repository with many services, I want to choose one, several, or all services, so that each service gets its own Technical Document.
9. As an Author, I want documents produced in one run to get the suffix ": Backend" or ": <service>", so that the titles are not identical.
10. As an Author, I want the skill to only read the repository and only touch `docs/tech-doc/`, so that the project code is safe.
11. As an Author, I want a database and sibling repositories to be read only when I give access, so that the skill does not reach into systems without permission.
12. As a project owner, I want secret values never to appear in the document, so that the document is safe to share with external developers.
13. As an Author, I want to be asked "where can it be found?" when the information for a Section is not found, so that the document holds no guesses.
14. As an Author, I want to answer with a direct explanation, a local path, or a public URL, so that information outside the repository still enters the document.
15. As an Author, I want to be asked to paste the content when the source is a private URL, so that the skill does not fail silently.
16. As an Author, I want the skill to keep asking until the information is clear, so that no part is half correct.
17. As a reader, I want a Section that does not apply to stay in the document with evidence, so that I know it is really absent, not missed.
18. As a reader, I want a document with a complete API list, no references to repository files, and an Appendix A that holds the key terms (Istilah Penting), so that the document stands alone and I know its vocabulary.
19. As a reader, I want all Technical Documents to use the same Chapters and Sections, so that I know where each piece of information is in any project.
20. As a project owner, I want 1.1 "Latar Belakang" and 1.2 "Ruang Lingkup" taken from the `README`, PRD, ADRs, and project glossary, so that the reason for the application is recorded.
21. As a developer, I want the architecture diagram, the Tech Stack in a table, and the data flow in Chapter 2, so that I quickly understand the shape of the system.
22. As a developer, I want an ERD that holds only the tables and columns the code uses, so that the diagram stays readable.
23. As a developer, I want endpoints, integrations, security, environment, and logging each to have a fixed Section, so that I do not search the whole document for them.
24. As an Author, I want the skill to be allowed to add Sections at the end of a Chapter and report them, so that content that does not fit is still kept without breaking the template.
25. As a reader, I want every table and figure to have a caption numbered per Chapter and listed in the List of Tables/Figures, so that I can refer to it.
26. As a reader, I want every Section to open with an introductory paragraph before a table or figure, so that I know what I am about to see.
27. As a reader, I want every Chapter and Section to start on a new page, except the first Section, so that the document is easy to navigate when printed.
28. As a reader, I want the document language to be standard according to EYD V and KBBI, with no first-person pronouns, so that the document is formally acceptable.
29. As a developer, I want common technical terms (*cache*, *server*, *endpoint*) to stay foreign and italic, so that the document is not hard to read because of unfamiliar equivalents.
30. As an Author, I want `check-draft.mjs` to flag language and structure violations with their line numbers, so that fixing is quick.
31. As an Author, I want to review the Interim Draft before the docx is made, so that I can correct the content in markdown.
32. As an Author, I want changes I ask for at the Review Gate to be rechecked and then shown again, so that the approved draft is always clean.
33. As an Author, I want every render to produce a new timestamped docx without overwriting the old one, so that I know when each docx was made.
34. As an Author, I want re-composition to update the same draft, raise the minor version, and add a "Riwayat Perubahan" row, so that the document history is kept.
35. As a Reviewer, I want the "Diperiksa Oleh" column left empty, so that I fill it myself after reviewing.
36. As a reader, I want the cover without a page number, the front matter pages in Roman numerals, and the body in Arabic numerals from 1, so that numbering follows the habit of official documents.
37. As a reader, I want the Table of Contents/Tables/Figures to be filled when opened in Microsoft Word, so that I get correct page numbers.
38. As an Author, I want diagrams written as Mermaid and rendered locally, so that the internal architecture is not sent to an outside service.
39. As an Author, I want the render to still succeed with the Mermaid block as text when Chrome cannot be used, so that one diagram does not fail the whole document.
40. As an Author, I want a final report that names the output path, the added Sections, unknown ecosystems, failed diagrams, and findings left in place, so that I know what to check.
41. As a skill maintainer, I want the renderer and the checker written once and reused, so that every run produces a docx of the same shape.
42. As a skill maintainer, I want `npm install` to run only when `node_modules` does not exist, so that later runs are fast.

## Implementation Decisions

### Modules

- **`SKILL.md`** holds the agent flow: Initial Summary, reading Data Sources, the question "where can it be found?", writing the Interim Draft, calling `check-draft.mjs`, the Review Gate, calling `render-docx.mjs`, and the final report (R7-R18, R38-R42). It loads the reference for the repository type; this version is backend only.
- **`references/backend.md`** holds the Backend Template (R23), the placement of content (R26), the ERD rules (R27), the usual search order for Data Sources, and the hint table per ecosystem (R6).
- **`references/language-rules.md`** holds the Standard Register rules (R19) and the layout rules written by the draft writer (R30-R31, R33).
- **`references/term-equivalents.md`** holds the four groups of terms (R20) as tables that the agent reads and `check-draft.mjs` parses. This file is the only source of the word list, so the checker keeps no copy of its own.
- **`check-draft.mjs`** is a CLI: `node check-draft.mjs <draft.md>`. The script prints one `line: problem: suggestion` line per finding, then exits with 0 when clean or 1 when there are findings. The content of code blocks, inline code, and frontmatter is not scanned. What is checked is listed in R21.
- **`render-docx.mjs`** is a CLI: `node render-docx.mjs <draft.md> <output.docx>`. The script builds the docx with `docx` from `marked` tokens, renders Mermaid blocks to PNG, applies the layout of R30-R36, and writes the output file. Timestamped naming (R39) is decided by `SKILL.md`, not by the renderer.
- **Dependencies** in the script's `package.json`: `docx` (version 9.16.2 is proven to support style-based TOC options), `marked`, and `@mermaid-js/mermaid-cli`. `npm install` runs with `PUPPETEER_SKIP_DOWNLOAD=true`. The Chrome path is read from `CHROME_PATH`, or from a default path per OS when the variable is empty.

### Shape of the Interim Draft (the contract between the agent and both scripts)

1. **Flat frontmatter** (`key: value`, no nested lists) with the keys `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`. The keys `organization` and `reviewed_by` may be empty.
2. **"Riwayat Perubahan"** is written in the draft as a markdown table under `# Riwayat Perubahan`, with the columns Versi, Tanggal, Perubahan, Disusun Oleh. The cover, Table of Contents, List of Tables, and List of Figures are not written in the draft; the renderer makes them from the frontmatter.
3. **Heading numbers are written as they are**: `# Bab 2 Arsitektur Sistem`, `## 2.1 Diagram Arsitektur`, `# Lampiran`, `## A Istilah Penting`. The renderer does not renumber headings.
4. **A Table Caption** is written as a line `table: <caption>` directly above the table. **A Figure Caption** is written as a line `figure: <caption>` directly below the figure or Mermaid block. The renderer counts the number per Chapter (Tabel 3.2, Gambar 2.1), writes it in front of the caption, then gives that paragraph the style "Judul Tabel" or "Judul Gambar".
5. **The List of Tables and the List of Figures** are style-based TOC fields (`\t "Judul Tabel"` and `\t "Judul Gambar"`). The Table of Contents is a TOC field for level 1-3 headings, so level 3 headings enter the list when the draft uses them. The document is set so that Word offers to update fields when it is opened.
6. **Page breaks** are applied by the renderer from the heading level (R32) and are not written in the draft.
7. **A ```` ```mermaid ```` block** is rendered to a PNG in the `img/` directory next to the draft. When the render fails, the block content is written as formatted code text, and the renderer prints a warning to stderr without failing.
8. **Tables on the front matter pages** (the version table on the cover and the "Riwayat Perubahan" table) get no Table Caption and do not enter the List of Tables. `check-draft.mjs` does not flag tables under `# Riwayat Perubahan`.

### Agent behavior already decided

- An identity is ambiguous when the name or email is empty, or the name has no space (R8).
- `<slug>` is derived from the Document Title: lowercase, and each run of characters other than letters and digits becomes one hyphen (R37).
- The Interim Draft has the fixed name `<slug>.md`; the docx is named `YYYYMMDD-HHmm-<slug>.docx` (R37, R39).
- Re-composition raises the minor version and adds one "Riwayat Perubahan" row, with a summary of the changed parts shown at the Review Gate (R40).
- A change requested at the Review Gate goes through `check-draft.mjs` again before it is shown again (R38).
- The Appendix holds only A Istilah Penting (R18).
- The document never cites repository files or paths, and never lists documentation mismatches (R18).

## Testing Decisions

- **A good test measures**: the test calls the CLI the way the agent calls it, then checks the visible output (report lines, exit code, docx XML content). The test does not check internal functions or `marked` tokens.
- **Test runner**: the built-in `node --test`, with no extra dependencies. Sample drafts are kept as fixtures next to the tests.
- **Seam S1, `check-draft.mjs`**:
  - A clean draft gives exit 0 with no output.
  - A problem draft holds "saya", "file", "kerangka kerja", "resiko", a 30-word sentence, a table without a caption, and a Section that opens directly with a table. This draft gives exit 1 and seven findings with the correct line numbers (AC 8).
  - A forbidden word inside a code block or inline code is not reported.
  - A table under `# Riwayat Perubahan` is not reported.
- **Seam S2, `render-docx.mjs`**: a sample draft is rendered, then `word/document.xml` (and the header files) are read through `unzip -p`. What is checked:
  - A table caption appears before its table and a figure caption after its figure, with numbers per Chapter (AC 11).
  - There is a page break before 2.2, but not between Chapter 2 and 2.1 (AC 12).
  - The front matter part uses lowercase Roman page numbers, Chapter 1 starts from 1, and the cover has no number (AC 13).
  - Three TOC fields exist, including those based on the styles "Judul Tabel" and "Judul Gambar" (part of AC 10).
  - The page header holds the title and the version.
  - With a wrong `CHROME_PATH`, the render still succeeds and the Mermaid block appears as text (AC 15).
- **Manual test of `SKILL.md`**: run the skill in a sample backend repository for AC 1-7, 9, 14, 16, 17. Open the docx in Microsoft Word and update the fields for AC 10.
- **Prior art**: there are no tests in this repository yet. The style of the sample Interim Draft content imitates `acuan/dokumen-teknis-backend.docx.md`.

## Out of Scope

- The frontend template and the frontend document for full-stack repositories. This template follows in the same skill (ADR 0001).
- One combined document for a full-stack or multi-service repository.
- Filling the page numbers of the Table of Contents/Tables/Figures without Microsoft Word, including updating fields through LibreOffice.
- How the lists look in Google Docs and macOS preview, which show them empty.
- Rendering diagrams through an online service, such as mermaid.ink.
- Writing to a database or to project files outside `docs/tech-doc/`.
- Reading private URLs. The Author pastes the content.
- Automatic checking of active/passive sentences, because they cannot be scanned reliably.
- Status values other than "Draf" and who changes them. This is not yet decided.

## Further Notes

- Still assumptions:
  - mermaid-cli can use a local Chrome with `PUPPETEER_SKIP_DOWNLOAD=true`.
  - The list of standard words in R20 matches KBBI VI online. Match them before `term-equivalents.md` is written in final form.
- Environment when the spec was written: `node` v26, Google Chrome installed, no `pandoc`, LibreOffice, `python-docx`, Graphviz, or `mmdc`.
- The folder `acuan/` is ignored by git. It exists only on the Author's machine as a style reference, so test fixtures must not depend on it.
- Terms in this document follow `GLOSSARY.md`: Technical Document, Interim Draft, Data Source, Author, Initial Summary, Review Gate, Backend Template, Chapter, Section, Table Caption, Figure Caption, Appendix.
