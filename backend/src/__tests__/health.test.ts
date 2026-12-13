import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { createHealthRouter, resolveAppVersion } from '../routes/health/healthRoutes';

describe('Health Check API', () => {
  it('GET /health returns 200 and success status (liveness)', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      message: 'Badminton Platform API is running',
    });
  });

  it('Request with foreign Origin receives no Access-Control-Allow-Origin header (no open cors)', async () => {
    const res = await request(app)
      .get('/health')
      .set('Origin', 'https://malicious-external-site.com');

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('GET /health/ready returns 200 with live PostgreSQL latency, version, and no-store cache header', async () => {
    const res = await request(app).get('/health/ready');

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.status).toBe('ready');
    expect(typeof res.body.version).toBe('string');
    expect(res.body.version.length).toBeGreaterThan(0);
    expect(typeof res.body.uptimeSeconds).toBe('number');
    expect(res.body.checks).toEqual({
      database: {
        status: 'up',
        latencyMs: expect.any(Number),
      },
    });
    expect(Number.isNaN(Date.parse(res.body.timestamp))).toBe(false);
  });

  it('GET /health/ready returns 503 degraded without leaking sensitive error details when DB fails', async () => {
    const isolatedApp = express();
    isolatedApp.use(
      '/health',
      createHealthRouter({
        probeDatabase: async () => {
          throw new Error('FATAL: password authentication failed for postgres://secret_user:secret_pw@127.0.0.1:5433/smashpro');
        },
        getVersion: () => 'v1.2.0-test',
      }),
    );

    const res = await request(isolatedApp).get('/health/ready');

    expect(res.status).toBe(503);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body).toEqual({
      status: 'degraded',
      version: 'v1.2.0-test',
      uptimeSeconds: expect.any(Number),
      checks: {
        database: {
          status: 'down',
        },
      },
      timestamp: expect.any(String),
    });
    expect(JSON.stringify(res.body)).not.toContain('secret_pw');
    expect(JSON.stringify(res.body)).not.toContain('FATAL');
  });

  it('GET /health/ready returns 503 degraded when DB hangs past timeout', async () => {
    const isolatedApp = express();
    isolatedApp.use(
      '/health',
      createHealthRouter({
        probeDatabase: () => new Promise(() => {}),
        timeoutMs: 40,
        getVersion: () => 'v1.2.0-timeout',
      }),
    );

    const res = await request(isolatedApp).get('/health/ready');

    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.checks.database.status).toBe('down');
  });

  it('resolveAppVersion prefers APP_VERSION, then REVISION file, then dev fallback', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'health-rev-'));
    const revFile = path.join(tmpDir, 'REVISION');
    try {
      fs.writeFileSync(revFile, '29fdc07abcdef1234567890\n');
      expect(resolveAppVersion('v1.3.0', [revFile])).toBe('v1.3.0');
      expect(resolveAppVersion('', [revFile])).toBe('29fdc07abcdef1234567890');
      expect(resolveAppVersion(undefined, [path.join(tmpDir, 'MISSING')])).toBe('dev');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
