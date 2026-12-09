import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, copyFileSync, mkdirSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const fx = (n) => new URL(`./test/fixtures/${n}`, import.meta.url).pathname;
const script = new URL('./render-docx.mjs', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'render-'));

function render(fixture, env = {}) {
  const out = join(dir, `${fixture}.docx`);
  const sub = mkdtempSync(join(dir, 'f-')); // salinan agar img/ tidak mengotori fixture
  copyFileSync(fx(fixture), join(sub, fixture));
  const r = spawnSync('node', [script, join(sub, fixture), out], { encoding: 'utf8', env: { ...process.env, ...env } });
  r.sub = sub;
  return { ...r, out };
}
const xml = (out) => spawnSync('unzip', ['-p', out, 'word/document.xml'], { encoding: 'utf8' }).stdout;
const text = (x) => x.replace(/<[^>]+>/g, '|');

test('sampul memuat identitas dan tabel versi', () => {
  const r = render('contoh.md');
  assert.equal(r.status, 0, r.stderr);
  const t = text(xml(r.out));
  for (const s of ['Dokumen Teknis Backend', 'Aplikasi Contoh', 'Layanan contoh untuk pengujian perender',
    'Disusun oleh Budi Santoso', 'untuk Pengembang dan Pemilik Proyek', 'PT Contoh Nusantara',
    'Versi', 'Tanggal', 'Status', 'Disusun Oleh', 'Diperiksa Oleh', '1.0', '9 Desember 2026', 'Draf'])
    assert.ok(t.includes(s), `hilang: ${s}`);
});

test('judul 1-3 dan paragraf tampil persis', () => {
  const x = xml(render('contoh.md').out);
  for (const s of ['Bab 1 Pendahuluan', '1.1 Latar Belakang', '1.1.1 Rincian',
    'Aplikasi ini dibuat untuk keperluan pengujian.'])
    assert.ok(text(x).includes(`|${s}|`), `hilang: ${s}`);
  for (const h of ['Heading1', 'Heading2', 'Heading3']) assert.ok(x.includes(`w:val="${h}"`));
});

test('organisasi opsional, diperiksa_oleh kosong jadi sel kosong', () => {
  const t = text(xml(render('tanpa-organisasi.md').out));
  assert.ok(!t.includes('PT Contoh Nusantara'));
  assert.ok(t.includes('Diperiksa Oleh'));
});

test('frontmatter hilang atau kunci wajib hilang gagal dengan nama kunci', () => {
  const a = render('tanpa-penyusun.md');
  assert.notEqual(a.status, 0);
  assert.match(a.stderr, /penyusun/);
  const b = render('tanpa-frontmatter.md');
  assert.notEqual(b.status, 0);
  assert.match(b.stderr, /frontmatter/i);
});

test('judul tabel/gambar bernomor per Bab, urutan benar, tiga field TOC', () => {
  const r = render('judul-daftar.md');
  assert.equal(r.status, 0, r.stderr);
  const x = xml(r.out);
  const t = text(x);
  const pos = (s) => { const i = t.indexOf(`|${s}|`); assert.ok(i >= 0, `hilang: ${s}`); return i; };
  assert.ok(pos('Tabel 2.1 Tech Stack') < pos('Node'), 'judul tabel sebelum tabel');
  assert.ok(pos('Gambar 2.1 Arsitektur') > pos('Tabel 2.1 Tech Stack'));
  assert.ok(pos('Tabel 3.1 Entitas') < pos('Tabel 3.2 Kolom'));
  assert.ok(pos('Tabel A.1 Berkas') > pos('Tabel 3.2 Kolom'));
  assert.ok(x.includes('w:val="JudulTabel"') && x.includes('w:val="JudulGambar"'));
  assert.equal((x.match(/w:instrText[^>]*>[^<]*TOC /g) || []).length, 3);
  assert.match(x, /TOC [^<]*\\o &quot;1-3&quot;/);
  assert.match(x, /TOC [^<]*\\t &quot;Judul Tabel,1&quot;/);
  assert.match(x, /TOC [^<]*\\t &quot;Judul Gambar,1&quot;/);
  const settings = spawnSync('unzip', ['-p', r.out, 'word/settings.xml'], { encoding: 'utf8' }).stdout;
  assert.match(settings, /<w:updateFields\/>/);
});

