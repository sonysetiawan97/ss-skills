# PRD: tech-doc-generator

## Problem

Developers need to compose a Technical Document as a docx for every backend project they work on. The document must have a fixed structure, be written in Indonesian Standard Register, and be correct according to the project's code and Data Sources. No skill yet composes such a document directly from a repository, so structure, language register, table and figure captions, and the lists at the front depend on whoever writes it.

## Goals / Non-Goals

**Goals**

- One general-purpose skill, `tech-doc-generator`, that composes a Technical Document for the backend repository of any project in any programming language (ADR 0001).
- Output is an Interim Draft in markdown that gets reviewed, then a docx rendered from that draft.
- Skill instructions and implementation are in English; only the generated document is Indonesian (ADR 0002).
- Document content is written in Standard Register and checked automatically before review.

**Non-Goals**

- A frontend template. That template follows in the same skill, not in a separate skill.
- A single combined document for a full-stack repository or a repository with many services.
- Filling in page numbers of the List of Contents, List of Tables, and List of Figures without Microsoft Word. Updating fields through LibreOffice is deferred.
- Rendering diagrams through an online service.
- Writing to a database, or to repository files other than `docs/tech-doc/` in the documented repository.
- Fixing existing Interim Drafts that hold unnumbered level-3 headings. The Author re-composes them with the skill.

## Users / Actors

- **Author**: the person who runs the skill in their project repository; their name appears in the "Disusun Oleh" column.
- **Primary Reader**: internal developers, external developers, and project owners.
- **Secondary Reader**: stakeholders or users; the document is not tailored for them.
- **Reviewer**: the person who fills in the "Diperiksa Oleh" column by hand after the document is rendered.

## Requirements

### Skill files

1. The skill lives in `skills/tech-doc-generator/` and consists of `SKILL.md`, `references/backend.md`, `references/language-rules.md`, `references/term-equivalents.md`, `scripts/render-docx.mjs`, `scripts/check-draft.mjs`, and `scripts/package.json`.
2. The renderer and the checker are written once and reused. The skill does not create new renderer or checker code when it runs. The scripts themselves change only as maintenance at the Author's request, with their tests rerun.
3. `scripts/package.json` lists the dependencies `docx` (docx-js) to build the docx, `marked` to parse the Interim Draft, and `@mermaid-js/mermaid-cli` to render diagrams. The skill runs `npm install` in `scripts/` only when `node_modules` does not exist. `node_modules` is not committed.
4. Diagrams are written as Mermaid blocks in the Interim Draft and rendered to PNG with `@mermaid-js/mermaid-cli` using the installed Chrome, without downloading Chromium. If rendering fails, the Mermaid block is written as text in the docx and the failure is recorded in the final report. No online diagram service is used.
5. The skill detects the repository kind and then loads the matching reference file. The first version loads only `references/backend.md`.
6. `references/backend.md` holds the Backend Template, the common search order for Data Sources, and a per-ecosystem hint table (Go, Node/TypeScript, Python, Java/Kotlin, PHP, Ruby, .NET) that shows where to find the entry point, router, migrations, middleware, and configuration. An ecosystem outside the table uses the general search and is recorded in the final report.

### Initial Summary

7. Before composing, the skill shows the Initial Summary: Author, Document Title, application name, organization, services to document, Data Sources, and sections whose information is missing.
8. The Author is taken from `git config user.name` and `git config user.email`. The identity is ambiguous when the name or email is empty, or the name is an account name without a space; in that case the skill asks the Author before composing.
9. The default Document Title is "Dokumen Teknis Backend" and may be changed to "Dokumen Teknis <application name>". The application name is taken from the `README` title or the repository name, and is asked about when ambiguous.
10. Organization is optional: it is asked about in the Initial Summary and left out when empty.
11. When the skill detects more than one backend service, the Author chooses one, several, or all services. Each chosen service produces one Technical Document.
12. A full-stack repository produces a backend document and a frontend document that refer to each other; the first version produces only the backend document.
13. When one run produces more than one document, the Document Title gets the suffix ": Backend" or ": <service>". When there is only one document, the title is used as is.

### Data Sources

14. The skill reads the repository in read-only mode. A live database and sibling repositories are read only when the Author grants access.
15. Secret values (contents of `.env`, passwords, tokens) are never written to the document; only the variable names are written.
16. The content of 1.1 Latar Belakang and 1.2 Ruang Lingkup is searched in order in the `README`, `docs/prd.md`, `docs/adr/`, and `GLOSSARY.md` of the documented repository.
17. When information for a section is not found, the skill asks "where can it be found?":
    - If the answer is that it does not exist, the section is written as nonexistent together with evidence from the code (see R25).
    - If the Author gives a direct explanation, a local path the host can read, or a public URL, the section is written from that information.
    - For a private URL (Google Docs, Confluence, internal GitLab), the skill asks the Author to paste the content.
    - If the information is still unclear, the skill keeps asking until it is clear.
