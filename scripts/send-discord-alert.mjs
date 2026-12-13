#!/usr/bin/env node
/**
 * SmashPro CI/CD & E2E Discord Webhook Alert Sender (CICD-08).
 *
 * - Uses Node 22 built-in `fetch` (zero external dependencies).
 * - Automatically queries GitHub Run `run_started_at` to display exact total
 *   pipeline elapsed duration (`Xm Ys`).
 * - Exits 0 gracefully when `DISCORD_WEBHOOK_URL` is not configured yet.
 * - Anti-Alert-Fatigue: suppresses routine green/cancelled noise on PRs while
 *   always alerting on failures, production deployments, nightly E2E runs, and
 *   manual `workflow_dispatch` runs.
 */

const dryRun = process.argv.includes('--dry-run');
const webhookUrl = (process.env.DISCORD_WEBHOOK_URL || '').trim();

const workflow = process.env.ALERT_WORKFLOW || 'CI/CD Pipeline';
const status = (process.env.ALERT_STATUS || 'unknown').toLowerCase();
const eventName = process.env.ALERT_EVENT || 'push';
const refName = process.env.ALERT_REF || 'unknown';
const sha = (process.env.ALERT_SHA || '').slice(0, 7) || 'unknown';
const actor = process.env.ALERT_ACTOR || 'github-actions';
const version = process.env.ALERT_VERSION || `sha-${sha}`;
const runUrl = process.env.ALERT_RUN_URL || 'https://github.com/tahnhuy/badminton-platform/actions';
const deployed = process.env.ALERT_DEPLOYED === 'true';
const details = process.env.ALERT_DETAILS || '';

const isPullRequest = eventName === 'pull_request';
if (isPullRequest && status !== 'failure') {
  console.log(`[discord-alert] Skipping routine '${status}' notification on pull_request to prevent alert fatigue.`);
  process.exit(0);
}
if (status === 'cancelled' && eventName !== 'workflow_dispatch') {
  console.log('[discord-alert] Skipping superseded/cancelled run notification.');
  process.exit(0);
}

function formatDuration(totalSeconds, showSlaBadge) {
  const sec = Math.max(1, Math.round(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  const label = mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`;
  if (showSlaBadge && sec <= 15 * 60) {
    return `\`${label}\` (≤ 15m ✅)`;
  }
  return `\`${label}\``;
}

async function resolveElapsedDuration() {
  if (process.env.ALERT_DURATION) return process.env.ALERT_DURATION;
  const repo = (process.env.GITHUB_REPOSITORY || '').trim();
  const runId = (process.env.GITHUB_RUN_ID || '').trim();
  if (!repo || !runId) return null;

  try {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'smashpro-discord-alert',
    };
    const token = (process.env.GITHUB_TOKEN || '').trim();
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`https://api.github.com/repos/${repo}/actions/runs/${runId}`, { headers });
    if (!res.ok) return null;
    const data = await res.json();
    const startMs = Date.parse(data.run_started_at || data.created_at);
    const endMs = data.status === 'completed' && data.updated_at ? Date.parse(data.updated_at) : Date.now();
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) return null;

    const elapsedSec = (endMs - startMs) / 1000;
    return formatDuration(elapsedSec, workflow.includes('CI') && status === 'success');
  } catch {
    return null;
  }
}

const isSuccess = status === 'success';
const color = isSuccess ? 0x2ecc71 : 0xe74c3c;
const icon = isSuccess ? (deployed ? '🚀' : '✅') : '🚨';
const title = isSuccess
  ? deployed
    ? `${icon} [SmashPro CD] Triển khai Production THÀNH CÔNG`
    : `${icon} [SmashPro ${workflow}] Kiểm định THÀNH CÔNG`
  : `${icon} [SmashPro ${workflow}] CẢNH BÁO THẤT BẠI (${status.toUpperCase()})`;

const durationText = await resolveElapsedDuration();

const fields = [
  { name: 'Nhánh / Sự kiện', value: `\`${refName}\` (\`${eventName}\`)`, inline: true },
  { name: 'Phiên bản / Commit', value: `\`${version}\` (\`${sha}\`)`, inline: true },
  { name: '⏱️ Thời gian chạy', value: durationText || '`N/A`', inline: true },
  { name: 'Người thực hiện', value: `\`${actor}\``, inline: true },
];

if (details) {
  fields.push({ name: 'Trạng thái các chặng', value: details, inline: false });
}

if (deployed && isSuccess) {
  fields.push({
    name: 'Môi trường Production',
    value: '[Website SmashPro](https://smashpro.cloud) • [Deep Readiness (/health/ready)](https://smashpro.cloud/health/ready)',
    inline: false,
  });
}

fields.push({
  name: 'Nhật ký GitHub Actions',
  value: `[Xem chi tiết lượt chạy trên GitHub](${runUrl})`,
  inline: false,
});

const payload = {
  username: 'SmashPro CI/CD Monitor',
  embeds: [
    {
      title,
      color,
      fields,
      timestamp: new Date().toISOString(),
      footer: { text: 'Badminton Platform • Automated DevSecOps Alerting (TC2.6)' },
    },
  ],
};

if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

if (!webhookUrl) {
  console.log('[discord-alert] DISCORD_WEBHOOK_URL secret is not configured yet; skipping Discord webhook.');
  process.exit(0);
}

const response = await fetch(webhookUrl, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

if (!response.ok) {
  const errBody = await response.text().catch(() => '');
  console.error(`[discord-alert] Discord webhook returned HTTP ${response.status}: ${errBody}`);
  // Do not break deployment status solely due to a transient chat webhook outage.
  process.exit(0);
}

console.log(`[discord-alert] Sent '${status}' alert to Discord successfully.`);
