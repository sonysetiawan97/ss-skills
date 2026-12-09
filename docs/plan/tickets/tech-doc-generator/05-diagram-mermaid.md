# 05 — Mermaid diagrams

- **Date:** 2026-12-09
- **Status:** done
- **Blocked by:** 03 — Numbered table and figure captions and three lists
- **Source:** docs/spec/tech-doc-generator.md
- **Selesai:** 2026-12-09 · /Volumes/workspace/ss/skills/ss-skills@uncommitted

## What to build

The Author writes a diagram as a `mermaid` block in the Interim Draft. The renderer turns it into a PNG in the `img/` directory next to the draft, using `@mermaid-js/mermaid-cli` with a local Chrome. The Chrome path is read from `CHROME_PATH`, or from a default path per OS when the variable is empty. The PNG is inserted into the docx with a numbered Figure Caption below it. A plain markdown image (`![...](img/...)`) is inserted in the same way.

If Chrome cannot be used or the render fails, the block content is written as a code block in the docx. The renderer prints a warning to stderr that names the failed diagram, then finishes the docx with exit 0. Installing dependencies does not download Chromium (`PUPPETEER_SKIP_DOWNLOAD=true`).

This ticket also proves the assumption that mermaid-cli can use a local Chrome on macOS. The result is recorded in the status notes of the ticket.

## Acceptance criteria

- [ ] A valid `mermaid` block produces a PNG in `img/` and an image in the docx, with a numbered Figure Caption below it.
- [ ] A markdown image with a path relative to the draft is inserted into the docx with the Figure Caption from the `figure:` line.
- [ ] With `CHROME_PATH` pointing to a file that does not exist, the render still finishes with exit 0, the Mermaid block appears as a code block, and stderr holds a warning that names that diagram.
- [ ] A rendered figure appears in the List of Figures through the style "Judul Gambar".
- [ ] `npm install` with `PUPPETEER_SKIP_DOWNLOAD=true` does not download Chromium.
- [ ] `node --test` covers the failure path; the success path is tested when Chrome is available and skipped with a clear message when it is not.

## Status notes

- Assumption proved: `@mermaid-js/mermaid-cli` (mmdc) uses the local Google Chrome on macOS through `executablePath` in the Puppeteer config file; `npm install` with `PUPPETEER_SKIP_DOWNLOAD=true` does not download Chromium.
- `node --test` run: 15 passed, 0 failed, 0 skipped (Chrome available).
- Review suggestion (clean:function-size) `mermaid()` in render-docx.mjs: the function mixes precondition checks, writing a temporary file, and calling mmdc; consider splitting when it grows.
- Review suggestion (clean:duplication) `DEFAULT_CHROME`/`chrome()` and the `PNG` fixture are not duplicated, but the default Chrome path is repeated in render.test.mjs; take it from one source if it changes.
