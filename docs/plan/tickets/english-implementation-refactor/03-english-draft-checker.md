# 03 — English draft checker

- **Date:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** None — can start immediately (sequenced after 02 so the `table:` and `figure:` markers are consistent)
- **Source:** docs/spec/english-implementation-refactor.md

## What to build
The checker is named `check-draft.mjs` and its test file follows. The term-equivalents reference is renamed `term-equivalents.md` with English section headings, column names, and explanations, and the Indonesian word entries unchanged; the checker reads those headings. The checker reads the English markers `table:` and `figure:`. Its CLI messages and test names are English, while the Indonesian words they quote stay Indonesian. An old Indonesian frontmatter key makes the checker exit 1 with a finding naming the English replacement.

## Acceptance criteria
- [ ] A clean draft exits 0 with no output; the problem draft still yields the same seven findings on the same lines, with English messages.
- [ ] A draft with `judul:` exits 1 with a finding that names `title`.
- [ ] The checker reads the English group headings of the term-equivalents reference and flags the same words as before.
- [ ] No Indonesian prose or identifier remains in the checker, its tests, or their fixture names, other than Indonesian draft content and word entries.
- [ ] The checker test suite passes.
