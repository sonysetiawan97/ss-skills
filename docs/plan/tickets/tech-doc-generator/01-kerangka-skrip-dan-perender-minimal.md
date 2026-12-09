# 01 — Script scaffold and minimal renderer

- **Date:** 2026-12-09
- **Status:** done · unverified: docx opens without error in Microsoft Word
- **Review notes:** Suggestions (1) [clean:error-handling] `splitFrontmatter`/`fail` in render-docx.mjs call `process.exit` inside helper functions; consider throwing an error and catching it at the script boundary. (2) [clean:speculative-generality] none.
- **Selesai:** 2026-12-09 · /Volumes/workspace/ss/skills/ss-skills@uncommitted
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/tech-doc-generator.md

## What to build

A tracer bullet for the renderer. The skill maintainer runs the renderer with an Interim Draft and an output file name, and gets a docx that opens. The cover and its version table are filled from the flat frontmatter: `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`. Headings `#`/`##`/`###` and paragraphs in the draft body appear as headings and paragraphs in the docx, with heading numbers written as they are in the draft.

This ticket also sets up the skill's script folder with a `package.json` that holds three dependencies (`docx`, `marked`, `@mermaid-js/mermaid-cli`), and a `node --test` harness that renders a sample draft and reads the XML inside the docx with `unzip -p`. This harness becomes Seam S2.

## Acceptance criteria

- [ ] The renderer takes the path of an Interim Draft and an output path, then writes a docx that opens without error in Microsoft Word.
- [ ] The cover has the Document Title, the application name, a one-line description, "Disusun oleh <Author>", the line "untuk Pengembang dan Pemilik Proyek", and a table of Version, Date, Status, Prepared By, and Reviewed By from the frontmatter.
- [ ] The organization is shown only when `organization` is filled; an empty `reviewed_by` produces an empty cell.
- [ ] Level 1-3 headings and paragraphs in the draft body appear in the docx with exactly the same heading text.
- [ ] A draft with no frontmatter or without a required key produces an error that names the missing key, and a non-zero exit.
- [ ] `package.json` holds `docx`, `marked`, and `@mermaid-js/mermaid-cli`; `node_modules` is not committed.
- [ ] `node --test` passes and checks the cover and headings through the content of `word/document.xml`.
