# tech-doc-generator

Skill untuk menyusun Dokumen Teknis backend dalam format docx dari kode repositori. Isi dokumen memakai Bahasa Indonesia ragam baku. Alur lengkap untuk agen ada di `SKILL.md`; berkas ini menjelaskan aturan dan hasil akhirnya untuk pembaca manusia.

## Cara kerja singkat

1. Agen membaca repositori (hanya baca) dan menampilkan ringkasan awal: penyusun, judul, nama aplikasi, organisasi, sumber data, dan bagian yang informasinya belum ada.
2. Informasi yang tidak ditemukan ditanyakan ke penyusun. Agen tidak menebak.
3. Agen menulis Draf Sementara (`docs/tech-doc/<slug>.md`) lalu memeriksanya dengan `scripts/check-draft.mjs`.
4. Penyusun meninjau draf pada Review Gate. Docx dibuat hanya setelah penyusun menyetujui.
5. `scripts/render-docx.mjs` mengubah draf menjadi `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx`.

Contoh permintaan: "buat dokumen teknis backend untuk repo ini".

## Aturan

### Aturan keras

- Repositori dibaca tanpa mengubahnya. Tulis hanya ke `docs/tech-doc/` pada repositori yang didokumentasikan.
- Basis data langsung dan repositori lain dibaca hanya jika penyusun memberi akses.
- Nilai rahasia (isi `.env`, kata sandi, token, kunci) tidak pernah ditulis. Cukup nama variabelnya.
- Informasi yang tidak ditemukan ditanyakan, tidak ditebak. Jawaban "tidak ada" ditulis sebagai ketiadaan, dengan bukti dari kode.
- Tautan privat (Google Docs, Confluence, GitLab internal) tidak dibuka; penyusun diminta menempelkan isinya.
- Docx tidak dibuat sebelum ada persetujuan di Review Gate.
- Docx lama tidak ditimpa atau dihapus. Setiap render menambah satu berkas baru.

### Beberapa layanan

Satu layanan backend adalah satu unit yang berjalan sendiri (satu titik masuk dengan manifes dependensi atau konfigurasi sendiri). Jika repositori berisi lebih dari satu, penyusun memilih satu, beberapa, atau semua. Setiap layanan menjadi dokumen sendiri. Jika hasilnya lebih dari satu dokumen, judul diberi akhiran `: <layanan>`, misalnya "Dokumen Teknis Billing API: pembayaran".

### Ragam baku

1. Ejaan mengikuti EYD Edisi V; kata baku mengikuti KBBI VI.
2. Tidak memakai "saya", "kami", "kita", atau "Anda". Gunakan "pengembang", "pembaca", atau "tim teknis", atau tulis kalimat tanpa subjek orang.
3. Kalimat aktif, paling banyak 25 kata, satu gagasan per kalimat.
4. Nama berkas, fungsi, tabel, variabel, dan *endpoint* ditulis dalam `monospace`, tidak diterjemahkan dan tidak dimiringkan.
5. Angka memakai titik pemisah ribuan (10.000), satuan ditulis lengkap (60 detik), tanggal ditulis "9 Desember 2026".
6. Istilah asing tidak dimiringkan pada judul bab dan subbab, tetapi dimiringkan pada isi.
7. Padanan istilah mengikuti `references/term-equivalents.md`.

Empat kelompok istilah:

| Kelompok | Aturan | Contoh |
| :--- | :--- | :--- |
| Wajib diganti | Tulis padanan Indonesia | *error* menjadi galat, *file* menjadi berkas, *request* menjadi permintaan, *database* menjadi basis data |
| Istilah tetap | Tulis istilah asing, dimiringkan | *middleware*, *endpoint*, *cache*, *deployment*, *logging* |
| Diserap | Tulis tegak, tidak diperiksa | API, ERD, JSON, token, autentikasi, migrasi |
| Tidak baku | Ganti dengan bentuk baku | analisa menjadi analisis, resiko menjadi risiko, merubah menjadi mengubah |

### Tata letak draf

- Satu baris `table: <judul>` tepat di atas setiap tabel. Satu baris `figure: <judul>` tepat di bawah setiap gambar atau blok `mermaid`. Tabel Riwayat Perubahan tidak memakai keterangan.
- Setiap subbab dibuka dengan paragraf pengantar, lalu tabel atau gambar, lalu paragraf penjelas.
- Judul tingkat tiga diberi nomor `N.N.N` sesuai subbab induknya, misalnya `### 3.2.1 Ingress` di bawah `## 3.2 API`. Hal yang tidak cukup penting untuk diberi nomor ditulis sebagai paragraf. `####` tidak dipakai.
- Judul bab dan subbab memakai huruf kapital di awal tiap kata kecuali kata tugas. Judul tingkat tiga hanya kapital pada kata pertama.
- Subbab yang tidak berlaku tetap ditulis, dengan bukti dari kode. Subbab tambahan hanya boleh di akhir bab dan dilaporkan.
- Diagram ditulis sebagai blok `mermaid`; gambar PNG dibuat otomatis di `docs/tech-doc/img/`.

