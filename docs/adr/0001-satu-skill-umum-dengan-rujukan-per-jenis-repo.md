# Satu skill umum dengan rujukan per jenis repo

Dokumen Teknis untuk backend, frontend, dan *full-stack* disusun oleh satu skill `tech-doc-generator`, bukan tiga skill terpisah. Ketiganya berbagi aturan bahasa, daftar padanan istilah, sampul, Riwayat Perubahan, gaya docx, dan perender. Bila dipecah, aturan itu tersalin tiga kali dan lama-kelamaan berbeda. Perbedaan antarjenis repo hanya pada daftar Bab/Subbab dan resep pencarian Sumber Data, sehingga cukup ditaruh di berkas rujukan (`references/backend.md`, `references/frontend.md`) yang dimuat sesuai jenis repo yang terdeteksi. Skill berlaku umum untuk proyek apa pun, tidak terikat satu proyek atau satu bahasa pemrograman.

## Consequences

- Repo *full-stack* menghasilkan dua Dokumen Teknis yang saling merujuk, bukan satu dokumen gabungan.
- Repo dengan beberapa layanan backend menghasilkan satu Dokumen Teknis per layanan.
