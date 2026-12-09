# PRD: tech-doc-generator

## Problem

Pengembang perlu menyusun Dokumen Teknis berbentuk docx untuk setiap proyek backend yang dikerjakannya. Dokumen itu harus bersusunan tetap, berbahasa Indonesia Ragam Baku, dan isinya benar menurut kode serta Sumber Data proyek. Belum ada skill yang menyusun dokumen semacam itu langsung dari repositori, sehingga susunan, ragam bahasa, judul tabel dan gambar, serta daftar isinya bergantung pada siapa yang menulis.

## Goals / Non-Goals

**Goals**

- Satu skill umum, `tech-doc-generator`, yang menyusun Dokumen Teknis untuk repositori backend proyek apa pun dan bahasa pemrograman apa pun (ADR 0001).
- Keluaran berupa Draf Antara markdown yang ditinjau, lalu docx yang dirender dari draf itu.
- Isi dokumen ditulis dalam Ragam Baku dan diperiksa otomatis sebelum ditinjau.

**Non-Goals**

- Templat frontend. Templat ini menyusul di skill yang sama, bukan di skill terpisah.
- Satu dokumen gabungan untuk repo *full-stack* atau repo dengan banyak layanan.
- Mengisi nomor halaman Daftar Isi, Daftar Tabel, dan Daftar Gambar tanpa Microsoft Word. Pembaruan *field* lewat LibreOffice ditunda.
- Merender diagram lewat layanan daring.
- Menulis ke basis data atau ke berkas repo yang didokumentasikan selain di `docs/tech-doc/`.

## Users / Actors

- **Penyusun**: orang yang menjalankan skill di repositori proyeknya; namanya tercantum di kolom "Disusun Oleh".
- **Pembaca Utama**: pengembang internal, pengembang eksternal, dan pemilik proyek.
- **Pembaca Sekunder**: pemangku kepentingan atau pengguna; dokumen tidak disesuaikan untuk mereka.
- **Pemeriksa**: orang yang mengisi kolom "Diperiksa Oleh" secara manual setelah dokumen dirender.

## Requirements

### Berkas skill

1. Skill berada di `skills/tech-doc-generator/` dan terdiri atas `SKILL.md`, `references/backend.md`, `references/aturan-bahasa.md`, `references/padanan-istilah.md`, `scripts/render-docx.mjs`, `scripts/cek-draf.mjs`, dan `scripts/package.json`.
2. Perender dan pemeriksa ditulis sekali dan dipakai ulang. Skill tidak membuat kode perender atau pemeriksa baru saat dijalankan.
3. `scripts/package.json` memuat dependensi `docx` (docx-js) untuk membuat docx, `marked` untuk mengurai Draf Antara, dan `@mermaid-js/mermaid-cli` untuk merender diagram. Skill menjalankan `npm install` di `scripts/` hanya bila `node_modules` belum ada. `node_modules` tidak di-*commit*.
4. Diagram ditulis sebagai blok Mermaid di Draf Antara dan dirender ke PNG dengan `@mermaid-js/mermaid-cli` memakai Chrome yang terpasang, tanpa mengunduh Chromium. Bila render gagal, blok Mermaid ditulis sebagai teks di docx dan kegagalan itu dicatat di laporan akhir. Layanan diagram daring tidak dipakai.
5. Skill mendeteksi jenis repo lalu memuat berkas rujukan yang sesuai. Versi pertama hanya memuat `references/backend.md`.
6. `references/backend.md` memuat Templat Backend, urutan pencarian Sumber Data yang umum, dan tabel petunjuk per ekosistem (Go, Node/TypeScript, Python, Java/Kotlin, PHP, Ruby, .NET) yang menunjukkan letak titik masuk, *router*, migrasi, *middleware*, dan konfigurasi. Ekosistem di luar tabel memakai pencarian umum dan dicatat di laporan akhir.

### Ringkasan Awal

