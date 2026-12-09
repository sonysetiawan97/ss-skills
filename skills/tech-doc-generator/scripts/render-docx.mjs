#!/usr/bin/env node
// Pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  HeadingLevel, AlignmentType, TableOfContents, StyleLevel, Header, Footer, PageNumber,
  NumberFormat, LevelFormat, ShadingType, ImageRun } from 'docx';
import { marked } from 'marked';

// Semua label Indonesia yang dilihat pembaca dokumen.
const LABEL = {
  versi: 'Versi', tanggal: 'Tanggal', status: 'Status', disusunOleh: 'Disusun Oleh', diperiksaOleh: 'Diperiksa Oleh',
  disusunOlehKalimat: 'Disusun oleh', untuk: 'untuk Pengembang dan Pemilik Proyek', versiKepala: 'versi',
  bab: 'Bab', tabel: 'Tabel', gambar: 'Gambar',
  riwayat: 'Riwayat Perubahan', daftarIsi: 'Daftar Isi', daftarTabel: 'Daftar Tabel', daftarGambar: 'Daftar Gambar',
  gayaJudulTabel: 'Judul Tabel', gayaJudulGambar: 'Judul Gambar',
};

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
const ABU = { type: ShadingType.CLEAR, fill: 'D9D9D9', color: 'auto' };
const sel = (teks, bold) => new TableCell({ shading: bold ? ABU : undefined, children: [new Paragraph({ children: [new TextRun({ text: teks, bold })] })] });

function sampul(fm) {
  const kolom = [[LABEL.versi, fm.versi], [LABEL.tanggal, fm.tanggal], [LABEL.status, fm.status],
    [LABEL.disusunOleh, fm.penyusun], [LABEL.diperiksaOleh, fm.diperiksa_oleh ?? '']];
  return [
    tengah(fm.judul, { bold: true, size: 40 }),
    tengah(fm.nama_aplikasi, { bold: true, size: 32 }),
    tengah(fm.deskripsi),
    tengah(`${LABEL.disusunOlehKalimat} ${fm.penyusun}`),
    tengah(LABEL.untuk),
    ...(fm.organisasi ? [tengah(fm.organisasi)] : []),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [new TableRow({ children: kolom.map(([k]) => sel(k, true)) }),
        new TableRow({ children: kolom.map(([, v]) => sel(v)) })] }),
  ];
}

// shortcut: teks inline tanpa tautan/gambar (jadi teks biasa); upgrade bila draf butuh tautan.
const buka = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const runs = (toks, st = {}) => toks.flatMap((k) =>
  k.type === 'strong' ? runs(k.tokens, { ...st, bold: true })
    : k.type === 'em' ? runs(k.tokens, { ...st, italics: true })
      : k.type === 'codespan' ? [new TextRun({ ...st, text: buka(k.text), font: 'Consolas', size: 20, shading: ABU })]
        : k.type === 'br' ? [new TextRun({ break: 1 })]
          : k.tokens ? runs(k.tokens, st) : [new TextRun({ ...st, text: buka(k.text ?? k.raw) })]);
const isiParagraf = (t) => new Paragraph({ children: runs(t.tokens) });

let instansiDaftar = 0;
function daftar(t, tingkat = 0, instance = ++instansiDaftar) {
  return t.items.flatMap((it) => it.tokens.flatMap((k) =>
    k.type === 'list' ? daftar(k, tingkat + 1)
      : k.tokens ? [new Paragraph({ children: runs(k.tokens),
        numbering: { reference: t.ordered ? 'nomor' : 'butir', level: Math.min(tingkat, 2), instance } })] : []));
}

const blokKode = (teks) => teks.split('\n').map((baris) => new Paragraph({ shading: ABU, spacing: { before: 0, after: 0, line: 240 },
  children: [new TextRun({ text: baris, font: 'Consolas', size: 18 })] }));

const CHROME_BAWAAN = { darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome', win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' };
const chrome = () => process.env.CHROME_PATH || CHROME_BAWAAN[process.platform];

// Gambar PNG jadi paragraf; lebar maksimum 600 px (lebar teks A4).
// shortcut: hanya PNG (mermaid-cli menghasilkan PNG); upgrade bila draf memakai JPG.
function gambar(berkasPng) {
  if (!existsSync(berkasPng)) gagal(`gambar tidak ditemukan: ${berkasPng}`);
  const data = readFileSync(berkasPng);
  const [w, h] = [data.readUInt32BE(16), data.readUInt32BE(20)];
  const skala = Math.min(1, 600 / w);
  return new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, children: [new ImageRun({ type: 'png', data,
    transformation: { width: Math.round(w * skala), height: Math.round(h * skala) } })] });
}

