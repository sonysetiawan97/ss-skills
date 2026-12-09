# 06 — Skill: penyusunan pertama

- **Tanggal:** 2026-12-09
- **Status:** done · unverified: pembukaan docx di Microsoft Word; uji manual dilakukan oleh penulis skill sendiri (tanpa agen terpisah)
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Diblokir oleh:** 02 — Pemeriksa draf dan aturan bahasa; 03 — Judul tabel/gambar bernomor dan tiga daftar; 04 — Tata letak halaman dan gaya; 05 — Diagram Mermaid
- **Sumber:** docs/spec/tech-doc-generator.md

## Yang dibangun

Penyusun menjalankan skill `tech-doc-generator` di repo backend yang belum punya Dokumen Teknis dan mendapat docx pertamanya. Tiket ini menulis `SKILL.md` dan `references/backend.md`.

`SKILL.md` memegang alur penyusunan pertama:
1. Menjalankan `npm install` di folder skrip hanya bila `node_modules` belum ada.
2. Menampilkan Ringkasan Awal:
   - Penyusun dari `git config`, ditanyakan bila rancu (nama atau email kosong, atau nama tanpa spasi).
   - Judul Dokumen, dengan bawaan "Dokumen Teknis Backend" atau "Dokumen Teknis <nama aplikasi>".
   - Nama aplikasi dari judul `README` atau nama repo, ditanyakan bila rancu.
   - Organisasi (opsional).
   - Sumber Data.
   - Bagian yang informasinya belum ada.
3. Membaca Sumber Data dalam mode baca saja. Basis data dan repo saudara hanya dibaca bila diberikan. Nilai rahasia tidak pernah ditulis.
4. Bertanya "di mana bisa dicari?" untuk setiap bagian yang informasinya tidak ditemukan, mengikuti PRD R17, sampai jelas.
5. Menulis Draf Antara versi 1.0 di `docs/tech-doc/<slug>.md` menurut Templat Backend, kontrak Draf Antara di spec, `aturan-bahasa.md`, dan `padanan-istilah.md`.
6. Menjalankan `cek-draf.mjs` dan memperbaiki draf sampai bersih, atau sampai setiap temuan yang dibiarkan punya alasan.
7. Berhenti di Gerbang Tinjauan. Bila Penyusun meminta perubahan, kembali ke langkah 6.
8. Setelah disetujui, merender `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx`.
9. Memberi laporan akhir sesuai PRD R42.

`references/backend.md` memuat:
- Templat Backend (R23)
- penempatan isi (R26)
- aturan Subbab tambahan dan Subbab yang tidak berlaku (R24, R25)
- aturan ERD (R27)
- urutan pencarian Sumber Data yang umum
- tabel petunjuk per ekosistem untuk Go, Node/TypeScript, Python, Java/Kotlin, PHP, Ruby, dan .NET (R6)

## Kriteria penerimaan

- [x] `SKILL.md` memuat kesembilan langkah di atas berurutan, dengan Gerbang Tinjauan sebagai titik berhenti eksplisit sebelum render.
- [x] `SKILL.md` memuat aturan identitas rancu, aturan *slug* (huruf kecil; setiap rangkaian karakter selain huruf dan angka menjadi satu tanda hubung), dan pola nama docx ber-timestamp.
- [x] `SKILL.md` melarang menulis di luar `docs/tech-doc/` dan melarang menulis nilai rahasia.
- [x] `references/backend.md` memuat semua Bab, Subbab, dan Lampiran dari R23 dengan ejaan persis, tanpa Penutup.
- [x] Tabel ekosistem menyebut letak titik masuk, *router*, migrasi, *middleware*, dan konfigurasi untuk ketujuh ekosistem, serta jalur pencarian umum untuk ekosistem lain.
- [x] Uji coba pada repo backend contoh kecil (dibuat di direktori sementara, bukan di repo skill), dengan mengikuti `SKILL.md`, menghasilkan Draf Antara yang lolos `cek-draf.mjs` dan docx yang lolos render. Hasilnya dicatat di catatan status tiket.
- [x] Setelah uji coba, repo skill tidak berubah selain `node_modules` yang diabaikan.

## Catatan status

- Uji coba 2026-12-09: repo Go contoh kecil di direktori sementara (README, `cmd/app/main.go`, migrasi, `.env` berisi nilai rahasia). Draf Antara ditulis mengikuti `SKILL.md`. `cek-draf.mjs` keluar 0 tanpa temuan. `render-docx.mjs` keluar 0 dan menghasilkan `20261209-1016-dokumen-teknis-layanan-catatan.docx` beserta `img/mermaid-1.png`. Nilai `.env` tidak muncul di docx. `git status` repo skill hanya menunjukkan `SKILL.md`, `references/backend.md`, dan tiket ini.
