---
name: tech-doc-generator
description: Menyusun Dokumen Teknis berbentuk docx berbahasa Indonesia Ragam Baku untuk repo backend, dari kode dan Sumber Data repo. Pakai saat Penyusun meminta dokumen teknis, tech doc, atau docx dokumentasi backend untuk sebuah repo.
---

# tech-doc-generator

Susun Dokumen Teknis backend: Draf Antara markdown, lalu docx. Istilah mengikuti `GLOSSARY.md` repo skill. Versi ini hanya backend.

Berkas rujukan (path relatif terhadap folder skill ini; `scripts/` berarti `<skill>/scripts/`):

- `references/backend.md`: Templat Backend, aturan ERD, petunjuk per ekosistem. Muat sekarang.
- `references/aturan-bahasa.md` dan `references/padanan-istilah.md`: muat sebelum menulis draf.

## Aturan keras

- Baca repo dalam mode baca saja. Tulis hanya di `docs/tech-doc/` repo yang didokumentasikan. Dilarang menulis di luar folder itu, termasuk di folder skill.
- Baca basis data langsung dan repo saudara hanya bila Penyusun memberi aksesnya.
- Jangan menulis nilai rahasia (isi `.env`, kata sandi, token, kunci). Tulis nama variabelnya saja.
- Jangan menebak. Informasi yang tidak ditemukan ditanyakan (langkah 4).
- Jangan merender docx sebelum Penyusun menyetujui di Gerbang Tinjauan.
- Jangan membuat kode perender atau pemeriksa baru. Pakai `scripts/render-docx.mjs` dan `scripts/cek-draf.mjs`.

## Alur

Jalankan sembilan langkah ini berurutan.

### 1. Pasang dependensi

Bila `scripts/node_modules` belum ada: `cd <skill>/scripts && PUPPETEER_SKIP_DOWNLOAD=true npm install`. Bila sudah ada, lewati. `CHROME_PATH` boleh diisi bila Chrome tidak di path bawaan.

### 2. Tampilkan Ringkasan Awal

Tampilkan sebelum menulis berkas apa pun:

- **Penyusun**: dari `git config user.name` dan `git config user.email`. Identitas rancu bila nama atau email kosong, atau nama tanpa spasi (nama akun). Bila rancu, tanyakan nama lengkap sebelum lanjut.
- **Judul Dokumen**: bawaan "Dokumen Teknis Backend"; Penyusun boleh mengganti menjadi "Dokumen Teknis <nama aplikasi>".
- **Nama aplikasi**: dari judul `README`, atau nama repo. Tanyakan bila rancu.
- **Organisasi**: opsional. Tanyakan; kosongkan bila tidak ada.
- **Sumber Data**: berkas dan sistem yang akan dibaca.
- **Bagian yang informasinya belum ada**: daftar Subbab Templat Backend yang belum ketemu sumbernya.

Bila lebih dari satu layanan backend terdeteksi, minta Penyusun memilih satu, beberapa, atau semua. Setiap layanan menghasilkan satu dokumen sendiri, dengan akhiran judul ": <layanan>". Satu dokumen memakai judul apa adanya.

### 3. Baca Sumber Data

Ikuti urutan pencarian dan petunjuk ekosistem di `references/backend.md`. Ekosistem yang tidak ada di tabel: pakai pencarian umum dan catat untuk laporan akhir. Catat setiap berkas repo yang dibaca untuk Lampiran A.

### 4. Tanyakan yang tidak ditemukan

Untuk setiap bagian yang informasinya tidak ditemukan, tanya Penyusun: "di mana bisa dicari?"

- Jawaban "tidak ada": tulis bagian itu sebagai tidak ada, beserta bukti dari kode.
- Penjelasan langsung, path lokal yang bisa dibaca, atau URL publik: tulis berdasarkan keterangan itu. Jangan catat sumbernya di Lampiran A (A hanya memuat berkas repo yang dibaca).
- URL privat (Google Docs, Confluence, GitLab internal): minta Penyusun menempelkan isinya. Jangan mencoba membukanya.
- Keterangan belum jelas: terus bertanya sampai jelas.

