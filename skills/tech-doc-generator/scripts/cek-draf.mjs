#!/usr/bin/env node
// Pemeriksa Draf Antara: node cek-draf.mjs <draf.md>. Satu temuan per baris: "baris: masalah: saran".
import { readFileSync } from 'node:fs';

const MAKS_KATA = 25;
// shortcut: pemindai per baris, bukan parser markdown penuh; ganti dengan `marked` bila bentuk draf makin rumit.
const padananFile = new URL('../references/padanan-istilah.md', import.meta.url);

function bacaPadanan() {
  const kelompok = { wajib: [], tetap: [], baku: [] };
  let aktif = null, kepala = 0;
  for (const l of readFileSync(padananFile, 'utf8').split('\n')) {
    if (l.startsWith('## ')) {
      const h = l.toLowerCase();
      aktif = h.includes('wajib') ? 'wajib' : h.includes('tetap') ? 'tetap' : h.includes('tidak baku') ? 'baku' : null;
      kepala = 0;
    } else if (aktif && l.startsWith('|') && ++kepala > 2) {
      const [kunci, nilai] = l.split('|').slice(1, -1).map((c) => c.replace(/\*/g, '').trim());
      kelompok[aktif].push([kunci, nilai]);
    }
  }
  return kelompok;
}

const kataRe = (k) =>
  new RegExp(`(?<![\\p{L}\\p{N}_-])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}_-])`, 'iu');

const { wajib, tetap, baku } = bacaPadanan();
const aturanKata = [
  ...wajib.map(([asing, pad]) => [kataRe(asing), (k) => `kata "${k}" wajib diganti: ${pad}`]),
  ...tetap.map(([pad, asing]) => [kataRe(pad), (k) => `padanan "${k}" tidak dipakai: tulis *${asing}*`]),
  ...baku.map(([salah, benar]) => [kataRe(salah), (k) => `kata tidak baku "${k}": ${benar}`]),
  ...['saya', 'kami', 'kita', 'Anda'].map((p) => [kataRe(p), (k) =>
    `kata ganti orang pertama "${k}": pengembang atau kalimat tanpa subjek orang`]),
];

export function periksa(teks) {
  const baris = teks.split('\n');
  const temuan = [];
  const lapor = (n, msg) => temuan.push([n, msg]);
  const tabelRe = /^\s*\|/, daftarRe = /^\s*([-*+]|\d+\.)\s/, tipeJudul = /^(Tabel|Gambar):/;
  let i = 0;
  if (baris[0]?.trim() === '---') {
    i = baris.findIndex((l, n) => n > 0 && l.trim() === '---') + 1 || 0;
  }
  const sebelumnya = (n) => { while (--n >= 0 && !baris[n].trim()); return n >= 0 ? baris[n] : ''; };
  const sesudahnya = (n) => { while (++n < baris.length && !baris[n].trim()); return baris[n] ?? ''; };

  let riwayat = false, subbab = null, pendahuluan = false, fence = null, para = [];
  const tutupParagraf = () => {
    let kalimat = [];
    for (const t of para) {
      kalimat.push(t);
      if (/[.!?]+["')\]*_]*$/.test(t.kata)) { cekPanjang(kalimat); kalimat = []; }
    }
    if (kalimat.length) cekPanjang(kalimat);
    para = [];
  };
  const cekPanjang = (k) => k.length > MAKS_KATA &&
    lapor(k[0].baris, `kalimat ${k.length} kata: pecah menjadi kalimat paling banyak ${MAKS_KATA} kata`);
  const butuhPendahuluan = (n) => {
    if (subbab && !pendahuluan) lapor(subbab, `Subbab tanpa paragraf pendahuluan sebelum tabel atau gambar pertama (baris ${n}): tambah paragraf pendahuluan`);
    pendahuluan = true;
  };

  for (; i < baris.length; i++) {
    const n = i + 1, l = baris[i];
    const fen = l.match(/^\s*(`{3,}|~{3,})\s*(\w*)/);
    if (fence) {
      if (fen && fen[1][0] === fence.ch && fen[1].length >= fence.len && !fen[2]) {
        if (fence.lang === 'mermaid' && !tipeJudulGambar(sesudahnya(i)))
          lapor(fence.n, 'gambar tanpa baris "Gambar:" di bawahnya: tambah "Gambar: <judul>"');
        fence = null;
      }
      continue;
    }
    if (fen) {
      tutupParagraf();
      fence = { ch: fen[1][0], len: fen[1].length, lang: fen[2], n };
      if (fen[2] === 'mermaid') butuhPendahuluan(n);
      continue;
    }
    const teks = l.replace(/`+[^`]*`+/g, ' kode ').replace(/\]\([^)]*\)/g, ']');
    const judul = l.match(/^(#{1,6})\s+(.*)/);
    if (judul) {
      tutupParagraf();
      if (judul[1].length === 1) riwayat = /^Riwayat Perubahan\s*$/i.test(judul[2].trim());
      if (judul[1].length <= 2) { subbab = judul[1].length === 2 ? n : null; pendahuluan = false; }
    } else if (tabelRe.test(l)) {
      tutupParagraf();
      if (riwayat) continue;
      if (!tabelRe.test(baris[i - 1] ?? '')) {
        if (!/^Tabel:/.test(sebelumnya(i)))
          lapor(n, 'tabel tanpa baris "Tabel:" di atasnya: tambah "Tabel: <judul>"');
        butuhPendahuluan(n);
      }
    } else if (/^\s*!\[/.test(l)) {
      tutupParagraf();
      if (!tipeJudulGambar(sesudahnya(i))) lapor(n, 'gambar tanpa baris "Gambar:" di bawahnya: tambah "Gambar: <judul>"');
      butuhPendahuluan(n);
    } else if (!l.trim()) {
      tutupParagraf();
    } else if (tipeJudul.test(l)) {
      tutupParagraf();
    } else {
      if (daftarRe.test(l)) tutupParagraf();
      else if (!para.length) pendahuluan = true;
      for (const kata of teks.replace(daftarRe, '').split(/\s+/))
        if (/[\p{L}\p{N}]/u.test(kata)) para.push({ kata, baris: n });
    }
    if (!(riwayat && tabelRe.test(l)) && !/^\s*\|[\s:|-]+\|?\s*$/.test(l)) {
      const dilapor = new Set();
      for (const [re, pesan] of aturanKata) {
        const m = teks.match(re);
        if (m && !dilapor.has(m[0].toLowerCase())) { dilapor.add(m[0].toLowerCase()); lapor(n, pesan(m[0])); }
      }
    }
  }
  tutupParagraf();
  return temuan.sort((a, b) => a[0] - b[0]).map(([n, m]) => `${n}: ${m}`);
}

const tipeJudulGambar = (l) => /^Gambar:/.test(l);

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv.length !== 3) { console.error('pakai: node cek-draf.mjs <draf.md>'); process.exit(2); }
  const hasil = periksa(readFileSync(process.argv[2], 'utf8'));
  if (hasil.length) console.log(hasil.join('\n'));
  process.exit(hasil.length ? 1 : 0);
}
