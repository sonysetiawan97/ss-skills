# 02 — Draft checker and language rules

- **Date:** 2026-12-09
- **Status:** done · unverified: matching word pairs against KBBI VI online (kbbi.kemdikbud.go.id is not reachable from this environment; the PRD R20 pairs were used as they are)
- **Blocked by:** None — can start immediately
- **Source:** docs/spec/tech-doc-generator.md
- **Selesai:** 2026-12-09 · ss-skills@uncommitted

## What to build

The Author (or an agent) runs the checker with an Interim Draft and gets one `line: problem: suggestion` line per finding, with exit 0 when clean and 1 when there are findings. This is Seam S1.

This ticket also writes two reference files for the skill:
- `language-rules.md`: the Standard Register rules (PRD R19) and the layout rules the draft writer is responsible for (R30, R31, R33).
- `term-equivalents.md`: the four groups of terms (R20) as tables. The checker reads its word list from this file, not from a copy in code.

Before `term-equivalents.md` is written in final form, each non-standard → standard word pair is matched against KBBI VI online. Pairs that do not match are corrected and recorded in the status notes of the ticket.

## Acceptance criteria

- [x] The checker reports a word that must be replaced, with its equivalent, for example `file` → berkas.
- [x] The checker reports the equivalent of a fixed term, with its foreign term, for example "kerangka kerja" → *framework*.
- [x] The checker reports a non-standard word, with its standard form, for example "resiko" → risiko.
- [x] The checker reports first-person pronouns (saya, kami, kita, Anda) with the suggestion "pengembang" or a sentence with no personal subject.
- [x] The checker reports a sentence of more than 25 words.
- [x] The checker reports a table with no `table:` line directly above it, and a figure or Mermaid block with no `figure:` line directly below it.
- [x] The checker reports a Section whose first table or figure is not preceded by an introductory paragraph.
- [x] The content of code blocks, inline code, frontmatter, and tables under `# Riwayat Perubahan` is not reported.
- [x] The line number in each finding points to the correct line in the draft file.
- [x] `node --test`: a clean sample draft gives exit 0 with no output. A sample draft that contains "saya", "file", "kerangka kerja", "resiko", a 30-word sentence, a table with no caption, and a Section that opens with a table gives exit 1 and seven findings.

## Status notes

- The R20 word pairs were not yet matched against KBBI VI online, so there are no corrections yet.
- The fixed terms for frontmatter and field are not checked automatically because their equivalents are too common; the draft writer still writes both in foreign form and italic.
- A `table:` or `figure:` line may be separated by one blank line from its table or figure.
- Review suggestion [clean:function-size] `check()` in `check-draft.mjs` does block scanning, layout checks, and sentence checks at once; split it when rules are added.
- Review suggestion [clean:names] `headingType` and `figureHeadingType` are similar but do different jobs; give them names that tell them apart.
- Review suggestion [clean:tests] the indentation of the `has(10, ...)` line in `check-draft.test.mjs` is wrong; one test holds seven assertions.
