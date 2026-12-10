# Spec: deployment-doc

Source: the settled grilling decisions of 10 December 2026 on the `deployment-doc` skill, the four points settled while writing this spec (cover line, Item style, migration Item without a database, `shared/` split and `doc_type`), `GLOSSARY.md` (Deployment Guide terms, Item, Document Type), ADR 0003, and `docs/prd.md` R28, R59-R81 and AC30-AC40, which cover the same feature. This spec is a decision record for a fresh session: it assumes no shared context.

## Problem Statement

The next development team that takes over an App needs to know how to install, configure, and run it in each Environment, either directly on a UNIX host or with Docker. That knowledge is spread over the README, `Dockerfile`, `docker-compose*.yml`, `.env.example`, configuration files, and CI files of the repository. No document gathers it, and none follows the format of the Technical Document that `tech-doc-generator` already produces.

A second skill also raises a maintenance problem. Both skills must share one document format (cover, front pages, numbering, captions, language rules, renderer, checker). Each skill is installed on its own with `npx skills add`, so a skill cannot call another skill's scripts, and hand-made copies would drift apart (the risk ADR 0001 names).

## Solution

- A new skill, `deployment-doc`, composes a Deployment Guide ("Panduan Deployment <nama App>") for one App, the backend or the frontend, as an Interim Draft in markdown and then a docx in Indonesian Standard Register. It follows the same nine-step flow, Review Gate, and re-composition rules as `tech-doc-generator`.
- At the start, the Author chooses the App, whether its Services are combined in one guide, and the Environments to document with exactly one Run Mode (Direct Install or Docker) per Environment. A Run Mode without evidence in the repository is refused.
- The guide has four Chapters and the Appendix: Pendahuluan, Kebutuhan, Konfigurasi, Deployment (one Section per Environment), and Lampiran. Configuration keys are listed in a Configuration Table (*Key*, Nilai Bawaan, Deskripsi), with secrets always "–".
- The skill only reads the repository. It never runs install, build, or Docker commands.
- The format code moves to `shared/` at the repo root and is copied into each skill by `npm run sync`. A drift test fails when a copy differs. The Interim Draft names its Document Type in the frontmatter key `doc_type`, and the shared code applies that type's heading depth (3 or 4) and cover line.

## User Stories

