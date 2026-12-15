#!/usr/bin/env node
// Usage: node render-docx.mjs <draft.md> <output.docx>
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  HeadingLevel, AlignmentType, TableOfContents, StyleLevel, Header, Footer, PageNumber,
  NumberFormat, LevelFormat, ShadingType, ImageRun, TabStopType, LeaderType } from 'docx';
import { marked } from 'marked';
import { DEEPEST_HEADING } from './doc-types.mjs';

// All Indonesian labels the document reader sees.
const LABEL = {
  version: 'Versi', date: 'Tanggal', status: 'Status', preparedBy: 'Disusun Oleh', reviewedBy: 'Diperiksa Oleh',
  preparedBySentence: 'Disusun oleh', forAudience: { 'technical-document': 'untuk Pengembang dan Pemilik Proyek', 'deployment-guide': 'untuk Tim Pengembang dan DevOps' }, headerVersion: 'versi',
  chapter: 'Bab', table: 'Tabel', figure: 'Gambar',
  history: 'Riwayat Perubahan', contents: 'Daftar Isi', tableList: 'Daftar Tabel', figureList: 'Daftar Gambar',
  tableCaptionStyle: 'Judul Tabel', figureCaptionStyle: 'Judul Gambar',
};

// Draft line markers that introduce a table or figure caption.
const MARKER = { table: 'table: ', figure: 'figure: ' };

const REQUIRED = ['title', 'app_name', 'description', 'author', 'version', 'date', 'status'];
const fail = (message) => { console.error(`error: ${message}`); process.exit(1); };

// shortcut: flat `key: value` frontmatter only, no quotes or lists; upgrade when full YAML is needed.
function splitFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) fail('frontmatter not found at the start of the draft');
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const missing = REQUIRED.filter((k) => !fm[k]);
  if (missing.length) fail(`missing frontmatter keys: ${missing.join(', ')}`);
  return [fm, m[2]];
}

const centered = (text, run = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
  children: [new TextRun({ text, ...run })] });
const GREY = { type: ShadingType.CLEAR, fill: 'D9D9D9', color: 'auto' };
// A cell takes a plain string (cover) or a marked cell ({ text, tokens }) so inline markdown shows as formatting.
const CELL_MARGINS = { top: 60, bottom: 60, left: 120, right: 120 };
const cell = (c, bold, width) => new TableCell({ shading: bold ? GREY : undefined, margins: CELL_MARGINS,
  ...(width ? { width: { size: width, type: WidthType.DXA } } : {}),
  children: [new Paragraph({ spacing: { before: 0, after: 0 },
    children: typeof c === 'string' ? [new TextRun({ text: c, bold })] : runs(c.tokens, bold ? { bold: true } : {}) })] });

function cover(fm) {
  const columns = [[LABEL.version, fm.version], [LABEL.date, fm.date], [LABEL.status, fm.status],
    [LABEL.preparedBy, fm.author], [LABEL.reviewedBy, fm.reviewed_by ?? '']];
  return [
    centered(fm.title, { bold: true, size: 40 }),
    centered(fm.app_name, { bold: true, size: 32 }),
    centered(fm.description),
    centered(`${LABEL.preparedBySentence} ${fm.author}`),
    centered(LABEL.forAudience[docType]),
    ...(fm.organization ? [centered(fm.organization)] : []),
    new Table({ width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [new TableRow({ children: columns.map(([k]) => cell(k, true)) }),
        new TableRow({ children: columns.map(([, v]) => cell(v)) })] }),
  ];
}

// shortcut: inline text without links or images (rendered as plain text); upgrade when a draft needs links.
const decodeEntities = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const runs = (toks, st = {}) => toks.flatMap((k) =>
  k.type === 'strong' ? runs(k.tokens, { ...st, bold: true })
    : k.type === 'em' ? runs(k.tokens, { ...st, italics: true })
      : k.type === 'codespan' ? [new TextRun({ ...st, text: decodeEntities(k.text), font: 'Consolas', size: 20 })]
        : k.type === 'br' ? [new TextRun({ break: 1 })]
          : k.tokens ? runs(k.tokens, st) : [new TextRun({ ...st, text: decodeEntities(k.text ?? k.raw) })]);
