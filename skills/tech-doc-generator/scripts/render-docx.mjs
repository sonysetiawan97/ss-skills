#!/usr/bin/env node
// Pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>
import { readFileSync, writeFileSync } from 'node:fs';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  HeadingLevel, AlignmentType } from 'docx';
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

function isi(markdown) {
  const out = [];
  for (const t of marked.lexer(markdown)) {
    if (t.type === 'heading' && t.depth <= 3) out.push(new Paragraph({ heading: TINGKAT[t.depth - 1], children: [new TextRun(t.text)] }));
    else if (t.type === 'paragraph') out.push(para(t.text));
  }
  return out;
}

const [, , drafPath, keluaran] = process.argv;
if (!drafPath || !keluaran) gagal('pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>');
const [fm, badan] = pisahFrontmatter(readFileSync(drafPath, 'utf8'));
const doc = new Document({ sections: [{ children: [...sampul(fm), ...isi(badan)] }] });
writeFileSync(keluaran, await Packer.toBuffer(doc));