1. As an Author, I want to ask the agent for a deployment guide of the repository I am in, so that I get a Deployment Guide without writing it by hand.
2. As an Author, I want the skill to show the Initial Summary before it writes any file, so that I can correct the identity, title, and choices first.
3. As an Author, I want the default Document Title "Panduan Deployment <nama App>", so that the guide is named consistently across projects.
4. As an Author of a repository with a backend and a frontend, I want to choose one App per run, so that each guide covers one App only.
5. As an Author of a backend with several Services, I want to choose whether the Services go in one guide, so that a backend made of an API and a worker can be documented together when I ask.
6. As an Author, I want the skill to detect Environments from `.env.<environment>`, `docker-compose.<environment>.yml`, and CI jobs, so that I start from what the repository already shows.
7. As an Author, I want Lokal and Staging as the default Environments, so that the common case needs no extra input.
8. As an Author, I want Produksi documented only when I give its information, so that the guide never guesses production details.
9. As an Author, I want to choose exactly one Run Mode per Environment, so that each Environment has one clear path to follow.
10. As an Author, I want the skill to refuse a Run Mode that has no evidence in the repository and ask me again, so that the guide never describes a `Dockerfile` that does not exist.
11. As an Author, I want the skill to ask "where can this be found?" for missing information, so that nothing is guessed.
12. As an Author, I want the skill to read the repository only and run no install, build, or Docker command, so that my machine is not changed and the run stays fast.
13. As an Author, I want the draft checked by `check-draft.mjs` and shown at the Review Gate before any docx is rendered, so that I approve the content first.
14. As an Author, I want a re-composition to update the same draft, raise the minor version, and add one Riwayat Perubahan row, so that the guide keeps its history like the Technical Document.
15. As an Author, I want the output only in `docs/deployment-doc/` of the documented repository, so that the skill writes nowhere else.
16. As a member of the next development team, I want 1.3 Gambaran Deployment to show the Services, their dependencies, and ports in one diagram, so that I see the whole deployment before the steps.
17. As a member of the next development team, I want 2.1 Perangkat Lunak to list runtimes, tools, and versions per Run Mode used, so that I install the right versions.
18. As a member of the next development team, I want 2.2 Layanan Pendukung to list the database, cache, queue, and other Apps the App needs, so that I prepare them before running it.
19. As a member of the next development team, I want every configuration key in a Configuration Table with *Key*, Nilai Bawaan, Deskripsi, so that I know what to set and what each key does.
20. As a member of the next development team, I want a key that points to another App (for example `VITE_API_URL`) to name that App in its Deskripsi, so that I know which App must run first.
21. As a member of the next development team, I want 3.3 Port to list the ports the App uses, so that I can avoid conflicts on the host.
22. As a member of the next development team, I want one Section per Environment titled "Lingkungan <nama> (<Run Mode>)", so that Daftar Isi shows where and how each Environment runs.
23. As a member of the next development team, I want every Environment Section to have Konfigurasi Lingkungan, Persiapan, Build, Menjalankan, and Verifikasi, in that order, so that every Environment reads the same way.
24. As a member of the next development team, I want 4.x.1 Konfigurasi Lingkungan to hold only values that differ from the defaults in Bab 3, so that I see what changes per Environment without repeated tables.
25. As a member of the next development team, I want the database migration as the first Item of Menjalankan, followed by one Item per Service, so that I run the steps in the right order.
26. As a member of the next development team, I want 4.x.5 Verifikasi to say how to check the App and view its logs, so that I know the deployment worked.
27. As a member of the next development team on macOS or Linux, I want build and run commands written once for both, so that the guide works on any UNIX host.
28. As a member of the next development team, I want per-OS install commands (`apt`, `brew`) only when the repository states them, so that the guide does not invent package names.
29. As a member of the next development team working on a frontend, I want 4.x.4.1 Migrasi Basis Data to state with evidence that the App has no database, so that I do not look for a missing step.
30. As a member of the next development team, I want a Pemecahan Masalah Section only when the README or the Author names known problems, so that the guide holds no invented troubleshooting.
31. As DevOps, I want secrets never written, only their keys with "–", so that the guide can be shared safely.
32. As a reader of either document, I want the Deployment Guide to have the same cover, front pages, numbering, captions, and language as the Technical Document, so that both documents feel like one set.
33. As a reader of the Deployment Guide, I want the cover line "untuk Tim Pengembang dan DevOps", so that the cover names the right readers.
34. As a reader of the Deployment Guide, I want Item headings in Daftar Isi, so that I can jump to a single step.
35. As an Author maintaining the skills, I want the format code in one place, `shared/`, so that a format change is made once.
36. As an Author maintaining the skills, I want `npm run sync` to copy `shared/` into every skill, so that each skill installed alone still has its scripts.
37. As an Author maintaining the skills, I want a test that fails when a skill's copy differs from `shared/`, so that drift is caught before a commit.
38. As an Author maintaining the skills, I want the draft's `doc_type` to choose the heading depth and cover line, so that the shared code serves both skills without per-skill code.
39. As an Author of an existing Technical Document draft without `doc_type`, I want it treated as `technical-document`, so that my drafts keep working.
40. As an Author, I want an unknown `doc_type` to make the checker exit 1 and the renderer fail, so that a typo is caught before the Review Gate.
41. As an Author of a Technical Document, I want `####` headings still rejected, so that the Technical Document format does not change.

## Implementation Decisions

### Shared format code

