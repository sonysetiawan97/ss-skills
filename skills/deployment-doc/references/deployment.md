# Deployment Guide Template and Data Source Guide

This file is loaded for every Deployment Guide. The Chapter and Section titles below stay Indonesian and are written exactly as shown in the Interim Draft.

## Deployment Guide Template

The document contains these parts in order. The four Chapters and the Appendix are always present. It has no closing chapter.

| Part | Content |
|---|---|
| Front matter | Cover, Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan. Only Riwayat Perubahan is written in the draft; the renderer builds the rest. |
| Bab 1 Pendahuluan | 1.1 Tujuan, 1.2 Ruang Lingkup (App, Services, Environments, Run Modes), 1.3 Gambaran Deployment (Mermaid diagram of Services, dependencies, and ports) |
| Bab 2 Kebutuhan | 2.1 Perangkat Lunak, 2.2 Layanan Pendukung (database, cache, queue, other Apps) |
| Bab 3 Konfigurasi | 3.1 Variabel Lingkungan, 3.2 Berkas Konfigurasi, 3.3 Port |
| Bab 4 Deployment | One Section per chosen Environment: `4.x Lingkungan <nama> (<Run Mode>)` |
| Lampiran | A Istilah Penting |

Each Environment Section has these five Subsections, always present, in this order:

```
## 4.1 Lingkungan Lokal (Docker)
### 4.1.1 Konfigurasi Lingkungan
### 4.1.2 Persiapan
### 4.1.3 Build
### 4.1.4 Menjalankan
#### 4.1.4.1 Migrasi Basis Data
#### 4.1.4.2 Menjalankan <Service>
### 4.1.5 Verifikasi
```

The Run Mode in the title is written "Instalasi Langsung" or "Docker". Title form of the other parts:

```
# Bab 2 Kebutuhan
## 2.1 Perangkat Lunak
# Lampiran
## A Istilah Penting
```

Look for 1.1 Tujuan and 1.2 Ruang Lingkup in this order: the repo's `README`, `docs/prd.md`, `docs/adr/`, and `GLOSSARY.md`.

## Content rules

- The document is printed, so the reader cannot open the repo. Never cite a repo file, path, or "see file X" as a source or as evidence. State the fact itself. Code identifiers and files that belong to the deployment (variable names, `docker-compose.yml`, commands) stay.
- Write only what the system does. Do not list documentation mismatches, doc-versus-code differences, or known gaps in the repo's own docs. A fact that is missing is asked about in step 4, not noted in the document.
- 2.1 Perangkat Lunak: one table per Run Mode used, columns Perangkat Lunak, Versi, Keterangan. Direct Install lists runtimes and tools with versions from the version files. Docker lists Docker Engine and Docker Compose with the minimum version when the repository states one. A Docker-only guide holds only the Docker table.
- Direct Install targets UNIX hosts (Linux and macOS). Write build and run commands once. Write per-OS install commands (`apt`, `brew`) only when the repository states them.
- Configuration Table in 3.1 (environment variables) and 3.2 (configuration-file keys): columns *Key*, Nilai Bawaan, Deskripsi. Nilai Bawaan comes from `.env.example`, configuration files, or defaults in the code; no default gives "–". A secret key (password, token, secret, private key, credential) always gives "–", even when `.env.example` holds a sample. A key that points to another App (for example `VITE_API_URL`) is in the same table, and its Deskripsi names that App.
- 3.3 Port lists the ports the App uses.
- 4.x.1 Konfigurasi Lingkungan holds only values that differ from the defaults in Bab 3.
- 4.x.4 Menjalankan: Item 4.x.4.1 Migrasi Basis Data first, then one Item per Service ("4.x.4.2 Menjalankan <Service>", and so on). Without a database, 4.x.4.1 holds one sentence of evidence (for example a frontend with no database client), so Service Items always start at 4.x.4.2.
- 4.x.5 Verifikasi says how to check the App and how to view its logs.
- Items (`####`, "Butir") are used only where needed; a point not worth a number stays a paragraph.
- A fixed Section that does not apply is still written, with evidence. Only Environments that were not chosen have no Section.
- Add a Pemecahan Masalah Section at the end of Bab 4 only when the README or the Author names known problems. Name it in the final report as an added Section.
- Never write install, build, or Docker commands that the repository does not support. Take commands from the README, `package.json` scripts, `Makefile`, `Dockerfile`, and `docker-compose*.yml`, or from the per-ecosystem table below when the repository shows the ecosystem's standard tool.
- Prose follows the term equivalents: "lingkungan", "berkas", "direktori"; *deployment*, *container*, *server*, *key* stay italic fixed terms.

## Data Source search order

1. `README`, `docs/`, `GLOSSARY.md`, ADRs, PRD.
2. Runtime version files: `.nvmrc`, `engines` in `package.json`, `go.mod`, `.python-version`, `pyproject.toml`, `composer.json`, `.ruby-version`, `global.json`, Gradle or Maven toolchain.
3. Dependency manifests and scripts: `package.json`, `Makefile`.
4. `.env.example` and configuration files. Write variable names only, never values. Never copy `.env` contents.
5. `Dockerfile` and `docker-compose*.yml`.
6. Migration folders.
7. CI files (jobs per branch show Environments).
8. nginx or systemd files, when present.

## Per-ecosystem table

| Ecosystem | Version file | Build command | Run command | Migration command |
|---|---|---|---|---|
| Node/TypeScript | `.nvmrc`, `engines` in `package.json` | `npm run build` (the `build` script) | `npm start`, `npm run dev`, or `node <entry>` (the `start` and `dev` scripts) | the migration script in `package.json`; `prisma migrate deploy`, `knex migrate:latest` |
| Go | `go` line in `go.mod` | `go build ./cmd/<name>` | `./<binary>` or `go run ./cmd/<name>` | tool named by the repo (`migrate`, `goose`, a `make` target) |
| Python | `.python-version`, `requires-python` in `pyproject.toml` | `pip install -r requirements.txt` or `poetry install` | `uvicorn`, `gunicorn`, `flask run`, `python manage.py runserver` | `alembic upgrade head`; `python manage.py migrate` |
| Java/Kotlin | Gradle or Maven toolchain, `java.version` | `./gradlew build`, `mvn package` | `java -jar <jar>`, `./gradlew bootRun` | Flyway or Liquibase on startup or by its command |
| PHP | `require.php` in `composer.json` | `composer install --no-dev` | `php artisan serve`, `php-fpm` with nginx | `php artisan migrate` |
| Ruby | `.ruby-version` | `bundle install` | `bin/rails server`, `bundle exec puma` | `bin/rails db:migrate` |
| .NET | `global.json`, `TargetFramework` in `*.csproj` | `dotnet build`, `dotnet publish` | `dotnet run`, `dotnet <dll>` | `dotnet ef database update` |

Prefer the command the repository states over the table. Ecosystem not in the table: find the entry point from `Dockerfile`, `Makefile`, or start scripts, and record that ecosystem in the final report as unrecognized.
