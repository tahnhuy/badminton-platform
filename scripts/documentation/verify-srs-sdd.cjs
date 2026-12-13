#!/usr/bin/env node
// Checks the two maintained reports. Optional rendering uses a temporary Mermaid
// distribution supplied by the caller; no project dependency is added.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '../..');
const names = ['SRS-badminton-platform.md', 'SDD-badminton-platform.md'];
const docs = names.map(name => ({ name, file: path.join(root, 'docs/reports', name) }));
const argv = process.argv.slice(2);
const option = name => argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined;
const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, '').replace(/ /g, '-');
const errors = [];
const generatedArtifactsNotPresent = [];
const diagrams = [];
const uc = new Map();
const docHashes = {};
const headingAnchors = text => new Set([
  ...Array.from(text.matchAll(/^#{1,6} (.+)$/gm), match => slug(match[1])),
  ...Array.from(text.matchAll(/\bid="([^"]+)"/g), match => match[1]),
]);

for (const doc of docs) {
  const text = fs.readFileSync(doc.file, 'utf8');
  docHashes[doc.name] = createHash('sha256').update(text).digest('hex');
  const fences = Array.from(text.matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm));
  if ((text.match(/^```/gm) || []).length !== fences.length * 2) errors.push(`${doc.name}: unbalanced fences`);
  if (/<!--/.test(text)) errors.push(`${doc.name}: hidden content or unfinished evidence`);
  for (const match of text.matchAll(/(?<!!)\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1];
    if (/^https?:/.test(target)) continue;
    const [file, anchor] = target.split('#');
    const resolved = path.resolve(path.dirname(doc.file), decodeURIComponent(file || ''));
    const dest = file ? resolved : doc.file;
    if (!fs.existsSync(dest)) {
      if (dest.startsWith(path.join(root, '.local-artifacts') + path.sep)) generatedArtifactsNotPresent.push(target);
      else errors.push(`${doc.name}: missing link ${target}`);
      continue;
    }
    if (anchor && !/^L\d+$/.test(anchor) && dest.endsWith('.md') && !headingAnchors(fs.readFileSync(dest, 'utf8')).has(anchor)) errors.push(`${doc.name}: missing anchor ${target}`);
    if (anchor && /^L\d+$/.test(anchor) && fs.statSync(dest).isFile() && Number(anchor.slice(1)) > fs.readFileSync(dest, 'utf8').split('\n').length) errors.push(`${doc.name}: line past EOF ${target}`);
  }
  let cells = null;
  let tableLines = [];
  const finishTable = () => {
    if (tableLines.length && (!tableLines[1] || !/^\|(?:\s*:?-+:?\s*\|)+$/.test(tableLines[1]))) errors.push(`${doc.name}: table block without header separator: ${tableLines[0].slice(0, 60)}`);
    tableLines = [];
  };
  for (const [index, line] of text.split('\n').entries()) {
    if (!line.startsWith('|')) { finishTable(); cells = null; continue; }
    tableLines.push(line);
    const width = (line.match(/(?<!\\)\|/g) || []).length - 1;
    if (cells === null) cells = width;
    else if (width !== cells) errors.push(`${doc.name}:${index + 1}: table width ${width}, expected ${cells}`);
    const match = line.match(/^\| (UC-[A-Z]+-\d+)(?: <a id="[^"]+"><\/a>)? \| (.*?) \| (.*?) \| (.*?) \|$/);
    if (doc.name.startsWith('SRS') && match) {
      if (uc.has(match[1])) errors.push(`Duplicate UC ${match[1]}`);
      const numbers = Array.from(match[3].matchAll(/(?:^| )([1-9]\d*)\)/g), number => Number(number[1]));
      if (!numbers.length || numbers.some((n, i) => n !== i + 1)) errors.push(`Missing or nonsequential AC ${match[1]}`);
      uc.set(match[1], numbers.length);
    }
  }
  finishTable();
  for (const kind of ['Hình', 'Bảng']) {
    const seen = new Set();
    for (const match of text.matchAll(new RegExp(`\\*\\*${kind} (\\d+\\.\\d+)\\.`, 'g'))) {
      if (seen.has(match[1])) errors.push(`${doc.name}: duplicate ${kind} ${match[1]}`);
      seen.add(match[1]);
    }
  }
  for (const match of text.matchAll(/```mermaid\n([\s\S]*?)```/g)) {
    const caption = Array.from(text.slice(0, match.index).matchAll(/\*\*Hình ([\d.]+)\. (.*?)\*\*/g)).at(-1);
    if (!caption) { errors.push(`${doc.name}: diagram without caption`); continue; }
    diagrams.push({ id: `${doc.name.slice(0, 3)}-${caption[1].replace(/\.$/, '')}`, caption: caption[2], code: match[1] });
  }
}
// Cross-check every ERD attribute against the declared source columns. The
// generated booking_range lives in SQL migration 0003, not the Drizzle table.
const tables = new Map();
for (const filename of fs.readdirSync(path.join(root, 'backend/src/db/schema')).filter(name => name.endsWith('.ts'))) {
  const text = fs.readFileSync(path.join(root, 'backend/src/db/schema', filename), 'utf8');
  const declarations = Array.from(text.matchAll(/export const (\w+) = pgTable\(\s*['"]([^'"]+)['"]/g));
  declarations.forEach((declaration, index) => {
    const body = text.slice(declaration.index, declarations[index + 1]?.index ?? text.length);
    tables.set(declaration[2].toUpperCase(), new Set(Array.from(body.matchAll(/\w+\(\s*['"]([a-z][a-z_0-9]+)['"]/g), match => match[1])));
  });
}
let checkedAttributes = 0;
for (const diagram of diagrams.filter(item => item.code.startsWith('erDiagram'))) {
  for (const entity of diagram.code.matchAll(/(\w+) \{([^}]+)\}/g)) {
    const columns = tables.get(entity[1]);
    if (!columns) { errors.push(`${diagram.id}: source table missing ${entity[1]}`); continue; }
    for (const column of entity[2].matchAll(/^\s+\w+\s+(\w+)/gm)) {
      checkedAttributes++;
      const generated = entity[1] === 'BOOKINGS' && column[1] === 'booking_range' && fs.readFileSync(path.join(root, 'backend/src/db/migrations/0003_careless_karma.sql'), 'utf8').includes('ADD COLUMN "booking_range"');
      if (!columns.has(column[1]) && !generated) errors.push(`${diagram.id}: source column missing ${entity[1]}.${column[1]}`);
    }
  }
}
const sdd = fs.readFileSync(docs[1].file, 'utf8');
const evidence = fs.readFileSync(path.join(root, 'docs/reports/kiem-chung-SRS-SDD-badminton-platform.md'), 'utf8');
for (const [id, count] of uc) {
  const row = sdd.split('\n').find(line => line.startsWith('|') && line.includes(`[${id}](`));
  const range = `AC1${count > 1 ? `–AC${count}` : ''}`;
  if (!row || !row.includes(range) || !/Hình \d|§\d/.test(row)) errors.push(`Missing design/AC trace ${id}`);
  const source = evidence.split('\n').find(line => line.startsWith('|') && line.includes(`[${id}](`));
  if (!source || !source.includes(range) || !source.includes('../../backend/src/')) errors.push(`Missing source/AC evidence ${id}`);
}
if (!uc.size || !diagrams.length) errors.push('No UC or diagrams found');
const summary = { generatedArtifactsNotPresent, erdAttributesChecked: checkedAttributes, useCases: uc.size, acceptanceCriteria: [...uc.values()].reduce((a, b) => a + b, 0), diagrams: diagrams.length, docHashes, errors };

async function render() {
  const entry = option('--mermaid-entry');
  if (!entry) return;
  const output = path.resolve(option('--output') || path.join(root, '.local-artifacts/srs-sdd-render'));
  fs.mkdirSync(output, { recursive: true });
  const { chromium } = require(path.join(root, 'frontend/node_modules/playwright'));
  const moduleUrl = pathToFileURL(path.resolve(entry)).href;
  fs.writeFileSync(path.join(output, 'renderer.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:16px;background:white}</style><div id="diagram"></div><script type="module">import mermaid from ${JSON.stringify(moduleUrl)};mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'default',fontFamily:'Arial',flowchart:{htmlLabels:false}});window.mermaid=mermaid;</script>`);
  const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1200 } });
  const results = [];
  try {
    await page.goto(pathToFileURL(path.join(output, 'renderer.html')).href);
    await page.waitForFunction(() => !!window.mermaid);
    for (const item of diagrams) {
      try {
        const result = await page.evaluate(async ({ id, code }) => {
          const { svg } = await window.mermaid.render(id.replaceAll('.', '-'), code);
          document.querySelector('#diagram').innerHTML = svg;
          const el = document.querySelector('#diagram svg');
          const box = el.getBoundingClientRect();
          return { svg, width: box.width, height: box.height };
        }, item);
        if (!result.width || !result.height) throw new Error('Empty SVG bounding box');
        fs.writeFileSync(path.join(output, `${item.id}.svg`), result.svg);
        await page.locator('#diagram svg').screenshot({ path: path.join(output, `${item.id}.png`), timeout: 15000 });
        results.push({ id: item.id, caption: item.caption, ok: true, width: result.width, height: result.height });
      } catch (error) { results.push({ id: item.id, caption: item.caption, ok: false, error: error.message }); }
    }
  } finally { await browser.close(); }
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  fs.writeFileSync(path.join(output, 'index.html'), '<!doctype html><meta charset="utf-8"><title>SRS/SDD — sơ đồ đã dựng</title><style>body{font:16px Arial;margin:24px}article{border-top:1px solid #ccc;margin-top:32px}img{max-width:100%;height:auto}</style><h1>SRS/SDD — kết quả dựng sơ đồ</h1>' + results.map(item => `<article><h2>${escape(item.id)} — ${escape(item.caption)}</h2>${item.ok ? `<a href="${item.id}.svg">SVG</a> · <a href="${item.id}.png">PNG</a><p><img src="${item.id}.svg"></p>` : `<pre>${escape(item.error)}</pre>`}</article>`).join(''));
  summary.render = { passed: results.filter(item => item.ok).length, failed: results.filter(item => !item.ok).length, output, results };
  fs.writeFileSync(path.join(output, 'verification.json'), JSON.stringify(summary, null, 2));
  for (const item of results.filter(item => !item.ok)) errors.push(`${item.id}: ${item.error}`);
}
render().then(() => {
  console.log(JSON.stringify({ ...summary, render: summary.render && { passed: summary.render.passed, failed: summary.render.failed, output: summary.render.output } }, null, 2));
  process.exitCode = errors.length ? 1 : 0;
}).catch(error => { console.error(error); process.exitCode = 1; });
