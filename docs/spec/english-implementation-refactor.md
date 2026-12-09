# Spec: english-implementation-refactor

Source: the settled grilling decisions, plus `/docs/prd.md` (R43-R50, AC18-AC21, which cover this feature). This spec is a decision record for a fresh session: it assumes no shared context.

Other sources: `GLOSSARY.md`, `docs/adr/0002-english-implementation-indonesian-output.md`, `docs/adr/0001-satu-skill-umum-dengan-rujukan-per-jenis-repo.md`. The earlier feature spec, `docs/spec/tech-doc-generator.md`, is not overwritten by this one. Requirements are cited as R<n> and acceptance criteria as AC<n> of the PRD.

## Problem Statement

The `tech-doc-generator` skill, its scripts, tests, references, and project docs are written in Indonesian. Agents and maintainers who work on the skill must read and write two languages in the same files, and Indonesian output labels are mixed into the logic as scattered string literals. Only the generated Technical Document needs to be Indonesian.

## Solution

Move everything that is instruction or implementation to English, and keep Indonesian only where a reader of the generated document sees it. The Interim Draft becomes the contract between the two languages: its syntax (frontmatter keys, line markers) is English and its content is Indonesian Standard Register. The renderer holds all Indonesian output labels in one named constant. The refactor must not change behavior, which is proved by the test suite and by a before/after comparison of rendered text.

## User Stories

1. As a maintainer, I want all skill instructions in English, so that I read one language in `SKILL.md` and `references/`.
2. As a maintainer, I want script identifiers, comments, CLI messages, test names, and fixture names in English, so that the code reads in one language.
3. As a maintainer, I want the glossary, ADRs, PRD, spec, and plan in English, so that the paper trail matches the code.
4. As a maintainer, I want the script and reference files renamed to English (`check-draft.mjs`, `language-rules.md`, `term-equivalents.md`), so that file names match their content.
5. As a maintainer, I want every cross-reference to a renamed file updated, so that no document points to a file that no longer exists.
6. As a maintainer, I want all Indonesian output labels in one named constant in the renderer, so that changing a label touches one place.
7. As an Author, I want the Interim Draft frontmatter keys and line markers in English, so that the draft syntax is consistent with the rest of the skill.
8. As an Author, I want chapter and section headings in the Interim Draft to stay Indonesian, so that the document content is unchanged.
9. As an Author, I want the Initial Summary, Review Gate, and final report in my own language, so that I read the skill's questions and reports comfortably.
10. As a Primary Reader, I want the generated Technical Document to stay Indonesian Standard Register, so that the refactor changes nothing for me.
11. As a maintainer, I want the section headings and explanations in `term-equivalents.md` in English with Indonesian word entries untouched, so that the checker's data stays correct.
12. As an Author with an old draft, I want `check-draft.mjs` to reject the old Indonesian keys and name the English key to use, so that I know exactly what to change.
13. As an Author re-composing an old draft, I want the skill to migrate old keys to English once, so that I do not edit frontmatter by hand.
14. As a maintainer, I want no compatibility layer for old drafts, so that the renderer and checker read only one syntax.
15. As a maintainer, I want the existing test suite to pass before and after, so that I know behavior did not change.
16. As a maintainer, I want the text of `document.xml` rendered from `example.md` compared before and after, so that rendering regressions are caught even where tests do not look.
17. As a maintainer, I want the refactor split into one commit per step, so that each step can be reviewed and reverted on its own.
18. As a maintainer, I want the decision recorded in ADR 0002 and the glossary, so that a fresh session understands why the split exists.

## Implementation Decisions

