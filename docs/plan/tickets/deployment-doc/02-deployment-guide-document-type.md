# 02 — Deployment Guide Document Type in the shared code

- **Date:** 2026-12-10
- **Status:** done
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Blocked by:** 01 — Move the format code to shared/ with sync and drift test
- **Source:** docs/spec/deployment-doc.md

## What to build

The shared checker and renderer serve both skills through the Document Type of the Interim Draft. The draft names it in the optional frontmatter key `doc_type`: `technical-document` or `deployment-guide`. A draft without the key is a `technical-document`, so existing drafts keep working. An unknown value makes the checker report a finding with exit 1 and the renderer fail with an error.

The shared code holds one profile per Document Type:

| `doc_type` | Deepest heading | Daftar Isi levels | Cover line |
|---|---|---|---|
| `technical-document` | 3 | 1-3 | "untuk Pengembang dan Pemilik Proyek" |
| `deployment-guide` | 4 | 1-4 | "untuk Tim Pengembang dan DevOps" |

The cover line stays in the one label constant (ADR 0002).

For a `deployment-guide` draft:
- an Item (`####`) must be numbered `N.N.N.N <title>`, and its first three parts must equal the nearest `###` Subsection above it; otherwise the checker reports it, in the existing `line: problem: suggestion` form;
- a heading of depth 5 or more is a finding;
- headings under `# Lampiran` are not checked for numbers;
- the renderer writes an Item as Heading 4: Arial 11 pt, bold italic, left-aligned, no page break; Daftar Isi collects levels 1-4.

A `technical-document` draft is checked and rendered exactly as before, including the finding for any `####` heading.

"*key*" joins the fixed terms written in the foreign form and italicized in `term-equivalents.md`, so "kunci" is reported as its equivalent. The change is made in `shared/` and synced.

## Acceptance criteria

- [ ] On a `deployment-guide` fixture, `#### 4.1.4.1 Migrasi Basis Data` under `### 4.1.4 Menjalankan` gives no finding; `#### 4.1.3.1 Migrasi` under `### 4.1.4 Menjalankan` and a `#####` heading each give a finding on the right line (PRD AC38).
- [ ] A draft with `doc_type: unknown` makes `check-draft.mjs` exit 1 and `render-docx.mjs` exit non-zero.
- [ ] A draft without `doc_type` still gets a finding for a `####` heading (PRD AC31).
- [ ] Rendering the `deployment-guide` fixture gives a Heading 4 paragraph for the Item, bold and italic, a Daftar Isi field for levels 1-4, and the cover line "untuk Tim Pengembang dan DevOps".
- [ ] The existing tests pass unchanged, including the cover test that expects "untuk Pengembang dan Pemilik Proyek".
- [ ] "kunci" in a draft body is reported with *key* as the term to use.
- [ ] After `npm run sync`, the drift test passes and the suite passes in every skill's `scripts/`.
