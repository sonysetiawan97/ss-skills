# Backend Template and Data Source Guide

This file is loaded for a backend repository. The Chapter and Section titles below stay Indonesian and are written exactly as shown in the Interim Draft.

## Backend Template

The document contains these parts in order. It has no closing chapter ("Penutup").

| Part | Content |
|---|---|
| Front matter | Cover, Riwayat Perubahan, Daftar Isi, Daftar Tabel, Daftar Gambar. Only Riwayat Perubahan is written in the draft; the renderer builds the rest. |
| Bab 1 Pendahuluan | 1.1 Latar Belakang, 1.2 Ruang Lingkup |
| Bab 2 Arsitektur Sistem | 2.1 Diagram Arsitektur (diagram), 2.2 Tech Stack (table), 2.3 Aliran Data |
| Bab 3 Spesifikasi Teknis | 3.1 Desain Basis Data (ERD), 3.2 API, 3.3 Integrasi |
| Bab 4 Keamanan | 4.1 Autentikasi dan Otorisasi, 4.2 Enkripsi Data |
| Bab 5 Deployment dan Monitoring | 5.1 Lingkungan, 5.2 Logging |
| Lampiran | A Rujukan Berkas yang Dibaca, B Istilah Penting, C Ketidaksesuaian Dokumentasi dan Batasan, D Kode dan Kueri Panjang |

Title form in the draft:

```
# Bab 2 Arsitektur Sistem
## 2.1 Diagram Arsitektur
# Lampiran
## A Rujukan Berkas yang Dibaca
```

Look for 1.1 Latar Belakang and 1.2 Ruang Lingkup in this order: the repo's `README`, `docs/prd.md`, `docs/adr/`, and `GLOSSARY.md`.

## Content placement

- Business flow, status rules, and cache go in 2.3 Aliran Data.
- Ports, environment variables, and Docker go in 5.1 Lingkungan.
- Metrics and health checks go in 5.2 Logging.

## Extra Sections and Sections that do not apply

- An extra Section may be added at the end of a Chapter when the content does not fit a fixed Section, for example the middleware chain, CORS, and rate limits in Bab 4. Number it after the fixed Sections and name it in the final report.
- A Section that does not apply is still written. One paragraph states that the thing does not exist, with evidence from the code, for example "semua endpoint publik; tidak ada *middleware* autentikasi di `router.go`".

## ERD rules

- Write the ERD as a `mermaid` block (`erDiagram`) in 3.1, followed by a `figure: <title>` line.
- Include the tables the service owns (from migrations) and the tables it reads.
- Include only the columns the code uses.
- Build it from migrations and queries in the code. Do not access the database unless the Author gives access.
- Split an ERD of more than about 15 tables into groups, one figure each.

## Common Data Source search order

1. `README`, `docs/`, `GLOSSARY.md`, ADRs, PRD.
2. Application entry point and dependency wiring.
3. Route and handler definitions.
4. Migrations and database schema; queries in the repository layer.
5. Middleware, authentication, and CORS.
6. Configuration: `.env.example`, config files, `Dockerfile`, `docker-compose.yml`, CI. Write variable names only, never values. Never copy `.env` contents.
7. Logging, metrics, and health checks.
8. Clients of external services (HTTP, queue, storage) for 3.3 Integrasi.

## Per-ecosystem hints

| Ecosystem | Entry point | Router | Migrations | Middleware | Configuration |
|---|---|---|---|---|---|
| Go | `cmd/*/main.go`, `main.go` | `router.go`, paket `interfaces/`, `handler/`, `http/` (Gin, Echo, Fiber, chi) | `migrations/`, `db/migrate/` | paket `middleware/`, panggilan `Use(` | `config/`, `internal/config/`, `.env.example` |
| Node/TypeScript | `src/main.ts`, `src/index.ts`, `server.js`, `app.js`; `main` di `package.json` | `routes/`, `*.controller.ts` (NestJS), `app.use(` | `migrations/`, `prisma/migrations/`, `drizzle/`, `knex` | `middleware/`, `*.guard.ts`, `*.interceptor.ts`, `app.use(` | `.env.example`, `config/`, `src/config/` |
| Python | `main.py`, `app.py`, `manage.py`, `wsgi.py`, `asgi.py` | `urls.py` (Django), `routers/` dan `@app.get` (FastAPI), `@app.route` (Flask) | `migrations/` (Django), `alembic/versions/` | `MIDDLEWARE` di `settings.py`, `add_middleware`, `before_request` | `settings.py`, `config.py`, `.env.example`, `pyproject.toml` |
| Java/Kotlin | `@SpringBootApplication` class, `Application.kt` | `@RestController`, `@RequestMapping`, `routing {}` (Ktor) | `src/main/resources/db/migration/` (Flyway), `changelog` (Liquibase) | `Filter`, `OncePerRequestFilter`, `HandlerInterceptor`, `SecurityFilterChain` | `application.yml`, `application.properties` |
| PHP | `public/index.php`, `artisan`, `bootstrap/` | `routes/web.php`, `routes/api.php` (Laravel), `config/routes.php` (Symfony) | `database/migrations/`, `migrations/` | `app/Http/Middleware/`, `Kernel.php`, `bootstrap/app.php` | `.env.example`, `config/*.php` |
| Ruby | `config.ru`, `config/application.rb`, `bin/rails` | `config/routes.rb`, `app/controllers/` | `db/migrate/`, `db/schema.rb` | `config/application.rb` (`config.middleware`), `before_action`, `Rack::` | `config/*.yml`, `config/environments/`, `.env.example` |
| .NET | `Program.cs`, `Startup.cs` | `Controllers/`, `MapGet(`/`MapControllers(`, `[Route]` | `Migrations/` (EF Core) | `app.Use`, `UseAuthentication`, `Middleware/` | `appsettings.json`, `appsettings.*.json`, `launchSettings.json` |

Ecosystem not in the table: find the entry point from `Dockerfile`, `Makefile`, or start scripts. Find routes with the patterns `route`, `router`, `handler`, `controller`. Find migrations in directories named `migrat*`, `schema*`, or `db`. Find configuration in `.env.example`, `config*`, and `*.yml` files. Record that ecosystem in the final report as unrecognized.
