# Spec: tech-doc-generator

Source: the settled grilling decisions, plus `/docs/prd.md` when it covers the same feature. This spec is a decision record for a fresh session: it assumes no shared context.

Sumber lain: `GLOSSARY.md`, `docs/adr/0001-satu-skill-umum-dengan-rujukan-per-jenis-repo.md`, dan konfirmasi *seam* serta bentuk Draf Antara pada 9 Desember 2026. Requirement PRD dirujuk sebagai R<n>.

## Problem Statement

Pengembang perlu menyusun Dokumen Teknis berbentuk docx untuk setiap proyek backend. Dokumen itu harus bersusunan tetap, berbahasa Indonesia Ragam Baku, dan isinya benar menurut kode. Saat ini susunan bab, ragam bahasa, judul tabel dan gambar, serta daftar isi bergantung pada siapa yang menulis, dan isinya mudah tidak cocok dengan kode.

## Solution

Penyusun menjalankan skill `tech-doc-generator` di repositori proyeknya. Skill bekerja dalam urutan berikut:

1. Menampilkan Ringkasan Awal.
2. Membaca Sumber Data dalam mode baca saja, dan bertanya bila ada bagian yang informasinya tidak ditemukan.
3. Menulis Draf Antara mengikuti Templat Backend dan aturan Ragam Baku.
4. Memeriksa draf dengan `cek-draf.mjs` sampai bersih.
5. Berhenti di Gerbang Tinjauan.
6. Setelah disetujui, merender docx ber-timestamp dengan `render-docx.mjs`.

Docx yang dihasilkan memuat sampul, Riwayat Perubahan, Daftar Isi/Tabel/Gambar yang diisi Word, Bab 1–5, dan Lampiran A–D. Skill yang sama nantinya juga melayani frontend (ADR 0001); versi ini hanya backend.

## User Stories

