#!/usr/bin/env node
/**
 * Map-Reduce Coverage Merger & Threshold Gate for Sharded Vitest Runs (CICD-02).
 *
 * Merges `coverage-final.json` files produced by parallel Vitest shards using
 * Vitest's built-in `@vitest/istanbul-lib-coverage` and `@vitest/istanbul-lib-report`,
 * renders unified `text`, `html`, `json-summary`, and `lcov` reports, and enforces
 * the project's core line-coverage gate (default >= 70%).
 *
 * Usage:
 *   node scripts/merge-coverage.mjs --inputs <dir-with-shard-jsons> --out <reports-dir> [--min-lines 70]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createCoverageMap } from '@vitest/istanbul-lib-coverage';
import { create as createReport, createContext } from '@vitest/istanbul-lib-report';

function parseArgs(argv) {
  let inputsDir = '';
  let outDir = path.resolve(process.cwd(), '../docs/reports/testing/artifacts/coverage');
  let minLines = 70;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--inputs' && argv[i + 1]) {
      inputsDir = path.resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else if (arg === '--out' && argv[i + 1]) {
      outDir = path.resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else if (arg === '--min-lines' && argv[i + 1]) {
      minLines = Number(argv[i + 1]);
      i += 1;
    }
  }

  if (!inputsDir) {
    console.error('Usage: node scripts/merge-coverage.mjs --inputs <dir> [--out <dir>] [--min-lines 70]');
    process.exit(1);
  }

  return { inputsDir, outDir, minLines };
}

function findCoverageFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findCoverageFiles(full, acc);
    } else if (entry.name === 'coverage-final.json' || entry.name.endsWith('.coverage.json')) {
      acc.push(full);
    }
  }
  return acc.sort();
}

const { inputsDir, outDir, minLines } = parseArgs(process.argv.slice(2));
const files = findCoverageFiles(inputsDir);

if (files.length === 0) {
  console.error(`[coverage:merge] FAIL: No coverage-final.json files found under ${inputsDir}`);
  process.exit(1);
}

const mergedMap = createCoverageMap({});
for (const file of files) {
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  mergedMap.merge(raw);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const context = createContext({
  dir: outDir,
  coverageMap: mergedMap,
});

for (const reporterName of ['text', 'html', 'json-summary', 'lcov']) {
  createReport(reporterName).execute(context);
}

const summary = mergedMap.getCoverageSummary().toJSON();
const linePct = Number(summary.lines?.pct ?? 0);

console.log(
  `\n[coverage:merge] Merged ${files.length} shard coverage map(s) (${mergedMap.files().length} source files).`,
);
console.log(
  `[coverage:merge] Total coverage — Lines: ${linePct.toFixed(2)}% | Statements: ${Number(summary.statements?.pct ?? 0).toFixed(2)}% | Branches: ${Number(summary.branches?.pct ?? 0).toFixed(2)}% | Functions: ${Number(summary.functions?.pct ?? 0).toFixed(2)}%`,
);

if (linePct < minLines) {
  console.error(
    `[coverage:merge] FAIL: Merged line coverage ${linePct.toFixed(2)}% is below required threshold ${minLines}%.`,
  );
  process.exit(1);
}

console.log(`[coverage:merge] PASS: Line coverage ${linePct.toFixed(2)}% >= ${minLines}% threshold.`);