18. The Appendix holds only Istilah Penting (key terms); read files, documentation mismatches, and long code are not listed. The document never cites repository files or paths as sources, and lists every API endpoint one per row.

### Language

19. The Interim Draft is written in Standard Register according to the rules in `references/language-rules.md`:
    1. Spelling follows EYD Edisi V and standard words follow KBBI VI online.
    2. No saya, kami, kita, or Anda. First-person pronouns are replaced with "pengembang" or a sentence without a personal subject. The reader is called "pembaca" or "tim teknis".
    3. Active sentences, at most 25 words, one idea per sentence.
    4. File, function, table, variable, and endpoint names are written in `monospace` as they are, not translated and not italicized.
    5. Numbers use a period as thousands separator (10.000), units are written in full (60 detik), and dates are written "8 Desember 2026".
    6. Foreign terms in Chapter and Section headings are not italicized; in body text they are italicized.
20. `references/term-equivalents.md` holds four groups (section headings, column names, and explanations are English; the word entries stay Indonesian):
    - **Mandatory replacement with an equivalent**: galat (*error*), berkas (*file*), direktori (*folder*), nilai bawaan (*default*), batas waktu (*timeout*), permintaan (*request*), kueri (*query*), basis data (*database*), unggah (*upload*), unduh (*download*), tautan (*link*), pengguna (*user*), pengaturan (*setting*), lingkungan (*environment*), kode sumber (*source code*), pustaka (*library*), kata sandi (*password*), tepercaya (*trusted*), batas permintaan (*rate limit*).
    - **Fixed terms, written in the foreign form and italicized**: *tech stack*, *deployment*, *monitoring*, *logging*, *middleware*, *endpoint*, *handler*, *router*, *payload*, *hash*, *frontmatter*, *container*, *framework*, *input*, *output*, *email*, *online*, *offline*, *connection pool*, *proxy*, *real-time*, *cache*, *server*, *field*. Their equivalents are not used.
    - **Absorbed, written upright**: API, ERD, JSON, HTTP, URL, log, token, sesi, enkripsi, autentikasi, otorisasi, repositori, dependensi, respons, integrasi, migrasi, indeks.
    - **Non-standard to standard**: aktifitas → aktivitas, analisa → analisis, resiko → risiko, praktek → praktik, merubah → mengubah, ijin → izin, sistim → sistem, standarisasi → standardisasi, antar muka → antarmuka, dimana (as a conjunction) → tempat/yang, sub bab → subbab.
21. `scripts/check-draft.mjs` scans the Interim Draft outside code blocks and reports each finding in the form `line: problem: suggestion`. It checks:
    - words that must be replaced and equivalents of fixed terms (R20)
    - non-standard words
    - first-person pronouns
    - sentences longer than 25 words
    - a table or figure without a caption
    - a Section without an introductory paragraph before its first table or figure
    - a `###` heading without an `N.N.N` number, or with a number whose first two parts differ from its parent Section (R54)
    - any heading deeper than level 3 (R55)
22. The Interim Draft must be clean according to `check-draft.mjs` before the Review Gate. A finding that is left in place must come with a reason shown at the Review Gate.

### Backend Template

23. The document contains, in order, at least the following parts (headings are Indonesian output):

    | Part | Content |
    |---|---|
    | Front pages | Cover, Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan |
    | Bab 1 Pendahuluan | 1.1 Latar Belakang, 1.2 Ruang Lingkup |
    | Bab 2 Arsitektur Sistem | 2.1 Diagram Arsitektur (diagram), 2.2 Tech Stack (table), 2.3 Aliran Data |
    | Bab 3 Spesifikasi Teknis | 3.1 Desain Basis Data (ERD), 3.2 API, 3.3 Integrasi |
    | Bab 4 Keamanan | 4.1 Autentikasi dan Otorisasi, 4.2 Enkripsi Data |
    | Bab 5 Deployment dan Monitoring | 5.1 Lingkungan, 5.2 Logging |
    | Lampiran | A Istilah Penting |

    The document has no closing chapter ("Penutup").