1. Sebagai Penyusun, saya ingin menjalankan satu skill di repo backend mana pun, apa pun bahasa pemrogramannya, agar tidak perlu skill berbeda per proyek.
2. Sebagai Penyusun, saya ingin melihat Ringkasan Awal sebelum skill menulis apa pun, agar saya bisa mengoreksi identitas, judul, layanan, dan Sumber Data lebih dulu.
3. Sebagai Penyusun, saya ingin identitas saya diambil dari `git config`, agar tidak perlu mengetiknya setiap kali.
4. Sebagai Penyusun, saya ingin ditanya bila identitas saya rancu, agar sampul tidak memuat nama akun atau isian kosong.
5. Sebagai Penyusun, saya ingin Judul Dokumen bawaan "Dokumen Teknis Backend" yang bisa saya ganti menjadi "Dokumen Teknis <nama aplikasi>", agar judul sesuai kebiasaan proyek.
6. Sebagai Penyusun, saya ingin ditanya nama aplikasi bila judul `README` dan nama repo rancu, agar sampul memuat nama yang benar.
7. Sebagai Penyusun, saya ingin organisasi bersifat opsional, agar proyek pribadi tidak memuat nama organisasi.
8. Sebagai Penyusun di repo dengan banyak layanan, saya ingin memilih satu, beberapa, atau semua layanan, agar setiap layanan mendapat Dokumen Teknisnya sendiri.
9. Sebagai Penyusun, saya ingin dokumen yang dihasilkan dalam satu kali jalan diberi akhiran ": Backend" atau ": <layanan>", agar judulnya tidak kembar.
10. Sebagai Penyusun, saya ingin skill hanya membaca repo dan hanya menyentuh `docs/tech-doc/`, agar kode proyek aman.
11. Sebagai Penyusun, saya ingin basis data dan repo saudara hanya dibaca bila saya memberi aksesnya, agar skill tidak menjangkau sistem tanpa izin.
12. Sebagai pemilik proyek, saya ingin nilai rahasia tidak pernah muncul di dokumen, agar dokumen aman dibagikan ke pengembang eksternal.
13. Sebagai Penyusun, saya ingin ditanya "di mana bisa dicari?" bila informasi sebuah bagian tidak ditemukan, agar dokumen tidak berisi tebakan.
14. Sebagai Penyusun, saya ingin bisa menjawab dengan penjelasan langsung, path lokal, atau URL publik, agar informasi di luar repo tetap masuk ke dokumen.
15. Sebagai Penyusun, saya ingin diminta menempelkan isi bila sumbernya URL privat, agar skill tidak gagal diam-diam.
16. Sebagai Penyusun, saya ingin skill terus bertanya sampai keterangan jelas, agar tidak ada bagian yang setengah benar.
17. Sebagai pembaca, saya ingin Subbab yang tidak berlaku tetap ada dan berisi bukti, agar saya tahu hal itu memang tidak ada, bukan terlewat.
18. Sebagai pembaca, saya ingin Lampiran A mendaftar berkas repo yang dibaca, agar saya bisa memeriksa ulang sumber setiap pernyataan.
19. Sebagai pembaca, saya ingin semua Dokumen Teknis memakai susunan Bab dan Subbab yang sama, agar saya tahu letak setiap informasi di proyek mana pun.
20. Sebagai pemilik proyek, saya ingin 1.1 Latar Belakang dan 1.2 Ruang Lingkup diambil dari `README`, PRD, ADR, dan glosarium proyek, agar alasan pembuatan aplikasi tercatat.
21. Sebagai pengembang, saya ingin diagram arsitektur, Tech Stack dalam tabel, dan aliran data di Bab 2, agar saya cepat memahami bentuk sistem.
22. Sebagai pengembang, saya ingin ERD yang hanya memuat tabel dan kolom yang dipakai kode, agar diagram tetap terbaca.
23. Sebagai pengembang, saya ingin endpoint, integrasi, keamanan, lingkungan, dan *logging* masing-masing punya Subbab tetap, agar saya tidak mencarinya di seluruh dokumen.
24. Sebagai Penyusun, saya ingin skill boleh menambah Subbab di akhir Bab dan melaporkannya, agar isi yang tidak muat tetap tertampung tanpa merusak templat.
25. Sebagai pembaca, saya ingin setiap tabel dan gambar punya judul bernomor per Bab dan terdaftar di Daftar Tabel/Gambar, agar saya bisa merujuknya.
26. Sebagai pembaca, saya ingin setiap Subbab dibuka dengan paragraf pendahuluan sebelum tabel atau gambar, agar saya tahu apa yang akan dilihat.
27. Sebagai pembaca, saya ingin setiap Bab dan Subbab dimulai di halaman baru, kecuali Subbab pertama, agar dokumen mudah dinavigasi saat dicetak.
28. Sebagai pembaca, saya ingin bahasa dokumen baku menurut EYD V dan KBBI, tanpa kata ganti orang pertama, agar dokumen layak secara formal.
29. Sebagai pengembang, saya ingin istilah teknis yang lazim (*cache*, *server*, *endpoint*) tetap asing dan dimiringkan, agar dokumen tidak sulit dibaca karena padanan yang asing.
30. Sebagai Penyusun, saya ingin `cek-draf.mjs` menandai pelanggaran bahasa dan struktur beserta nomor barisnya, agar perbaikannya cepat.
31. Sebagai Penyusun, saya ingin meninjau Draf Antara sebelum docx dibuat, agar saya bisa mengoreksi isi dalam markdown.
32. Sebagai Penyusun, saya ingin perubahan yang saya minta di Gerbang Tinjauan diperiksa ulang lalu ditampilkan lagi, agar draf yang disetujui selalu bersih.
33. Sebagai Penyusun, saya ingin setiap render menghasilkan docx baru ber-timestamp tanpa menimpa yang lama, agar saya tahu kapan setiap docx dibuat.
34. Sebagai Penyusun, saya ingin penyusunan ulang memperbarui draf yang sama, menaikkan versi minor, dan menambah baris Riwayat Perubahan, agar riwayat dokumen terjaga.
35. Sebagai Pemeriksa, saya ingin kolom "Diperiksa Oleh" dibiarkan kosong, agar saya mengisinya sendiri setelah memeriksa.
36. Sebagai pembaca, saya ingin sampul tanpa nomor halaman, halaman awal bernomor Romawi, dan isi bernomor Arab mulai dari 1, agar penomoran mengikuti kelaziman dokumen resmi.
37. Sebagai pembaca, saya ingin Daftar Isi/Tabel/Gambar terisi saat dibuka di Microsoft Word, agar saya mendapat nomor halaman yang benar.
38. Sebagai Penyusun, saya ingin diagram ditulis sebagai Mermaid dan dirender lokal, agar arsitektur internal tidak terkirim ke layanan luar.
39. Sebagai Penyusun, saya ingin render tetap berhasil dengan blok Mermaid sebagai teks bila Chrome tidak bisa dipakai, agar satu diagram tidak menggagalkan seluruh dokumen.
40. Sebagai Penyusun, saya ingin laporan akhir yang menyebut path keluaran, Subbab tambahan, ekosistem yang tidak dikenal, diagram yang gagal, dan temuan yang dibiarkan, agar saya tahu apa yang perlu diperiksa.
41. Sebagai pemelihara skill, saya ingin perender dan pemeriksa ditulis sekali dan dipakai ulang, agar setiap jalan menghasilkan docx yang sama bentuknya.
42. Sebagai pemelihara skill, saya ingin `npm install` hanya berjalan bila `node_modules` belum ada, agar jalan berikutnya cepat.

