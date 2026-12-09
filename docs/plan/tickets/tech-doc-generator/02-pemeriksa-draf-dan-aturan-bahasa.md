# 02 — Pemeriksa draf dan aturan bahasa

- **Tanggal:** 2026-12-09
- **Status:** done · unverified: pencocokan pasangan kata dengan KBBI VI daring (kbbi.kemdikbud.go.id tidak terjangkau dari lingkungan ini; pasangan PRD R20 dipakai apa adanya)
- **Diblokir oleh:** Tidak ada — bisa dimulai segera
- **Sumber:** docs/spec/tech-doc-generator.md
- **Selesai:** 2026-12-09 · ss-skills@uncommitted

## Yang dibangun

Penyusun (atau agen) menjalankan pemeriksa dengan sebuah Draf Antara dan mendapat satu baris `baris: masalah: saran` per temuan, dengan *exit* 0 bila bersih dan 1 bila ada temuan. Ini Seam S1.

Tiket ini juga menulis dua berkas rujukan skill:
- `aturan-bahasa.md`: aturan Ragam Baku (PRD R19) dan ketentuan tata letak yang menjadi tanggung jawab penyusun draf (R30, R31, R33).
- `padanan-istilah.md`: empat kelompok istilah (R20) dalam bentuk tabel. Pemeriksa membaca daftar katanya dari berkas ini, bukan dari salinan di kode.

Sebelum `padanan-istilah.md` ditulis final, setiap pasangan kata tidak baku → baku dicocokkan dengan KBBI VI daring. Pasangan yang tidak cocok dikoreksi dan dicatat di catatan status tiket.

## Kriteria penerimaan

- [x] Pemeriksa melaporkan kata yang wajib diganti beserta padanannya, misalnya `file` → berkas.
- [x] Pemeriksa melaporkan padanan dari istilah tetap beserta istilah asingnya, misalnya "kerangka kerja" → *framework*.
- [x] Pemeriksa melaporkan kata tidak baku beserta bentuk bakunya, misalnya "resiko" → risiko.
- [x] Pemeriksa melaporkan kata ganti orang pertama (saya, kami, kita, Anda) dengan saran "pengembang" atau kalimat tanpa subjek orang.
- [x] Pemeriksa melaporkan kalimat yang lebih dari 25 kata.
- [x] Pemeriksa melaporkan tabel tanpa baris `Tabel:` tepat di atasnya, serta gambar atau blok Mermaid tanpa baris `Gambar:` tepat di bawahnya.
- [x] Pemeriksa melaporkan Subbab yang tabel atau gambar pertamanya tidak didahului paragraf pendahuluan.
- [x] Isi blok kode, kode sebaris, *frontmatter*, dan tabel di bawah `# Riwayat Perubahan` tidak dilaporkan.
- [x] Nomor baris di setiap temuan menunjuk baris yang benar di berkas draf.
- [x] `node --test`: draf contoh bersih menghasilkan *exit* 0 tanpa keluaran. Draf contoh yang memuat "saya", "file", "kerangka kerja", "resiko", kalimat 30 kata, tabel tanpa judul, dan Subbab yang dibuka dengan tabel menghasilkan *exit* 1 dan tujuh temuan.

## Catatan status

- Pasangan kata R20 belum dicocokkan dengan KBBI VI daring, jadi belum ada koreksi.
- Istilah tetap *frontmatter* dan *field* tidak diperiksa otomatis karena padanannya terlalu umum; keduanya tetap ditulis asing dan miring oleh penyusun draf.
- Baris `Tabel:` atau `Gambar:` boleh dipisah satu baris kosong dari tabel atau gambarnya.
- Saran tinjauan [clean:function-size] `periksa()` di `cek-draf.mjs` mengerjakan pemindaian blok, tata letak, dan kalimat sekaligus; pecah bila aturan bertambah.
- Saran tinjauan [clean:names] `tipeJudul` dan `tipeJudulGambar` mirip tetapi beda tugas; beri nama yang membedakan.
- Saran tinjauan [clean:tests] indentasi baris `ada(10, ...)` di `cek-draf.test.mjs` salah; satu uji memuat tujuh pernyataan.
