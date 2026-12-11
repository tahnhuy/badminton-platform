import { startWalletRequestExpiryWorker } from './jobs/wallet-request-expiry.job';
import { startAvatarCleanup } from './jobs/avatar-cleanup.job';
import { env } from './shared/config/env';
import { app } from './app';
import { logger } from './shared/logging/logger';
import { startBookingStateWorker } from './jobs/booking-state.job';
import { startMatchmakingScheduler } from './jobs/matchmakingScheduler';
import { startMatchmakingFeeWorker } from './jobs/matchmaking-fees.job';
import { startPrivateMediaCleanup } from './jobs/private-media-cleanup.job';
import { startRefundWorker } from './jobs/refund.job';
import { startOwnerEarningWorker } from './jobs/owner-earning.job';
import { startTournamentWorker } from './jobs/tournament.job';
import { startEmailOutboxWorker } from './jobs/email-outbox.job';
import { startAuthCleanupWorker } from './jobs/auth-cleanup.job';
import { messagingWsHub } from './services/messaging/MessagingWsHub';

const port = env.PORT;

const server = app.listen(port, () => {
  logger.info(`Server is running on port ${port}`, {
    port,
    nodeEnv: env.NODE_ENV,
  });
  startAvatarCleanup();
  startBookingStateWorker();
  startMatchmakingScheduler();
  startMatchmakingFeeWorker();
  startPrivateMediaCleanup();
  startRefundWorker();
  startWalletRequestExpiryWorker();
  if (env.OWNER_EARNING_JOB_ENABLED) startOwnerEarningWorker();
  startTournamentWorker();
  startEmailOutboxWorker();
  startAuthCleanupWorker();
  messagingWsHub.attach(server);
});