const paragraphOf = (t) => new Paragraph({ alignment: AlignmentType.JUSTIFIED, children: runs(t.tokens) });

let listCounter = 0;
function list(t, level = 0, instance = ++listCounter) {
  return t.items.flatMap((it) => it.tokens.flatMap((k) =>
    k.type === 'list' ? list(k, level + 1)
      : k.tokens ? [new Paragraph({ alignment: AlignmentType.JUSTIFIED, children: runs(k.tokens), spacing: { after: 80 },
        numbering: { reference: t.ordered ? 'numbered' : 'bullet', level: Math.min(level, 2), instance } })] : []));
}

const codeBlock = (text) => text.split('\n').map((line) => new Paragraph({ shading: GREY, spacing: { before: 0, after: 0, line: 240 },
  children: [new TextRun({ text: line, font: 'Consolas', size: 18 })] }));

const DEFAULT_CHROME = { darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome', win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' };
const chrome = () => process.env.CHROME_PATH || DEFAULT_CHROME[process.platform];

// PNG image becomes a paragraph; max width 600 px (A4 text width).
// shortcut: PNG only (mermaid-cli outputs PNG); upgrade when a draft uses JPG.
function image(pngFile) {
  if (!existsSync(pngFile)) fail(`image not found: ${pngFile}`);
  const data = readFileSync(pngFile);
  const [w, h] = [data.readUInt32BE(16), data.readUInt32BE(20)];
  const scale = Math.min(1, 600 / w);
  return new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, children: [new ImageRun({ type: 'png', data,
    transformation: { width: Math.round(w * scale), height: Math.round(h * scale) } })] });
}

// Returns an image paragraph, or a code block (with a warning on stderr) when rendering fails.
let mermaidCount = 0;
function mermaid(code) {
  const no = ++mermaidCount;
  const png = join(imgDir, `mermaid-${no}.png`);
  const bin = join(dirname(fileURLToPath(import.meta.url)), 'node_modules/.bin/mmdc');
  const path = chrome();
  let reason = '';
  if (!path || !existsSync(path)) reason = `Chrome not found (${path})`;
  else if (!existsSync(bin)) reason = 'mmdc is not installed (run npm install)';
  else {
    mkdirSync(imgDir, { recursive: true });
    const cfg = `${png}.json`, src = `${png}.mmd`;
    writeFileSync(cfg, JSON.stringify({ executablePath: path, args: ['--no-sandbox'] }));
    writeFileSync(src, code);
    const r = spawnSync(bin, ['-i', src, '-o', png, '-p', cfg, '-s', '2', '-q'], { encoding: 'utf8' });
    rmSync(cfg, { force: true }); rmSync(src, { force: true });
    if (r.status !== 0 || !existsSync(png)) reason = (r.stderr || r.error?.message || 'render failed').trim().split('\n')[0];
  }
  if (!reason) return [image(png)];
  console.error(`warning: Mermaid diagram ${no} ("${code.split('\n')[0]}") not rendered, written as a code block: ${reason}`);
  return codeBlock(code);
}

const HEADING_LEVELS = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3, HeadingLevel.HEADING_4];

// Column widths follow the longest cell text of each column (clamped), so a "No" column stays narrow.
const TEXT_WIDTH = 9026;
const markdownTable = (t) => {
  const weight = t.header.map((h, j) => Math.min(70, Math.max(8, h.text.length, ...t.rows.map((r) => r[j].text.length))));
  const total = weight.reduce((a, b) => a + b, 0);
  const widths = weight.map((w) => Math.round(TEXT_WIDTH * w / total));
  return new Table({ width: { size: TEXT_WIDTH, type: WidthType.DXA }, columnWidths: widths,
    rows: [t.header.map((c, j) => cell(c, true, widths[j])), ...t.rows.map((r) => r.map((c, j) => cell(c, false, widths[j])))]
      .map((r) => new TableRow({ children: r })) });
};
// A small exact-height gap so the text after a table does not touch it.
const gap = () => new Paragraph({ spacing: { before: 0, after: 0, line: 200, lineRule: 'exact' }, children: [] });
const caption = (style, text) => new Paragraph({ style, keepNext: style === 'TableCaption', children: runs(marked.Lexer.lexInline(text)) });

