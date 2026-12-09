# 07 — Re-composition and multiple services

- **Date:** 2026-12-09
- **Status:** done · unverified: the trial used a draft taken from the edited fixture `clean-draft.md`, not the result of an agent following SKILL.md in a real two-service repository
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 06 — Skill: first composition
- **Source:** docs/spec/tech-doc-generator.md

## What to build

**Re-composition.** The Author runs the skill again in a repository that already has an Interim Draft. The skill:
- updates the draft at the same path
- raises the minor version in the frontmatter (1.0 → 1.1)
- adds one "Riwayat Perubahan" row with a summary of the changed parts, shown at the Review Gate for approval
- after approval, renders a new timestamped docx without deleting the previous docx

**Multiple services.** In a repository with more than one backend service, the Initial Summary shows the list of detected services. The Author chooses one, several, or all, and each chosen service produces one Technical Document. When one run produces more than one document, the Document Title gets the suffix ": <service>", and the slug and file name change with it. When there is only one document, the title is used as it is.

## Acceptance criteria

- [x] `SKILL.md` tells first composition and re-composition apart by whether an Interim Draft exists at `docs/tech-doc/<slug>.md`.
- [x] In re-composition, the version goes up by one minor number, "Riwayat Perubahan" grows by exactly one row, and the summary of changes is shown at the Review Gate before rendering.
- [x] The docx from the earlier render still exists after the new render.
- [x] `SKILL.md` explains how to detect more than one backend service, the choice of one/several/all, and the rule for the ": <service>" suffix.
- [x] A trial on a sample repository with two services and the choice "all" produces two Interim Drafts with titles ending in their service names, and two docx files that render. The result is recorded in the status notes of the ticket.
- [x] A second-composition trial on the sample repository of ticket 06 produces version 1.1 and two docx files with different timestamps.

## Status notes

- Trial 2026-12-09 (temporary directory): two drafts `dokumen-teknis-billing-api-pembayaran.md` and `...-notifikasi.md`, titles ending in ": <service>". `check-draft.mjs` exited 0 and `render-docx.mjs` exited 0 for both, producing two docx files. Re-composition on the pembayaran draft: version 1.0 became 1.1, "Riwayat Perubahan" grew by one row, and the second render produced `...-1018-...docx` without deleting `...-1017-...docx`.
- Review suggestion (1): step 5 of `skills/tech-doc-generator/SKILL.md` is titled "Write the Interim Draft version 1.0 (re-composition: update the draft)" and not every step that differs is marked "Re-composition" as the opening paragraph of the flow promises; align the claim and the title.