## Implementation Decisions

### Modul

- **`SKILL.md`** memegang alur agen: Ringkasan Awal, pembacaan Sumber Data, pertanyaan "di mana bisa dicari?", penulisan Draf Antara, pemanggilan `cek-draf.mjs`, Gerbang Tinjauan, pemanggilan `render-docx.mjs`, dan laporan akhir (R7–R18, R38–R42). Berkas ini memuat rujukan sesuai jenis repo; versi ini hanya backend.
- **`references/backend.md`** memegang Templat Backend (R23), penempatan isi (R26), aturan ERD (R27), urutan pencarian Sumber Data yang umum, dan tabel petunjuk per ekosistem (R6).
- **`references/aturan-bahasa.md`** memegang aturan Ragam Baku (R19) dan ketentuan tata letak yang ditulis penyusun draf (R30–R31, R33).
- **`references/padanan-istilah.md`** memegang empat kelompok istilah (R20) dalam bentuk tabel yang dibaca agen sekaligus diurai `cek-draf.mjs`. Berkas ini satu-satunya sumber daftar kata, jadi pemeriksa tidak menyalin daftarnya sendiri.
- **`cek-draf.mjs`** adalah CLI: `node cek-draf.mjs <draf.md>`. Skrip mencetak satu baris `baris: masalah: saran` per temuan, lalu keluar dengan kode 0 bila bersih atau 1 bila ada temuan. Isi blok kode, kode sebaris, dan *frontmatter* tidak dipindai. Yang diperiksa tercantum di R21.
- **`render-docx.mjs`** adalah CLI: `node render-docx.mjs <draf.md> <keluaran.docx>`. Skrip membuat docx dengan `docx` dari token `marked`, merender blok Mermaid ke PNG, menerapkan tata letak R30–R36, dan menulis berkas keluaran. Penamaan ber-timestamp (R39) diputuskan oleh `SKILL.md`, bukan oleh perender.
- **Dependensi** di `package.json` skrip: `docx` (versi 9.16.2 terbukti mendukung opsi TOC berbasis gaya), `marked`, dan `@mermaid-js/mermaid-cli`. `npm install` dijalankan dengan `PUPPETEER_SKIP_DOWNLOAD=true`. Path Chrome dibaca dari `CHROME_PATH`, atau dari path bawaan per OS bila variabel itu kosong.