### Pemeriksaan otomatis

`check-draft.mjs` harus lolos (kode keluar 0) sebelum Review Gate. Ia memeriksa padanan istilah, kata ganti orang pertama, kalimat lebih dari 25 kata, tabel atau gambar tanpa keterangan, subbab tanpa paragraf pengantar, kunci frontmatter lama, judul tingkat tiga tanpa nomor `N.N.N` atau dengan nomor yang tidak sesuai subbab induknya (di luar Lampiran), serta judul tingkat empat ke bawah. Blok kode, kode sebaris, frontmatter, dan tabel Riwayat Perubahan tidak diperiksa. Temuan hanya boleh dibiarkan dengan alasan tertulis.

## Struktur dokumen

Urutan bagian dalam docx:

| Bagian | Isi | Sumber |
| :--- | :--- | :--- |
| Sampul | Judul, nama aplikasi, deskripsi, penyusun, organisasi, tabel Versi, Tanggal, Status, Disusun Oleh, Diperiksa Oleh | Dibuat renderer dari frontmatter |
| Daftar Isi, Daftar Tabel, Daftar Gambar | Daftar otomatis | Dibuat renderer |
| Riwayat Perubahan | Tabel Versi, Tanggal, Perubahan, Disusun Oleh | Ditulis di draf (paling awal), dipindahkan renderer ke sini |
| Bab 1 Pendahuluan | 1.1 Latar Belakang, 1.2 Ruang Lingkup | Ditulis di draf |
| Bab 2 Arsitektur Sistem | 2.1 Diagram Arsitektur, 2.2 Tech Stack, 2.3 Aliran Data | Ditulis di draf |
| Bab 3 Spesifikasi Teknis | 3.1 Desain Basis Data (ERD), 3.2 API, 3.3 Integrasi | Ditulis di draf |
| Bab 4 Keamanan | 4.1 Autentikasi dan Otorisasi, 4.2 Enkripsi Data | Ditulis di draf |
| Bab 5 Deployment dan Monitoring | 5.1 Lingkungan, 5.2 Logging | Ditulis di draf |
| Lampiran | A Istilah Penting | Ditulis di draf |

Tidak ada bab penutup. Penempatan isi: alur bisnis, aturan status, dan *cache* di 2.3; port, variabel lingkungan, dan Docker di 5.1; metrik dan pemeriksaan kesehatan di 5.2. ERD memuat tabel milik layanan dan tabel yang dibaca, hanya kolom yang dipakai kode, dan dipecah per kelompok jika lebih dari sekitar 15 tabel.

## Format docx

### Halaman

| Aspek | Nilai |
| :--- | :--- |
| Ukuran kertas | A4 (11.906 x 16.838 twip) |
| Margin | 2,54 cm di keempat sisi |
| Huruf | Arial 11 pt, spasi baris 1,15 |
| Kepala halaman | `<judul> — versi <versi>`, 9 pt |
| Kaki halaman | Nomor halaman di tengah |

### Pembagian bagian dan penomoran halaman

1. Sampul: tanpa penomoran.
2. Halaman awal (Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan): angka Romawi besar, mulai dari I dan berlanjut mengikuti halaman. Setiap bagian dimulai di halaman baru. Judulnya memakai gaya Judul 1 (Heading 1) di tengah, sama seperti `Lampiran`, sehingga muncul di Daftar Isi dan panel navigasi Word.
3. Isi (Bab 1 dan seterusnya): angka Arab, mulai dari 1.

### Judul

| Tingkat | Huruf | Catatan |
| :--- | :--- | :--- |
| Bab (tingkat 1) | Arial 16 pt tebal, hitam | Selalu di halaman baru. Rata tengah, dua baris: `BAB N`, lalu judul seperti di draf. `Lampiran` rata tengah, satu baris |
| Subbab (tingkat 2) | Arial 13 pt tebal, hitam | Halaman baru mulai subbab kedua dalam bab |
| Tingkat 3 | Arial 11 pt tebal, hitam | |

Paragraf isi dan butir daftar (semua tingkat) rata kanan-kiri. Isi tabel, keterangan tabel dan gambar, blok kode, judul, dan sampul tidak.