24. The skill may add Sections at the end of a Chapter when there is content that does not fit the fixed Sections, for example the middleware chain, CORS, and rate limit in Bab 4. Added Sections are numbered after the fixed Sections and named in the final report.
25. A Section that does not apply is still written: one paragraph states that the thing does not exist together with evidence from the code, for example "semua endpoint publik; tidak ada *middleware* autentikasi di `router.go`".
26. Content is placed as follows:
    - business flow, state rules, and cache in 2.3 Aliran Data
    - ports, environment variables, and Docker in 5.1 Lingkungan
    - metrics and health in 5.2 Logging
27. 3.1 Desain Basis Data holds the ERD of tables owned by the service (from migrations) and tables read by the service, with only the columns the code uses. The ERD is composed from migrations and queries in the code, without database access. An ERD of more than about 15 tables is split by group.
28. The cover holds:
    - the Document Title and application name
    - a one-line description
    - "Disusun oleh <Author>" and the organization when present
    - the line "untuk Pengembang dan Pemilik Proyek"
    - a table of Versi, Tanggal, Status, Disusun Oleh, Diperiksa Oleh
29. Riwayat Perubahan is a table of Versi, Tanggal, Perubahan, Disusun Oleh, with one row per composition.

### docx layout

30. Every table gets a Table Caption above it and every figure or diagram gets a Figure Caption below it. Numbering is per Chapter (Tabel 3.2, Gambar 2.1), and all of them are listed in the List of Tables or List of Figures.
31. The content of every Section is in order: introductory paragraph, then table or figure, then an explanatory paragraph that describes it.
32. Every Chapter and Section starts on a new page, except the first Section, which continues directly after its Chapter heading. Every front-page part and every Appendix also starts on a new page.
33. Chapter and Section headings capitalize the first letter of each word except function words. Subsection headings capitalize only the first letter.
34. Style: A4 paper, Arial 11, line spacing 1.15, margins 2.54 cm. Chapter heading 16 pt bold, Section heading 13 pt bold. Code uses Consolas 9 on a gray background, and table headers have a gray background.
35. Page numbering: the cover has no number, Daftar Isi through Riwayat Perubahan use uppercase Roman numerals starting at I (R56), Chapters and Appendices use Arabic numerals starting at 1. The page header holds the Document Title and version.
36. Daftar Isi, Daftar Tabel, and Daftar Gambar are written as Word fields that are filled when the file is opened in Microsoft Word.

### Flow and output

37. The Interim Draft is saved at `docs/tech-doc/<slug>.md` and images in `docs/tech-doc/img/`. `<slug>` is derived from the Document Title: lowercase, and every run of characters other than letters and digits becomes one hyphen. The Interim Draft name does not change between compositions.
38. Review Gate: after the Interim Draft is clean, the skill stops, shows the draft path, and renders the docx only after the Author approves. If the Author asks for a change, the skill changes the Interim Draft, runs `check-draft.mjs` again, then returns to the Review Gate.
39. The docx is saved at `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx` on every render. `HHmm` is the local time in 24-hour format; the skill README explains the prefix with an example. Earlier renders are not overwritten, and earlier docx names are not changed.
40. The version is stored in the Interim Draft frontmatter. The first composition has the value 1.0. Every re-composition:
    - updates the existing Interim Draft
    - raises the minor version (1.0 → 1.1)
    - adds one Riwayat Perubahan row with a summary of the sections that changed, shown at the Review Gate for approval
41. The default status is "Draf". The "Diperiksa Oleh" column is left empty.
42. The final report holds:
    - output paths
    - added Sections
    - unknown ecosystems
    - diagrams that failed to render
    - `check-draft.mjs` findings that were left in place, with reasons

### Language split (English implementation, Indonesian output)

43. Everything except the generated document is written in English: `SKILL.md`, instructions in `references/`, all of `scripts/` (identifiers, comments, CLI messages, test names, fixture file names), `GLOSSARY.md`, ADRs, PRD, spec, and plan. The folder `acuan/` is unchanged. See ADR 0002.
44. Files are renamed: `scripts/cek-draf.mjs` to `scripts/check-draft.mjs` (and its test file), `references/aturan-bahasa.md` to `references/language-rules.md`, `references/padanan-istilah.md` to `references/term-equivalents.md`. All cross-references are updated.
45. Interim Draft syntax is English; its content stays Indonesian. Frontmatter keys: `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`. Line markers: `table:` and `figure:`. Chapter and Section headings (`# Bab 2 ...`, `# Riwayat Perubahan`, `# Lampiran`) remain Indonesian content.
46. Indonesian output labels used by the renderer and checker (cover labels, "Daftar Isi", "Bab", table column names, and similar) live in one named constant, not as scattered string literals.
47. Conversation with the Author (Initial Summary, Review Gate, final report) follows the user's language. The Interim Draft and docx are always Indonesian Standard Register.
48. In `references/term-equivalents.md`, section headings, column names, and explanations are English; the Indonesian word entries are unchanged. `check-draft.mjs` parses the English headings.
49. There is no compatibility layer for old drafts. `check-draft.mjs` rejects old Indonesian frontmatter keys with a message naming the English replacement. The re-composition step in `SKILL.md` tells the agent to migrate the keys once.
50. Behavior does not change. The refactor is verified by the test suite run before and after, and by comparing the text of `document.xml` from a docx rendered from `example.md` before and after.

