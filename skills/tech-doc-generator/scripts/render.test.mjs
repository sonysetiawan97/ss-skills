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
  const sub = mkdtempSync(join(dir, 'f-')); // copy so img/ does not pollute the fixture
  copyFileSync(fx(fixture), join(sub, fixture));
  const r = spawnSync('node', [script, join(sub, fixture), out], { encoding: 'utf8', env: { ...process.env, ...env } });
  r.sub = sub;
  return { ...r, out };
}
const xml = (out) => spawnSync('unzip', ['-p', out, 'word/document.xml'], { encoding: 'utf8' }).stdout;
const text = (x) => x.replace(/<[^>]+>/g, '|');

test('cover holds identity and the version table', () => {
  const r = render('example.md');
  assert.equal(r.status, 0, r.stderr);
  const t = text(xml(r.out));
  for (const s of ['Dokumen Teknis Backend', 'Aplikasi Contoh', 'Layanan contoh untuk pengujian perender',
    'Disusun oleh Budi Santoso', 'untuk Pengembang dan Pemilik Proyek', 'PT Contoh Nusantara',
    'Versi', 'Tanggal', 'Status', 'Disusun Oleh', 'Diperiksa Oleh', '1.0', '9 Desember 2026', 'Draf'])
    assert.ok(t.includes(s), `missing: ${s}`);
});

test('draft with an old Indonesian key fails naming the English key it lacks', () => {
  const r = render('old-keys.md');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /missing frontmatter keys: .*title/);
});

test('headings 1-3 and paragraphs appear verbatim', () => {
  const x = xml(render('example.md').out);
  for (const s of ['BAB 1', 'Pendahuluan', '1.1 Latar Belakang', '1.1.1 Rincian',
    'Aplikasi ini dibuat untuk keperluan pengujian.'])
    assert.ok(text(x).includes(`|${s}|`), `missing: ${s}`);
  for (const h of ['Heading1', 'Heading2', 'Heading3']) assert.ok(x.includes(`w:val="${h}"`));
});

test('chapter heading is centered "BAB N" / title, Lampiran centered, lower headings not centered', () => {
  const find = (fixture, title) => { const q = paragraphs(xml(render(fixture).out)).find((r) => r.text === title); assert.ok(q, title); return q.p; };
  const centeredH1 = (p) => { assert.match(p, /<w:pStyle w:val="Heading1"\/>/); assert.match(p, /<w:jc w:val="center"\/>/); };
  const chapter = find('example.md', 'BAB 1Pendahuluan');
  centeredH1(chapter);
  assert.match(chapter, />BAB 1<\/w:t>[\s\S]*?<w:br\/>[\s\S]*?>Pendahuluan<\/w:t>/);
  centeredH1(find('layout.md', 'Lampiran'));
  for (const title of ['1.1 Latar Belakang', '1.1.1 Rincian'])
    assert.ok(!find('example.md', title).includes('w:val="center"'), title);
});

test('organization is optional, empty reviewed_by gives an empty cell', () => {
  const t = text(xml(render('no-organization.md').out));
  assert.ok(!t.includes('PT Contoh Nusantara'));
  assert.ok(t.includes('Diperiksa Oleh'));
});

test('missing frontmatter or a missing required key fails naming the key', () => {
  const a = render('no-author.md');
  assert.notEqual(a.status, 0);
  assert.match(a.stderr, /missing frontmatter keys: author/);
  const b = render('no-frontmatter.md');
  assert.notEqual(b.status, 0);
  assert.match(b.stderr, /frontmatter/i);
});

test('table/figure captions numbered per chapter, in order, three TOC fields', () => {
  const r = render('captions-lists.md');
  assert.equal(r.status, 0, r.stderr);
  const x = xml(r.out);
  const t = text(x);
  const pos = (s) => { const i = t.indexOf(`|${s}|`); assert.ok(i >= 0, `missing: ${s}`); return i; };
  assert.ok(pos('Tabel 2.1 Tech Stack') < pos('Node'), 'table caption before table');
  assert.ok(pos('Gambar 2.1 Arsitektur') > pos('Tabel 2.1 Tech Stack'));
  assert.ok(pos('Tabel 3.1 Entitas') < pos('Tabel 3.2 Kolom'));
  assert.ok(pos('Tabel A.1 Berkas') > pos('Tabel 3.2 Kolom'));
  assert.ok(x.includes('w:val="TableCaption"') && x.includes('w:val="FigureCaption"'));
  assert.equal((x.match(/w:instrText[^>]*>[^<]*TOC /g) || []).length, 3);
  assert.match(x, /TOC [^<]*\\o &quot;1-3&quot;/);
  assert.match(x, /TOC [^<]*\\t &quot;Judul Tabel,1&quot;/);
  assert.match(x, /TOC [^<]*\\t &quot;Judul Gambar,1&quot;/);
  const settings = spawnSync('unzip', ['-p', r.out, 'word/settings.xml'], { encoding: 'utf8' }).stdout;
  assert.match(settings, /<w:updateFields\/>/);
});