7. Sebelum menyusun, skill menampilkan Ringkasan Awal: Penyusun, Judul Dokumen, nama aplikasi, organisasi, layanan yang didokumentasikan, Sumber Data, dan bagian yang informasinya belum ada.
8. Penyusun diambil dari `git config user.name` dan `git config user.email`. Identitas dianggap rancu bila nama atau email kosong, atau nama berupa nama akun tanpa spasi; dalam keadaan itu skill bertanya kepada Penyusun sebelum menyusun.
9. Judul Dokumen bawaan adalah "Dokumen Teknis Backend" dan dapat diganti menjadi "Dokumen Teknis <nama aplikasi>". Nama aplikasi diambil dari judul `README` atau nama repo, dan ditanyakan bila rancu.
10. Organisasi bersifat opsional: ditanyakan di Ringkasan Awal dan tidak dicantumkan bila kosong.
11. Bila skill mendeteksi lebih dari satu layanan backend, Penyusun memilih satu, beberapa, atau semua layanan. Setiap layanan yang dipilih menghasilkan satu Dokumen Teknis.
12. Repo *full-stack* menghasilkan dokumen backend dan dokumen frontend yang saling merujuk; versi pertama hanya menghasilkan dokumen backend.
13. Bila satu kali jalan menghasilkan lebih dari satu dokumen, Judul Dokumen diberi akhiran ": Backend" atau ": <layanan>". Bila hanya satu dokumen, judul dipakai apa adanya.

### Sumber Data

14. Skill membaca repo dalam mode baca saja. Basis data langsung dan repo saudara hanya dibaca bila Penyusun memberikan aksesnya.
15. Nilai rahasia (isi `.env`, kata sandi, token) tidak pernah ditulis ke dokumen; yang ditulis hanya nama variabelnya.
16. Isi 1.1 Latar Belakang dan 1.2 Ruang Lingkup dicari berurutan di `README`, `docs/prd.md`, `docs/adr/`, dan `GLOSSARY.md` repo yang didokumentasikan.
17. Bila informasi untuk sebuah bagian tidak ditemukan, skill bertanya "di mana bisa dicari?":
    - Bila jawabannya tidak ada, bagian itu ditulis sebagai tidak ada beserta buktinya dari kode (lihat R25).
    - Bila Penyusun memberi penjelasan langsung, path lokal yang bisa dibaca *host*, atau URL publik, bagian itu ditulis berdasarkan keterangan tersebut dan sumbernya tidak dicatat di Lampiran.
    - Untuk URL privat (Google Docs, Confluence, GitLab internal), skill meminta Penyusun menempelkan isinya.
    - Bila keterangan belum jelas, skill terus bertanya sampai jelas.
18. Setiap berkas repo yang dibaca untuk mengisi dokumen dicatat di Lampiran A.

### Bahasa

19. Draf Antara ditulis dalam Ragam Baku menurut aturan di `references/aturan-bahasa.md`:
    1. Ejaan mengikuti EYD Edisi V dan kata baku mengikuti KBBI VI daring.
    2. Tidak ada saya, kami, kita, atau Anda. Kata ganti orang pertama diganti "pengembang" atau kalimat tanpa subjek orang. Pembaca disebut "pembaca" atau "tim teknis".
    3. Kalimat aktif, paling banyak 25 kata, satu gagasan per kalimat.
    4. Nama berkas, fungsi, tabel, variabel, dan endpoint ditulis `monospace` apa adanya, tidak diterjemahkan dan tidak dimiringkan.
    5. Angka memakai titik sebagai pemisah ribuan (10.000), satuan ditulis lengkap (60 detik), dan tanggal ditulis "8 Desember 2026".
    6. Istilah asing pada judul Bab dan Subbab tidak dimiringkan; di isi dimiringkan.
