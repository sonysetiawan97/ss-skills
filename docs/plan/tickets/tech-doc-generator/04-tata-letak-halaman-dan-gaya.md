# 04 — Tata letak halaman dan gaya

- **Tanggal:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Diblokir oleh:** 01 — Kerangka skrip dan perender minimal
- **Sumber:** docs/spec/tech-doc-generator.md
- **Catatan status:** Saran peninjauan: (1) [clean:function-size] `isi()` di render-docx.mjs menangani judul, penomoran, pemisah halaman, dan blok sekaligus; pecah bila bertambah. (2) [clean:duplication] reset `nomor = { Tabel: 0, Gambar: 0 }` ditulis tiga kali di `isi()`.

## Yang dibangun

Docx hasil perender mengikuti tata letak PRD R32–R35.

**Pemisah halaman:**
- Setiap Bab dan Subbab dimulai di halaman baru, kecuali Subbab pertama yang langsung menyambung judul Babnya.
- Setiap bagian halaman awal (sampul, Riwayat Perubahan, Daftar Isi, Daftar Tabel, Daftar Gambar) dan setiap Lampiran dimulai di halaman baru.

**Penomoran halaman:**
- Sampul tanpa nomor.
- Riwayat Perubahan sampai Daftar Gambar bernomor Romawi kecil.
- Bab dan Lampiran bernomor Arab mulai dari 1.
- Kepala halaman memuat Judul Dokumen dan versi.

**Gaya:**
- A4, Arial 11, spasi 1,15, margin 2,54 cm.
- Judul Bab 16 pt tebal, judul Subbab 13 pt tebal.
- Blok kode memakai Consolas 9 berlatar abu-abu.
- Kepala tabel berlatar abu-abu.
- Daftar butir dan daftar bernomor, teks tebal, miring, dan kode sebaris dirender sesuai markdown.

## Kriteria penerimaan

- [ ] Tidak ada pemisah halaman di antara judul Bab 2 dan 2.1; ada pemisah halaman sebelum 2.2 dan sebelum Bab 3.
- [ ] Setiap Lampiran dan setiap bagian halaman awal dimulai di halaman baru.
- [ ] Bagian sampul tidak punya kaki halaman bernomor; bagian halaman awal memakai format Romawi kecil; bagian isi memakai format Arab yang dimulai dari 1.
- [ ] Kepala halaman bagian halaman awal dan isi memuat Judul Dokumen dan versi dari *frontmatter*.
- [ ] Ukuran kertas, huruf, spasi, margin, ukuran judul, gaya kode, dan latar kepala tabel sesuai uraian di atas.
- [ ] Daftar butir, daftar bernomor, tebal, miring, dan kode sebaris tampil sesuai draf.
- [ ] `node --test` memeriksa pemisah halaman, format nomor halaman per bagian, dan isi kepala halaman melalui XML docx.
