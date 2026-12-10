# Language and Layout Rules for the Interim Draft

The Interim Draft content is written in Indonesian Standard Register. `scripts/check-draft.mjs` checks some of these rules; the rest is the draft writer's responsibility. The draft must pass `check-draft.mjs` before the Review Gate.

## Standard Register

1. Spelling follows EYD Edisi V and standard words follow KBBI VI online.
2. Never use "saya", "kami", "kita", or "Anda". Replace first-person pronouns with "pengembang" or write the sentence without a person as subject. Call the reader "pembaca" or "tim teknis".
3. Use active sentences of at most 25 words, one idea per sentence.
4. Write file names, functions, tables, variables, and endpoints in `monospace` as they are. Do not translate or italicize them.
5. Numbers use a dot as thousands separator (10.000), units are written in full (60 detik), and dates are written "8 Desember 2026".
6. Foreign terms in Chapter and Section titles are not italicized. In body text, foreign terms are italicized.
7. Use the equivalents and standard words from `term-equivalents.md`.

## Layout written by the draft writer

1. Put a `table: <title>` line directly above every table. Put a `figure: <title>` line directly below every figure or `mermaid` block. One blank line between is allowed. The table under `# Riwayat Perubahan` has no caption line.
2. Order the content of every Section: introductory paragraph, then table or figure, then an explanatory paragraph.
3. Write Chapter and Section titles with a capital letter at the start of each word except function words. Level-three titles capitalize only the first word.

## What `check-draft.mjs` checks

Code blocks, inline code, frontmatter, and the table under `# Riwayat Perubahan` are not scanned.

- mandatory replacements, fixed terms, and non-standard words (`term-equivalents.md`)
- first-person pronouns
- sentences longer than 25 words
- tables or figures without a caption
- Sections without an introductory paragraph before their first table or figure
- old Indonesian frontmatter keys (the finding names the English key to use)
- level-three headings without an `N.N.N` number, or with a number that does not match the parent Section (not checked under `# Lampiran`)
- headings of level four or deeper
