# 03 — Front pages: order, uppercase Roman numerals, headings

- **Date:** 2026-12-10
- **Status:** done · unverified: manual Microsoft Word check of Daftar Isi entries I-IV and navigation pane (PRD AC28)
- **Selesai:** 2026-12-10 · ss-skills@uncommitted
- **Blocked by:** 02 — Centered Chapter and Appendix headings
- **Source:** docs/spec/docx-heading-format.md

## What to build

The Author renders a draft and the front pages after the cover come in this order: Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan (with its table). They are numbered with uppercase Roman numerals that run on from I, so with one page each they are I, II, III, IV. Each part still starts on a new page. The four titles are centered Heading 1 paragraphs in the same style as `Lampiran`, so they appear in Daftar Isi (including the "Daftar Isi" entry itself) and in the Word navigation pane. The draft still opens with `# Riwayat Perubahan`; only the rendered order changes.

The skill README describes the new front-page order, numbering, and titles.

## Acceptance criteria

- [ ] In `document.xml` rendered from the example draft, the front pages after the cover are Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan, in that order (PRD AC26).
- [ ] The front-page section uses uppercase Roman page numbers starting at 1; the cover has no page number and the body still starts at Arabic 1 (PRD AC13, AC26).
- [ ] Each of the four front-page titles is a centered Heading 1 paragraph (PRD AC27).
- [ ] The Riwayat Perubahan table still has no Table Caption.
- [ ] The existing "sections: ... front pages lower-roman ..." test is updated; the scripts test suite passes.
- [ ] Manual, in Microsoft Word after updating fields: Daftar Isi lists Daftar Isi (I), Daftar Tabel (II), Daftar Gambar (III), Riwayat Perubahan (IV) before `BAB 1 Pendahuluan` (1), and the navigation pane shows the four titles (PRD AC28).
- [ ] The skill README no longer says "angka Romawi kecil, mulai dari i" or "judul tengah tebal 14 pt", and describes the new order.
