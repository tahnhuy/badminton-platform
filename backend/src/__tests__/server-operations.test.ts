import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

// Execute the actual shell scripts in disposable directories. No real SSH,
// system service, Docker, database, /srv path or application data is accessed.
const roots: string[] = [];
const scripts = path.resolve(__dirname, '../../../scripts/server');
const discordScript = path.resolve(scripts, '../send-discord-alert.mjs');
const oldSha = 'a'.repeat(40);
const newSha = 'b'.repeat(40);

describe('Discord notification policy', () => {
  // Dry runs with a fixed duration cannot post to Discord or query GitHub.
  const runAlert = (event: string, status: string, deployed = false) => spawnSync(process.execPath, [discordScript, '--dry-run'], {
    env: {
      ...process.env,
      DISCORD_WEBHOOK_URL: '',
      GITHUB_TOKEN: '',
      GH_TOKEN: '',
      GITHUB_REPOSITORY: '',
      GITHUB_RUN_ID: '',
      ALERT_EVENT: event,
      ALERT_STATUS: status,
      ALERT_DEPLOYED: String(deployed),
      ALERT_WORKFLOW: 'CI/CD Pipeline',
      ALERT_REF: 'feature/example',
      ALERT_DURATION: '1m 00s',
    },
    encoding: 'utf8',
    timeout: 10000,
  });

  it.each(['success', 'failure'])('emits a payload for a %s PR check', status => {
    const result = runAlert('pull_request', status);
    expect(result.status, result.stderr).toBe(0);
    const payload = JSON.parse(result.stdout);
    expect(payload.embeds[0].title).toContain(status === 'success' ? 'THÀNH CÔNG' : 'THẤT BẠI');
    expect(payload.embeds[0].fields).toContainEqual(expect.objectContaining({
      name: 'Nhánh / Sự kiện', value: '`feature/example` (`pull_request`)',
    }));
  });

  it('preserves the production deployment notification', () => {
    const result = runAlert('push', 'success', true);
    expect(result.status, result.stderr).toBe(0);
    const payload = JSON.parse(result.stdout);
    expect(payload.embeds[0].title).toContain('Triển khai Production THÀNH CÔNG');
    expect(payload.embeds[0].fields).toContainEqual(expect.objectContaining({ name: 'Môi trường Production' }));
  });

  it.each(['schedule', 'workflow_dispatch'])('preserves successful %s notifications', event => {
    const result = runAlert(event, 'success');
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).embeds[0].title).toContain('THÀNH CÔNG');
  });

  it.each(['pull_request', 'push', 'schedule'])('skips cancelled %s runs', event => {
    const result = runAlert(event, 'cancelled');
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('Skipping superseded/cancelled run notification.');
  });

  it('preserves the notification exception for cancelled manual runs', () => {
    const result = runAlert('workflow_dispatch', 'cancelled');
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout).embeds[0].title).toContain('CANCELLED');
  });
});

const write = (file: string, content: string) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, { mode: 0o755 });
};
afterEach(() => { for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true }); });

