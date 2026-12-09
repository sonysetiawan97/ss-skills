#!/usr/bin/env node
// Pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>
import { readFileSync, writeFileSync } from 'node:fs';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  HeadingLevel, AlignmentType, TableOfContents, StyleLevel, PageBreak } from 'docx';
import { marked } from 'marked';

const WAJIB = ['judul', 'nama_aplikasi', 'deskripsi', 'penyusun', 'versi', 'tanggal', 'status'];
const gagal = (pesan) => { console.error(`galat: ${pesan}`); process.exit(1); };

// shortcut: frontmatter datar `kunci: nilai` saja, tanpa kutip atau daftar; upgrade bila perlu YAML penuh.
function pisahFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) gagal('frontmatter tidak ditemukan di awal draf');
  const fm = {};
  for (const baris of m[1].split(/\r?\n/)) {
    const i = baris.indexOf(':');
    if (i > 0) fm[baris.slice(0, i).trim()] = baris.slice(i + 1).trim();
  }
  const hilang = WAJIB.filter((k) => !fm[k]);
  if (hilang.length) gagal(`kunci frontmatter hilang: ${hilang.join(', ')}`);
  return [fm, m[2]];
}

const para = (teks, opsi = {}) => new Paragraph({ children: [new TextRun(teks)], ...opsi });
const tengah = (teks, run = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
  children: [new TextRun({ text: teks, ...run })] });
const sel = (teks, bold) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: teks, bold })] })] });

function sampul(fm) {
  const kolom = [['Versi', fm.versi], ['Tanggal', fm.tanggal], ['Status', fm.status],
    ['Disusun Oleh', fm.penyusun], ['Diperiksa Oleh', fm.diperiksa_oleh ?? '']];
  return [
    tengah(fm.judul, { bold: true, size: 40 }),
    tengah(fm.nama_aplikasi, { bold: true, size: 32 }),
    tengah(fm.deskripsi),
    tengah(`Disusun oleh ${fm.penyusun}`),
    tengah('untuk Pengembang dan Pemilik Proyek'),
    ...(fm.organisasi ? [tengah(fm.organisasi)] : []),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [new TableRow({ children: kolom.map(([k]) => sel(k, true)) }),
        new TableRow({ children: kolom.map(([, v]) => sel(v)) })] }),
  ];
}

const TINGKAT = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

const tabelMd = (t) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [t.header.map((c) => sel(c.text, true)), ...t.rows.map((r) => r.map((c) => sel(c.text)))]
    .map((r) => new TableRow({ children: r })) });
const judul = (style, teks) => new Paragraph({ style, keepNext: style === 'JudulTabel', children: [new TextRun(teks)] });

// Memisahkan bagian `# Riwayat Perubahan` dari isi; tabelnya dipindah ke halaman awal.
function pisahRiwayat(tokens) {
  const i = tokens.findIndex((t) => t.type === 'heading' && t.depth === 1 && t.text === 'Riwayat Perubahan');
  if (i < 0) return [[], tokens];
  let j = tokens.findIndex((t, k) => k > i && t.type === 'heading' && t.depth === 1);
  if (j < 0) j = tokens.length;
  return [tokens.slice(i + 1, j), [...tokens.slice(0, i), ...tokens.slice(j)]];
}

function isi(tokens) {
  const out = [];
  let bab = '0', nomor = { Tabel: 0, Gambar: 0 }, tabelTertunda = null;
  const beri = (jenis, teks) => `${jenis} ${bab}.${++nomor[jenis]} ${teks}`;
  for (const t of tokens) {
    if (t.type === 'heading' && t.depth <= 3) {
      // Bab diambil dari "Bab N ..."; di Lampiran dari huruf Subbab ("## A ...").
      const m = t.depth === 1 ? t.text.match(/^Bab (\d+)/) : t.depth === 2 && bab.startsWith('L') ? t.text.match(/^(\w+) /) : null;
      if (t.depth === 1) { bab = m ? m[1] : 'L'; nomor = { Tabel: 0, Gambar: 0 }; }
      else if (m) { bab = m[1]; nomor = { Tabel: 0, Gambar: 0 }; }
      out.push(new Paragraph({ heading: TINGKAT[t.depth - 1], children: [new TextRun(t.text)] }));
    } else if (t.type === 'paragraph' && /^Tabel: /.test(t.text)) tabelTertunda = t.text.slice(7);
    else if (t.type === 'paragraph' && /^Gambar: /.test(t.text)) out.push(judul('JudulGambar', beri('Gambar', t.text.slice(8))));
    else if (t.type === 'table') {
      if (tabelTertunda !== null) out.push(judul('JudulTabel', beri('Tabel', tabelTertunda)));
      tabelTertunda = null;
      out.push(tabelMd(t));
    } else if (t.type === 'code' && t.lang === 'mermaid') out.push(para('[Gambar: tempat penanda]'));
    else if (t.type === 'paragraph') out.push(para(t.text));
  }
  return out;
}

const halamanAwal = (riwayat) => {
  const tabel = riwayat.find((t) => t.type === 'table');
  const bagian = (nama, ...isiBagian) => [new Paragraph({ children: [new PageBreak()] }), tengah(nama, { bold: true, size: 28 }), ...isiBagian];
  return [
    ...bagian('Riwayat Perubahan', ...(tabel ? [tabelMd(tabel)] : [])),
    ...bagian('Daftar Isi', new TableOfContents('Daftar Isi', { hyperlink: true, headingStyleRange: '1-3' })),
    ...bagian('Daftar Tabel', new TableOfContents('Daftar Tabel', { hyperlink: true, stylesWithLevels: [new StyleLevel('Judul Tabel', 1)] })),
    ...bagian('Daftar Gambar', new TableOfContents('Daftar Gambar', { hyperlink: true, stylesWithLevels: [new StyleLevel('Judul Gambar', 1)] })),
    new Paragraph({ children: [new PageBreak()] }),
  ];
};

const gayaJudul = (id, name) => ({ id, name, basedOn: 'Normal', next: 'Normal', run: { italics: true }, paragraph: { spacing: { before: 120, after: 120 } } });

const [, , drafPath, keluaran] = process.argv;
if (!drafPath || !keluaran) gagal('pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>');
const [fm, badan] = pisahFrontmatter(readFileSync(drafPath, 'utf8'));
const [riwayat, sisa] = pisahRiwayat(marked.lexer(badan));
const doc = new Document({
  features: { updateFields: true },
  styles: { paragraphStyles: [gayaJudul('JudulTabel', 'Judul Tabel'), gayaJudul('JudulGambar', 'Judul Gambar')] },
  sections: [{ children: [...sampul(fm), ...halamanAwal(riwayat), ...isi(sisa)] }],
});
writeFileSync(keluaran, await Packer.toBuffer(doc));