### Bentuk Draf Antara (kontrak antara agen dan kedua skrip)

1. ***Frontmatter* datar** (`kunci: nilai`, tanpa daftar bersarang) dengan kunci `judul`, `nama_aplikasi`, `deskripsi`, `penyusun`, `organisasi`, `versi`, `tanggal`, `status`, `diperiksa_oleh`. Kunci `organisasi` dan `diperiksa_oleh` boleh kosong.
2. **Riwayat Perubahan** ditulis di draf sebagai tabel markdown di bawah `# Riwayat Perubahan`, dengan kolom Versi, Tanggal, Perubahan, Disusun Oleh. Sampul, Daftar Isi, Daftar Tabel, dan Daftar Gambar tidak ditulis di draf; perender yang membuatnya dari *frontmatter*.
3. **Nomor judul ditulis apa adanya**: `# Bab 2 Arsitektur Sistem`, `## 2.1 Diagram Arsitektur`, `# Lampiran`, `## A Rujukan Berkas yang Dibaca`. Perender tidak menomori ulang judul.
4. **Judul tabel** ditulis sebagai baris `Tabel: <judul>` tepat di atas tabel. **Judul gambar** ditulis sebagai baris `Gambar: <judul>` tepat di bawah gambar atau blok Mermaid. Perender menghitung nomor per Bab (Tabel 3.2, Gambar 2.1), menulisnya di depan judul, lalu memberi paragraf itu gaya "Judul Tabel" atau "Judul Gambar".
5. **Daftar Tabel dan Daftar Gambar** adalah *field* TOC berbasis gaya (`\t "Judul Tabel"` dan `\t "Judul Gambar"`). Daftar Isi adalah *field* TOC untuk judul tingkat 1–3, sehingga judul tingkat 3 masuk daftar bila draf memakainya. Dokumen diatur agar Word menawarkan pembaruan *field* saat dibuka.
6. **Pemisah halaman** diterapkan perender dari tingkat judul (R32) dan tidak ditulis di draf.
7. **Blok ```` ```mermaid ````** dirender ke PNG di direktori `img/` di samping draf. Bila render gagal, isi blok ditulis sebagai teks berformat kode, dan perender mencetak peringatan ke stderr tanpa gagal.
8. **Tabel di halaman awal** (tabel versi di sampul dan tabel Riwayat Perubahan) tidak diberi Judul Tabel dan tidak masuk Daftar Tabel. `cek-draf.mjs` tidak menandai tabel di bawah `# Riwayat Perubahan`.

### Perilaku agen yang sudah diputuskan

- Identitas dianggap rancu bila nama atau email kosong, atau nama tanpa spasi (R8).
- `<slug>` diturunkan dari Judul Dokumen: huruf kecil, dan setiap rangkaian karakter selain huruf dan angka menjadi satu tanda hubung (R37).
- Draf Antara bernama tetap `<slug>.md`; docx bernama `YYYYMMDD-HHmm-<slug>.docx` (R37, R39).
- Penyusunan ulang menaikkan versi minor dan menambah satu baris Riwayat Perubahan, dengan ringkasan bagian yang berubah ditampilkan di Gerbang Tinjauan (R40).
- Permintaan perubahan di Gerbang Tinjauan kembali melalui `cek-draf.mjs` sebelum ditampilkan lagi (R38).
- Keterangan dari Penyusun tidak dicatat di Lampiran; Lampiran A hanya memuat berkas repo yang dibaca (R17, R18).

## Testing Decisions