### Heading layout and Subsection numbering

51. A Chapter heading is written in the draft as `# Bab N <title>` (unchanged). The renderer outputs it as one Heading 1 paragraph, centered, on two lines: `BAB N` (label in capitals), then the title as written in the draft.
52. The `# Lampiran` heading is rendered centered on one line, with its text as written ("Lampiran", not capitalized). Section and Subsection headings stay left-aligned.
53. Daftar Isi holds one entry per Chapter, on one line: `BAB N <title>`.
54. Every `###` heading is a Subsection and is numbered `N.N.N <title>`: the first two parts are its parent Section's number, for example `### 3.2.1 Ingress` under `## 3.2 API`. A point not important enough for a number is written as a paragraph, not as a heading. `SKILL.md` states this rule.
55. Level 3 is the deepest heading level. `####` and deeper headings are not allowed in the draft.

### Front pages

56. The front pages follow the cover in this order: Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan. Their page numbers are uppercase Roman numerals that run on from I, so with one page each they are I, II, III, IV; a part longer than one page shifts the numbers after it. The draft still writes `# Riwayat Perubahan` first; the renderer moves it.
57. The four front-page titles are Heading 1, centered, one line, text unchanged, in the same size as `Lampiran`. They therefore appear in Daftar Isi (including the "Daftar Isi" entry itself) and in the Word navigation pane.

### Body text alignment

58. Body paragraphs and list items (bulleted and numbered) are justified. Table cells, Table Captions, Figure Captions, code blocks, headings, and the cover keep their current alignment.

## Acceptance Criteria

1. On a Go backend repository, the skill shows a complete Initial Summary (R7) before any file exists in `docs/tech-doc/`.
2. When `git config user.name` is empty, the skill asks for the Author's identity before writing the Interim Draft.
3. When the repository holds two backend services and the Author chooses "all", the skill produces two Interim Drafts with titles ending in ": <service>".
4. Chapter and Section headings in the Interim Draft match the order and spelling of R23; added Sections appear only after the fixed Sections and are listed in the final report.
5. On a repository without authentication, 4.1 Autentikasi dan Otorisasi is still present and holds a statement that it does not exist, with file evidence.
6. On a repository with a `.env` that holds values, no value from `.env` appears in the Interim Draft or the docx.
7. When Bab 5 information is not found, the skill asks "where can it be found?" before writing Bab 5.
8. On a test draft that holds "saya", "file", "kerangka kerja", "resiko", a 30-word sentence, a table without a caption, and a Section that opens directly with a table, `check-draft.mjs` reports all seven findings with their line numbers. On a clean draft, the script reports nothing.
9. The skill does not render a docx before the Author approves at the Review Gate.
10. When the docx is opened in Microsoft Word and the fields are updated, Daftar Isi, Daftar Tabel, and Daftar Gambar are filled with page numbers, and every table and figure in the body appears in its list.
11. In the docx, a table caption is above the table and a figure caption is below the figure, numbered per Chapter.
12. In the docx, Bab 2 and 2.1 are on the same page, while 2.2 starts on a new page.
13. In the docx, the cover has no page number, the front pages are numbered with uppercase Roman numerals, and Bab 1 starts on page 1.
14. On the second composition, the Interim Draft stays at the same path, the version becomes 1.1, Riwayat Perubahan gains one row, and a new timestamped docx is created without deleting the earlier docx.
15. When Chrome cannot be used by mermaid-cli, the docx is still rendered with the Mermaid block as text and the final report names the failed diagram.
16. On the first run `npm install` runs in `scripts/`; on the second run it does not run again.
17. After the skill runs, `git status` in the skill repository shows no change to `scripts/` other than the ignored `node_modules`.
18. After the refactor, no file outside `acuan/` and the Indonesian output (draft content, docx, label constant, word entries in `term-equivalents.md`) contains Indonesian prose or identifiers.
19. A draft with the old key `judul:` makes `check-draft.mjs` exit 1 with a finding that names `title`.
20. The text of `document.xml` from `example.md` rendered after the refactor equals the text rendered before it, except for the English-named keys in the input.
21. The test suite passes before and after the refactor.
22. In the docx, the Bab 2 heading is centered, with `BAB 2` on the first line and `Arsitektur Sistem` on the second; `Lampiran` is centered on one line; `2.1` and `3.2.1` headings are left-aligned.
23. After updating the fields in Microsoft Word, Daftar Isi shows `BAB 2 Arsitektur Sistem` as one entry on one line.
24. On a test draft that holds `### Ingress` under `## 3.2 API`, `### 3.3.1 Dlq` under `## 3.2 API`, and a `####` heading, `check-draft.mjs` reports three findings with their line numbers; `### 3.2.1 Ingress` under `## 3.2 API` reports none.
25. The skill README explains that `1141` in `20261209-1141-<slug>.docx` means 11.41 local time, 24-hour format.
26. In the docx, the front pages after the cover are Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan, in that order, in a section numbered with uppercase Roman numerals starting at I.
27. In the docx, the four front-page titles are Heading 1 paragraphs, centered.
28. After updating the fields in Microsoft Word, Daftar Isi lists Daftar Isi (I), Daftar Tabel (II), Daftar Gambar (III), and Riwayat Perubahan (IV) before `BAB 1 Pendahuluan` (1), and the Word navigation pane shows the four titles.
29. In the docx, body paragraphs and list items are justified; table cells, captions, and code blocks are not.