function stubTools(root: string) {
  const bin = path.join(root, 'bin');
  const js = (name: string, body: string) => write(path.join(bin, name), `#!${process.execPath}\n${body}\n`);
  js('npm', 'process.exit(Number(process.env.NPM_FAIL || 0));');
  js('df', 'console.log("Filesystem 1024-blocks Used Available Capacity Mounted on\\nfixture 20000000 1000000 " + (process.env.DISK_KB || 12000000) + " 40% /");');
  js('systemctl', `
    const fs = require('fs'), p = require('path');
    const args = process.argv.slice(2), base = process.env.FIXTURE_ROOT + '/srv/smashpro';
    if (args[0] === 'show') console.log('123');
    else {
      fs.appendFileSync(process.env.FIXTURE_ROOT + '/events', args[0] + '\\n');
      if (args[0] === 'start') {
        const cwd = process.env.FIXTURE_ROOT + '/proc/123/cwd';
        fs.mkdirSync(p.dirname(cwd), { recursive: true });
        try { fs.unlinkSync(cwd); } catch {}
        fs.symlinkSync(process.env.WRONG_PID ? '/tmp' : fs.realpathSync(base + '/current') + '/backend', cwd);
      }
    }
  `);
  write(path.join(bin, 'sudo'), '#!/bin/bash\n[ "$1" != -n ] || shift\nexec "$@"\n');
  js('node', `
    const cp = require('child_process'), fs = require('fs');
    if (process.argv[2] === 'dist/db/migrate.js') {
      fs.appendFileSync(process.env.FIXTURE_ROOT + '/events', 'migrate\\n');
      process.exit(Number(process.env.MIGRATE_FAIL || 0));
    }
    if (process.argv.length === 2) {
      fs.appendFileSync(process.env.FIXTURE_ROOT + '/events', 'db-check\\n');
      process.exit(Number(process.env.DB_FAIL || 0));
    }
    const r = cp.spawnSync(${JSON.stringify(process.execPath)}, process.argv.slice(2), { stdio: 'inherit' });
    process.exit(r.status ?? 1);
  `);
  js('docker', 'process.stdout.write("fixture dump"); process.exit(Number(process.env.DUMP_FAIL || 0));');
  js('curl', `
    const fs = require('fs');
    const mode = process.env.HEALTH_MODE || 'ready', ready = process.argv.at(-1).endsWith('/ready');
    if (!ready) { console.log(JSON.stringify({status:'ok'})); process.exit(0); }
    const rev = fs.readFileSync(process.env.FIXTURE_ROOT + '/srv/smashpro/current/REVISION','utf8').trim();
    let code = mode === 'legacy' ? 404 : mode === 'down' ? 503 : 200;
    const body = mode === 'html' ? '<html>SPA</html>' : JSON.stringify({status:mode === 'down' ? 'degraded':'ready',version:mode === 'wrong-version'?'wrong':rev,checks:{database:{status:mode === 'bad-db'?'down':'up'}}});
    console.log(body + '\\n' + code);
  `);
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'server-ops-'));
  roots.push(root);
  const base = path.join(root, 'srv/smashpro');
  const old = path.join(base, 'releases', `${oldSha}.AAAAAA`);
  const release = (sha: string, suffix = 'AAAAAA') => {
    const dir = path.join(base, 'releases', `${sha}.${suffix}`);
    write(path.join(dir, 'backend/dist/index.js'), '// fixture');
    write(path.join(dir, 'frontend/dist/index.html'), 'fixture');
    write(path.join(dir, 'REVISION'), sha);
    return dir;
  };
  release(oldSha);
  fs.symlinkSync(old, path.join(base, 'current'));
  for (const name of ['deploy.sh', 'rollback.sh', 'release-common.sh', 'smashpro-backup']) {
    let source = fs.readFileSync(path.join(scripts, name), 'utf8')
      .replaceAll('/srv/', root + '/srv/').replaceAll('/proc/', root + '/proc/')
      .replaceAll('/usr/bin/systemctl', root + '/bin/systemctl')
      .replaceAll('/usr/bin/docker', root + '/bin/docker')
      .replaceAll('/usr/local/sbin/smashpro-backup', root + '/sbin/smashpro-backup')
      .replace('export PATH=/usr/local/bin:/usr/bin:/bin', `export PATH=${root}/bin:/usr/local/bin:/usr/bin:/bin`)
      .replace('SECONDS + 30', 'SECONDS + 1');
    if (name === 'smashpro-backup') source = `export PATH=${root}/bin:/usr/local/bin:/usr/bin:/bin\n` + source;
    write(path.join(base, name), source);
  }
  write(path.join(root, 'sbin/smashpro-backup'), '#!/bin/bash\nprintf "backup\\n" >> "$FIXTURE_ROOT/events"\nexit "${BACKUP_FAIL:-0}"\n');
  write(path.join(base, 'shared/backend.env'), 'fixture');
  write(path.join(base, 'shared/uploads/avatar'), 'fixture');
  write(path.join(root, 'srv/smashpro-data/private-uploads/image'), 'fixture');
  write(path.join(root, 'srv/smashpro-infra/.env'), 'fixture');
  fs.mkdirSync(path.join(base, 'incoming'));
  write(path.join(root, 'events'), '');
  stubTools(root);
  const run = (name: string, args: string[] = [], env: Record<string, string | undefined> = {}) => spawnSync('bash', [path.join(base, name), ...args], {
    env: { ...process.env, PATH: `${root}/bin:/usr/bin:/bin`, FIXTURE_ROOT: root, ...env }, encoding: 'utf8', timeout: 10000,
  });
  const events = () => fs.readFileSync(path.join(root, 'events'), 'utf8').trim().split('\n').filter(Boolean);
  return { root, base, old, release, run, events };
}

function archive(f: ReturnType<typeof fixture>, revision = newSha) {
  const dir = path.join(f.root, 'bundle');
  write(path.join(dir, 'backend/dist/index.js'), '// fixture');
  write(path.join(dir, 'backend/dist/db/migrate.js'), '// fixture');
  fs.mkdirSync(path.join(dir, 'backend/dist/db/migrations'));
  write(path.join(dir, 'frontend/dist/index.html'), 'fixture');
  write(path.join(dir, 'REVISION'), revision);
  const r = spawnSync('tar', ['-czf', path.join(f.base, 'incoming', newSha + '.tgz'), '-C', dir, '.']);
  expect(r.status).toBe(0);
}