20. `references/padanan-istilah.md` memuat empat kelompok:
    - **Wajib diganti dengan padanan**: galat (*error*), berkas (*file*), direktori (*folder*), nilai bawaan (*default*), batas waktu (*timeout*), permintaan (*request*), kueri (*query*), basis data (*database*), unggah (*upload*), unduh (*download*), tautan (*link*), pengguna (*user*), pengaturan (*setting*), lingkungan (*environment*), kode sumber (*source code*), pustaka (*library*), kata sandi (*password*), tepercaya (*trusted*), batas permintaan (*rate limit*).
    - **Istilah tetap, ditulis asing dan miring**: *tech stack*, *deployment*, *monitoring*, *logging*, *middleware*, *endpoint*, *handler*, *router*, *payload*, *hash*, *frontmatter*, *container*, *framework*, *input*, *output*, *email*, *online*, *offline*, *connection pool*, *proxy*, *real-time*, *cache*, *server*, *field*. Padanannya tidak dipakai.
    - **Diserap, ditulis tegak**: API, ERD, JSON, HTTP, URL, log, token, sesi, enkripsi, autentikasi, otorisasi, repositori, dependensi, respons, integrasi, migrasi, indeks.
    - **Tidak baku → baku**: aktifitas → aktivitas, analisa → analisis, resiko → risiko, praktek → praktik, merubah → mengubah, ijin → izin, sistim → sistem, standarisasi → standardisasi, antar muka → antarmuka, dimana (sebagai penghubung) → tempat/yang, sub bab → subbab.
21. `scripts/cek-draf.mjs` memindai Draf Antara di luar blok kode dan melaporkan setiap temuan dalam bentuk `baris: masalah: saran`. Yang diperiksa:
    - kata yang wajib diganti dan padanan dari istilah tetap (R20)
    - kata tidak baku
    - kata ganti orang pertama
    - kalimat lebih dari 25 kata
    - tabel atau gambar tanpa judul
    - Subbab tanpa paragraf pendahuluan sebelum tabel atau gambar pertamanya
22. Draf Antara harus bersih menurut `cek-draf.mjs` sebelum Gerbang Tinjauan. Temuan yang dibiarkan harus disertai alasan yang ditampilkan di Gerbang Tinjauan.

### Templat Backend

23. Dokumen memuat, berurutan, bagian minimum berikut:

    | Bagian | Isi |
    |---|---|
    | Halaman awal | Sampul, Riwayat Perubahan, Daftar Isi, Daftar Tabel, Daftar Gambar |
    | Bab 1 Pendahuluan | 1.1 Latar Belakang, 1.2 Ruang Lingkup |
    | Bab 2 Arsitektur Sistem | 2.1 Diagram Arsitektur (diagram), 2.2 Tech Stack (tabel), 2.3 Aliran Data |
    | Bab 3 Spesifikasi Teknis | 3.1 Desain Basis Data (ERD), 3.2 API, 3.3 Integrasi |
    | Bab 4 Keamanan | 4.1 Autentikasi dan Otorisasi, 4.2 Enkripsi Data |
    | Bab 5 Deployment dan Monitoring | 5.1 Lingkungan, 5.2 Logging |
    | Lampiran | A Rujukan Berkas yang Dibaca, B Istilah Penting, C Ketidaksesuaian Dokumentasi dan Batasan, D Kode dan Kueri Panjang |

    Dokumen tidak memuat Penutup.
24. Skill boleh menambah Subbab di akhir sebuah Bab bila ada isi yang tidak muat di Subbab tetap, misalnya rantai *middleware*, CORS, dan batas permintaan di Bab 4. Subbab tambahan dinomori sesudah Subbab tetap dan disebut di laporan akhir.
25. Subbab yang tidak berlaku tetap ditulis: satu paragraf menyatakan hal itu tidak ada beserta buktinya dari kode, misalnya "semua endpoint publik; tidak ada *middleware* autentikasi di `router.go`".
26. Isi ditempatkan sebagai berikut:
    - alur bisnis, aturan status, dan *cache* di 2.3 Aliran Data
    - port, variabel lingkungan, dan Docker di 5.1 Lingkungan
    - metrik dan *health* di 5.2 Logging
27. 3.1 Desain Basis Data memuat ERD dari tabel milik layanan (dari migrasi) dan tabel yang dibaca layanan, hanya dengan kolom yang dipakai kode. ERD disusun dari migrasi dan kueri di kode, tanpa akses basis data. ERD yang lebih dari sekitar 15 tabel dipecah per kelompok.
28. Sampul memuat:
    - Judul Dokumen dan nama aplikasi
    - satu baris deskripsi
    - "Disusun oleh <Penyusun>" dan organisasi bila ada
    - baris "untuk Pengembang dan Pemilik Proyek"
    - tabel Versi, Tanggal, Status, Disusun Oleh, Diperiksa Oleh
