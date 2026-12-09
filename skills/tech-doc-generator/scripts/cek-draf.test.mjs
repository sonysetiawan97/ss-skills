import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const fx = (n) => new URL(`./test/fixtures/${n}`, import.meta.url).pathname;
const script = new URL('./cek-draf.mjs', import.meta.url).pathname;
const cek = (f) => spawnSync('node', [script, fx(f)], { encoding: 'utf8' });

test('draf bersih: exit 0 tanpa keluaran', () => {
  const r = cek('draf-bersih.md');
  assert.equal(r.status, 0, r.stdout);
  assert.equal(r.stdout, '');
});

test('draf bermasalah: exit 1, tujuh temuan di baris yang benar', () => {
  const r = cek('draf-bermasalah.md');
  assert.equal(r.status, 1);
  const baris = r.stdout.trim().split('\n');
  const peta = baris.map((l) => l.match(/^(\d+): (.*)$/)).map((m) => [Number(m[1]), m[2]]);
  assert.equal(peta.length, 7, r.stdout);
  const ada = (n, re) => assert.ok(peta.some(([b, t]) => b === n && re.test(t)), `${n} ${re}\n${r.stdout}`);
    ada(10, /kata ganti orang pertama "Saya".*pengembang/);
  ada(12, /"file" wajib diganti: berkas/);
  ada(14, /"kerangka kerja" tidak dipakai: tulis \*framework\*/);
  ada(16, /tidak baku "resiko": risiko/);
  ada(16, /kalimat 30 kata/);
  ada(18, /tabel tanpa baris "Tabel:"/);
  ada(22, /^Subbab tanpa paragraf pendahuluan/);
});