## Constraints / Assumptions

- Environment during the grilling session (9 December 2026): `node` is available; `pandoc`, LibreOffice, `python-docx`, Graphviz, and `mmdc` are not installed; Google Chrome is installed.
- Field-based tables of contents are filled only in Microsoft Word. Google Docs and macOS preview show them empty.
- The skill runs in the documented project's repository, so identical Document Titles across projects are not a problem.
- The writing style imitates `acuan/dokumen-teknis-backend.docx.md`. The folder `acuan/` is not committed.
- Unproven assumptions that must be tested during implementation:
  - mermaid-cli can use the local Chrome
  - the standard-word list in R20 matches KBBI VI online
- Unproven assumption: Microsoft Word shows a Chapter heading that holds a line break as one line in Daftar Isi (R53). If it does not, the renderer must use another way to split the two lines.
- Frontmatter key names other than `title`, `app_name`, `author`, and `reviewed_by` (R45) were derived by direct translation, not stated in the session; confirm them before implementation.

## Companion Docs

None. This is a skill repository: there are no migrations, schemas, routers, or pages, so `schemas.md`, `api-list.md`, and `page-routes.md` do not apply.

## Changelog

<!-- newest first -->

- **2026-12-10** — Body text: added R58 and AC29 (body paragraphs and list items justified; table cells, captions, code blocks, headings, and cover unchanged). Same grilling session as the lines below.
- **2026-12-10** — Front pages: added R56-R57 and AC26-AC28 (order Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan; uppercase Roman numerals from I; the four titles become centered Heading 1 so they appear in Daftar Isi and the navigation pane). R23, R35, and AC13 revised to match. Same grilling session as the line below.
- **2026-12-10** — New context: docx heading format fixes from a grilling session on the poc-puskarda output. Added R51-R55 and AC22-AC25 (centered two-line Chapter heading `BAB N` / title, centered `Lampiran`, numbered Subsection `N.N.N`, no `####`); R21 gained two checks; R33 now names the Subsection; R39 states `HHmm` is 24-hour local time and the docx name pattern is unchanged; Non-Goals exclude fixing existing drafts. `GLOSSARY.md` gained Subsection and the Chapter output label "BAB".

- **2026-12-09** — Added R43-R50 and AC18-AC21 (English implementation, Indonesian output; ADR 0002), renamed script and reference files in R1, R19-R22, R38, R42, AC8, and translated the whole PRD to English using the `GLOSSARY.md` terms. Output labels and Indonesian word entries are kept as quoted literals.
- **2026-12-09** — R3: `@mermaid-js/mermaid-cli` was added as the third dependency, because Mermaid rendering happens in the renderer. The assumption about per-label list support in docx-js was removed: docx 9.16.2 is proven to support style-based TOC fields (`\t`) used by the spec.
- **2026-12-09** — R38: a change request at the Review Gate returns to `check-draft.mjs` and then to the Review Gate; the example added Section in R24 was approved. Confirmed by the Author after PRD review.
- **2026-12-09** — First PRD for the `tech-doc-generator` skill (Backend Template), synthesized from the same grilling session as `GLOSSARY.md` and ADR 0001. No companions because this is a skill repository.