29. Riwayat Perubahan berupa tabel Versi, Tanggal, Perubahan, Disusun Oleh, dengan satu baris per penyusunan.

### Tata letak docx

30. Setiap tabel diberi Judul Tabel di atasnya dan setiap gambar atau diagram diberi Judul Gambar di bawahnya. Penomoran per Bab (Tabel 3.2, Gambar 2.1), dan semuanya terdaftar di Daftar Tabel atau Daftar Gambar.
31. Isi setiap Subbab berurutan: paragraf pendahuluan, lalu tabel atau gambar, lalu paragraf keterangan yang menjelaskannya.
32. Setiap Bab dan Subbab dimulai di halaman baru, kecuali Subbab pertama yang langsung menyambung judul Babnya. Setiap bagian halaman awal dan setiap Lampiran juga dimulai di halaman baru.
33. Judul Bab dan Subbab memakai huruf kapital di awal tiap kata kecuali kata tugas. Judul tingkat ketiga ke bawah memakai huruf kapital di awal saja.
34. Gaya: kertas A4, Arial 11, spasi 1,15, margin 2,54 cm. Judul Bab 16 pt tebal, judul Subbab 13 pt tebal. Kode memakai Consolas 9 berlatar abu-abu, dan kepala tabel berlatar abu-abu.
35. Penomoran halaman: sampul tanpa nomor, Riwayat Perubahan sampai Daftar Gambar memakai angka Romawi kecil, Bab dan Lampiran memakai angka Arab mulai dari 1. Kepala halaman memuat Judul Dokumen dan versi.
36. Daftar Isi, Daftar Tabel, dan Daftar Gambar ditulis sebagai *field* Word yang diisi saat berkas dibuka di Microsoft Word.

### Alur dan keluaran

37. Draf Antara disimpan di `docs/tech-doc/<slug>.md` dan gambar di `docs/tech-doc/img/`. `<slug>` diturunkan dari Judul Dokumen: huruf kecil, dan setiap rangkaian karakter selain huruf dan angka menjadi satu tanda hubung. Nama Draf Antara tidak berubah antarpenyusunan.
38. Gerbang Tinjauan: setelah Draf Antara bersih, skill berhenti, menampilkan path draf, dan merender docx hanya setelah Penyusun menyetujuinya. Bila Penyusun meminta perubahan, skill mengubah Draf Antara, menjalankan `cek-draf.mjs` lagi, lalu kembali ke Gerbang Tinjauan.
39. Docx disimpan di `docs/tech-doc/YYYYMMDD-HHmm-<slug>.docx` pada setiap render. Render sebelumnya tidak ditimpa.
40. Versi disimpan di *frontmatter* Draf Antara. Penyusunan pertama bernilai 1.0. Setiap penyusunan ulang:
    - memperbarui Draf Antara yang ada
    - menaikkan versi minor (1.0 → 1.1)
    - menambah satu baris Riwayat Perubahan berisi ringkasan bagian yang berubah, yang ditampilkan di Gerbang Tinjauan untuk disetujui
41. Status bawaan adalah "Draf". Kolom "Diperiksa Oleh" dibiarkan kosong.
42. Laporan akhir memuat:
    - path keluaran
    - Subbab tambahan
    - ekosistem yang tidak dikenal
    - diagram yang gagal dirender
    - temuan `cek-draf.mjs` yang dibiarkan beserta alasannya

## Acceptance Criteria

