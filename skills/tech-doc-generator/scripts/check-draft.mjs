#!/usr/bin/env node
// Interim Draft checker: node check-draft.mjs <draft.md>. One finding per line: "line: problem: suggestion".
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { DEEPEST_HEADING } from './doc-types.mjs';

const MAX_WORDS = 25;
// Indonesian draft content: the heading that opens the change-history chapter.
const HISTORY_HEADING = /^Riwayat Perubahan\s*$/i;
// Indonesian draft content: the Appendix chapter, whose level-3 headings are not numbered.
const APPENDIX_HEADING = /^Lampiran\s*$/i;
// shortcut: line-by-line scanner, not a full markdown parser; switch to `marked` if the draft shape gets more complex.
const equivalentsFile = new URL('../references/term-equivalents.md', import.meta.url);

function readEquivalents() {
  const groups = { mandatory: [], fixed: [], standard: [] };
  let active = null, header = 0;
  for (const l of readFileSync(equivalentsFile, 'utf8').split('\n')) {
    if (l.startsWith('## ')) {
      const h = l.toLowerCase();
      active = h.includes('mandatory') ? 'mandatory' : h.includes('fixed') ? 'fixed' : h.includes('non-standard') ? 'standard' : null;
      header = 0;
    } else if (active && l.startsWith('|') && ++header > 2) {
      const [key, value] = l.split('|').slice(1, -1).map((c) => c.replace(/\*/g, '').trim());
      groups[active].push([key, value]);
    }
  }
  return groups;
}

const wordRe = (k) =>
  new RegExp(`(?<![\\p{L}\\p{N}_-])${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![\\p{L}\\p{N}_-])`, 'iu');

// Old Indonesian frontmatter keys and the English key that replaces each.
const OLD_KEYS = { judul: 'title', nama_aplikasi: 'app_name', deskripsi: 'description', penyusun: 'author',
  organisasi: 'organization', versi: 'version', tanggal: 'date', diperiksa_oleh: 'reviewed_by' };

const { mandatory, fixed, standard } = readEquivalents();
const wordRules = [
  ...mandatory.map(([foreign, equivalent]) => [wordRe(foreign), (k) => `word "${k}" must be replaced: ${equivalent}`]),
  ...fixed.map(([equivalent, foreign]) => [wordRe(equivalent), (k) => `equivalent "${k}" is not used: write *${foreign}*`]),
  ...standard.map(([wrong, right]) => [wordRe(wrong), (k) => `non-standard word "${k}": ${right}`]),
  ...['saya', 'kami', 'kita', 'Anda'].map((p) => [wordRe(p), (k) =>
    `first-person pronoun "${k}": use "pengembang" or a sentence without a person subject`]),
];

