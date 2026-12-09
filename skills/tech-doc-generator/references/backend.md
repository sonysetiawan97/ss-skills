# Templat Backend dan Panduan Sumber Data

Berkas ini dimuat untuk repo backend. Judul dan urutan di bawah ditulis persis di Draf Antara.

## Templat Backend

Dokumen memuat, berurutan, bagian berikut. Dokumen tidak memuat Penutup.

| Bagian | Isi |
|---|---|
| Halaman awal | Sampul, Riwayat Perubahan, Daftar Isi, Daftar Tabel, Daftar Gambar. Hanya Riwayat Perubahan yang ditulis di draf; perender membuat sisanya. |
| Bab 1 Pendahuluan | 1.1 Latar Belakang, 1.2 Ruang Lingkup |
| Bab 2 Arsitektur Sistem | 2.1 Diagram Arsitektur (diagram), 2.2 Tech Stack (tabel), 2.3 Aliran Data |
| Bab 3 Spesifikasi Teknis | 3.1 Desain Basis Data (ERD), 3.2 API, 3.3 Integrasi |
| Bab 4 Keamanan | 4.1 Autentikasi dan Otorisasi, 4.2 Enkripsi Data |
| Bab 5 Deployment dan Monitoring | 5.1 Lingkungan, 5.2 Logging |
| Lampiran | A Rujukan Berkas yang Dibaca, B Istilah Penting, C Ketidaksesuaian Dokumentasi dan Batasan, D Kode dan Kueri Panjang |

Bentuk judul di draf:

```
# Bab 2 Arsitektur Sistem
## 2.1 Diagram Arsitektur
# Lampiran
## A Rujukan Berkas yang Dibaca
```

1.1 Latar Belakang dan 1.2 Ruang Lingkup dicari berurutan di `README`, `docs/prd.md`, `docs/adr/`, dan `GLOSSARY.md` repo.

## Penempatan isi

- Alur bisnis, aturan status, dan *cache* di 2.3 Aliran Data.
- Port, variabel lingkungan, dan Docker di 5.1 Lingkungan.
- Metrik dan *health* di 5.2 Logging.

## Subbab tambahan dan Subbab yang tidak berlaku

- Subbab tambahan boleh ditambah di akhir sebuah Bab bila isi tidak muat di Subbab tetap, misalnya rantai *middleware*, CORS, dan batas permintaan di Bab 4. Nomori sesudah Subbab tetap dan sebut di laporan akhir.
- Subbab yang tidak berlaku tetap ditulis. Satu paragraf menyatakan hal itu tidak ada beserta buktinya dari kode, misalnya "semua endpoint publik; tidak ada *middleware* autentikasi di `router.go`".

## Aturan ERD

- Tulis ERD sebagai blok `mermaid` (`erDiagram`) di 3.1, diikuti baris `Gambar: <judul>`.
- Muat tabel milik layanan (dari migrasi) dan tabel yang dibaca layanan.
- Muat hanya kolom yang dipakai kode.
- Susun dari migrasi dan kueri di kode. Jangan mengakses basis data kecuali Penyusun memberi aksesnya.
- ERD lebih dari sekitar 15 tabel dipecah per kelompok, masing-masing satu gambar.

## Urutan pencarian Sumber Data yang umum

1. `README`, `docs/`, `GLOSSARY.md`, ADR, PRD.
2. Titik masuk aplikasi dan perakitan dependensi.
3. Definisi rute dan *handler*.
4. Migrasi dan skema basis data; kueri di lapisan repositori.
5. *Middleware*, autentikasi, dan CORS.
6. Konfigurasi: `.env.example`, berkas config, `Dockerfile`, `docker-compose.yml`, CI. Tulis nama variabel saja, jangan nilainya. Jangan menyalin isi `.env`.
7. Logging, metrik, dan *health check*.
8. Klien layanan luar (HTTP, antrean, penyimpanan) untuk 3.3 Integrasi.

## Petunjuk per ekosistem

| Ekosistem | Titik masuk | *Router* | Migrasi | *Middleware* | Konfigurasi |
|---|---|---|---|---|---|
| Go | `cmd/*/main.go`, `main.go` | `router.go`, paket `interfaces/`, `handler/`, `http/` (Gin, Echo, Fiber, chi) | `migrations/`, `db/migrate/` | paket `middleware/`, panggilan `Use(` | `config/`, `internal/config/`, `.env.example` |
| Node/TypeScript | `src/main.ts`, `src/index.ts`, `server.js`, `app.js`; `main` di `package.json` | `routes/`, `*.controller.ts` (NestJS), `app.use(` | `migrations/`, `prisma/migrations/`, `drizzle/`, `knex` | `middleware/`, `*.guard.ts`, `*.interceptor.ts`, `app.use(` | `.env.example`, `config/`, `src/config/` |
| Python | `main.py`, `app.py`, `manage.py`, `wsgi.py`, `asgi.py` | `urls.py` (Django), `routers/` dan `@app.get` (FastAPI), `@app.route` (Flask) | `migrations/` (Django), `alembic/versions/` | `MIDDLEWARE` di `settings.py`, `add_middleware`, `before_request` | `settings.py`, `config.py`, `.env.example`, `pyproject.toml` |
| Java/Kotlin | kelas `@SpringBootApplication`, `Application.kt` | `@RestController`, `@RequestMapping`, `routing {}` (Ktor) | `src/main/resources/db/migration/` (Flyway), `changelog` (Liquibase) | `Filter`, `OncePerRequestFilter`, `HandlerInterceptor`, `SecurityFilterChain` | `application.yml`, `application.properties` |
| PHP | `public/index.php`, `artisan`, `bootstrap/` | `routes/web.php`, `routes/api.php` (Laravel), `config/routes.php` (Symfony) | `database/migrations/`, `migrations/` | `app/Http/Middleware/`, `Kernel.php`, `bootstrap/app.php` | `.env.example`, `config/*.php` |
| Ruby | `config.ru`, `config/application.rb`, `bin/rails` | `config/routes.rb`, `app/controllers/` | `db/migrate/`, `db/schema.rb` | `config/application.rb` (`config.middleware`), `before_action`, `Rack::` | `config/*.yml`, `config/environments/`, `.env.example` |
| .NET | `Program.cs`, `Startup.cs` | `Controllers/`, `MapGet(`/`MapControllers(`, `[Route]` | `Migrations/` (EF Core) | `app.Use`, `UseAuthentication`, `Middleware/` | `appsettings.json`, `appsettings.*.json`, `launchSettings.json` |

Ekosistem di luar tabel: cari titik masuk dari `Dockerfile`, `Makefile`, atau skrip *start*. Cari rute dengan pola `route`, `router`, `handler`, `controller`. Cari migrasi di folder bernama `migrat*`, `schema*`, atau `db`. Cari konfigurasi di `.env.example`, `config*`, dan berkas `*.yml`. Catat ekosistem itu di laporan akhir sebagai tidak dikenal.