test('history and cover tables have no caption and no table-caption style', () => {
  const x = xml(render('captions-lists.md').out);
  const t = text(x);
  assert.ok(t.includes('|Versi awal|'));
  assert.ok(!/Tabel \d+\.\d+ (Versi|Riwayat)/.test(t));
  // 3 numbered table captions + 1 appendix = 4 styled paragraphs; cover/history add none
  assert.equal((x.match(/w:val="TableCaption"/g) || []).length, 4);
  assert.ok(t.indexOf('|Riwayat Perubahan|') < t.indexOf('|Versi awal|'));
  assert.ok(t.indexOf('|Daftar Gambar|') < t.indexOf('|Versi awal|'));
  assert.ok(t.indexOf('|Versi awal|') < t.indexOf('|Arsitektur Sistem|'));
});

// Splits document.xml into paragraphs, each with its plain text.
const paragraphs = (x) => (x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []).map((p) => ({ text: p.replace(/<[^>]+>/g, ''), p }));
const nonEmpty = (x) => paragraphs(x).filter((q) => q.text);
const file = (out, f) => spawnSync('unzip', ['-p', out, f], { encoding: 'utf8' }).stdout;

test('page breaks: new chapter and new section, first section continues the chapter', () => {
  const x = xml(render('layout.md').out);
  const breaksBefore = (title) => { const q = paragraphs(x).find((r) => r.text === title); assert.ok(q, title); return q.p.includes('<w:pageBreakBefore'); };
  assert.equal(breaksBefore('2.1 Satu'), false);
  assert.equal(breaksBefore('2.2 Dua'), true);
  assert.equal(breaksBefore('BAB 3Rancangan'), true);
  assert.equal(breaksBefore('3.1 Data'), false);
  assert.equal(breaksBefore('Lampiran'), true);
  assert.equal(breaksBefore('A Rujukan'), false);
  assert.equal(breaksBefore('B Lain'), true);
  assert.equal(breaksBefore('Daftar Isi'), false);
  for (const n of ['Daftar Tabel', 'Daftar Gambar', 'Riwayat Perubahan']) assert.equal(breaksBefore(n), true, n);
});

test('front pages: Daftar Isi, Daftar Tabel, Daftar Gambar, Riwayat Perubahan, each a centered Heading 1', () => {
  const front = nonEmpty(xml(render('example.md').out));
  const titles = front.filter((q) => /^(Daftar (Isi|Tabel|Gambar)|Riwayat Perubahan)$/.test(q.text));
  assert.deepEqual(titles.map((q) => q.text), ['Daftar Isi', 'Daftar Tabel', 'Daftar Gambar', 'Riwayat Perubahan']);
  for (const { p } of titles) {
    assert.match(p, /<w:pStyle w:val="Heading1"\/>/);
    assert.match(p, /<w:jc w:val="center"\/>/);
  }
});

test('captions are centered; TOC styles right-align the page number with a dot leader', () => {
  const x = file(render('captions-lists.md').out, 'word/styles.xml');
  assert.match(x, /w:styleId="TableCaption"[\s\S]*?<w:jc w:val="center"\/>/);
  assert.match(x, /w:styleId="TOC1"[\s\S]*?<w:tab w:val="right" w:pos="9026" w:leader="dot"\/>/);
});

