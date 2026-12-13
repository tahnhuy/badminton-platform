import { recruitmentFeeService } from '../services/matchmaking/RecruitmentFeeService';
import { logger } from '../shared/logging/logger';

let timer: NodeJS.Timeout | null = null;
let running = false;
export function startMatchmakingFeeWorker() {
  if (timer) return;
  timer = setInterval(async () => {
    if (running) return;
    running = true;
    try { await recruitmentFeeService.processPending(50); }
    catch (error) { logger.error('Matchmaking fee worker failed', { error }); }
    finally { running = false; }
  }, 5000);
  timer.unref?.();
}
export function stopMatchmakingFeeWorker() { if (timer) clearInterval(timer); timer = null; }