test('Riwayat Perubahan dan tabel sampul tanpa judul tabel dan tidak bergaya Judul Tabel', () => {
  const x = xml(render('judul-daftar.md').out);
  const t = text(x);
  assert.ok(t.includes('|Versi awal|'));
  assert.ok(!/Tabel \d+\.\d+ (Versi|Riwayat)/.test(t));
  // 3 judul tabel bernomor + 1 lampiran = 4 paragraf bergaya, sampul/riwayat tidak menambah
  assert.equal((x.match(/w:val="JudulTabel"/g) || []).length, 4);
  assert.ok(t.indexOf('|Versi awal|') < t.indexOf('|Bab 2 Arsitektur Sistem|'));
});

// Memecah document.xml menjadi paragraf bertanda pemisah halaman; tiap paragraf diberi teksnya.
const paragraf = (x) => (x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []).map((p) => ({ teks: p.replace(/<[^>]+>/g, ''), p }));
const pecah = (x) => paragraf(x).filter((q) => q.teks);
const berkas = (out, f) => spawnSync('unzip', ['-p', out, f], { encoding: 'utf8' }).stdout;

test('pemisah halaman: Bab dan Subbab baru, Subbab pertama menyambung Bab', () => {
  const x = xml(render('tata-letak.md').out);
  const pisah = (judul) => { const q = paragraf(x).find((r) => r.teks === judul); assert.ok(q, judul); return q.p.includes('<w:pageBreakBefore'); };
  assert.equal(pisah('2.1 Satu'), false);
  assert.equal(pisah('2.2 Dua'), true);
  assert.equal(pisah('Bab 3 Rancangan'), true);
  assert.equal(pisah('3.1 Data'), false);
  assert.equal(pisah('Lampiran'), true);
  assert.equal(pisah('A Rujukan'), false);
  assert.equal(pisah('B Lain'), true);
  for (const n of ['Daftar Isi', 'Daftar Tabel', 'Daftar Gambar']) assert.equal(pisah(n), true, n);
});

test('bagian: sampul tanpa kaki, awal Romawi kecil, isi Arab mulai 1, kepala memuat judul dan versi', () => {
  const r = render('tata-letak.md');
  const x = xml(r.out);
  const sects = x.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/g);
  assert.equal(sects.length, 3);
  assert.ok(!/footerReference|headerReference/.test(sects[0]), 'sampul tanpa kepala/kaki');
  assert.match(sects[1], /<w:pgNumType[^>]*w:fmt="lowerRoman"/);
  assert.match(sects[2], /<w:pgNumType[^>]*w:fmt="decimal"[^>]*w:start="1"|<w:pgNumType[^>]*w:start="1"[^>]*w:fmt="decimal"/);
  for (const s of sects.slice(1)) {
    assert.match(s, /headerReference/);
    assert.match(s, /footerReference/);
    assert.match(s, /<w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/);
    assert.match(s, /<w:pgMar[^>]*w:top="1440"[^>]*w:right="1440"[^>]*w:bottom="1440"[^>]*w:left="1440"/);
  }
  const rels = berkas(r.out, 'word/_rels/document.xml.rels');
  const kepala = [...rels.matchAll(/Target="(header\d+\.xml)"/g)].map((m) => berkas(r.out, `word/${m[1]}`).replace(/<[^>]+>/g, ''));
  assert.ok(kepala.length >= 2 && kepala.every((k) => k.includes('Dokumen Teknis Backend') && k.includes('2.5')), kepala.join('|'));
  assert.match([...rels.matchAll(/Target="(footer\d+\.xml)"/g)].map((m) => berkas(r.out, `word/${m[1]}`)).join(''), /PAGE/);
});