- **`shared/` is the single source** of: the renderer, the checker, their tests and test fixtures, the scripts `package.json`, `language-rules.md`, and `term-equivalents.md`. Its layout mirrors a skill folder (`scripts/` and `references/`), because the checker reads `term-equivalents.md` by a path relative to itself.
- **Each skill keeps only** `SKILL.md` and its template reference: `references/backend.md` for `tech-doc-generator`, `references/deployment.md` for `deployment-doc`.
- **The current `tech-doc-generator` scripts and shared references move to `shared/`** and are synced back. `tech-doc-generator` behaves as before. The scripts `package.json` gets a name not tied to one skill, because every skill holds the same copy.
- **A new root `package.json`** holds `npm run sync` and the drift test. `npm run sync` copies every file under `shared/` into every folder under `skills/`, over the same relative path. It skips `node_modules` and does not touch files that exist only in a skill. The copies are committed.
- **The drift test** fails when any file under `shared/` (except `node_modules`) is missing from a skill or differs byte for byte. Format changes are made in `shared/` and synced, never in a copy.
- **Document Type.** The Interim Draft frontmatter gains the optional key `doc_type`, with the values `technical-document` and `deployment-guide`. A missing key means `technical-document`. The shared code holds one profile per Document Type:

  | `doc_type` | Deepest heading | Daftar Isi levels | Cover line |
  |---|---|---|---|
  | `technical-document` | 3 | 1-3 | "untuk Pengembang dan Pemilik Proyek" |
  | `deployment-guide` | 4 | 1-4 | "untuk Tim Pengembang dan DevOps" |

  The cover line keeps living in the one label constant (ADR 0002), per profile.
- **Checker by Document Type.** An unknown `doc_type` value is a finding and exit 1. For `technical-document` the current rules are unchanged, including the finding for any `####` heading. For `deployment-guide`:
  - a `####` heading must start with `N.N.N.N `, and its first three parts must equal the number of the nearest `###` Subsection above it (as the Subsection rule does with its Section);
  - a heading of depth 5 or more is a finding;
  - headings under `# Lampiran` are not checked for numbers.
  All other language and caption checks are the same for both types.
- **Renderer by Document Type.** An unknown `doc_type` fails with an error, like a missing required key. For `deployment-guide`, a depth-4 heading becomes a Heading 4 paragraph: Arial 11 pt, bold italic, left-aligned, no page break. Daftar Isi collects heading levels 1 down to the profile's depth. Page breaks, caption numbering per Chapter, the front pages, and the cover layout are unchanged.
- **Term equivalents.** "*key*" is added to the fixed terms written in the foreign form and italicized, so "kunci" is not used.

### deployment-doc skill

- **Files**: `skills/deployment-doc/SKILL.md`, `skills/deployment-doc/references/deployment.md`, and the synced copies. `description`: "Composes a Deployment Guide as a docx in Indonesian Standard Register for one App (backend or frontend), covering Direct Install and Docker per Environment. Use when the Author asks for a deployment guide, panduan deployment, or how to run an app locally or on staging."
- **Flow**: the nine steps of `tech-doc-generator` (install dependencies, Initial Summary, read Data Sources, ask about what is not found, write the Interim Draft, check it, Review Gate, render, final report), with the same hard rules (read-only, secrets as names only, never guess, no render before approval, no new renderer or checker code during a run) and the same re-composition and versioning. The draft always writes `doc_type: deployment-guide`.
- **No commands run.** The skill never runs install, build, `docker build`, `docker compose up`, or any command to test the guide. The Review Gate is the check on correctness.
- **Output**: `docs/deployment-doc/<slug>.md`, images in `docs/deployment-doc/img/`, and `docs/deployment-doc/YYYYMMDD-HHmm-<slug>.docx` per render. The slug rule is the one of `tech-doc-generator`.
- **Initial Summary**: the fields of `tech-doc-generator` (Author, Document Title with default "Panduan Deployment <nama App>", application name, organization, Data Sources, Sections with missing information), then three choices in this order:
  1. The App: the backend or the frontend, never both.
  2. When the App has more than one Service: combine them in one guide only when the Author asks; otherwise each Service gets its own run, and its Document Title gets the suffix ": <Service>" (for example "Panduan Deployment Billing API: worker"), as `tech-doc-generator` does (PRD R13). The slug and file names derive from the suffixed title, so each Service has its own draft. A combined guide, or an App with one Service, uses the title without a suffix.
  3. The Environments, detected from `.env.<environment>`, `docker-compose.<environment>.yml`, and CI jobs per branch. Default Lokal and Staging; Produksi only with the Author's information. Exactly one Run Mode per Environment; at least one Environment.
