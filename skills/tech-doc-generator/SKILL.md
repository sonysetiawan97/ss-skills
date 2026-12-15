---
name: tech-doc-generator
description: Composes a Technical Document as a docx in Indonesian Standard Register for a backend repository, from the repo's code and Data Sources. Use when the Author asks for a technical document, tech doc, or backend documentation docx for a repo.
---

# tech-doc-generator

Compose a backend Technical Document: an Interim Draft in markdown, then a docx. Terms follow the repo's `GLOSSARY.md`. This version covers backend only.

## Language

- Converse with the Author in the Author's language: the Initial Summary, questions, the Review Gate, and the final report.
- Always write the Interim Draft in Indonesian Standard Register, whatever language the Author uses. Only the draft syntax (frontmatter keys, `table:` and `figure:` markers) is English.

Reference files (paths relative to this skill's folder; `scripts/` means `<skill>/scripts/`):

- `references/backend.md`: Backend Template, ERD rules, per-ecosystem hints. Load now.
- `references/language-rules.md` and `references/term-equivalents.md`: load before writing the draft.

## Hard rules

- Read the repo in read-only mode. Write only in the documented repo's `docs/tech-doc/`. Never write outside that folder, including the skill folder.
- Read a live database and sibling repos only if the Author gives access.
- Never write secret values (`.env` contents, passwords, tokens, keys). Write the variable name only.
- Never guess. Ask about information that is not found (step 4).
- Never render the docx before the Author approves at the Review Gate.
- During a run, never write new renderer or checker code. Use `scripts/render-docx.mjs` and `scripts/check-draft.mjs`. Changing these scripts is maintenance of the skill: do it only when the Author asks, and run the script tests afterwards.

## Flow

Run these nine steps in order. First decide the run type per document: if `docs/tech-doc/<slug>.md` already exists (an Interim Draft), this is a **re-composition**; otherwise it is a **first composition**. Steps that differ are marked "Re-composition" below. The slug comes from the Document Title of step 2, so decide the type after the title is final.

### 1. Install dependencies

If `scripts/node_modules` does not exist: `cd <skill>/scripts && PUPPETEER_SKIP_DOWNLOAD=true npm install`. If it exists, skip. Set `CHROME_PATH` if Chrome is not at the default path.

### 2. Show the Initial Summary

Show this before writing any file:

- **Author**: from `git config user.name` and `git config user.email`. The identity is ambiguous if the name or email is empty, or the name has no space (an account name). If ambiguous, ask for the full name before continuing.
- **Document Title**: default "Dokumen Teknis Backend"; the Author may change it to "Dokumen Teknis <application name>".
- **Application name**: from the `README` title, or the repo name. Ask if ambiguous.
- **Organization**: optional. Ask; leave empty if none.
- **Data Sources**: files and systems that will be read.
- **Sections with missing information**: the Backend Template Sections that have no source yet.

**Multiple services.** A backend service is one unit that runs on its own: one entry point with its own dependency manifest or configuration (for example `cmd/<name>/main.go`, each `services/<name>/` or workspace package, each `Dockerfile` or `docker-compose` service that points to repo code). If more than one is detected, list them in the Initial Summary and ask the Author to choose one, several, or all. Each chosen service produces its own Technical Document, read and written separately through steps 3-9 (one Review Gate may show all drafts together).

Title rule: if one run produces more than one document, the Document Title gets the suffix ": <service>" (example "Dokumen Teknis Billing API: pembayaran"). The slug and file name derive from the suffixed title (`dokumen-teknis-billing-api-pembayaran`). A single document uses the title as is.

### 3. Read Data Sources

Follow the search order and ecosystem hints in `references/backend.md`. For an ecosystem not in the table, use the general search and note it for the final report.

### 4. Ask about what is not found

For every part whose information is not found, ask the Author: "where can this be found?"

- Answer "none": write that part as nonexistent, with evidence from the code.
- A direct explanation, a readable local path, or a public URL: write from that information.
- A private URL (Google Docs, Confluence, internal GitLab): ask the Author to paste the content. Do not try to open it.
- Unclear answer: keep asking until it is clear.

### 5. Write Interim Draft version 1.0 (re-composition: update the draft)

Write `docs/tech-doc/<slug>.md` following the Backend Template (`references/backend.md`), the language rules, and the term equivalents.

- **Slug**: from the Document Title, lowercase, each run of characters other than letters and digits becomes one hyphen. Example: "Dokumen Teknis Billing API" becomes `dokumen-teknis-billing-api`.
- **Flat frontmatter** (`key: value`): `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`. Set `version: 1.0`, `status: Draf`, and `reviewed_by` empty. `organization` is empty if none. Write `date` like "9 Desember 2026".
- Start the body with `# Riwayat Perubahan`: a table with columns Versi, Tanggal, Perubahan, Disusun Oleh, one row (1.0). Do not write a cover or table of contents; the renderer builds them.
- Write numbered titles as they are: `# Bab 2 Arsitektur Sistem`, `## 2.1 Diagram Arsitektur`, `# Lampiran`, `## A Istilah Penting`. No closing chapter.
- A point inside a Section is a Subsection, numbered with the parent Section's number: `### 3.2.1 Ingress` under `## 3.2 API`. A point not important enough for a number is written as a paragraph, not as a heading. Never write `####` or deeper headings.
- A `table: <title>` line directly above every table. A `figure: <title>` line directly below every figure or ```` ```mermaid ```` block.
- Open every Section with an introductory paragraph before any table or figure. Order: introduction, table or figure, explanatory paragraph.
- A Section that does not apply is still written, with evidence. Extra Sections only at the end of a Chapter; note them for the final report.
- **Re-composition:** read the old draft and update it at the same path (do not create a new file). First migrate old Indonesian frontmatter keys to English once: `judul` to `title`, `nama_aplikasi` to `app_name`, `deskripsi` to `description`, `penyusun` to `author`, `organisasi` to `organization`, `versi` to `version`, `tanggal` to `date`, `diperiksa_oleh` to `reviewed_by`; and old line markers `Tabel:` and `Gambar:` to `table:` and `figure:`. Then raise `version` by one minor number (1.0 becomes 1.1, 1.9 becomes 1.10), update `date`, and add exactly one row to the Riwayat Perubahan table (new version, date, summary of changed parts, Author). Do not change old rows. Note the list of changed parts for the Review Gate.
- Do not paste figures by hand. Write diagrams as `mermaid` blocks; the renderer makes PNGs in `docs/tech-doc/img/`.

### 6. Check the draft

Run `node <skill>/scripts/check-draft.mjs docs/tech-doc/<slug>.md`. Exit 0 means clean. Exit 1: fix every finding (`line: problem: suggestion`) and run again. A finding may be left only with a written reason; note the reason for the Review Gate and the final report.

### 7. Review Gate (stop here)

Stop. On a re-composition, also show the change summary (the new Riwayat Perubahan row and the old and new version). Show the draft path, extra Sections, and findings left with their reasons. Wait for the Author's approval. Never render without explicit approval.

If the Author asks for changes: edit the draft, go back to step 6, then show it again at the Review Gate.

### 8. Render the docx

After approval: `node <skill>/scripts/render-docx.mjs docs/tech-doc/<slug>.md docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx`. Take the timestamp from the local clock at render time (`date +%Y%m%d-%H%M`). Never overwrite or delete an old docx; every render adds one new timestamped docx (docx from earlier compositions stay). Note warnings on stderr about failed Mermaid diagrams for the final report; the render still succeeds.

Then fill the page numbers of the Table of Contents, List of Tables, and List of Figures, which the renderer leaves empty. If the `wordcraft` MCP tools are available, run on the new docx: `open_document` (path inside `agent_folders`), `execute` `references.updateFields` with `{"all": true}`, then `save_document` to the same new path (a new docx, never an old one). Otherwise skip and tell the Author in the final report.

### 9. Final report

Report:

- the docx path and the draft path
- extra Sections
- unrecognized ecosystems
- diagrams that failed to render
- `check-draft.mjs` findings left, with reasons

State whether the page numbers were filled. If not, remind the Author that the Table of Contents, List of Tables, and List of Figures fill only after the fields are updated in Microsoft Word (Google Docs and other viewers show them empty), and that the "Diperiksa Oleh" column is intentionally empty.