test('gaya: Arial 11, spasi 1,15, judul 16/13 tebal, kode Consolas 9 abu, kepala tabel abu', () => {
  const r = render('tata-letak.md');
  const s = berkas(r.out, 'word/styles.xml');
  assert.match(s, /<w:rFonts w:ascii="Arial"[^>]*\/><w:sz w:val="22"\/>/);
  assert.match(s, /w:line="276"/);
  assert.match(s, /w:styleId="Heading1"[\s\S]*?<w:b\/>[\s\S]*?<w:sz w:val="32"\/>/);
  assert.match(s, /w:styleId="Heading2"[\s\S]*?<w:b\/>[\s\S]*?<w:sz w:val="26"\/>/);
  const x = xml(r.out);
  assert.match(x, /Consolas[\s\S]*?<w:sz w:val="18"\/>/);
  assert.match(x, /<w:shd [^>]*w:fill="D9D9D9"/);
  const kode = paragraf(x).find((q) => q.teks === 'const a = 1;');
  assert.match(kode.p, /<w:shd [^>]*w:fill="D9D9D9"/);
  const kepalaTabel = paragraf(x).find((q) => q.teks === 'Perubahan');
  assert.ok(kepalaTabel);
  assert.match(x, /<w:tcPr>(?:(?!<\/w:tcPr>)[\s\S])*w:fill="D9D9D9"(?:(?!<\/w:tcPr>)[\s\S])*<\/w:tcPr><w:p>(?:(?!<\/w:p>)[\s\S])*Versi/);
});

test('daftar butir, daftar bernomor, tebal, miring, kode sebaris', () => {
  const r = render('tata-letak.md');
  const x = xml(r.out);
  const p = (teks) => pecah(x).find((q) => q.teks.startsWith(teks)).p;
  assert.match(p('butir satu'), /<w:numPr>/);
  assert.match(p('nomor dua'), /<w:numPr>/);
  const n = berkas(r.out, 'word/numbering.xml');
  assert.match(n, /w:numFmt w:val="bullet"/);
  assert.match(n, /w:numFmt w:val="decimal"/);
  const par = p('Teks tebal');
  assert.match(par, /<w:b\/>[\s\S]*?<w:t[^>]*>tebal</);
  assert.match(par, /<w:i\/>[\s\S]*?<w:t[^>]*>miring</);
  assert.match(par, /Consolas[\s\S]*?<w:t[^>]*>kode</);
  assert.ok(par.includes('&amp; lain') && !par.includes('amp;amp'), 'entitas HTML tidak bocor');
});

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const ada = existsSync(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');

test('mermaid: Chrome tidak ada, exit 0, blok jadi kode, stderr menyebut diagram', () => {
  const r = render('judul-daftar.md', { CHROME_PATH: '/tidak/ada/chrome' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /peringatan: diagram Mermaid ke-1 \("graph TD; A-->B"\)/);
  const x = xml(r.out);
  assert.ok(text(x).includes('|graph TD; A--&gt;B|'));
  assert.ok(!x.includes('<w:drawing>'));
  assert.ok(text(x).includes('|Gambar 2.1 Arsitektur|'));
});

test('mermaid: PNG di img/, gambar di docx, judul di bawahnya, masuk gaya Judul Gambar', { skip: !ada && 'Chrome tidak tersedia' }, () => {
  const r = render('judul-daftar.md');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(readdirSync(join(r.sub, 'img')).includes('mermaid-1.png'));
  const x = xml(r.out);
  assert.ok(x.includes('<w:drawing>'));
  assert.ok(x.indexOf('<w:drawing>') < x.lastIndexOf('Gambar 2.1 Arsitektur'));
  assert.match(x, /w:val="JudulGambar"[\s\S]*?Gambar 2\.1 Arsitektur/);
});

test('gambar markdown path relatif disisipkan dengan judul dari baris Gambar:', () => {
  const sub = mkdtempSync(join(dir, 'g-'));
  mkdirSync(join(sub, 'img'));
  writeFileSync(join(sub, 'img/a.png'), PNG);
  const src = readFileSync(fx('judul-daftar.md'), 'utf8').replace(/```mermaid[\s\S]*?```/, '![alt](img/a.png)');
  writeFileSync(join(sub, 'd.md'), src);
  const out = join(sub, 'd.docx');
  const r = spawnSync('node', [script, join(sub, 'd.md'), out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const x = xml(out);
  assert.ok(x.includes('<w:drawing>'));
  assert.ok(x.indexOf('<w:drawing>') < x.lastIndexOf('Gambar 2.1 Arsitektur'));
});