- **Run Mode evidence**: Docker needs a `Dockerfile` or `docker-compose*.yml` for the App; Direct Install needs a way to run without a container (`package.json` scripts, an entry point with its manifest such as `go.mod`, a `Makefile`, or README instructions). A chosen Run Mode without evidence is reported to the Author, who chooses again. The skill never writes a `Dockerfile`.
- **`references/deployment.md`** holds:
  - the Deployment Guide Template (below);
  - the Data Source search order: README; runtime version files (`.nvmrc`, `engines`, `go.mod`, `.python-version`, `pyproject.toml`, `composer.json`, `.ruby-version`, `global.json`, Gradle or Maven toolchain); dependency manifests and scripts (`package.json`, `Makefile`); `.env.example` and configuration files; `Dockerfile` and `docker-compose*.yml`; migration folders; CI; nginx or systemd files when present;
  - a per-ecosystem table with the columns version file, build command, run command, migration command;
  - the content rules below.
- **Deployment Guide Template**:

  | Part | Content |
  |---|---|
  | Front pages | Cover, Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan |
  | Bab 1 Pendahuluan | 1.1 Tujuan, 1.2 Ruang Lingkup (App, Services, Environments, Run Modes), 1.3 Gambaran Deployment (Mermaid diagram of Services, dependencies, and ports) |
  | Bab 2 Kebutuhan | 2.1 Perangkat Lunak, 2.2 Layanan Pendukung (database, cache, queue, other Apps) |
  | Bab 3 Konfigurasi | 3.1 Variabel Lingkungan, 3.2 Berkas Konfigurasi, 3.3 Port |
  | Bab 4 Deployment | One Section per chosen Environment |
  | Lampiran | A Istilah Penting |

  The four Chapters and the Appendix are always present.
- **Content rules**:
  - 2.1 Perangkat Lunak: one table per Run Mode used, with columns Perangkat Lunak, Versi, Keterangan. Direct Install lists runtimes and tools with versions from the version files. Docker lists Docker Engine and Docker Compose with the minimum version when the repository states one.
  - Direct Install targets UNIX hosts (Linux and macOS). Build and run commands are written once. Per-OS install commands (`apt`, `brew`) are written only when the repository states them.
  - Configuration Table in 3.1 (environment variables) and 3.2 (configuration-file keys), with columns *Key*, Nilai Bawaan, Deskripsi. Nilai Bawaan comes from `.env.example`, configuration files, or defaults in the code; no default gives "–"; a secret key always gives "–", even when `.env.example` holds a sample. A key pointing to another App is in the same table, and its Deskripsi names that App.
  - Bab 4: one Section per Environment titled "4.x Lingkungan <nama> (<Run Mode>)", with the Run Mode written "Instalasi Langsung" or "Docker". Five Subsections, always present: 4.x.1 Konfigurasi Lingkungan (only values that differ from Bab 3), 4.x.2 Persiapan, 4.x.3 Build, 4.x.4 Menjalankan, 4.x.5 Verifikasi (including how to view the logs).
  - 4.x.4 Menjalankan: Item 4.x.4.1 Migrasi Basis Data first, then one Item per Service ("4.x.4.2 Menjalankan <Service>", and so on). Without a database, 4.x.4.1 holds one sentence of evidence, so Service Items always start at 4.x.4.2.
  - Items (`####`, "Butir") are used only where needed; a point not worth a number stays a paragraph.
  - A fixed Section that does not apply is still written with evidence. Only Environments that were not chosen have no Section.
  - A Pemecahan Masalah Section is added at the end of Bab 4 only when the README or the Author names known problems, and it is named in the final report as an added Section.
  - The document rules of `tech-doc-generator` hold: no repository paths cited as sources, no doc-versus-code mismatches written, every Section opens with an introductory paragraph, captions on every table and figure.
- **Repo README** lists `deployment-doc` with its install command once it is installable, and the Development section points to `shared/` for format work.

## Testing Decisions