test('body paragraphs and list items are justified; table cells, captions and code lines are not', () => {
  const justified = (fixture, s) => { const q = paragraphs(xml(render(fixture).out)).find((r) => r.text.startsWith(s)); assert.ok(q, s); return q.p.includes('<w:jc w:val="both"/>'); };
  assert.ok(justified('example.md', 'Aplikasi ini dibuat'));
  for (const s of ['Teks tebal', 'butir satu', 'butir anak', 'butir cucu', 'nomor satu', 'nomor anak'])
    assert.equal(justified('layout.md', s), true, s);
  assert.equal(justified('layout.md', 'const a = 1;'), false);
  for (const s of ['Node', 'Tabel 2.1 Tech Stack', 'Gambar 2.1 Arsitektur'])
    assert.equal(justified('captions-lists.md', s), false, s);
});

test('sections: cover without footer, front pages upper-roman from I, body decimal from 1, header holds title and version', () => {
  const r = render('layout.md');
  const x = xml(r.out);
  const sects = x.match(/<w:sectPr[\s\S]*?<\/w:sectPr>/g);
  assert.equal(sects.length, 3);
  assert.ok(!/footerReference|headerReference/.test(sects[0]), 'cover has no header/footer');
  assert.match(sects[1], /<w:pgNumType[^>]*w:fmt="upperRoman"[^>]*w:start="1"|<w:pgNumType[^>]*w:start="1"[^>]*w:fmt="upperRoman"/);
  assert.match(sects[2], /<w:pgNumType[^>]*w:fmt="decimal"[^>]*w:start="1"|<w:pgNumType[^>]*w:start="1"[^>]*w:fmt="decimal"/);
  for (const s of sects.slice(1)) {
    assert.match(s, /headerReference/);
    assert.match(s, /footerReference/);
    assert.match(s, /<w:pgSz[^>]*w:w="11906"[^>]*w:h="16838"/);
    assert.match(s, /<w:pgMar[^>]*w:top="1440"[^>]*w:right="1440"[^>]*w:bottom="1440"[^>]*w:left="1440"/);
  }
  const rels = file(r.out, 'word/_rels/document.xml.rels');
  const headers = [...rels.matchAll(/Target="(header\d+\.xml)"/g)].map((m) => file(r.out, `word/${m[1]}`).replace(/<[^>]+>/g, ''));
  assert.ok(headers.length >= 2 && headers.every((k) => k.includes('Dokumen Teknis Backend') && k.includes('2.5')), headers.join('|'));
  assert.match([...rels.matchAll(/Target="(footer\d+\.xml)"/g)].map((m) => file(r.out, `word/${m[1]}`)).join(''), /PAGE/);
});

test('styles: Arial 11, spacing 1.15, headings 16/13 bold, code Consolas 9 grey, table header grey', () => {
  const r = render('layout.md');
  const s = file(r.out, 'word/styles.xml');
  assert.match(s, /<w:rFonts w:ascii="Arial"[^>]*\/><w:sz w:val="22"\/>/);
  assert.match(s, /w:line="276"/);
  assert.match(s, /w:styleId="Heading1"[\s\S]*?<w:b\/>[\s\S]*?<w:sz w:val="32"\/>/);
  assert.match(s, /w:styleId="Heading2"[\s\S]*?<w:b\/>[\s\S]*?<w:sz w:val="26"\/>/);
  const x = xml(r.out);
  assert.match(x, /Consolas[\s\S]*?<w:sz w:val="18"\/>/);
  assert.match(x, /<w:shd [^>]*w:fill="D9D9D9"/);
  const codePara = paragraphs(x).find((q) => q.text === 'const a = 1;');
  assert.match(codePara.p, /<w:shd [^>]*w:fill="D9D9D9"/);
  const tableHeader = paragraphs(x).find((q) => q.text === 'Perubahan');
  assert.ok(tableHeader);
  assert.match(x, /<w:tcPr>(?:(?!<\/w:tcPr>)[\s\S])*w:fill="D9D9D9"(?:(?!<\/w:tcPr>)[\s\S])*<\/w:tcPr><w:p>(?:(?!<\/w:p>)[\s\S])*Versi/);
});

