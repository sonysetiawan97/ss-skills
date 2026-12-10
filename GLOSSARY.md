# ss-skills

Agent skills that compose project documents as docx in Indonesian Standard Register: `tech-doc-generator` composes a Technical Document, `deployment-doc` composes a Deployment Guide. Skill instructions and implementation are in English. Both skills share the document format rules and differ in template.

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

**Document Type**:
The kind of document an Interim Draft holds, `technical-document` or `deployment-guide`, named by its frontmatter key `doc_type`; it sets the heading depth and cover line the shared code applies.
_Avoid_: doc kind, template type, profile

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
A numbered third-level part within a Section, such as "3.2.1 Ingress"; the deepest heading level allowed in a Technical Document. Output label: "Sub-subbab".
_Avoid_: point, sub-subbab, level-3 heading

**Item**:
A numbered fourth-level part within a Subsection, such as "4.1.4.1 Migrasi Basis Data"; allowed only in a Deployment Guide, where it is the deepest heading level and appears in the Table of Contents. Output label: "Butir".
_Avoid_: point, sub-sub-subbab, level-4 heading

**Table Caption**:
Text numbered per Chapter above a table, such as "Tabel 3.2 Daftar endpoint", listed in the List of Tables. Output label: "Judul Tabel".
_Avoid_: table title, legend

**Figure Caption**:
Text numbered per Chapter below a figure or diagram, such as "Gambar 2.1 Arsitektur sistem", listed in the List of Figures. Output label: "Judul Gambar".
_Avoid_: figure title, legend

**Appendix**:
The part after the last Chapter that holds the key terms (Istilah Penting). Output label: "Lampiran".
_Avoid_: attachment, annex, Technical Appendix

## Deployment Guide

**Deployment Guide**:
A docx, composed by `deployment-doc`, that tells the next development team how to install, configure, and run one App on a UNIX host; DevOps is a secondary reader.
_Avoid_: deployment doc, runbook, installation manual

**App**:
The backend or the frontend of a system, documented by one run of `deployment-doc`; a backend and a frontend are never combined in one Deployment Guide.
_Avoid_: project, repo, system

**Service**:
One process of an App that runs on its own, such as an API or a worker; several Services of one App go into one Deployment Guide only when the Author asks.
_Avoid_: component, module, app

**Run Mode**:
The way an App is run: Direct Install or Docker. The Author chooses exactly one Run Mode per Environment when the skill starts.
_Avoid_: deploy method, deployment type

**Direct Install**:
Running the App directly on a UNIX host (Linux or macOS) after installing its requirements on that host, without containers. Output label: "Instalasi Langsung".
_Avoid_: baremetal, native, manual install

**Environment**:
A place where the App runs with its own configuration values, such as local or staging; each Environment is one Chapter of the Deployment Guide. Output label: "Lingkungan".
_Avoid_: stage, server, env

**Configuration Table**:
The table with columns "Key", "Nilai Bawaan", "Deskripsi" that lists every configuration key the App reads, including keys that point to another App; a secret key's default is always "–".
_Avoid_: env table, variable list, dependency table
