# 03 — deployment-doc skill composes a Deployment Guide end to end

- **Date:** 2026-12-10
- **Status:** done
- **Blocked by:** 02 — Deployment Guide Document Type in the shared code
- **Source:** docs/spec/deployment-doc.md
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Catatan review (Suggestions):**
  1. [clean:duplication] skills/deployment-doc/SKILL.md:8 — the flow is described as "those of `tech-doc-generator`" yet the file restates it; a standalone install cannot resolve that reference. Direction: drop the cross-reference. **Fixed** in fd59e73.
  2. [clean:comments] README.md:28 — double blank line left after the Trigger line. Direction: keep one. **Fixed** in 9bac2a9.
  3. Hand-run acceptance criteria were not executed by the reviewer; only `npm test` (drift test) was run and passes.

## What to build

The Author asks the agent for a deployment guide in a project repository and gets a Deployment Guide docx for one App, through the same flow as `tech-doc-generator`: Initial Summary, read Data Sources, ask about what is not found, Interim Draft, `check-draft.mjs`, Review Gate, render, final report. Re-composition, versioning, and the hard rules (read-only, secrets as names only, never guess, no render before approval, no new renderer or checker code during a run) are the same. The draft always writes `doc_type: deployment-guide`.

The skill folder holds `SKILL.md`, `references/deployment.md`, and the copies synced from `shared/`. Its `description`: "Composes a Deployment Guide as a docx in Indonesian Standard Register for one App (backend or frontend), covering Direct Install and Docker per Environment. Use when the Author asks for a deployment guide, panduan deployment, or how to run an app locally or on staging."

Initial Summary: the `tech-doc-generator` fields with the default Document Title "Panduan Deployment <nama App>", then, in order:
1. the App: the backend or the frontend, never both;
2. with more than one Service: combine them only when the Author asks; otherwise one run per Service, with the title suffix ": <Service>" so each Service has its own slug and draft;
3. the Environments, detected from `.env.<environment>`, `docker-compose.<environment>.yml`, and CI jobs per branch; default Lokal and Staging; Produksi only with the Author's information; exactly one Run Mode (Direct Install or Docker) per Environment.

A chosen Run Mode needs evidence: Docker needs a `Dockerfile` or `docker-compose*.yml` for the App; Direct Install needs a way to run without a container. Without evidence the skill tells the Author and asks again. It never writes a `Dockerfile` and never runs install, build, or Docker commands.

The template reference holds the Deployment Guide Template (Bab 1 Pendahuluan, Bab 2 Kebutuhan, Bab 3 Konfigurasi, Bab 4 Deployment with one "Lingkungan <nama> (<Run Mode>)" Section per Environment and its five Subsections, Lampiran), the Data Source search order, the per-ecosystem table (version file, build command, run command, migration command), and the content rules of the spec: per-Run-Mode tables in 2.1, the Configuration Table with secrets as "–", 4.x.4.1 Migrasi Basis Data always first (with evidence when there is no database), Items only where needed, Pemecahan Masalah only with evidence.

Output goes only to `docs/deployment-doc/` of the documented repository. The repo README lists `deployment-doc` as installable, with its `npx skills add` command, replacing the "in design" note.

## Acceptance criteria

Checked by running the skill by hand on a sample repository:

- [ ] In a repository with a backend and a frontend, the skill asks for one App and the guide covers only that App (PRD AC32).
- [ ] Choosing Docker for an Environment in a repository without a `Dockerfile` or `docker-compose*.yml` is refused with a request to choose again; no `Dockerfile` is written (PRD AC33).
- [ ] A guide for Lokal (Docker) and Staging (Instalasi Langsung) has Bab 1-4 and Lampiran; Bab 4 has "4.1 Lingkungan Lokal (Docker)" and "4.2 Lingkungan Staging (Instalasi Langsung)", each with the five Subsections (PRD AC34).
- [ ] That guide's 2.1 holds a Docker table and a Direct Install table; a Docker-only guide holds only the Docker table (PRD AC35).
- [ ] With `DB_PASSWORD=secret` in `.env.example`, 3.1 lists `DB_PASSWORD` with Nilai Bawaan "–" (PRD AC36).
- [ ] The run executes no install, build, or Docker command (PRD AC37).
- [ ] Two separate Service runs produce two drafts whose titles end in ": <Service>".
- [ ] After updating the fields in Microsoft Word, Daftar Isi lists the Item headings (PRD AC39).
- [ ] The draft and docx are written only under `docs/deployment-doc/` (PRD AC40).
- [ ] The draft passes `check-draft.mjs` before the Review Gate, and the docx renders after approval.
- [ ] The repo README lists the `deployment-doc` install command.