- Tests check external behavior only: the exit code and finding lines of `check-draft.mjs`, the text and attributes of `word/document.xml` produced by `render-docx.mjs`, and file contents for the drift test. They do not call internal functions.
- **Seam 1: the CLIs of the shared scripts (existing seam), tested in `shared/`.**
  - `check-draft.mjs`: a new `deployment-guide` fixture holds `#### 4.1.4.1 Migrasi Basis Data` under `### 4.1.4 Menjalankan` (no finding), `#### 4.1.3.1 Migrasi` under `### 4.1.4 Menjalankan` (finding), and a `#####` heading (finding), with line numbers (AC38). A fixture with `doc_type: unknown` exits 1. The existing `####` finding for a draft without `doc_type` stays (AC31).
  - `render-docx.mjs`: rendering the `deployment-guide` fixture gives a Heading 4 paragraph for the Item, bold and italic, a Daftar Isi field covering levels 1-4, and the cover line "untuk Tim Pengembang dan DevOps". An unknown `doc_type` fails with a non-zero exit.
  - The existing tests stay green without changes (for example "cover holds identity and the version table", which expects "untuk Pengembang dan Pemilik Proyek"): this is the proof that the Technical Document does not change (AC31).
  - Prior art: "problem draft: exit 1, seven findings on the right lines" in `check-draft.test.mjs`; "cover holds identity and the version table" and "headings 1-3 and paragraphs appear verbatim" in `render.test.mjs`.
- **Seam 2: sync (new seam), tested at the repo root.** The drift test passes after `npm run sync`. Changing one byte in a skill's copy makes it fail, and running `npm run sync` makes it pass again (AC30).
- **Seam 3: the `deployment-doc` skill, checked by hand.** The skill is agent instructions, so it is checked by running it on a sample repository against AC32-AC37 and AC40: App choice in a repository with a backend and a frontend; a refused Docker choice without a `Dockerfile`; a guide for Lokal (Docker) and Staging (Instalasi Langsung) with the expected Chapters, Sections, and 2.1 tables; `DB_PASSWORD` shown with "–"; no command executed; output only in `docs/deployment-doc/`.
- **Manual check in Microsoft Word**: AC39, Daftar Isi of a Deployment Guide lists its Item headings after the fields are updated.
- The whole suite passes in `shared/scripts/` and in every skill's synced `scripts/`, and the root drift test passes.

## Out of Scope

- Kubernetes, Helm, and Docker Swarm.
- Windows hosts and RHEL-family package commands.
- Per-OS install commands that the repository does not state.
- A backend and a frontend in one Deployment Guide.
- Running any install, build, or Docker command to test the guide, including harmless ones such as `docker compose config`.
- Writing or proposing a `Dockerfile` or `docker-compose.yml` when the repository has none.
- An operations Chapter (version updates, rollback, log retention). It was in the draft template as Bab 5 and dropped; viewing logs stays in 4.x.5 Verifikasi.
- A Pemecahan Masalah Section without evidence from the README or the Author.
- Documenting Produksi without the Author's information.
- Items (`####`) in a Technical Document.
- Hand-maintained copies of the format code in each skill, and calling another skill's scripts (both rejected in ADR 0003). Publishing the shared code as an npm package was also not chosen.
- Changing any `tech-doc-generator` behavior or its existing drafts; R1-R58 stay as they are.

## Further Notes

- The ": <Service>" title suffix (Initial Summary, choice 2) exists because separate Service runs would otherwise share one slug, and the second run would be taken for a re-composition of the first.
- The skill README of `tech-doc-generator` tells developers to run `npm test` in `skills/tech-doc-generator/scripts`. After the move, format work and tests happen in `shared/scripts/`; update that README and the repo README Development section.
- The renderer currently ignores headings of depth 4 or more without a warning. For `technical-document` this stays safe because the checker rejects them before the Review Gate.
- Unproven assumption carried from the PRD: Word shows a Chapter heading with a line break as one Daftar Isi line. Item headings add no new assumption beyond AC39.
- `deployment-doc` reuses the term-equivalent rules, so "lingkungan", "berkas", and "direktori" replace "environment", "file", and "folder" in the guide's prose; *deployment*, *container*, and *server* stay italic fixed terms.