1. Pada repo backend Go, skill menampilkan Ringkasan Awal lengkap (R7) sebelum ada berkas apa pun di `docs/tech-doc/`.
2. Bila `git config user.name` kosong, skill menanyakan identitas Penyusun sebelum menulis Draf Antara.
3. Bila repo memuat dua layanan backend dan Penyusun memilih "semua", skill menghasilkan dua Draf Antara dengan judul berakhiran ": <layanan>".
4. Judul Bab dan Subbab di Draf Antara sesuai urutan dan ejaan R23; Subbab tambahan hanya muncul sesudah Subbab tetap dan tercantum di laporan akhir.
5. Pada repo tanpa autentikasi, 4.1 Autentikasi dan Otorisasi tetap ada dan berisi pernyataan tidak ada beserta bukti berkasnya.
6. Pada repo dengan `.env` berisi nilai, tidak ada satu pun nilai dari `.env` yang muncul di Draf Antara maupun docx.
7. Bila informasi Bab 5 tidak ditemukan, skill bertanya "di mana bisa dicari?" sebelum menulis Bab 5. Keterangan yang diberikan Penyusun tidak muncul di Lampiran A.
8. Pada draf uji yang memuat "saya", "file", "kerangka kerja", "resiko", kalimat 30 kata, tabel tanpa judul, dan Subbab yang langsung dibuka dengan tabel, `cek-draf.mjs` melaporkan ketujuh temuan dengan nomor barisnya. Pada draf yang bersih, skrip tidak melaporkan apa pun.
9. Skill tidak merender docx sebelum Penyusun menyetujui di Gerbang Tinjauan.
10. Saat docx dibuka di Microsoft Word dan *field* diperbarui, Daftar Isi, Daftar Tabel, dan Daftar Gambar terisi dengan nomor halaman, dan setiap tabel serta gambar di isi muncul di daftarnya.
11. Di docx, judul tabel berada di atas tabel dan judul gambar di bawah gambar, dengan nomor per Bab.
12. Di docx, Bab 2 dan 2.1 berada di halaman yang sama, sedangkan 2.2 dimulai di halaman baru.
13. Di docx, sampul tidak bernomor halaman, halaman awal bernomor Romawi kecil, dan Bab 1 dimulai di halaman 1.
14. Pada penyusunan kedua, Draf Antara tetap di path yang sama, versi menjadi 1.1, Riwayat Perubahan bertambah satu baris, dan docx baru ber-timestamp dibuat tanpa menghapus docx sebelumnya.
15. Bila Chrome tidak bisa dipakai mermaid-cli, docx tetap dirender dengan blok Mermaid sebagai teks dan laporan akhir menyebut diagram yang gagal.
16. Pada jalan pertama `npm install` dijalankan di `scripts/`; pada jalan kedua tidak dijalankan lagi.
17. Setelah skill dijalankan, `git status` di repo skill tidak menunjukkan perubahan pada `scripts/` selain `node_modules` yang diabaikan.

## Constraints / Assumptions

- Lingkungan saat sesi grilling (9 Desember 2026): `node` tersedia; `pandoc`, LibreOffice, `python-docx`, Graphviz, dan `mmdc` tidak terpasang; Google Chrome terpasang.
- Daftar isi berbasis *field* hanya terisi di Microsoft Word. Google Docs dan pratinjau macOS menampilkannya kosong.
- Skill dijalankan di repo proyek yang didokumentasikan, sehingga Judul Dokumen kembar antarproyek tidak menjadi masalah.
- Gaya penulisan meniru `acuan/dokumen-teknis-backend.docx.md`. Folder `acuan/` tidak di-*commit*.
- Asumsi yang belum dibuktikan dan harus diuji saat implementasi:
  - mermaid-cli dapat memakai Chrome lokal
  - daftar kata baku di R20 sesuai KBBI VI daring

## Companion Docs

Tidak ada. Repo ini adalah repo skill: tidak ada migrasi, skema, *router*, maupun halaman, jadi `schemas.md`, `api-list.md`, dan `page-routes.md` tidak berlaku.

## Changelog

<!-- newest first -->

- **2026-12-09** — R3: `@mermaid-js/mermaid-cli` ditambahkan sebagai dependensi ketiga, karena render Mermaid dilakukan di perender. Asumsi dukungan daftar per label di docx-js dihapus: docx 9.16.2 terbukti mendukung *field* TOC berbasis gaya (`\t`) yang dipakai spec.
- **2026-12-09** — R38: permintaan perubahan di Gerbang Tinjauan kembali ke `cek-draf.mjs` lalu ke Gerbang Tinjauan; contoh Subbab tambahan di R24 disetujui. Dikonfirmasi Penyusun setelah tinjauan PRD.
- **2026-12-09** — PRD pertama untuk skill `tech-doc-generator` (Templat Backend), disintesis dari sesi grilling yang sama dengan `GLOSSARY.md` dan ADR 0001. Tanpa companion karena repo ini repo skill.
