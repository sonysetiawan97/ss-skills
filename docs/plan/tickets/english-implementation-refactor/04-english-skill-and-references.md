# 04 — English skill and references

- **Date:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Blocked by:** 02 Renderer reads English Interim Draft syntax, 03 English draft checker
- **Source:** docs/spec/english-implementation-refactor.md

## What to build
The skill instructions and reference files are English: `SKILL.md`, the backend reference, and the language rules (renamed `language-rules.md`). They use the glossary terms, the new file names, and the English draft syntax. Chapter and section titles of the Backend Template stay Indonesian. The re-composition step tells the agent to migrate old frontmatter keys to English once. The skill tells the agent to converse in the user's language and to write the Interim Draft always in Indonesian Standard Register.

## Acceptance criteria
- [x] `SKILL.md`, the backend reference, and the language rules contain no Indonesian prose outside quoted output labels, Indonesian template titles, and Indonesian example text.
- [x] Every file name, key name, and marker mentioned in them matches the current scripts.
- [x] The re-composition step includes the one-time key migration.
- [x] The conversation-language rule is stated.