// Splits the history section (heading = LABEL.history) from the body; its table moves to the front pages.
function splitHistory(tokens) {
  const i = tokens.findIndex((t) => t.type === 'heading' && t.depth === 1 && t.text === LABEL.history);
  if (i < 0) return [[], tokens];
  let j = tokens.findIndex((t, k) => k > i && t.type === 'heading' && t.depth === 1);
  if (j < 0) j = tokens.length;
  return [tokens.slice(i + 1, j), [...tokens.slice(0, i), ...tokens.slice(j)]];
}

function body(tokens) {
  const out = [];
  let first = true, subSeen = false;
  let chapterNo = '0', counts = { [LABEL.table]: 0, [LABEL.figure]: 0 }, pendingTable = null;
  const numbered = (kind, text) => `${kind} ${chapterNo}.${++counts[kind]} ${text}`;
  for (const t of tokens) {
    if (t.type === 'heading' && t.depth <= deepest) {
      // The chapter comes from "<chapter label> N ..."; in an appendix, from the Section letter ("## A ...").
      const m = t.depth === 1 ? t.text.match(new RegExp(`^${LABEL.chapter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (\\d+)`)) : t.depth === 2 && chapterNo.startsWith('L') ? t.text.match(/^(\w+) /) : null;
      if (t.depth === 1) { chapterNo = m ? m[1] : 'L'; counts = { [LABEL.table]: 0, [LABEL.figure]: 0 }; }
      else if (m) { chapterNo = m[1]; counts = { [LABEL.table]: 0, [LABEL.figure]: 0 }; }
      const breakBefore = !first && (t.depth === 1 || (t.depth === 2 && subSeen));
      if (t.depth === 1) subSeen = false; else if (t.depth === 2) subSeen = true;
      first = false;
      // One paragraph for "BAB N" / title, so Daftar Isi keeps one entry per Chapter.
      const title = t.depth === 1 && m ? t.text.slice(m[0].length).trim() : '';
      const children = title ? [new TextRun(`${LABEL.chapter.toUpperCase()} ${m[1]}`), new TextRun({ break: 1 }), ...runs(marked.Lexer.lexInline(title))] : runs(t.tokens);
      out.push(new Paragraph({ heading: HEADING_LEVELS[t.depth - 1], pageBreakBefore: breakBefore,
        alignment: t.depth === 1 ? AlignmentType.CENTER : undefined, children }));
    } else if (t.type === 'paragraph' && t.text.startsWith(MARKER.table)) pendingTable = t.text.slice(MARKER.table.length);
    else if (t.type === 'paragraph' && t.text.startsWith(MARKER.figure)) out.push(caption('FigureCaption', numbered(LABEL.figure, t.text.slice(MARKER.figure.length))));
    else if (t.type === 'table') {
      if (pendingTable !== null) out.push(caption('TableCaption', numbered(LABEL.table, pendingTable)));
      pendingTable = null;
      out.push(markdownTable(t), gap());
    } else if (t.type === 'code' && t.lang === 'mermaid') out.push(...mermaid(t.text));
    else if (t.type === 'paragraph' && t.tokens.length === 1 && t.tokens[0].type === 'image') out.push(image(resolve(dirname(draftPath), t.tokens[0].href)));
    else if (t.type === 'code') out.push(...codeBlock(t.text));
    else if (t.type === 'list') out.push(...list(t));
    else if (t.type === 'paragraph') out.push(paragraphOf(t));
  }
  return out;
}

