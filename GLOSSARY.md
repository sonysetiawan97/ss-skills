# tech-doc-generator

General-purpose skill that composes a Technical Document as a docx for any project repository. Skill instructions and implementation are in English; the generated document is in Indonesian Standard Register.

## Language

**Technical Document**:
A docx that explains the structure, interfaces, data, and constraints of an application, based on the code and Data Sources read. Output label: "Dokumen Teknis".
_Avoid_: tech doc, technical documentation, technical spec

**Primary Reader**:
Internal developers, external developers, and project owners; the Technical Document is written for their needs.
_Avoid_: target audience, user

**Secondary Reader**:
A stakeholder or user who may read the Technical Document, but for whom its content is not tailored.
_Avoid_: stakeholder, user

**Standard Register**:
Indonesian that follows EYD Edisi V and KBBI standard words, in short active sentences.
_Avoid_: formal language, academic language

**Interim Draft**:
The markdown file produced by composition, reviewed before it is rendered to docx. Its frontmatter keys and line markers (`table:`, `figure:`) are English syntax; its content is Indonesian.
_Avoid_: raw draft, intermediate, markdown source

**Data Source**:
A file or system read to fill the Technical Document, such as code, specs, configuration, migrations, and a database in read-only mode.
_Avoid_: reference, input

**Developer**:
The team that builds the documented application; in the generated document this word ("Pengembang") replaces first-person pronouns.
_Avoid_: I, we, writer, programmer

**Author**:
The person who runs the skill and whose name appears in the "Disusun Oleh" column.
_Avoid_: writer, creator, maker

**Document Title**:
The cover title from which the output file name is derived; defaults to "Dokumen Teknis Backend" and may be changed to "Dokumen Teknis <application name>".
_Avoid_: document name, title

## Skill Flow

**Initial Summary**:
The list the skill shows before composing: Author, Document Title, services to document, Data Sources, and sections whose information is missing.
_Avoid_: preflight, initial confirmation

**Review Gate**:
The point where the skill stops after the Interim Draft passes the language check, and waits for approval before rendering docx.
_Avoid_: review, approval

## Document Structure

**Backend Template**:
The minimum list of Chapters and Sections for a backend repository's Technical Document; the skill may add Sections at the end of a Chapter.
_Avoid_: skeleton, outline, structure

**Chapter**:
A numbered first-level part of the document body, such as "Bab 2 Arsitektur Sistem". Output label: "BAB".
_Avoid_: part, bab

**Section**:
A numbered second-level part within a Chapter, such as "2.1 Diagram Arsitektur". Output label: "Subbab".
_Avoid_: subchapter, subbab

**Subsection**:
A numbered third-level part within a Section, such as "3.2.1 Ingress"; the deepest heading level allowed. Output label: "Sub-subbab".
_Avoid_: point, sub-subbab, level-3 heading

**Table Caption**:
Text numbered per Chapter above a table, such as "Tabel 3.2 Daftar endpoint", listed in the List of Tables. Output label: "Judul Tabel".
_Avoid_: table title, legend

**Figure Caption**:
Text numbered per Chapter below a figure or diagram, such as "Gambar 2.1 Arsitektur sistem", listed in the List of Figures. Output label: "Judul Gambar".
_Avoid_: figure title, legend

**Appendix**:
The part after the last Chapter that holds the key terms (Istilah Penting). Output label: "Lampiran".
_Avoid_: attachment, annex, Technical Appendix
