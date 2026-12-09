# Aturan Bahasa dan Tata Letak Draf Antara

Draf Antara ditulis dalam Ragam Baku. `scripts/cek-draf.mjs` memeriksa sebagian aturan ini; sisanya menjadi tanggung jawab penyusun draf. Draf harus bersih menurut `cek-draf.mjs` sebelum Gerbang Tinjauan.

## Ragam Baku

1. Ejaan mengikuti EYD Edisi V dan kata baku mengikuti KBBI VI daring.
2. Jangan memakai saya, kami, kita, atau Anda. Ganti kata ganti orang pertama dengan "pengembang" atau susun kalimat tanpa subjek orang. Sebut pembaca "pembaca" atau "tim teknis".
3. Pakai kalimat aktif, paling banyak 25 kata, satu gagasan per kalimat.
4. Tulis nama berkas, fungsi, tabel, variabel, dan endpoint dengan `monospace` apa adanya. Jangan diterjemahkan dan jangan dimiringkan.
5. Angka memakai titik sebagai pemisah ribuan (10.000), satuan ditulis lengkap (60 detik), dan tanggal ditulis "8 Desember 2026".
6. Istilah asing pada judul Bab dan Subbab tidak dimiringkan. Di isi, istilah asing dimiringkan.
7. Pakai padanan dan kata baku dari `padanan-istilah.md`.

## Tata letak yang ditulis penyusun draf

1. Beri setiap tabel baris `Tabel: <judul>` tepat di atasnya. Beri setiap gambar atau blok `mermaid` baris `Gambar: <judul>` tepat di bawahnya. Satu baris kosong di antaranya boleh. Tabel di bawah `# Riwayat Perubahan` tidak diberi judul.
2. Susun isi setiap Subbab berurutan: paragraf pendahuluan, lalu tabel atau gambar, lalu paragraf keterangan yang menjelaskannya.
3. Tulis judul Bab dan Subbab dengan huruf kapital di awal tiap kata kecuali kata tugas. Judul tingkat ketiga ke bawah hanya memakai huruf kapital di awal kalimat.

## Yang diperiksa `cek-draf.mjs`

Isi blok kode, kode sebaris, *frontmatter*, dan tabel di bawah `# Riwayat Perubahan` tidak dipindai.

- kata wajib diganti, padanan istilah tetap, dan kata tidak baku (`padanan-istilah.md`)
- kata ganti orang pertama
- kalimat lebih dari 25 kata
- tabel atau gambar tanpa judul
- Subbab tanpa paragraf pendahuluan sebelum tabel atau gambar pertamanya