const frontPages = (history) => {
  const historyTable = history.find((t) => t.type === 'table');
  let firstPart = true;
  const section = (name, ...content) => { const breakBefore = !firstPart; firstPart = false;
    return [new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: breakBefore, alignment: AlignmentType.CENTER, children: [new TextRun(name)] }), ...content]; };
  return [
    ...section(LABEL.contents, new TableOfContents(LABEL.contents, { hyperlink: true, headingStyleRange: `1-${deepest}` })),
    ...section(LABEL.tableList, new TableOfContents(LABEL.tableList, { hyperlink: true, stylesWithLevels: [new StyleLevel(LABEL.tableCaptionStyle, 1)] })),
    ...section(LABEL.figureList, new TableOfContents(LABEL.figureList, { hyperlink: true, stylesWithLevels: [new StyleLevel(LABEL.figureCaptionStyle, 1)] })),
    ...section(LABEL.history, ...(historyTable ? [markdownTable(historyTable)] : [])),
  ];
};

const captionStyle = (id, name) => ({ id, name, basedOn: 'Normal', next: 'Normal', run: { italics: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 } } });
// Daftar Isi/Tabel/Gambar entries: page number at the right margin behind a dot leader.
const tocStyle = (level) => ({ id: `TOC${level}`, name: `toc ${level}`, basedOn: 'Normal', next: 'Normal', run: {},
  paragraph: { spacing: { after: 80 }, indent: { left: 240 * (level - 1) }, tabStops: [{ type: TabStopType.RIGHT, position: TEXT_WIDTH, leader: LeaderType.DOT }] } });

const [, , draftPath, outputPath] = process.argv;
if (!draftPath || !outputPath) fail('usage: node render-docx.mjs <draft.md> <output.docx>');
const imgDir = join(dirname(resolve(draftPath)), 'img');
const [fm, bodyText] = splitFrontmatter(readFileSync(draftPath, 'utf8'));
const docType = fm.doc_type ?? 'technical-document';
if (!(docType in DEEPEST_HEADING)) fail(`unknown doc_type "${docType}": use ${Object.keys(DEEPEST_HEADING).join(' or ')}`);
const deepest = DEEPEST_HEADING[docType];
const [history, rest] = splitHistory(marked.lexer(bodyText));
const listLevels = [0, 1, 2].map((level) => ({ level, text: '%1.', alignment: AlignmentType.LEFT,
  style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } } }));
const header = new Header({ children: [new Paragraph({ children: [new TextRun({ text: `${fm.title} — ${LABEL.headerVersion} ${fm.version}`, size: 18 })] })] });
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT] })] })] });
const page = (formatType) => ({ size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
  ...(formatType ? { pageNumbers: { start: 1, formatType } } : {}) });
const section = (format, children) => ({ properties: { page: page(format) }, headers: { default: header }, footers: { default: footer }, children });
const doc = new Document({
  features: { updateFields: true },
  styles: {
    default: {
      document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { line: 276, after: 160 } } },
      heading1: { run: { font: 'Arial', size: 32, bold: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 160 }, keepNext: true } },
      heading2: { run: { font: 'Arial', size: 26, bold: true, color: '000000' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } },
      heading3: { run: { font: 'Arial', size: 22, bold: true, color: '000000' }, paragraph: { spacing: { before: 200, after: 120 }, keepNext: true } },
      heading4: { run: { font: 'Arial', size: 22, bold: true, italics: true, color: '000000' }, paragraph: { spacing: { before: 160, after: 120 }, keepNext: true } },
    },
    paragraphStyles: [captionStyle('TableCaption', LABEL.tableCaptionStyle), captionStyle('FigureCaption', LABEL.figureCaptionStyle), ...[1, 2, 3, 4].map(tocStyle)],
  },
  numbering: { config: [
    { reference: 'bullet', levels: listLevels.map((l) => ({ ...l, format: LevelFormat.BULLET, text: '•' })) },
    { reference: 'numbered', levels: listLevels.map((l) => ({ ...l, format: LevelFormat.DECIMAL })) },
  ] },
  sections: [
    { properties: { page: page() }, children: cover(fm) },
    section(NumberFormat.UPPER_ROMAN, frontPages(history)),
    section(NumberFormat.DECIMAL, body(rest)),
  ],
});
writeFileSync(outputPath, await Packer.toBuffer(doc));
