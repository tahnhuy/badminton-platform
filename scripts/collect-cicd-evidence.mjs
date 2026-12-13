#!/usr/bin/env node
/**
 * Automated TC2.6 CI/CD Rubric Evidence Collector (CICD-10).
 *
 * Fetches workflow run & production deployment history from GitHub API (using
 * `gh api` if GitHub CLI is authenticated, or `GITHUB_TOKEN` / public REST API)
 * and renders a Markdown summary table aligned with Rubric TC2.6 Mức 5 metrics.
 *
 * Usage:
 *   npm run cicd:evidence
 *   GITHUB_TOKEN=ghp_xxx npm run cicd:evidence -- --repo tahnhuy/badminton-platform
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function detectRepo() {
  const idx = process.argv.indexOf('--repo');
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
  const url = String(pkg.repository?.url || '');
  const match = url.match(/github\.com[:/]([^/]+\/[^/.]+)/);
  return match ? match[1] : 'tahnhuy/badminton-platform';
}

function countPipelineStages() {
  const ciPath = path.join(repoRoot, '.github', 'workflows', 'ci.yml');
  const content = fs.readFileSync(ciPath, 'utf8');
  const jobsSection = content.split(/^jobs:\s*$/m)[1] || '';
  return [...jobsSection.matchAll(/^  ([a-zA-Z0-9_-]+):\s*$/gm)].map((m) => m[1]);
}

async function fetchGitHubJson(endpoint) {
  const token = (process.env.GITHUB_TOKEN || '').trim();
  if (!token) {
    const gh = spawnSync('gh', ['api', endpoint], { encoding: 'utf8' });
    if (gh.status === 0 && gh.stdout) {
      return JSON.parse(gh.stdout);
    }
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'smashpro-tc26-evidence-collector',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`https://api.github.com/${endpoint}`, { headers });
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status} on ${endpoint}. If the repo is private, authenticate 'gh auth login' or pass GITHUB_TOKEN.`);
  }
  return res.json();
}

const repo = detectRepo();
const jobs = countPipelineStages();

console.log(`# Bảng tổng hợp minh chứng thực thi CI/CD — TC2.6 (${repo})\n`);
console.log(`- **Thời điểm trích xuất:** ${new Date().toISOString()}`);
console.log(`- **Các chặng trong \`.github/workflows/ci.yml\` (${jobs.length} jobs):** \`${jobs.join('` → `')}\`\n`);

try {
  const runsData = await fetchGitHubJson(`repos/${repo}/actions/runs?per_page=100`);
  const completed = (runsData.workflow_runs || []).filter((r) => r.status === 'completed');
  const ciRuns = completed.filter((r) => r.name === 'CI');
  const evaluated = ciRuns.filter((r) => r.conclusion === 'success' || r.conclusion === 'failure');
  const passed = evaluated.filter((r) => r.conclusion === 'success');
  const passRate = evaluated.length > 0 ? ((passed.length / evaluated.length) * 100).toFixed(2) : 'N/A';

  const mainDeploys = passed.filter(
    (r) => r.head_branch === 'main' && (r.event === 'push' || r.event === 'workflow_dispatch'),
  );

  const durationsMin = mainDeploys
    .map((r) => (Date.parse(r.updated_at) - Date.parse(r.run_started_at || r.created_at)) / 60000)
    .filter((n) => Number.isFinite(n) && n > 0);
  const avgDuration =
    durationsMin.length > 0
      ? (durationsMin.reduce((a, b) => a + b, 0) / durationsMin.length).toFixed(2)
      : 'N/A';

  console.log('## 1. Đối chiếu trực tiếp với ngưỡng Mức 5 (Rubric TC2.6)\n');
  console.log('| Metric TC2.6 | Ngưỡng Mức 4 | Ngưỡng Mức 5 | Số liệu thực đo | Đánh giá |');
  console.log('| :--- | :---: | :---: | :---: | :---: |');
  console.log(`| Số chặng trong pipeline | ≥ 4 | **≥ 6** | **${jobs.length} chặng** | ${jobs.length >= 6 ? 'Đạt Mức 5' : 'Cần bổ sung'} |`);
  console.log(`| Tỉ lệ build xanh (CI) | ≥ 80% | **≥ 90%** | **${passRate}%** (${passed.length}/${evaluated.length}) | ${Number(passRate) >= 90 ? 'Đạt Mức 5' : 'Theo dõi thêm'} |`);
  console.log(`| Số lần triển khai tự động (\`main\`) | ≥ 5 | **≥ 10** | **${mainDeploys.length} lần** | ${mainDeploys.length >= 10 ? 'Đạt Mức 5' : `Cần thêm ${Math.max(0, 10 - mainDeploys.length)} lần`} |`);
  console.log(`| Thời gian trung bình lên server | ≤ 30 phút | **≤ 15 phút** | **${avgDuration} phút** | ${avgDuration !== 'N/A' && Number(avgDuration) <= 15 ? 'Đạt Mức 5' : 'Đo sau sharding'} |\n`);

  console.log('## 2. Lịch sử 15 lượt chạy CI/CD gần nhất\n');
  console.log('| # | Workflow | Nhánh | Sự kiện | Kết quả | Thời lượng | Ngày chạy | Minh chứng |');
  console.log('| :-: | :--- | :--- | :--- | :---: | :---: | :--- | :--- |');
  completed.slice(0, 15).forEach((r, idx) => {
    const mins = ((Date.parse(r.updated_at) - Date.parse(r.run_started_at || r.created_at)) / 60000).toFixed(1);
    console.log(
      `| ${idx + 1} | ${r.name} | \`${r.head_branch}\` | \`${r.event}\` | **${r.conclusion}** | ${mins}m | ${r.created_at.slice(0, 10)} | [Run #${r.run_number}](${r.html_url}) |`,
    );
  });
} catch (err) {
  console.warn(`> Ghi chú kết nối GitHub API: ${err.message}`);
  console.warn('> Hãy đăng nhập `gh auth login` hoặc truyền `GITHUB_TOKEN=<token> npm run cicd:evidence` để kéo lịch sử run trực tiếp.');
}
