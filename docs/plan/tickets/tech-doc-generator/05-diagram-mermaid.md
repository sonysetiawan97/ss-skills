# 05 — Diagram Mermaid

- **Tanggal:** 2026-12-09
- **Status:** ready
- **Diblokir oleh:** 03 — Judul tabel/gambar bernomor dan tiga daftar
- **Sumber:** docs/spec/tech-doc-generator.md

## Yang dibangun

Penyusun menulis diagram sebagai blok `mermaid` di Draf Antara. Perender mengubahnya menjadi PNG di direktori `img/` di samping draf, memakai `@mermaid-js/mermaid-cli` dengan Chrome lokal. Path Chrome dibaca dari `CHROME_PATH`, atau dari path bawaan per OS bila variabel itu kosong. PNG itu disisipkan ke docx bersama Judul Gambar bernomor di bawahnya. Gambar markdown biasa (`![...](img/...)`) juga disisipkan dengan cara yang sama.

Bila Chrome tidak bisa dipakai atau render gagal, isi blok ditulis sebagai blok kode di docx. Perender mencetak peringatan ke stderr yang menyebut diagram yang gagal, lalu tetap menyelesaikan docx dengan *exit* 0. Pemasangan dependensi tidak mengunduh Chromium (`PUPPETEER_SKIP_DOWNLOAD=true`).

Tiket ini juga membuktikan asumsi bahwa mermaid-cli bisa memakai Chrome lokal di macOS. Hasilnya dicatat di catatan status tiket.

## Kriteria penerimaan

- [ ] Blok `mermaid` yang valid menghasilkan PNG di `img/` dan gambar di docx, dengan Judul Gambar bernomor di bawahnya.
- [ ] Gambar markdown dengan path relatif ke draf disisipkan ke docx dengan Judul Gambar dari baris `Gambar:`.
- [ ] Dengan `CHROME_PATH` yang menunjuk berkas yang tidak ada, render tetap selesai dengan *exit* 0, blok Mermaid muncul sebagai blok kode, dan stderr memuat peringatan yang menyebut diagram itu.
- [ ] Gambar yang dirender masuk Daftar Gambar lewat gaya "Judul Gambar".
- [ ] `npm install` dengan `PUPPETEER_SKIP_DOWNLOAD=true` tidak mengunduh Chromium.
- [ ] `node --test` mencakup jalur gagal; jalur berhasil diuji bila Chrome tersedia dan dilewati dengan pesan jelas bila tidak.