### 5. Tulis Draf Antara versi 1.0

Tulis `docs/tech-doc/<slug>.md` menurut Templat Backend (`references/backend.md`), aturan bahasa, dan padanan istilah.

- **Slug**: dari Judul Dokumen, huruf kecil, setiap rangkaian karakter selain huruf dan angka menjadi satu tanda hubung. Contoh: "Dokumen Teknis Billing API" menjadi `dokumen-teknis-billing-api`.
- **Frontmatter datar** (`kunci: nilai`): `judul`, `nama_aplikasi`, `deskripsi`, `penyusun`, `organisasi`, `versi`, `tanggal`, `status`, `diperiksa_oleh`. Isi `versi: 1.0`, `status: Draf`, `diperiksa_oleh` kosong. `organisasi` kosong bila tidak ada. `tanggal` ditulis seperti "9 Desember 2026".
- Mulai isi dengan `# Riwayat Perubahan`: tabel kolom Versi, Tanggal, Perubahan, Disusun Oleh, satu baris (1.0). Jangan menulis sampul atau daftar isi; perender membuatnya.
- Judul bernomor ditulis apa adanya: `# Bab 2 Arsitektur Sistem`, `## 2.1 Diagram Arsitektur`, `# Lampiran`, `## A Rujukan Berkas yang Dibaca`. Tanpa Penutup.
- Baris `Tabel: <judul>` tepat di atas tabel. Baris `Gambar: <judul>` tepat di bawah gambar atau blok ```` ```mermaid ````.
- Setiap Subbab dibuka dengan paragraf pendahuluan sebelum tabel atau gambar. Susunan: pendahuluan, tabel atau gambar, paragraf keterangan.
- Subbab yang tidak berlaku tetap ditulis, berisi bukti. Subbab tambahan hanya di akhir Bab; catat untuk laporan akhir.
- Gambar tidak ditempel manual. Diagram ditulis sebagai blok `mermaid`; perender membuat PNG di `docs/tech-doc/img/`.

### 6. Periksa draf

Jalankan `node <skill>/scripts/cek-draf.mjs docs/tech-doc/<slug>.md`. Keluar 0 berarti bersih. Keluar 1: perbaiki setiap temuan (`baris: masalah: saran`) lalu jalankan lagi. Temuan boleh dibiarkan hanya dengan alasan tertulis; catat alasannya untuk Gerbang Tinjauan dan laporan akhir.

### 7. Gerbang Tinjauan (berhenti di sini)

Berhenti. Tampilkan path draf, Subbab tambahan, dan temuan yang dibiarkan beserta alasannya. Tunggu persetujuan Penyusun. Jangan merender sebelum ada persetujuan eksplisit.

Bila Penyusun meminta perubahan: ubah draf, kembali ke langkah 6, lalu tampilkan lagi di Gerbang Tinjauan.

### 8. Render docx

Setelah disetujui: `node <skill>/scripts/render-docx.mjs docs/tech-doc/<slug>.md docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx`. Stempel waktu dari jam lokal saat render (`date +%Y%m%d-%H%M`). Jangan menimpa docx lama. Peringatan di stderr tentang diagram Mermaid yang gagal dicatat untuk laporan akhir; render tetap berhasil.

### 9. Laporan akhir

Laporkan:

- path docx dan path draf
- Subbab tambahan
- ekosistem yang tidak dikenal
- diagram yang gagal dirender
- temuan `cek-draf.mjs` yang dibiarkan beserta alasannya

Ingatkan bahwa Daftar Isi, Daftar Tabel, dan Daftar Gambar baru terisi setelah *field* diperbarui di Microsoft Word, dan kolom "Diperiksa Oleh" sengaja kosong.
