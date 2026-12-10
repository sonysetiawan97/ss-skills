import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const fx = (n) => new URL(`./test/fixtures/${n}`, import.meta.url).pathname;
const script = new URL('./check-draft.mjs', import.meta.url).pathname;
const check = (f) => spawnSync('node', [script, fx(f)], { encoding: 'utf8' });
const parse = (out) => out.trim().split('\n').map((l) => l.match(/^(\d+): (.*)$/)).map((m) => [Number(m[1]), m[2]]);

test('clean draft: exit 0 with no output', () => {
  const r = check('clean-draft.md');
  assert.equal(r.status, 0, r.stdout);
  assert.equal(r.stdout, '');
});

test('problem draft: exit 1, seven findings on the right lines', () => {
  const r = check('problem-draft.md');
  assert.equal(r.status, 1);
  const found = parse(r.stdout);
  assert.equal(found.length, 7, r.stdout);
  const has = (n, re) => assert.ok(found.some(([line, text]) => line === n && re.test(text)), `${n} ${re}\n${r.stdout}`);
  has(10, /first-person pronoun "Saya".*pengembang/);
  has(12, /word "file" must be replaced: berkas/);
  has(14, /equivalent "kerangka kerja" is not used: write \*framework\*/);
  has(16, /non-standard word "resiko": risiko/);
  has(16, /sentence of 30 words/);
  has(18, /table without a "table:" line/);
  has(22, /^Section without an introductory paragraph/);
});

test('old Indonesian frontmatter key: exit 1, finding names the English key', () => {
  const r = check('old-keys.md');
  assert.equal(r.status, 1);
  assert.ok(parse(r.stdout).some(([line, text]) => line === 2 && /"judul".*"title"/.test(text)), r.stdout);
});

test('subsection draft: exit 1, three findings on the right lines', () => {
  const r = check('subsection-draft.md');
  assert.equal(r.status, 1);
  const found = parse(r.stdout);
  assert.deepEqual(found.map(([line]) => line), [7, 9, 11], r.stdout);
  assert.match(found[0][1], /without an N\.N\.N number/);
  assert.match(found[1][1], /"3\.3\.1" does not match.*3\.2/);
  assert.match(found[2][1], /deeper than level 3/);
});

test('run through a symlinked folder: findings are still reported', () => {
  const dir = mkdtempSync(join(tmpdir(), 'check-draft-'));
  const link = join(dir, 'scripts');
  symlinkSync(new URL('.', import.meta.url).pathname, link);
  const r = spawnSync('node', [join(link, 'check-draft.mjs'), fx('problem-draft.md')], { encoding: 'utf8' });
  rmSync(dir, { recursive: true });
  assert.equal(r.status, 1, r.stdout);
});

test('deployment-guide: valid Item gives no finding; wrong parent, no number, depth 5 are reported; Lampiran is not checked', () => {
  assert.equal(check('deployment-guide.md').status, 0);
  const r = check('deployment-guide-problem.md');
  assert.equal(r.status, 1);
  const found = parse(r.stdout);
  assert.deepEqual(found.map(([line]) => line), [22, 24, 26], r.stdout);
  assert.match(found[0][1], /"4[.]1[.]3[.]1" does not match.*4[.]1[.]4/);
  assert.match(found[1][1], /N\.N\.N\.N/);
  assert.match(found[2][1], /deeper than level 4/);
});

test('unknown doc_type: exit 1 with a finding on the key line', () => {
  const r = check('unknown-doc-type.md');
  assert.equal(r.status, 1);
  assert.ok(parse(r.stdout).some(([line, t]) => line === 9 && /doc_type "unknown"/.test(t)), r.stdout);
});

test('technical-document: "kunci" is reported with key as the term to use', () => {
  const r = spawnSync('node', [script, fx('kunci.md')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /equivalent "kunci" is not used: write \*key\*/);
});
