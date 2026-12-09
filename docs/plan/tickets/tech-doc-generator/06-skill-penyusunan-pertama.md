# 06 — Skill: first composition

- **Date:** 2026-12-09
- **Status:** done · unverified: opening the docx in Microsoft Word; the manual trial was done by the skill author alone (no separate agent)
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 02 — Draft checker and language rules; 03 — Numbered table and figure captions and three lists; 04 — Page layout and style; 05 — Mermaid diagrams
- **Source:** docs/spec/tech-doc-generator.md

## What to build

The Author runs the `tech-doc-generator` skill in a backend repository that has no Technical Document yet and gets its first docx. This ticket writes `SKILL.md` and `references/backend.md`.

`SKILL.md` holds the flow of the first composition:
1. Run `npm install` in the script folder only when `node_modules` does not exist.
2. Show the Initial Summary:
   - The Author from `git config`, asked about when ambiguous (empty name or email, or a name with no space).
   - The Document Title, defaulting to "Dokumen Teknis Backend" or "Dokumen Teknis <application name>".
   - The application name from the `README` title or the repository name, asked about when ambiguous.
   - The organization (optional).
   - Data Sources.
   - Sections whose information is not yet available.
3. Read Data Sources in read-only mode. A database and sibling repositories are read only when given. Secret values are never written.
4. Ask "where can it be found?" for every section whose information is not found, following PRD R17, until it is clear.
5. Write the Interim Draft version 1.0 at `docs/tech-doc/<slug>.md` following the Backend Template, the Interim Draft contract in the spec, `language-rules.md`, and `term-equivalents.md`.
6. Run `check-draft.mjs` and fix the draft until it is clean, or until every finding that is left has a reason.
7. Stop at the Review Gate. If the Author asks for changes, return to step 6.
8. After approval, render `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx`.
9. Give the final report following PRD R42.

`references/backend.md` holds:
- the Backend Template (R23)
- the placement of content (R26)
- the rules for added Sections and Sections that do not apply (R24, R25)
- the ERD rules (R27)
- the usual search order for Data Sources
- a hint table per ecosystem for Go, Node/TypeScript, Python, Java/Kotlin, PHP, Ruby, and .NET (R6)

## Acceptance criteria

- [x] `SKILL.md` holds the nine steps above in order, with the Review Gate as an explicit stop before rendering.
- [x] `SKILL.md` holds the rule for an ambiguous identity, the slug rule (lowercase; each run of characters other than letters and digits becomes one hyphen), and the pattern of the timestamped docx name.
- [x] `SKILL.md` forbids writing outside `docs/tech-doc/` and forbids writing secret values.
- [x] `references/backend.md` holds all Chapters, Sections, and Appendices from R23 with exact spelling, without a Penutup.
- [x] The ecosystem table names the location of the entry point, router, migrations, middleware, and configuration for the seven ecosystems, and a general search path for other ecosystems.
- [x] A trial on a small sample backend repository (made in a temporary directory, not in the skill repository), following `SKILL.md`, produces an Interim Draft that passes `check-draft.mjs` and a docx that renders. The result is recorded in the status notes of the ticket.
- [x] After the trial, the skill repository is unchanged except for the ignored `node_modules`.

## Status notes

- Trial 2026-12-09: a small sample Go repository in a temporary directory (README, `cmd/app/main.go`, migrations, a `.env` with secret values). The Interim Draft was written following `SKILL.md`. `check-draft.mjs` exited 0 with no findings. `render-docx.mjs` exited 0 and produced `20261209-1016-dokumen-teknis-layanan-catatan.docx` with `img/mermaid-1.png`. The `.env` values do not appear in the docx. `git status` of the skill repository showed only `SKILL.md`, `references/backend.md`, and this ticket.