test('bullet list, numbered list, bold, italic, inline code', () => {
  const r = render('layout.md');
  const x = xml(r.out);
  const p = (prefix) => nonEmpty(x).find((q) => q.text.startsWith(prefix)).p;
  assert.match(p('butir satu'), /<w:numPr>/);
  assert.match(p('nomor dua'), /<w:numPr>/);
  const n = file(r.out, 'word/numbering.xml');
  assert.match(n, /w:numFmt w:val="bullet"/);
  assert.match(n, /w:numFmt w:val="decimal"/);
  const par = p('Teks tebal');
  assert.match(par, /<w:b\/>[\s\S]*?<w:t[^>]*>tebal</);
  assert.match(par, /<w:i\/>[\s\S]*?<w:t[^>]*>miring</);
  assert.match(par, /Consolas[\s\S]*?<w:t[^>]*>kode</);
  assert.ok(par.includes('&amp; lain') && !par.includes('amp;amp'), 'HTML entities do not leak');
});

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const hasChrome = existsSync(process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');

test('mermaid: no Chrome, exit 0, block becomes code, stderr names the diagram', () => {
  const r = render('captions-lists.md', { CHROME_PATH: '/no/such/chrome' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /warning: Mermaid diagram 1 \("graph TD; A-->B"\)/);
  const x = xml(r.out);
  assert.ok(text(x).includes('|graph TD; A--&gt;B|'));
  assert.ok(!x.includes('<w:drawing>'));
  assert.ok(text(x).includes('|Gambar 2.1 Arsitektur|'));
});

test('mermaid: PNG in img/, image in docx, caption below it, in the figure-caption style', { skip: !hasChrome && 'Chrome not available' }, () => {
  const r = render('captions-lists.md');
  assert.equal(r.status, 0, r.stderr);
  assert.ok(readdirSync(join(r.sub, 'img')).includes('mermaid-1.png'));
  const x = xml(r.out);
  assert.ok(x.includes('<w:drawing>'));
  assert.ok(x.indexOf('<w:drawing>') < x.lastIndexOf('Gambar 2.1 Arsitektur'));
  assert.match(x, /w:val="FigureCaption"[\s\S]*?Gambar 2\.1 Arsitektur/);
});

test('markdown image with relative path is inserted with the caption from the figure: line', () => {
  const sub = mkdtempSync(join(dir, 'g-'));
  mkdirSync(join(sub, 'img'));
  writeFileSync(join(sub, 'img/a.png'), PNG);
  const src = readFileSync(fx('captions-lists.md'), 'utf8').replace(/```mermaid[\s\S]*?```/, '![alt](img/a.png)');
  writeFileSync(join(sub, 'd.md'), src);
  const out = join(sub, 'd.docx');
  const r = spawnSync('node', [script, join(sub, 'd.md'), out], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const x = xml(out);
  assert.ok(x.includes('<w:drawing>'));
  assert.ok(x.indexOf('<w:drawing>') < x.lastIndexOf('Gambar 2.1 Arsitektur'));
});

test('deployment-guide: Item is Heading 4 bold italic, Daftar Isi covers 1-4, cover line differs', () => {
  const r = render('deployment-guide.md');
  assert.equal(r.status, 0, r.stderr);
  const x = xml(r.out);
  assert.match(x, /TOC [^<]*\\o &quot;1-4&quot;/);
  assert.ok(text(x).includes('|untuk Tim Pengembang dan DevOps|'));
  const item = paragraphs(x).find((q) => q.text === '4.1.4.1 Migrasi Basis Data');
  assert.ok(item, 'Item paragraph');
  assert.match(item.p, /<w:pStyle w:val="Heading4"\/>/);
  assert.ok(!item.p.includes('w:pageBreakBefore') && !item.p.includes('w:val="center"'));
  const s = spawnSync('unzip', ['-p', r.out, 'word/styles.xml'], { encoding: 'utf8' }).stdout;
  assert.match(s, /w:styleId="Heading4"[\s\S]*?<w:b\/>[\s\S]*?<w:i\/>[\s\S]*?<w:sz w:val="22"\/>/);
});

test('unknown doc_type: renderer fails with an error', () => {
  const r = render('unknown-doc-type.md');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /doc_type/);
});

test('inline markdown in captions and headings becomes formatting, not literal marks', () => {
  const r = render('inline-captions.md');
  assert.equal(r.status, 0, r.stderr);
  const t = text(xml(r.out));
  assert.ok(!/[*`]/.test(t.replace(/\|/g, '')), 'no literal * or ` left');
  assert.ok(t.includes('|Tabel 2.1 |') || t.includes('Tabel 2.1 '));
  assert.match(t, /dlqscheduler/);
  assert.match(t, /2\.1 Pengguna dan \|?fallback/);
});
