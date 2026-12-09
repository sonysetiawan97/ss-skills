import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const fx = (n) => new URL(`./test/fixtures/${n}`, import.meta.url).pathname;
const script = new URL('./render-docx.mjs', import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'render-'));

function render(fixture) {
  const out = join(dir, `${fixture}.docx`);
  const r = spawnSync('node', [script, fx(fixture), out], { encoding: 'utf8' });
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
