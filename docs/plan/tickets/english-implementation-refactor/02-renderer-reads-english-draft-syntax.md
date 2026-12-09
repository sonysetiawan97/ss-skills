# 02 — Renderer reads English Interim Draft syntax

- **Date:** 2026-12-09
- **Status:** done
- **Blocked by:** 01 Gather output labels in one constant
- **Source:** docs/spec/english-implementation-refactor.md
- **Selesai:** 2026-12-09 · /Volumes/workspace/ss/skills/ss-skills@uncommitted
- **Suggestions:** (1) `unescape` in render-docx.mjs shadows the global `unescape`; rename e.g. `decodeEntities`. (2) render.test.mjs: "missing required key" and "missing frontmatter or a missing required key" both cover no-author.md; merge.

## What to build
An Author renders an Interim Draft whose frontmatter keys are `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by` and whose caption markers are `table:` and `figure:`, and gets the same docx as before. A missing required key fails with the English key name on stderr. Identifiers, comments, CLI messages, test names, and fixture names of the renderer and its tests are English; chapter and section headings in fixtures stay Indonesian.

## Acceptance criteria
- [x] A draft with English keys and markers renders a docx whose cover and body text equal the previous output.
- [x] A draft missing a required key exits non-zero and names the English key on stderr.
- [x] A draft with an old Indonesian key (for example `judul:`) fails the same way, naming the English key it lacks.
- [x] No Indonesian prose or identifier remains in the renderer, its tests, or their fixture names, other than the label constant and Indonesian draft content.
- [x] The render test suite passes.
