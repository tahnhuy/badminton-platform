#!/usr/bin/env node
/**
 * CI Security & Dependency Gate (CICD-04).
 *
 * 1. Runs `npm audit --json` on both `backend/` and `frontend/`.
 * 2. Fails immediately (exit 1) on ANY Critical advisory or ANY untriaged High advisory.
 * 3. For explicitly triaged transitive High advisories where `npm audit fix --force`
 *    would downgrade a major version and break functionality, statically verifies that
 *    production source code never invokes the vulnerable code path.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const TRIAGED_HIGH_ADVISORIES = new Map([
  [
    'GHSA-2756-j7rr-9464',
    {
      id: 'SEC-04',
      package: 'unzipper (transitive via exceljs@4.4.0)',
      reason:
        'Zip Slip affects unzipper filesystem extraction; SmashPro uses ExcelJS strictly for write-only XLSX export and inspects uploaded DOCX/XLSX archives via yauzl@3.4.0 without extraction.',
    },
  ],
]);

function parseArgs(argv) {
  let reportDir = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--report-dir' && argv[i + 1]) {
      reportDir = path.resolve(repoRoot, argv[i + 1]);
      i += 1;
    }
  }
  return { reportDir };
}

function collectSourceFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '__tests__') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(fullPath, results);
    } else if (/\.(ts|tsx|js|mjs|cjs)$/.test(entry.name) && !/\.test\.|\.spec\./.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

function verifyUnzipperCodeBoundary() {
  const prodFiles = [
    ...collectSourceFiles(path.join(repoRoot, 'backend', 'src')),
    ...collectSourceFiles(path.join(repoRoot, 'frontend', 'src')),
  ];
  const forbiddenPatterns = [
    { label: 'direct unzipper import/require', regex: /\b(?:from|require\s*\()\s*['"]unzipper['"]/ },
    { label: 'ExcelJS XLSX input parsing (.xlsx.load/read/readFile)', regex: /\.xlsx\.(?:load|read|readFile)\s*\(/ },
  ];

  const violations = [];
  for (const file of prodFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(repoRoot, file);
    for (const pattern of forbiddenPatterns) {
      if (pattern.regex.test(content)) {
        violations.push(`${rel}: ${pattern.label}`);
      }
    }
  }
  return violations;
}

function extractGhsaId(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(/GHSA-[0-9a-z]{4}-[0-9a-z]{4}-[0-9a-z]{4}/i);
  return match ? match[0] : null;
}

function auditTarget(targetDir, reportDir) {
  const res = spawnSync('npm', ['audit', '--json'], {
    cwd: path.join(repoRoot, targetDir),
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });

  if (!res.stdout) {
    throw new Error(`npm audit produced no JSON output in ${targetDir}: ${res.stderr || res.error?.message || 'unknown error'}`);
  }

  let report;
  try {
    report = JSON.parse(res.stdout);
  } catch (err) {
    throw new Error(`Failed to parse npm audit JSON in ${targetDir}: ${err.message}`);
  }

  if (report.error) {
    throw new Error(`npm audit error in ${targetDir}: ${report.error.summary || JSON.stringify(report.error)}`);
  }

  if (reportDir) {
    fs.mkdirSync(reportDir, { recursive: true });
    fs.writeFileSync(path.join(reportDir, `npm-audit-${targetDir}.json`), JSON.stringify(report, null, 2));
  }

  const vulnerabilities = report.vulnerabilities ?? {};
  const blocking = [];
  const triaged = [];

  for (const [pkgName, vuln] of Object.entries(vulnerabilities)) {
    const viaObjects = (vuln.via ?? []).filter((item) => item && typeof item === 'object');
    for (const advisory of viaObjects) {
      const severity = String(advisory.severity || '').toLowerCase();
      if (severity !== 'high' && severity !== 'critical') continue;

      const ghsa = extractGhsaId(advisory.url);
      if (severity === 'high' && ghsa && TRIAGED_HIGH_ADVISORIES.has(ghsa)) {
        triaged.push({
          targetDir,
          pkgName,
          ghsa,
          title: advisory.title,
          triage: TRIAGED_HIGH_ADVISORIES.get(ghsa),
        });
      } else {
        blocking.push({
          targetDir,
          pkgName,
          severity,
          ghsa: ghsa ?? String(advisory.source ?? 'unknown'),
          title: advisory.title ?? 'Untitled advisory',
          url: advisory.url ?? '',
        });
      }
    }
  }

  const counts = report.metadata?.vulnerabilities ?? {};
  return { targetDir, counts, blocking, triaged };
}

const { reportDir } = parseArgs(process.argv.slice(2));

const boundaryViolations = verifyUnzipperCodeBoundary();
if (boundaryViolations.length > 0) {
  console.error('[security-audit] FAIL: Production code violated SEC-04 ExcelJS/unzipper write-only boundary:');
  for (const v of boundaryViolations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

const targets = ['backend', 'frontend'].map((dir) => auditTarget(dir, reportDir));
let hasBlocking = false;

for (const result of targets) {
  const c = result.counts;
  console.log(
    `[security-audit] ${result.targetDir}: critical=${c.critical ?? 0}, high=${c.high ?? 0}, moderate=${c.moderate ?? 0}, low=${c.low ?? 0}`,
  );
  for (const t of result.triaged) {
    console.log(
      `  [TRIAGED ${t.triage.id}] ${t.ghsa} (${t.pkgName}): ${t.triage.reason}`,
    );
  }
  if (result.blocking.length > 0) {
    hasBlocking = true;
    for (const b of result.blocking) {
      console.error(
        `  [BLOCKING ${b.severity.toUpperCase()}] ${b.ghsa} in ${b.pkgName}: ${b.title} (${b.url})`,
      );
    }
  }
}

if (hasBlocking) {
  console.error('\n[security-audit] FAIL: Untriaged High or Critical dependency vulnerabilities detected.');
  process.exit(1);
}

console.log('[security-audit] PASS: 0 Critical, 0 untriaged High vulnerabilities; SEC-04 code boundary verified.');