- **Scope (R43).** Everything is English except: the generated document (Interim Draft content and docx), the Indonesian output-label constant, the Indonesian word entries in the term-equivalents reference, and the folder `acuan/`, which is unchanged.
- **Renames (R44).** The checker script, its test file, the language-rules reference, and the term-equivalents reference get English names. All cross-references in `SKILL.md`, tests, ADRs, PRD, spec, and plan are updated.
- **Interim Draft syntax (R45).** Frontmatter keys are English; line markers `table:` and `figure:` replace the Indonesian markers. Chapter and Section headings stay Indonesian content. Key set: `title`, `app_name`, `description`, `author`, `organization`, `version`, `date`, `status`, `reviewed_by`.
- **Output labels (R46).** One named constant in the renderer holds every Indonesian label the reader sees (cover labels, list titles, "Bab", table column names, and similar). Structure detection in the renderer and checker (for example recognizing "Bab N" headings) uses that constant, not literals.
- **Interaction language (R47).** `SKILL.md` instructs the agent to converse in the user's language, and to write the Interim Draft always in Indonesian Standard Register.
- **Term equivalents reference (R48).** Section headings, column names, and explanations are English; the checker parses the English headings. Indonesian word entries are unchanged.
- **Old drafts (R49).** The checker rejects old Indonesian frontmatter keys and names the English replacement. The renderer reads only English keys. The re-composition step in `SKILL.md` migrates keys once. No compatibility layer.
- **Behavior (R50).** No functional change. CLI messages of the scripts become English; the Indonesian words they quote (for example a flagged word and its replacement) stay Indonesian.
- **Order of execution.** On a new branch cut from `main`:
  1. Run the test suite as a baseline and render `example.md` to a docx; keep the docx text for comparison.
  2. `GLOSSARY.md` and ADR 0002 (already written and committed on `dev`).
  3. `scripts/` and tests; tests green.
  4. `references/` and `SKILL.md`.
  5. `docs/` (PRD already translated; spec, plan, ADR 0001).
  6. Render `example.md` again and compare the text of `document.xml` with the baseline.

  One commit per step 2-5.
- **Comparison method.** Compare the text of `word/document.xml` (unzipped), not the docx bytes, because the timestamp makes bytes differ.

## Testing Decisions

- A good test here checks external behavior only: exit code and output of the CLI, and the text and styles inside the rendered `document.xml`. It does not inspect internals such as the label constant.
- **Seam 1: the CLI of `check-draft.mjs`.** Tests run the script on a fixture and check exit code and stdout lines (`line: problem: suggestion`). This seam already exists. New tests: an old key such as `judul:` makes the script exit 1 with a finding that names `title`; English section headings in the term-equivalents reference are read by the checker.
- **Seam 2: the CLI of `render-docx.mjs`.** Tests run the script on a fixture and inspect `word/document.xml`. This seam already exists. New tests: frontmatter with English keys produces the same cover; a missing required key fails with the English key name on stderr.
- **No new seams.** The before/after comparison of `example.md` (AC20) is a one-time check run from a scratch location through Seam 2. It is not committed as a permanent test.
- **AC18 is not automated.** Absence of Indonesian prose outside the allowed places is checked by hand with `grep` during final review.
- Prior art: the existing fixture-driven tests in the checker test file and the render test file; follow their style, with English names.

## Out of Scope

- The frontend template (Non-Goal of the PRD).
- A compatibility layer or migration script for old Interim Drafts.
- Translating the folder `acuan/`.
- Translating the content of the generated document, or changing any Indonesian output label's wording.
- Any behavior change in rendering, checking, or the skill flow.
- A permanent automated test for AC18 or for the before/after docx comparison.

## Further Notes

- **Not yet confirmed.** Frontmatter keys other than `title`, `app_name`, `author`, and `reviewed_by` were derived by direct translation, not stated in the session. Confirm them before step 3.
- **Not decided.** The exact English names of the four group headings in the term-equivalents reference (mandatory, fixed, absorbed, non-standard) are left to implementation; the checker and the reference must agree.
- **Not decided.** The new branch name.
- Done so far on branch `dev`: `GLOSSARY.md` rewritten in English, ADR 0002 written, PRD translated and extended (R43-R50, AC18-AC21). The PRD changelog has the line for this context.
- The existing tickets under `docs/plan/tickets/tech-doc-generator/` describe the original feature; this refactor gets its own tickets later (by the ticket skill), not edits to those.