// Mengembalikan paragraf gambar, atau blok kode (dengan peringatan ke stderr) bila render gagal.
let urutMermaid = 0;
function mermaid(kode) {
  const no = ++urutMermaid;
  const png = join(dirImg, `mermaid-${no}.png`);
  const bin = join(dirname(fileURLToPath(import.meta.url)), 'node_modules/.bin/mmdc');
  const path = chrome();
  let sebab = '';
  if (!path || !existsSync(path)) sebab = `Chrome tidak ditemukan (${path})`;
  else if (!existsSync(bin)) sebab = 'mmdc belum terpasang (jalankan npm install)';
  else {
    mkdirSync(dirImg, { recursive: true });
    const cfg = `${png}.json`, src = `${png}.mmd`;
    writeFileSync(cfg, JSON.stringify({ executablePath: path, args: ['--no-sandbox'] }));
    writeFileSync(src, kode);
    const r = spawnSync(bin, ['-i', src, '-o', png, '-p', cfg, '-s', '2', '-q'], { encoding: 'utf8' });
    rmSync(cfg, { force: true }); rmSync(src, { force: true });
    if (r.status !== 0 || !existsSync(png)) sebab = (r.stderr || r.error?.message || 'render gagal').trim().split('\n')[0];
  }
  if (!sebab) return [gambar(png)];
  console.error(`peringatan: diagram Mermaid ke-${no} ("${kode.split('\n')[0]}") tidak dirender, ditulis sebagai blok kode: ${sebab}`);
  return blokKode(kode);
}

const TINGKAT = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

const tabelMd = (t) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [t.header.map((c) => sel(c.text, true)), ...t.rows.map((r) => r.map((c) => sel(c.text)))]
    .map((r) => new TableRow({ children: r })) });
const judul = (style, teks) => new Paragraph({ style, keepNext: style === 'JudulTabel', children: [new TextRun(teks)] });

// Memisahkan bagian `# Riwayat Perubahan` dari isi; tabelnya dipindah ke halaman awal.
function pisahRiwayat(tokens) {
  const i = tokens.findIndex((t) => t.type === 'heading' && t.depth === 1 && t.text === LABEL.riwayat);
  if (i < 0) return [[], tokens];
  let j = tokens.findIndex((t, k) => k > i && t.type === 'heading' && t.depth === 1);
  if (j < 0) j = tokens.length;
  return [tokens.slice(i + 1, j), [...tokens.slice(0, i), ...tokens.slice(j)]];
}

function isi(tokens) {
  const out = [];
  let awal = true, subSudah = false;
  let bab = '0', nomor = { [LABEL.tabel]: 0, [LABEL.gambar]: 0 }, tabelTertunda = null;
  const beri = (jenis, teks) => `${jenis} ${bab}.${++nomor[jenis]} ${teks}`;
  for (const t of tokens) {
    if (t.type === 'heading' && t.depth <= 3) {
      // Bab diambil dari "Bab N ..."; di Lampiran dari huruf Subbab ("## A ...").
      const m = t.depth === 1 ? t.text.match(new RegExp(`^${LABEL.bab} (\\d+)`)) : t.depth === 2 && bab.startsWith('L') ? t.text.match(/^(\w+) /) : null;
      if (t.depth === 1) { bab = m ? m[1] : 'L'; nomor = { [LABEL.tabel]: 0, [LABEL.gambar]: 0 }; }
      else if (m) { bab = m[1]; nomor = { [LABEL.tabel]: 0, [LABEL.gambar]: 0 }; }
      const pisah = !awal && (t.depth === 1 || (t.depth === 2 && subSudah));
      if (t.depth === 1) subSudah = false; else if (t.depth === 2) subSudah = true;
      awal = false;
      out.push(new Paragraph({ heading: TINGKAT[t.depth - 1], pageBreakBefore: pisah, children: [new TextRun(t.text)] }));
    } else if (t.type === 'paragraph' && t.text.startsWith(`${LABEL.tabel}: `)) tabelTertunda = t.text.slice(LABEL.tabel.length + 2);
    else if (t.type === 'paragraph' && t.text.startsWith(`${LABEL.gambar}: `)) out.push(judul('JudulGambar', beri(LABEL.gambar, t.text.slice(LABEL.gambar.length + 2))));
    else if (t.type === 'table') {
      if (tabelTertunda !== null) out.push(judul('JudulTabel', beri(LABEL.tabel, tabelTertunda)));
      tabelTertunda = null;
      out.push(tabelMd(t));
    } else if (t.type === 'code' && t.lang === 'mermaid') out.push(...mermaid(t.text));
    else if (t.type === 'paragraph' && t.tokens.length === 1 && t.tokens[0].type === 'image') out.push(gambar(resolve(dirname(drafPath), t.tokens[0].href)));
    else if (t.type === 'code') out.push(...blokKode(t.text));
    else if (t.type === 'list') out.push(...daftar(t));
    else if (t.type === 'paragraph') out.push(isiParagraf(t));
  }
  return out;
}

