# deployment-doc is a separate skill that shares format code with tech-doc-generator

The Deployment Guide is composed by its own skill, `deployment-doc`, not as another repository-type reference inside `tech-doc-generator`. ADR 0001 still holds, but only for variants of the Technical Document (backend, frontend); a different kind of document with a different reader, trigger, and template gets its own skill. Both skills share the document format rules (cover, Riwayat Perubahan, numbering, captions, Review Gate, language rules, renderer, checker), so that shared code lives once in `shared/` at the repo root and `npm run sync` copies it into each skill's `scripts/` and `references/`. The copies are committed because `npx skills add` installs one skill folder only, and a test fails when a copy differs from `shared/`.

## Considered Options

- Each skill keeps its own hand-maintained copy: rejected, the copies would drift (the risk ADR 0001 names).
- `deployment-doc` calls `tech-doc-generator`'s scripts: rejected, the two skills are installed separately, so the path may not exist.

## Consequences

- Format changes are made in `shared/` and synced; editing a skill's copy directly fails the drift test.
