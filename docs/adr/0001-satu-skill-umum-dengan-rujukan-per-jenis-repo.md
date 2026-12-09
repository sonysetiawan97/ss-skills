# One general skill with a reference per repository type

The Technical Document for backend, frontend, and full-stack repositories is composed by one skill, `tech-doc-generator`, not three separate skills. All three share the language rules, the term equivalents, the cover, the "Riwayat Perubahan" (change history), the docx styles, and the renderer. If the skill were split, these rules would be copied three times and drift apart. The repository types differ only in the list of Chapters and Sections and in the recipe for finding Data Sources, so that difference goes into reference files (`references/backend.md`, `references/frontend.md`) loaded according to the detected repository type. The skill is general-purpose for any project, not tied to one project or one programming language.

## Consequences

- A full-stack repository produces two Technical Documents that refer to each other, not one combined document.
- A repository with several backend services produces one Technical Document per service.