export function check(text) {
  const lines = text.split('\n');
  const findings = [];
  const report = (n, msg) => findings.push([n, msg]);
  const tableRe = /^\s*\|/, listRe = /^\s*([-*+]|\d+\.)\s/, captionRe = /^(table|figure):/;
  let i = 0, docType = 'technical-document';
  if (lines[0]?.trim() === '---') {
    i = lines.findIndex((l, n) => n > 0 && l.trim() === '---') + 1 || 0;
    for (let n = 1; n < i - 1; n++) {
      const key = lines[n].split(':')[0].trim();
      if (OLD_KEYS[key]) report(n + 1, `old Indonesian frontmatter key "${key}": use "${OLD_KEYS[key]}"`);
      if (key === 'doc_type') {
        const value = lines[n].slice(lines[n].indexOf(':') + 1).trim();
        if (value in DEEPEST_HEADING) docType = value;
        else if (value) report(n + 1, `unknown doc_type "${value}": use ${Object.keys(DEEPEST_HEADING).join(' or ')}`);
      }
    }
  }
  const previousLine = (n) => { while (--n >= 0 && !lines[n].trim()); return n >= 0 ? lines[n] : ''; };
  const nextLine = (n) => { while (++n < lines.length && !lines[n].trim()); return lines[n] ?? ''; };

  let inHistory = false, sectionLine = null, hasIntro = false, inAppendix = false, section = null, subsection = null, fence = null, paragraph = [];
  const closeParagraph = () => {
    let sentence = [];
    for (const t of paragraph) {
      sentence.push(t);
      if (/[.!?]+["')\]*_]*$/.test(t.word)) { checkLength(sentence); sentence = []; }
    }
    if (sentence.length) checkLength(sentence);
    paragraph = [];
  };
  const checkLength = (k) => k.length > MAX_WORDS &&
    report(k[0].line, `sentence of ${k.length} words: split into sentences of at most ${MAX_WORDS} words`);
  const needIntro = (n) => {
    if (sectionLine && !hasIntro) report(sectionLine, `Section without an introductory paragraph before the first table or figure (line ${n}): add an introductory paragraph`);
    hasIntro = true;
  };

  for (; i < lines.length; i++) {
    const n = i + 1, l = lines[i];
    const fen = l.match(/^\s*(`{3,}|~{3,})\s*(\w*)/);
    if (fence) {
      if (fen && fen[1][0] === fence.ch && fen[1].length >= fence.len && !fen[2]) {
        if (fence.lang === 'mermaid' && !isFigureCaption(nextLine(i)))
          report(fence.n, 'figure without a "figure:" line below it: add "figure: <title>"');
        fence = null;
      }
      continue;
    }
    if (fen) {
      closeParagraph();
      fence = { ch: fen[1][0], len: fen[1].length, lang: fen[2], n };
      if (fen[2] === 'mermaid') needIntro(n);
      continue;
    }
    const text = l.replace(/`+[^`]*`+/g, ' kode ').replace(/\]\([^)]*\)/g, ']');
    const heading = l.match(/^(#{1,6})\s+(.*)/);
    if (heading) {
      closeParagraph();
      const depth = heading[1].length, title = heading[2];
      if (depth === 1) {
        inHistory = HISTORY_HEADING.test(title.trim());
        inAppendix = APPENDIX_HEADING.test(title.trim());
        section = null;
      }
      if (depth <= 2) subsection = null;
      if (depth === 2) section = title.split(/\s/)[0];
      if (depth === 3 && !inAppendix) {
        const number = title.match(/^((\d+\.\d+)\.\d+)\s/);
        if (!number) report(n, 'level-3 heading without an N.N.N number: number it as a Subsection, or write it as a paragraph');
        else if (number[2] !== section)
          report(n, `Subsection number "${number[1]}" does not match its parent Section ${section ?? '(none)'}: use the parent Section number as the first two parts`);
      }
      if (depth === 3) subsection = title.match(/^(\d+\.\d+\.\d+)\s/)?.[1] ?? null;
      const deepest = DEEPEST_HEADING[docType];
      if (depth > deepest) report(n, `heading deeper than level ${deepest}: write it as a paragraph`);
      else if (depth === 4 && !inAppendix) {
        const item = title.match(/^(\d+\.\d+\.\d+)\.\d+\s/);
        if (!item) report(n, 'level-4 heading without an N.N.N.N number: number it as an Item');
        else if (item[1] !== subsection)
          report(n, `Item number "${title.split(/\s/)[0]}" does not match its parent Subsection ${subsection ?? '(none)'}: use the Subsection number as the first three parts`);
      }
      if (heading[1].length <= 2) { sectionLine = heading[1].length === 2 ? n : null; hasIntro = false; }
    } else if (tableRe.test(l)) {
      closeParagraph();
      if (inHistory) continue;
      if (!tableRe.test(lines[i - 1] ?? '')) {
        if (!/^table:/.test(previousLine(i)))
          report(n, 'table without a "table:" line above it: add "table: <title>"');
        needIntro(n);
      }
    } else if (/^\s*!\[/.test(l)) {
      closeParagraph();
      if (!isFigureCaption(nextLine(i))) report(n, 'figure without a "figure:" line below it: add "figure: <title>"');
      needIntro(n);
    } else if (!l.trim()) {
      closeParagraph();
    } else if (captionRe.test(l)) {
      closeParagraph();
    } else {
      if (listRe.test(l)) closeParagraph();
      else if (!paragraph.length) hasIntro = true;
      for (const word of text.replace(listRe, '').split(/\s+/))
        if (/[\p{L}\p{N}]/u.test(word)) paragraph.push({ word, line: n });
    }
    if (!(inHistory && tableRe.test(l)) && !/^\s*\|[\s:|-]+\|?\s*$/.test(l)) {
      const reported = new Set();
      for (const [re, message] of wordRules) {
        const m = text.match(re);
        if (m && !reported.has(m[0].toLowerCase())) { reported.add(m[0].toLowerCase()); report(n, message(m[0])); }
      }
    }
  }
  closeParagraph();
  return findings.sort((a, b) => a[0] - b[0]).map(([n, m]) => `${n}: ${m}`);
}

const isFigureCaption = (l) => /^figure:/.test(l);

// The skill is installed as a symlink, and import.meta.url is the real path.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  if (process.argv.length !== 3) { console.error('usage: node check-draft.mjs <draft.md>'); process.exit(2); }
  const result = check(readFileSync(process.argv[2], 'utf8'));
  if (result.length) console.log(result.join('\n'));
  process.exit(result.length ? 1 : 0);
}
