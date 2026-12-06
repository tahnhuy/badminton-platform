import { walletTopUpService } from '../../../services/payments/WalletTopUpService';
import { walletPayoutService } from '../../../services/payments/WalletPayoutService';
import { FEATURED_PLAYER } from '../data/people';
import { stampAt } from '../lib/stamp';
import type { SeedContext } from '../context';
import { createPlayerAccount } from './01-accounts';

/**
 * The second featured player (ng.nhathuy1025@gmail.com): account, opening wallet top-up and a
 * bank account. His own bookings, games, tournaments and posts come from the later steps.
 * Created after the community on purpose: he is not part of any random pool in steps 01–12.
 */
export async function seedFeaturedPlayer(ctx: SeedContext): Promise<void> {
  const player = await createPlayerAccount(ctx, FEATURED_PLAYER);

  await stampAt(new Date(player.joinedAt.getTime() + 11 * 3_600_000), async () => {
    const topUp = await walletTopUpService.createTopUp({ userId: player.id, amount: FEATURED_PLAYER.topUp, provider: 'MOCK', idempotencyKey: `seed-topup-${FEATURED_PLAYER.key}` });
    await walletTopUpService.mockConfirm(topUp.topUpId, player.id);
  });
  await stampAt(ctx.clock.at(-14, '21:00'), () => walletPayoutService.createBankAccount(player.id, {
    bankCode: 'VCB', accountNumber: '0071009876543', accountName: 'NGUYEN NHAT HUY', isDefault: true,
  }));
  ctx.log(`Người chơi thứ hai: ${FEATURED_PLAYER.email} (ví ${FEATURED_PLAYER.topUp.toLocaleString('vi-VN')} đ, 1 tài khoản ngân hàng)`);
}
