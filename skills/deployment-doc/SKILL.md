---
name: deployment-doc
description: Composes a Deployment Guide as a docx in Indonesian Standard Register for one App (backend or frontend), covering Direct Install and Docker per Environment. Use when the Author asks for a deployment guide, panduan deployment, or how to run an app locally or on staging.
---

# deployment-doc

Compose a Deployment Guide ("Panduan Deployment") for one App: an Interim Draft in markdown, then a docx. Terms follow the repo's `GLOSSARY.md`.

## Language

- Converse with the Author in the Author's language: the Initial Summary, questions, the Review Gate, and the final report.
- Always write the Interim Draft in Indonesian Standard Register, whatever language the Author uses. Only the draft syntax (frontmatter keys, `table:` and `figure:` markers) is English.

Reference files (paths relative to this skill's folder; `scripts/` means `<skill>/scripts/`):

- `references/deployment.md`: Deployment Guide Template, Data Source search order, per-ecosystem table, content rules. Load now.
- `references/language-rules.md` and `references/term-equivalents.md`: load before writing the draft.

## Hard rules

- Read the repo in read-only mode. Write only in the documented repo's `docs/deployment-doc/`. Never write outside that folder, including the skill folder.
- Never run install, build, `docker build`, `docker compose up`, or any command to test the guide, including harmless ones such as `docker compose config`. The Review Gate is the check on correctness. (Step 1 installs this skill's own script dependencies; that is the only exception.)
- Never write a `Dockerfile` or `docker-compose.yml`, and never propose one.
- Read a live database and sibling repos only if the Author gives access.
- Never write secret values (`.env` contents, passwords, tokens, keys). Write the variable name only; its Nilai Bawaan is "–".
- Never guess. Ask about information that is not found (step 4).
- Never render the docx before the Author approves at the Review Gate.
- During a run, never write new renderer or checker code. Use `scripts/render-docx.mjs` and `scripts/check-draft.mjs`. Changing these scripts is maintenance of the skill: do it only when the Author asks, and run the script tests afterwards.

## Flow

Run these nine steps in order. First decide the run type per document: if `docs/deployment-doc/<slug>.md` already exists (an Interim Draft), this is a **re-composition**; otherwise it is a **first composition**. The slug comes from the Document Title of step 2, so decide the type after the title is final.

### 1. Install dependencies

If `scripts/node_modules` does not exist: `cd <skill>/scripts && PUPPETEER_SKIP_DOWNLOAD=true npm install`. If it exists, skip. Set `CHROME_PATH` if Chrome is not at the default path.

### 2. Show the Initial Summary

Show this before writing any file:

- **Author**: from `git config user.name` and `git config user.email`. The identity is ambiguous if the name or email is empty, or the name has no space (an account name). If ambiguous, ask for the full name before continuing.
- **Document Title**: default "Panduan Deployment <nama App>".
- **Application name**: from the `README` title, or the repo name. Ask if ambiguous.
- **Organization**: optional. Ask; leave empty if none.
- **Data Sources**: files and systems that will be read.
- **Sections with missing information**: the template Sections that have no source yet.

Then, in this order, three choices:

1. **The App**: the backend or the frontend, never both. If the repo holds both, ask the Author to choose one. The guide covers only that App.
2. **Services**: a Service is one unit of the App that runs on its own (one entry point with its own manifest or configuration, or a `docker-compose` service that points to repo code). With more than one Service, combine them in one guide only when the Author asks. Otherwise each Service gets its own run through steps 3-9, and its Document Title gets the suffix ": <Service>" (example "Panduan Deployment Billing API: worker"). The slug and file names derive from the suffixed title, so each Service has its own draft. A combined guide or an App with one Service uses the title as is.
3. **Environments and Run Modes**: detect Environments from `.env.<environment>`, `docker-compose.<environment>.yml`, and CI jobs per branch. Default Lokal and Staging. Produksi only with the Author's information. At least one Environment, and exactly one Run Mode (Direct Install or Docker) per Environment.

**Run Mode evidence.** Docker needs a `Dockerfile` or `docker-compose*.yml` for the App. Direct Install needs a way to run without a container (`package.json` scripts, an entry point with its manifest such as `go.mod`, a `Makefile`, or README instructions). If a chosen Run Mode has no evidence, tell the Author and ask again. Never write a `Dockerfile` to make it work.

### 3. Read Data Sources

Follow the search order and per-ecosystem table in `references/deployment.md`. For an ecosystem not in the table, use the general search and note it for the final report.

### 4. Ask about what is not found

For every part whose information is not found, ask the Author: "where can this be found?"

- Answer "none": write that part as nonexistent, with evidence from the code.
- A direct explanation, a readable local path, or a public URL: write from that information.
- A private URL (Google Docs, Confluence, internal GitLab): ask the Author to paste the content. Do not try to open it.
- Unclear answer: keep asking until it is clear.

### 5. Write Interim Draft version 1.0 (re-composition: update the draft)

Write `docs/deployment-doc/<slug>.md` following the Deployment Guide Template (`references/deployment.md`), the language rules, and the term equivalents.

- **Slug**: from the Document Title, lowercase, each run of characters other than letters and digits becomes one hyphen. Example: "Panduan Deployment Billing API" becomes `panduan-deployment-billing-api`.
- **Flat frontmatter** (`key: value`): `doc_type`, `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`. Always `doc_type: deployment-guide`. Set `version: 1.0`, `status: Draf`, and `reviewed_by` empty. `organization` is empty if none. Write `date` like "9 Desember 2026".
- Start the body with `# Riwayat Perubahan`: a table with columns Versi, Tanggal, Perubahan, Disusun Oleh, one row (1.0). Do not write a cover or table of contents; the renderer builds them.
- Write numbered titles as they are: `# Bab 2 Kebutuhan`, `## 2.1 Perangkat Lunak`, `### 4.1.4 Menjalankan`, `#### 4.1.4.1 Migrasi Basis Data`, `# Lampiran`, `## A Istilah Penting`. No closing chapter.
- A point inside a Section is a Subsection (`###`), numbered with the parent Section's number. A point inside a Subsection that is worth a number is an Item (`####`), numbered with the parent Subsection's number. A point not worth a number is a paragraph. Never write `#####` or deeper.
- A `table: <title>` line directly above every table. A `figure: <title>` line directly below every figure or ```` ```mermaid ```` block.
- Open every Section with an introductory paragraph before any table or figure. Order: introduction, table or figure, explanatory paragraph.
- **Re-composition:** read the old draft and update it at the same path (do not create a new file). Raise `version` by one minor number (1.0 becomes 1.1, 1.9 becomes 1.10), update `date`, and add exactly one row to the Riwayat Perubahan table (new version, date, summary of changed parts, Author). Do not change old rows. Note the list of changed parts for the Review Gate.
- Do not paste figures by hand. Write diagrams as `mermaid` blocks; the renderer makes PNGs in `docs/deployment-doc/img/`.

### 6. Check the draft

Run `node <skill>/scripts/check-draft.mjs docs/deployment-doc/<slug>.md`. Exit 0 means clean. Exit 1: fix every finding (`line: problem: suggestion`) and run again. A finding may be left only with a written reason; note the reason for the Review Gate and the final report.

### 7. Review Gate (stop here)

Stop. On a re-composition, also show the change summary (the new Riwayat Perubahan row and the old and new version). Show the draft path, extra Sections (such as Pemecahan Masalah), and findings left with their reasons. Wait for the Author's approval. Never render without explicit approval.

If the Author asks for changes: edit the draft, go back to step 6, then show it again at the Review Gate.

### 8. Render the docx

After approval: `node <skill>/scripts/render-docx.mjs docs/deployment-doc/<slug>.md docs/deployment-doc/YYYYMMDD-HHmm-<slug>.docx`. Take the timestamp from the local clock at render time (`date +%Y%m%d-%H%M`). Never overwrite or delete an old docx; every render adds one new timestamped docx. Note warnings on stderr about failed Mermaid diagrams for the final report; the render still succeeds.

Then fill the page numbers of the Table of Contents, List of Tables, and List of Figures, which the renderer leaves empty. If the `wordcraft` MCP tools are available, run on the new docx: `open_document` (path inside `agent_folders`), `execute` `references.updateFields` with `{"all": true}`, then `save_document` to the same new path (a new docx, never an old one). Otherwise skip and tell the Author in the final report.

### 9. Final report

Report:

- the docx path and the draft path
- extra Sections
- unrecognized ecosystems
- diagrams that failed to render
- `check-draft.mjs` findings left, with reasons

State whether the page numbers were filled. If not, remind the Author that the Table of Contents, List of Tables, and List of Figures fill only after the fields are updated in Microsoft Word (Google Docs and other viewers show them empty), and that the "Diperiksa Oleh" column is intentionally empty.