describe('isolated production operational scripts', () => {
  it('deploys only after backup/migration and verifies the semver plus exact SHA', () => {
    const f = fixture(); archive(f, `v1.2.0 (${newSha})`);
    const result = f.run('deploy.sh', [newSha]);
    expect(result.status, result.stderr).toBe(0);
    expect(f.events()).toEqual(['stop', 'backup', 'migrate', 'start']);
    expect(fs.readFileSync(path.join(f.base, 'PREVIOUS_RELEASE'), 'utf8').trim()).toBe(f.old);
    expect(result.stdout).toContain(`v1.2.0 (${newSha})`);
    expect(fs.existsSync(path.join(f.base, 'incoming', newSha + '.tgz'))).toBe(false);
  });

  it.each(['NPM_FAIL', 'BACKUP_FAIL', 'MIGRATE_FAIL'])('contains failure at %s without silently reverting the DB', key => {
    const f = fixture(); archive(f);
    const result = f.run('deploy.sh', [newSha], { [key]: '1' });
    expect(result.status).not.toBe(0);
    expect(fs.realpathSync(path.join(f.base, 'current'))).toBe(f.old);
    expect(f.events().includes('start')).toBe(false);
    if (key !== 'NPM_FAIL') expect(f.events().at(-1)).toBe('stop');
    else expect(f.events()).toEqual([]);
    expect(fs.existsSync(path.join(f.base, 'incoming', newSha + '.tgz'))).toBe(true);
  });

  it.each(['wrong-version', 'html', 'bad-db', 'down'])('stops a newly started backend for invalid readiness: %s', mode => {
    const f = fixture(); archive(f);
    expect(f.run('deploy.sh', [newSha], { HEALTH_MODE: mode }).status).not.toBe(0);
    expect(f.events()).toEqual(['stop', 'backup', 'migrate', 'start', 'stop']);
    expect(fs.realpathSync(path.join(f.base, 'current'))).not.toBe(f.old);
    expect(fs.existsSync(fs.realpathSync(path.join(f.base, 'current')))).toBe(true);
  });

  it.each(['invalid', '1', '-3'])('rejects invalid retention before touching the service: %s', value => {
    const f = fixture(); archive(f);
    expect(f.run('deploy.sh', [newSha], { KEEP_RELEASES: value }).status).not.toBe(0);
    expect(f.events()).toEqual([]);
  });

  it('rejects an archive whose revision does not match the requested SHA before maintenance', () => {
    const f = fixture(); archive(f, oldSha);
    expect(f.run('deploy.sh', [newSha]).status).not.toBe(0);
    expect(f.events()).toEqual([]);
  });

  it('rolls back a modern release, preserving the original target for recovery', () => {
    const f = fixture(), target = f.release(newSha);
    const result = f.run('rollback.sh', [target]);
    expect(result.status, result.stderr).toBe(0);
    expect(f.events()).toEqual(['stop', 'start']);
    expect(fs.readFileSync(path.join(f.base, 'PREVIOUS_RELEASE'), 'utf8').trim()).toBe(f.old);
  });

  it('verifies an old release only with explicit legacy health, correct process directory and DB check', () => {
    const f = fixture(), target = f.release(newSha);
    const result = f.run('rollback.sh', ['--legacy-health', target], { HEALTH_MODE: 'legacy' });
    expect(result.status, result.stderr).toBe(0);
    expect(f.events()).toEqual(['stop', 'start', 'db-check']);
    expect(result.stdout).toContain('no version endpoint available');
  });

  it.each([{ HEALTH_MODE: 'legacy' }, { HEALTH_MODE: 'legacy', WRONG_PID: '1' }, { HEALTH_MODE: 'legacy', DB_FAIL: '1' }, { HEALTH_MODE: 'down' }])('fails closed when rollback cannot be verified: %j', env => {
    const f = fixture(), target = f.release(newSha);
    const args = Object.keys(env).length === 1 && env.HEALTH_MODE === 'legacy' ? [target] : ['--legacy-health', target];
    expect(f.run('rollback.sh', args, env).status).not.toBe(0);
    expect(f.events().at(-1)).toBe('stop');
    if (env.HEALTH_MODE === 'down') expect(f.events()).not.toContain('db-check');
  });

  it('rejects symlink targets outside releases without touching their contents or the service', () => {
    const f = fixture(), outside = path.join(f.root, 'outside');
    write(path.join(outside, 'keep'), 'keep');
    const link = path.join(f.base, 'releases', `${newSha}.AAAAAA`);
    fs.symlinkSync(outside, link);
    expect(f.run('rollback.sh', [link]).status).not.toBe(0);
    expect(f.events()).toEqual([]);
    expect(fs.readFileSync(path.join(outside, 'keep'), 'utf8')).toBe('keep');
  });

  it('preflight pruning protects current and recovery releases, ignoring unrelated files and symlinks', () => {
    const f = fixture(); archive(f);
    const protectedRelease = f.release('c'.repeat(40));
    fs.writeFileSync(path.join(f.base, 'PREVIOUS_RELEASE'), protectedRelease);
    const disposable = f.release('d'.repeat(40));
    const outside = path.join(f.root, 'outside'); write(path.join(outside, 'keep'), 'keep');
    fs.symlinkSync(outside, path.join(f.base, 'releases', `${'e'.repeat(40)}.AAAAAA`));
    write(path.join(f.base, 'releases/manual-notes/keep'), 'keep');
    fs.utimesSync(f.old, 3, 3);
    fs.utimesSync(protectedRelease, 2, 2);
    fs.utimesSync(disposable, 1, 1);
    const result = f.run('deploy.sh', [newSha], { KEEP_RELEASES: '2', DISK_KB: '1000000', BACKUP_FAIL: '1' });
    expect(result.status).not.toBe(0);
    expect(fs.existsSync(f.old)).toBe(true);
    expect(fs.existsSync(protectedRelease)).toBe(true);
    expect(fs.existsSync(disposable)).toBe(false);
    expect(fs.existsSync(path.join(outside, 'keep'))).toBe(true);
    expect(fs.existsSync(path.join(f.base, 'releases/manual-notes/keep'))).toBe(true);
  });

  it('post-deploy pruning keeps both the newly active and original release', () => {
    const f = fixture(); archive(f);
    const obsolete = f.release('c'.repeat(40));
    fs.utimesSync(obsolete, 1, 1); fs.utimesSync(f.old, 2, 2);
    const result = f.run('deploy.sh', [newSha], { KEEP_RELEASES: '2' });
    expect(result.status, result.stderr).toBe(0);
    expect(fs.existsSync(f.old)).toBe(true);
    expect(fs.existsSync(fs.realpathSync(path.join(f.base, 'current')))).toBe(true);
    expect(fs.existsSync(obsolete)).toBe(false);
  });

  it('retains legacy/incomplete backups and external symlinks, pruning only completed snapshots', () => {
    const f = fixture(), backups = path.join(f.root, 'srv/smashpro-backups');
    for (let n = 1; n <= 7; n++) {
      const dir = path.join(backups, `2026010${n}-010101-123`);
      write(path.join(dir, 'COMPLETE'), ''); fs.utimesSync(dir, n, n);
    }
    const legacy = path.join(backups, '20250101-010101-123'); write(path.join(legacy, 'database.dump'), 'keep');
    const outside = path.join(f.root, 'outside'); write(path.join(outside, 'keep'), 'keep');
    fs.symlinkSync(outside, path.join(backups, '20240101-010101-123'));
    write(path.join(backups, 'before-demo.dump'), 'keep');
    const result = f.run('smashpro-backup');
    expect(result.status, result.stderr).toBe(0);
    const complete = fs.readdirSync(backups).filter(name => fs.existsSync(path.join(backups, name, 'COMPLETE')));
    expect(complete).toHaveLength(5);
    expect(fs.existsSync(legacy)).toBe(true);
    expect(fs.readFileSync(path.join(outside, 'keep'), 'utf8')).toBe('keep');
    expect(fs.existsSync(path.join(backups, 'before-demo.dump'))).toBe(true);
  });

  it('never prunes backup history when dump creation fails', () => {
    const f = fixture(), backups = path.join(f.root, 'srv/smashpro-backups');
    for (let n = 1; n <= 7; n++) write(path.join(backups, `2026010${n}-010101-123/COMPLETE`), '');
    expect(f.run('smashpro-backup', [], { DUMP_FAIL: '1' }).status).not.toBe(0);
    expect(fs.readdirSync(backups).filter(n => fs.existsSync(path.join(backups, n, 'COMPLETE')))).toHaveLength(7);
  });

  it('rejects a symlink backup root before creating any external snapshot', () => {
    const f = fixture(), outside = path.join(f.root, 'outside');
    write(path.join(outside, 'keep'), 'keep');
    fs.symlinkSync(outside, path.join(f.root, 'srv/smashpro-backups'));
    expect(f.run('smashpro-backup').status).not.toBe(0);
    expect(fs.readdirSync(outside)).toEqual(['keep']);
  });
});
