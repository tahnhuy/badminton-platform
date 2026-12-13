import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { Router, Request, Response } from 'express';
import { pool } from '../../db';
import { logger } from '../../shared/logging/logger';

const DEFAULT_DB_TIMEOUT_MS = 2000;

export function resolveAppVersion(
  envVersion: string | undefined = process.env.APP_VERSION,
  candidatePaths: string[] = [
    path.resolve(__dirname, '../../../../REVISION'),
    path.resolve(__dirname, '../../../REVISION'),
  ],
): string {
  const trimmedEnv = envVersion?.trim();
  if (trimmedEnv) return trimmedEnv;

  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const line = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)[0]?.trim();
        if (line) return line;
      }
    } catch {
      // Ignore unreadable optional revision file and fall back safely.
    }
  }
  return 'dev';
}

const cachedVersion = resolveAppVersion();

export interface HealthRouterDeps {
  probeDatabase?: () => Promise<unknown>;
  timeoutMs?: number;
  getVersion?: () => string;
}

async function runWithTimeout<T>(operation: () => Promise<T>, timeoutMs: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Database health check timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([operation(), timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function createHealthRouter(deps: HealthRouterDeps = {}): Router {
  const router = Router();
  const probeDatabase = deps.probeDatabase ?? (() => pool.query('SELECT 1'));
  const timeoutMs = deps.timeoutMs ?? DEFAULT_DB_TIMEOUT_MS;
  const getVersion = deps.getVersion ?? (() => cachedVersion);

  // Shallow liveness probe: confirms the HTTP server process is responsive.
  router.get('/', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', message: 'Badminton Platform API is running' });
  });

  // Deep readiness probe: confirms active PostgreSQL pool connectivity + exposes release version.
  router.get('/ready', async (_req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    const startedAt = performance.now();
    const timestamp = new Date().toISOString();
    const uptimeSeconds = Math.floor(process.uptime());
    const version = getVersion();

    try {
      await runWithTimeout(probeDatabase, timeoutMs);
      const latencyMs = Math.max(0, Math.round(performance.now() - startedAt));

      res.status(200).json({
        status: 'ready',
        version,
        uptimeSeconds,
        checks: {
          database: {
            status: 'up',
            latencyMs,
          },
        },
        timestamp,
      });
    } catch (err) {
      logger.error('Readiness database check failed', {
        error: err instanceof Error ? err.message : 'Unknown database error',
      });

      res.status(503).json({
        status: 'degraded',
        version,
        uptimeSeconds,
        checks: {
          database: {
            status: 'down',
          },
        },
        timestamp,
      });
    }
  });

  return router;
}

export default createHealthRouter();
