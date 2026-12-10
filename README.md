# ss-skills

A collection of ss agent skills that generate project documents. Each skill reads a repository's code and composes a docx in Indonesian Standard Register (EYD Edisi V, KBBI), through a reviewed markdown draft. All skills share one document format: cover, front pages, numbering, captions, and language rules.

## Skills

### tech-doc-generator

Composes a backend Technical Document ("Dokumen Teknis") as a docx for any project repository, from the repo's code and Data Sources.

- Instructions and implementation are in English. The generated document is in Indonesian Standard Register (EYD Edisi V, KBBI).
- Flow: read repo (read-only) → Interim Draft in markdown → `check-draft.mjs` → Review Gate (Author approves) → `render-docx.mjs` → docx.
- Output goes only to `docs/tech-doc/` of the documented repo: `<slug>.md` and `YYYYMMDD-HHmm-<slug>.docx`. Diagrams are Mermaid blocks rendered to `docs/tech-doc/img/`.
- Backend only. Frontend template is not yet available.

Trigger: ask the agent for a technical document, tech doc, or backend documentation docx for a repo.

### deployment-doc

Composes a Deployment Guide ("Panduan Deployment") for one App, the backend or the frontend: how to install, configure, and run it in each Environment, with Direct Install or Docker.

- Readers: the next development team, then DevOps.
- The Author chooses the App, the Environments, and one Run Mode per Environment.
- The skill reads the repo only and never runs install, build, or Docker commands.
- Output: `docs/deployment-doc/` of the documented repo.

Trigger: ask the agent for a deployment guide, panduan deployment, or how to run an app locally or on staging.


## Install

Install from [skills.sh](https://skills.sh):

```sh
npx skills add sonysetiawan97/ss-skills --skill tech-doc-generator
npx skills add sonysetiawan97/ss-skills --skill deployment-doc
```

## Usage

In the repo you want to document, ask the agent, for example: "buat dokumen teknis backend untuk repo ini". The skill installs its own script dependencies on first run, then asks for missing information, writes the draft, and waits for your approval before rendering the docx.

## Requirements

- Node.js and npm.
- Google Chrome, used to render Mermaid diagrams. Set `CHROME_PATH` if it is not at the default path. Chromium is not downloaded.
- Microsoft Word, to fill the Table of Contents, List of Tables, and List of Figures after rendering (update fields).

## Development

Format code (renderer, checker, their tests and fixtures, scripts `package.json`, `language-rules.md`, `term-equivalents.md`) lives in `shared/`. Change it there, never in a skill's copy, then copy it into every skill and run the drift test:

```sh
cd shared/scripts
PUPPETEER_SKIP_DOWNLOAD=true npm install
npm test            # format tests
cd ../..
npm run sync        # copy shared/ into every skills/<name>/
npm test            # drift test: fails when a skill copy differs from shared/
```

The synced copies are committed, because `npx skills add` installs one skill folder only.

## Layout

| Path | Content |
| :--- | :--- |
| `skills/tech-doc-generator/SKILL.md` | Skill flow and hard rules |
| `skills/tech-doc-generator/references/backend.md` | Backend Template (the skill's own file) |
| `skills/deployment-doc/SKILL.md` | Deployment Guide skill flow and hard rules |
| `skills/deployment-doc/references/deployment.md` | Deployment Guide Template (the skill's own file) |
| `shared/` | Source of `scripts/` and `references/` (renderer, checker, tests, language rules, term equivalents) |
| `skills/<name>/scripts/`, `skills/<name>/references/` | Copies of `shared/`, written by `npm run sync` |
| `sync.mjs`, `sync.test.mjs` | `npm run sync` and the drift test |
| `acuan/` | Sample documents used as structure reference |
| `docs/prd.md`, `docs/spec/`, `docs/adr/`, `docs/plan/` | PRD for all skills, specs, decisions, tickets |
| `GLOSSARY.md` | Domain terms |

## License

See `LICENSE`.
