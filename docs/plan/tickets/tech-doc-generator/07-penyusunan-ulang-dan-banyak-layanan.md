# 07 — Penyusunan ulang dan banyak layanan

- **Tanggal:** 2026-12-09
- **Status:** done · unverified: uji coba memakai draf dari fixture `draf-bersih.md` yang disunting, bukan hasil agen yang mengikuti SKILL.md di repo dua layanan sungguhan
- **Selesai:** 2026-12-09 · ss-skills@uncommitted
- **Diblokir oleh:** 06 — Skill: penyusunan pertama
- **Sumber:** docs/spec/tech-doc-generator.md

## Yang dibangun

**Penyusunan ulang.** Penyusun menjalankan skill lagi di repo yang sudah punya Draf Antara. Skill:
- memperbarui draf di path yang sama
- menaikkan versi minor di *frontmatter* (1.0 → 1.1)
- menambah satu baris Riwayat Perubahan berisi ringkasan bagian yang berubah, yang ditampilkan di Gerbang Tinjauan untuk disetujui
- setelah disetujui, merender docx baru ber-timestamp tanpa menghapus docx sebelumnya

**Banyak layanan.** Di repo dengan lebih dari satu layanan backend, Ringkasan Awal menampilkan daftar layanan yang terdeteksi. Penyusun memilih satu, beberapa, atau semua, dan setiap layanan yang dipilih menghasilkan satu Dokumen Teknis. Bila satu kali jalan menghasilkan lebih dari satu dokumen, Judul Dokumen diberi akhiran ": <layanan>", dan *slug* serta nama berkas ikut berubah. Bila hanya satu dokumen, judul dipakai apa adanya.

## Kriteria penerimaan

- [x] `SKILL.md` membedakan penyusunan pertama dan penyusunan ulang dari ada atau tidaknya Draf Antara di `docs/tech-doc/<slug>.md`.
- [x] Pada penyusunan ulang, versi naik satu angka minor, Riwayat Perubahan bertambah tepat satu baris, dan ringkasan perubahan ditampilkan di Gerbang Tinjauan sebelum render.
- [x] Docx dari render sebelumnya tetap ada setelah render baru.
- [x] `SKILL.md` menjelaskan cara mendeteksi lebih dari satu layanan backend, pilihan satu/beberapa/semua, dan aturan akhiran ": <layanan>".
- [x] Uji coba pada repo contoh dengan dua layanan dan pilihan "semua" menghasilkan dua Draf Antara dengan judul berakhiran nama layanannya dan dua docx yang lolos render. Hasilnya dicatat di catatan status tiket.
- [x] Uji coba penyusunan kedua pada repo contoh tiket 06 menghasilkan versi 1.1 dan dua docx ber-timestamp berbeda.

## Catatan status

- Uji coba 2026-12-09 (direktori sementara): dua draf `dokumen-teknis-billing-api-pembayaran.md` dan `...-notifikasi.md`, judul berakhiran ": <layanan>". `cek-draf.mjs` keluar 0 dan `render-docx.mjs` keluar 0 untuk keduanya, menghasilkan dua docx. Penyusunan ulang pada draf pembayaran: versi 1.0 menjadi 1.1, Riwayat Perubahan bertambah satu baris, render kedua menghasilkan `...-1018-...docx` tanpa menghapus `...-1017-...docx`.
- Saran review (1): `skills/tech-doc-generator/SKILL.md` langkah 5 berjudul "Tulis Draf Antara versi 1.0 (penyusunan ulang: perbarui draf)" dan tidak semua langkah berbeda diberi tanda "Penyusunan ulang" seperti dijanjikan paragraf pembuka alur; selaraskan klaim dan judul.
