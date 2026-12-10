# 01 — Move the format code to shared/ with sync and drift test

- **Date:** 2026-12-10
- **Status:** done
- **Status notes:** Suggestion [clean:error-handling] sync.mjs:21 — the `file://${process.argv[1]}` main guard breaks on paths with spaces or symlinks; use `pathToFileURL(process.argv[1]).href`. **Fixed** in 2f499ff.
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/deployment-doc.md

## What to build

Prefactor for `deployment-doc` (ADR 0003). The Author maintaining the skills makes a format change once, in `shared/` at the repo root, and copies it into every skill with `npm run sync`. A test catches any skill copy that has drifted from `shared/`.

`shared/` mirrors a skill folder (`scripts/` and `references/`) and holds the renderer, the checker, their tests and test fixtures, the scripts `package.json`, `language-rules.md`, and `term-equivalents.md`. The current `tech-doc-generator` files move there and come back to the skill through sync. The skill keeps only `SKILL.md` and `references/backend.md` as its own files. The scripts `package.json` gets a name not tied to one skill, because every skill holds the same copy.

A new root `package.json` holds `npm run sync` and the drift test. Sync copies every file under `shared/` into every folder under `skills/`, over the same relative path, skips `node_modules`, and leaves files that exist only in a skill untouched. The copies are committed, because `npx skills add` installs one skill folder only.

Nothing changes for the Author running `tech-doc-generator`: same commands, same output.

The repo README Development section and the `tech-doc-generator` README say that format work and its tests happen in `shared/`, followed by `npm run sync`.

## Acceptance criteria

- [ ] `npm run sync` at the repo root makes every skill's `scripts/` and `references/` copies byte-equal to `shared/`, without touching `SKILL.md` or `references/backend.md`.
- [ ] The drift test passes after sync; changing one byte in a skill's copy makes it fail; running sync again makes it pass (PRD AC30).
- [ ] The existing test suite passes unchanged in `shared/scripts/` and in the synced `skills/tech-doc-generator/scripts/` (part of PRD AC31).
- [ ] `node_modules` is neither copied by sync nor checked by the drift test.
- [ ] A Technical Document rendered from the example fixture before and after the move has the same `document.xml` text.
- [ ] The repo README and the `tech-doc-generator` README describe the `shared/` + `npm run sync` workflow.
