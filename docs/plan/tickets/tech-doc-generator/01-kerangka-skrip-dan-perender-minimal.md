# 01 — Kerangka skrip dan perender minimal

- **Tanggal:** 2026-12-09
- **Status:** done · unverified: docx terbuka tanpa galat di Microsoft Word
- **Catatan tinjauan:** Saran (1) [clean:error-handling] render-docx.mjs `pisahFrontmatter`/`gagal` memanggil `process.exit` di dalam fungsi pembantu; pertimbangkan melempar galat dan menangkapnya di batas skrip. (2) [clean:speculative-generality] tidak ada.
- **Selesai:** 2026-12-09 · /Volumes/workspace/ss/skills/ss-skills@uncommitted
- **Diblokir oleh:** Tidak ada — bisa dimulai segera
- **Sumber:** docs/spec/tech-doc-generator.md

## Yang dibangun

Peluru pelacak (*tracer bullet*) untuk perender. Pemelihara skill menjalankan perender dengan sebuah Draf Antara dan nama berkas keluaran, lalu mendapat docx yang bisa dibuka. Sampul dan tabel versinya diisi dari *frontmatter* datar: `judul`, `nama_aplikasi`, `deskripsi`, `penyusun`, `organisasi`, `versi`, `tanggal`, `status`, `diperiksa_oleh`. Judul `#`/`##`/`###` dan paragraf di isi draf muncul sebagai judul dan paragraf docx, dengan nomor judul ditulis apa adanya seperti di draf.

Tiket ini juga menyiapkan folder skrip skill dengan `package.json` yang memuat tiga dependensi (`docx`, `marked`, `@mermaid-js/mermaid-cli`), serta *harness* `node --test` yang merender draf contoh dan membaca XML di dalam docx lewat `unzip -p`. *Harness* ini menjadi Seam S2.

## Kriteria penerimaan

- [ ] Perender menerima path Draf Antara dan path keluaran, lalu menulis docx yang terbuka tanpa galat di Microsoft Word.
- [ ] Sampul memuat Judul Dokumen, nama aplikasi, satu baris deskripsi, "Disusun oleh <Penyusun>", baris "untuk Pengembang dan Pemilik Proyek", dan tabel Versi, Tanggal, Status, Disusun Oleh, Diperiksa Oleh dari *frontmatter*.
- [ ] Organisasi hanya dicantumkan bila `organisasi` terisi; `diperiksa_oleh` yang kosong menghasilkan sel kosong.
- [ ] Judul tingkat 1–3 dan paragraf di isi draf muncul di docx dengan teks judul yang sama persis.
- [ ] Draf tanpa *frontmatter* atau tanpa kunci wajib menghasilkan galat yang menyebut kunci yang hilang dan *exit* bukan 0.
- [ ] `package.json` memuat `docx`, `marked`, dan `@mermaid-js/mermaid-cli`; `node_modules` tidak ter-*commit*.
- [ ] `node --test` lulus dan memeriksa sampul serta judul melalui isi `word/document.xml`.
