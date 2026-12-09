# 03 — Judul tabel/gambar bernomor dan tiga daftar

- **Tanggal:** 2026-12-09
- **Status:** done
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Diblokir oleh:** 01 — Kerangka skrip dan perender minimal
- **Sumber:** docs/spec/tech-doc-generator.md
- **Catatan status:** Saran peninjauan: (1) [clean:function-size] `isi()` di render-docx.mjs:68 menangani judul, penomoran, dan tabel sekaligus; pecah bila bertambah. (2) [clean:duplication] reset `nomor = { Tabel: 0, Gambar: 0 }` ditulis tiga kali di `isi()`.

## Yang dibangun

Penyusun menulis baris `Tabel: <judul>` di atas tabel dan `Gambar: <judul>` di bawah gambar. Perender mengubahnya menjadi Judul Tabel dan Judul Gambar bernomor per Bab (Tabel 3.2, Gambar 2.1), dengan gaya paragraf "Judul Tabel" dan "Judul Gambar". Tabel markdown dirender sebagai tabel docx. Pada tiket ini, gambar boleh masih berupa tempat penanda; penyisipan PNG ada di tiket 05.

Halaman awal sesudah sampul memuat, berurutan:
- Riwayat Perubahan dari tabel di bawah `# Riwayat Perubahan` di draf. Tabel ini tanpa Judul Tabel dan tidak masuk Daftar Tabel.
- Daftar Isi, berupa *field* TOC untuk judul tingkat 1–3.
- Daftar Tabel dan Daftar Gambar, berupa *field* TOC berbasis gaya "Judul Tabel" dan "Judul Gambar".

Docx diatur agar Microsoft Word menawarkan pembaruan *field* saat berkas dibuka.

## Kriteria penerimaan

- [ ] Judul tabel berada sebelum tabelnya di XML dokumen, dan judul gambar sesudah gambarnya.
- [ ] Nomor dihitung ulang per Bab: tabel pertama di Bab 3 bernomor 3.1 walaupun Bab 2 memuat tabel. Tabel dan gambar di Lampiran juga diberi nomor dengan cara yang konsisten.
- [ ] Tabel di sampul dan Riwayat Perubahan tidak bernomor dan tidak bergaya "Judul Tabel".
- [ ] XML dokumen memuat tiga *field* TOC: satu untuk judul tingkat 1–3, satu berbasis gaya "Judul Tabel", dan satu berbasis gaya "Judul Gambar".
- [ ] Pengaturan dokumen meminta Word memperbarui *field* saat dibuka.
- [ ] `node --test` memeriksa urutan dan nomor judul, tiga *field* TOC, dan tidak adanya judul pada tabel Riwayat Perubahan.
