# 01 — Numbered Subsections in the draft

- **Date:** 2026-12-10
- **Status:** done
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/docx-heading-format.md

## What to build

The Author runs the draft checker on an Interim Draft and gets a finding for every level-3 heading that is not a proper Subsection, so an unnumbered point such as "Ingress" under "3.2 API" is caught before the Review Gate. A Subsection is numbered `N.N.N <title>` and its first two parts are the parent Section's number (`### 3.2.1 Ingress` under `## 3.2 API`). The checker reports, in the existing `line: problem: suggestion` form with exit 1:
- a `###` heading without an `N.N.N` number;
- a `###` heading whose number does not match its parent Section;
- any heading of depth 4 or more.

The skill instructions (step 5) show the Subsection example, say that a point not important enough for a number is written as a paragraph, and forbid `####`.

The skill README explains the docx name prefix: `HHmm` is local time in 24-hour format, for example `20261209-1141` = 9 Desember 2026 pukul 11.41. The name pattern itself does not change.

## Acceptance criteria

- [ ] On a test draft that holds `### Ingress` under `## 3.2 API`, `### 3.3.1 Dlq` under `## 3.2 API`, and a `####` heading, `check-draft.mjs` exits 1 and reports three findings on the right lines (PRD AC24).
- [ ] `### 3.2.1 Ingress` under `## 3.2 API` produces no finding; the clean fixture still exits 0 with no output.
- [ ] Headings inside code blocks are not checked.
- [ ] `SKILL.md` step 5 holds the Subsection rule, the paragraph rule, and the `####` ban.
- [ ] The skill README explains the prefix with the `1141` example and says the format is 24-hour (PRD AC25).
- [ ] The scripts test suite passes.

## Status notes

Review suggestions (ss-code-review-001), not applied:

- [clean:function-size] `skills/tech-doc-generator/scripts/check-draft.mjs:96` — the heading rules sit inline in `check()`, and `depth` duplicates `heading[1].length` two lines later. Direction: extract the heading checks and use `depth` throughout.
- [ddd:ubiquitous-language] `skills/tech-doc-generator/SKILL.md:73` — "A point inside a Section is a Subsection" conflicts with the next sentence (a minor point is a paragraph), and the glossary lists "point" as a word to avoid for Subsection. Direction: say that a numbered part inside a Section is a Subsection.