- **Ukuran uji yang baik**: uji memanggil CLI seperti agen memanggilnya, lalu memeriksa keluaran yang terlihat (baris laporan, kode *exit*, isi XML docx). Uji tidak memeriksa fungsi internal atau token `marked`.
- **Penguji**: `node --test` bawaan, tanpa dependensi tambahan. Draf contoh disimpan sebagai *fixture* di samping uji.
- **Seam S1, `cek-draf.mjs`**:
  - Satu draf bersih menghasilkan *exit* 0 tanpa keluaran.
  - Draf bermasalah memuat "saya", "file", "kerangka kerja", "resiko", kalimat 30 kata, tabel tanpa judul, dan Subbab yang langsung dibuka dengan tabel. Draf ini menghasilkan *exit* 1 dan tujuh temuan dengan nomor baris yang benar (AC 8).
  - Kata terlarang di dalam blok kode atau kode sebaris tidak dilaporkan.
  - Tabel di bawah `# Riwayat Perubahan` tidak dilaporkan.
- **Seam S2, `render-docx.mjs`**: draf contoh dirender, lalu `word/document.xml` (dan berkas *header*) dibaca lewat `unzip -p`. Yang diperiksa:
  - Judul tabel muncul sebelum tabelnya dan judul gambar sesudah gambarnya, dengan nomor per Bab (AC 11).
  - Ada pemisah halaman sebelum 2.2, tetapi tidak di antara Bab 2 dan 2.1 (AC 12).
  - Bagian halaman awal memakai format nomor Romawi kecil, Bab 1 dimulai dari 1, dan sampul tanpa nomor (AC 13).
  - Tiga *field* TOC ada, termasuk yang berbasis gaya "Judul Tabel" dan "Judul Gambar" (sebagian AC 10).
  - Kepala halaman memuat judul dan versi.
  - Dengan `CHROME_PATH` yang salah, render tetap berhasil dan blok Mermaid muncul sebagai teks (AC 15).
- **Uji manual `SKILL.md`**: jalankan skill di repo backend contoh untuk AC 1–7, 9, 14, 16, 17. Buka docx di Microsoft Word dan perbarui *field* untuk AC 10.
- **Prior art**: belum ada uji di repo ini. Gaya isi Draf Antara contoh meniru `acuan/dokumen-teknis-backend.docx.md`.

## Out of Scope

- Templat frontend dan dokumen frontend untuk repo *full-stack*. Templat ini menyusul di skill yang sama (ADR 0001).
- Satu dokumen gabungan untuk repo *full-stack* atau banyak layanan.
- Pengisian nomor halaman Daftar Isi/Tabel/Gambar tanpa Microsoft Word, termasuk pembaruan *field* lewat LibreOffice.
- Tampilan daftar di Google Docs dan pratinjau macOS, yang menampilkannya kosong.
- Render diagram lewat layanan daring, seperti mermaid.ink.
- Menulis ke basis data atau ke berkas proyek di luar `docs/tech-doc/`.
- Membaca URL privat. Penyusun menempelkan isinya.
- Pemeriksaan otomatis kalimat aktif/pasif, karena tidak bisa dipindai dengan andal.
- Nilai Status selain "Draf" beserta siapa yang mengubahnya. Hal ini belum diputuskan.

## Further Notes

- Masih asumsi:
  - mermaid-cli dapat memakai Chrome lokal dengan `PUPPETEER_SKIP_DOWNLOAD=true`.
  - Daftar kata baku di R20 sesuai KBBI VI daring. Cocokkan sebelum `padanan-istilah.md` ditulis final.
- Lingkungan saat spec ditulis: `node` v26, Google Chrome terpasang, tanpa `pandoc`, LibreOffice, `python-docx`, Graphviz, atau `mmdc`.
- Folder `acuan/` di-*ignore* git. Folder itu hanya ada di mesin Penyusun sebagai rujukan gaya, jadi *fixture* uji tidak boleh bergantung padanya.
- Istilah di dokumen ini mengikuti `GLOSSARY.md`: Dokumen Teknis, Draf Antara, Sumber Data, Penyusun, Ringkasan Awal, Gerbang Tinjauan, Templat Backend, Bab, Subbab, Judul Tabel, Judul Gambar, Lampiran.