const halamanAwal = (riwayat) => {
  const tabel = riwayat.find((t) => t.type === 'table');
  let pertama = true;
  const bagian = (nama, ...isiBagian) => { const pisah = !pertama; pertama = false;
    return [new Paragraph({ pageBreakBefore: pisah, alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: nama, bold: true, size: 28 })] }), ...isiBagian]; };
  return [
    ...bagian(LABEL.riwayat, ...(tabel ? [tabelMd(tabel)] : [])),
    ...bagian(LABEL.daftarIsi, new TableOfContents(LABEL.daftarIsi, { hyperlink: true, headingStyleRange: '1-3' })),
    ...bagian(LABEL.daftarTabel, new TableOfContents(LABEL.daftarTabel, { hyperlink: true, stylesWithLevels: [new StyleLevel(LABEL.gayaJudulTabel, 1)] })),
    ...bagian(LABEL.daftarGambar, new TableOfContents(LABEL.daftarGambar, { hyperlink: true, stylesWithLevels: [new StyleLevel(LABEL.gayaJudulGambar, 1)] })),
  ];
};

const gayaJudul = (id, name) => ({ id, name, basedOn: 'Normal', next: 'Normal', run: { italics: true }, paragraph: { spacing: { before: 120, after: 120 } } });

const [, , drafPath, keluaran] = process.argv;
if (!drafPath || !keluaran) gagal('pemakaian: node render-docx.mjs <draf.md> <keluaran.docx>');
const dirImg = join(dirname(resolve(drafPath)), 'img');
const [fm, badan] = pisahFrontmatter(readFileSync(drafPath, 'utf8'));
const [riwayat, sisa] = pisahRiwayat(marked.lexer(badan));
const tingkatDaftar = [0, 1, 2].map((level) => ({ level, text: '%1.', alignment: AlignmentType.LEFT,
  style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } } }));
const kepala = new Header({ children: [new Paragraph({ children: [new TextRun({ text: `${fm.judul} — ${LABEL.versiKepala} ${fm.versi}`, size: 18 })] })] });
const kaki = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT] })] })] });
const halaman = (formatType) => ({ size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
  ...(formatType ? { pageNumbers: { start: 1, formatType } } : {}) });
const bagian = (format, children) => ({ properties: { page: halaman(format) }, headers: { default: kepala }, footers: { default: kaki }, children });
const doc = new Document({
  features: { updateFields: true },
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { line: 276 } } },
      heading1: { run: { font: 'Arial', size: 32, bold: true, color: '000000' } },
      heading2: { run: { font: 'Arial', size: 26, bold: true, color: '000000' } },
      heading3: { run: { font: 'Arial', size: 22, bold: true, color: '000000' } },
    },
    paragraphStyles: [gayaJudul('JudulTabel', LABEL.gayaJudulTabel), gayaJudul('JudulGambar', LABEL.gayaJudulGambar)],
  },
  numbering: { config: [
    { reference: 'butir', levels: tingkatDaftar.map((l) => ({ ...l, format: LevelFormat.BULLET, text: '•' })) },
    { reference: 'nomor', levels: tingkatDaftar.map((l) => ({ ...l, format: LevelFormat.DECIMAL })) },
  ] },
  sections: [
    { properties: { page: halaman() }, children: sampul(fm) },
    bagian(NumberFormat.LOWER_ROMAN, halamanAwal(riwayat)),
    bagian(NumberFormat.DECIMAL, isi(sisa)),
  ],
});
writeFileSync(keluaran, await Packer.toBuffer(doc));
