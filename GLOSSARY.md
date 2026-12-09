# tech-doc-generator

Skill umum yang menyusun Dokumen Teknis untuk repositori proyek apa pun dalam bentuk docx, berbahasa Indonesia ragam baku.

## Bahasa

**Dokumen Teknis**:
Dokumen docx yang menjelaskan susunan, antarmuka, data, dan batasan sebuah aplikasi berdasarkan kode dan Sumber Data yang dibaca.
_Hindari_: tech doc, dokumentasi teknis, spesifikasi teknis

**Pembaca Utama**:
Pengembang internal, pengembang eksternal, dan pemilik proyek; Dokumen Teknis ditulis untuk kebutuhan mereka.
_Hindari_: target audiens, user

**Pembaca Sekunder**:
Pemangku kepentingan atau pengguna yang mungkin membaca Dokumen Teknis, tetapi isinya tidak disesuaikan untuk mereka.
_Hindari_: stakeholder, user

**Ragam Baku**:
Bahasa Indonesia yang mengikuti EYD Edisi V dan kata baku KBBI, dengan kalimat aktif yang pendek.
_Hindari_: bahasa formal, bahasa penelitian

**Draf Antara**:
Berkas markdown hasil penyusunan yang ditinjau sebelum dirender menjadi docx.
_Hindari_: draf mentah, intermediate, sumber markdown

**Sumber Data**:
Berkas atau sistem yang dibaca untuk mengisi Dokumen Teknis, seperti kode, spesifikasi, konfigurasi, migrasi, dan database dalam mode baca saja.
_Hindari_: referensi, input

**Pengembang**:
Tim yang membangun aplikasi yang didokumentasikan; kata ini menggantikan kata ganti orang pertama dalam Dokumen Teknis.
_Hindari_: saya, kami, kita, penulis, developer

**Penyusun**:
Orang yang menjalankan skill dan namanya tercantum pada kolom "Disusun Oleh".
_Hindari_: penulis, author, pembuat

**Judul Dokumen**:
Judul pada sampul yang menjadi dasar nama berkas keluaran; bawaannya "Dokumen Teknis Backend" dan dapat diganti menjadi "Dokumen Teknis <nama aplikasi>".
_Hindari_: nama dokumen, title

## Alur Skill

**Ringkasan Awal**:
Daftar yang ditampilkan skill sebelum menyusun: Penyusun, Judul Dokumen, layanan yang didokumentasikan, Sumber Data, dan bagian yang informasinya belum ada.
_Hindari_: preflight, konfirmasi awal

**Gerbang Tinjauan**:
Titik ketika skill berhenti setelah Draf Antara lolos pemeriksaan bahasa dan menunggu persetujuan sebelum merender docx.
_Hindari_: review, approval

## Susunan Dokumen

**Templat Backend**:
Daftar Bab dan Subbab minimum untuk Dokumen Teknis repositori backend; skill boleh menambah Subbab di akhir sebuah bab.
_Hindari_: kerangka, outline, struktur

**Bab**:
Bagian bernomor tingkat pertama dalam isi Dokumen Teknis, seperti "Bab 2 Arsitektur Sistem".
_Hindari_: section, chapter, bagian

**Subbab**:
Bagian bernomor tingkat kedua di dalam Bab, seperti "2.1 Diagram Arsitektur".
_Hindari_: sub-bab, sub bab, subsection, subbagian

**Judul Tabel**:
Teks bernomor per Bab di atas tabel, seperti "Tabel 3.2 Daftar endpoint", yang terdaftar di Daftar Tabel.
_Hindari_: caption, keterangan tabel

**Judul Gambar**:
Teks bernomor per Bab di bawah gambar atau diagram, seperti "Gambar 2.1 Arsitektur sistem", yang terdaftar di Daftar Gambar.
_Hindari_: caption, keterangan gambar

**Lampiran**:
Bagian sesudah Bab terakhir yang memuat rujukan berkas yang dibaca, istilah penting, ketidaksesuaian dokumentasi dan batasan, serta kode atau kueri panjang.
_Hindari_: appendix, Lampiran Teknis