### Tabel, gambar, dan kode

- Tabel mengisi lebar penuh halaman. Baris judul kolom berlatar abu-abu (`D9D9D9`) dan tebal.
- Keterangan tabel dan gambar bercetak miring, bernomor otomatis per bab: "Tabel 2.1 ...", "Gambar 3.1 ...". Keterangan tabel di atas tabel dan menyatu dengan tabel; keterangan gambar di bawah gambar. Pada lampiran, nomor memakai huruf subbab ("Tabel A.1").
- Diagram Mermaid menjadi gambar PNG dengan lebar paling besar 600 piksel (lebar teks A4). Jika sebuah diagram gagal dirender, docx tetap jadi dan peringatan muncul di stderr.
- Blok kode memakai Consolas 9 pt dengan latar abu-abu. Kode sebaris memakai Consolas 10 pt dengan latar abu-abu.
- Daftar berpoin dan bernomor mendukung tiga tingkat.

### Sampul

Isi sampul berurutan: judul (20 pt, tebal), nama aplikasi (16 pt, tebal), deskripsi, "Disusun oleh <penyusun>", "untuk Pengembang dan Pemilik Proyek", organisasi (jika ada), lalu tabel lima kolom Versi, Tanggal, Status, Disusun Oleh, Diperiksa Oleh. Kolom Diperiksa Oleh sengaja kosong; pemeriksa mengisinya sendiri.

### Daftar otomatis

Daftar Isi (judul tingkat 1-3), Daftar Tabel, dan Daftar Gambar adalah bidang Word. Isinya kosong sampai bidang diperbarui di Microsoft Word (Ctrl+A lalu F9, atau setujui permintaan pembaruan saat dokumen dibuka).

## Nama berkas keluaran

| Berkas | Pola | Contoh |
| :--- | :--- | :--- |
| Draf | `docs/tech-doc/<slug>.md` | `dokumen-teknis-billing-api.md` |
| Docx | `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx` | `20261209-1030-dokumen-teknis-billing-api.docx` |
| Gambar | `docs/tech-doc/img/` | |

Awalan nama docx adalah waktu render menurut jam lokal, dengan format 24 jam: `20261209-1141` = 9 Desember 2026 pukul 11.41.

Slug berasal dari judul dokumen: huruf kecil, setiap rangkaian karakter selain huruf dan angka menjadi satu tanda hubung.

## Frontmatter draf

```yaml
title: Dokumen Teknis Billing API
app_name: Billing API
description: ...
author: Nama Lengkap
organization:        # kosong jika tidak ada
version: 1.0
date: 9 Desember 2026
status: Draf
reviewed_by:         # kosong
```

`title`, `app_name`, `description`, `author`, `version`, `date`, dan `status` wajib ada.

## Komposisi ulang

Jika `docs/tech-doc/<slug>.md` sudah ada, draf yang sama diperbarui (tidak membuat berkas baru). Versi naik satu angka minor (1.0 menjadi 1.1, 1.9 menjadi 1.10), tanggal diperbarui, dan tepat satu baris ditambahkan ke Riwayat Perubahan. Baris lama tidak diubah. Docx lama tetap ada.

## Prasyarat

- Node.js dan npm. Dependensi di `scripts/` dipasang otomatis pada penggunaan pertama.
- Google Chrome untuk merender diagram Mermaid. Atur `CHROME_PATH` jika Chrome tidak berada di lokasi bawaan.
- Microsoft Word untuk mengisi Daftar Isi, Daftar Tabel, dan Daftar Gambar.

## Pemeliharaan

`scripts/`, `references/language-rules.md`, dan `references/term-equivalents.md` adalah salinan dari `shared/` di akar repositori. Jangan mengubah salinan ini. Ubah format dan ujinya di `shared/`, lalu jalankan `npm run sync` di akar repositori. `npm test` di akar memeriksa bahwa salinan sama persis dengan `shared/`. Berkas milik skill ini sendiri hanya `SKILL.md` dan `references/backend.md`.

## Struktur folder

| Path | Isi |
| :--- | :--- |
| `SKILL.md` | Alur dan aturan keras untuk agen |
| `references/backend.md` | Templat Backend, aturan ERD, petunjuk per ekosistem |
| `references/language-rules.md` | Aturan bahasa dan tata letak draf |
| `references/term-equivalents.md` | Daftar padanan istilah yang dibaca oleh `check-draft.mjs` |
| `scripts/render-docx.mjs` | Pembuat docx dari draf |
| `scripts/check-draft.mjs` | Pemeriksa draf |
