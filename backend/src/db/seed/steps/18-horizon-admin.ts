import { sql } from 'drizzle-orm';
import { db } from '../../index';
import { reportSubmissionService } from '../../../services/reports/ReportSubmissionService';
import { adminReportService } from '../../../services/admin/AdminReportService';
import { socialPostService } from '../../../services/social/SocialPostService';
import { socialInteractionService } from '../../../services/social/SocialInteractionService';
import { FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY } from '../data/people';
import { uuidFor } from '../lib/ids';
import { at, stampAt } from '../lib/stamp';
import type { SeedContext } from '../context';
import { submitPayoutRequests, type PayoutRequestPlan } from './05-finance';

/**
 * Fresh work for the Admin and the Court Owners in the last days, so their queues and finance
 * pages are not frozen at the state of step 11/05:
 * - a second spam post (hidden by the Admin after two reports) and a rude comment under the
 *   second featured account's post, still open;
 * - more owner payouts and a withdrawal in different statuses.
 */
export async function seedHorizonAdmin(ctx: SeedContext): Promise<void> {
  const { clock } = ctx;
  const featured = ctx.players.get(FEATURED_PLAYER_KEY)!;
  const main = ctx.players.get(MAIN_PLAYER_KEY)!;
  const offender = ctx.players.get('player34')!;
  const viewer = (id: number) => ({ id, role: 'PLAYER' });
  const admin = { id: ctx.adminId, role: 'ADMIN' };

  // 1. A spam post, reported twice; the Admin resolves one report and hides it.
  const postedAt = clock.at(-2, '23:10');
  const spam = await stampAt(postedAt, () => socialPostService.create(viewer(offender.id), {
    type: 'FREE', body: 'Cho thuê sân cầu lông giá siêu rẻ chỉ 30k/giờ!!! Đặt cọc 500k qua Zalo để giữ chỗ, liên hệ ngay kẻo hết.',
    clientRequestId: uuidFor('hz-spam-post'),
  }, []));
  const spamReports: number[] = [];
  for (const [n, reporter] of [featured, main].entries()) {
    const created = await stampAt(new Date(postedAt.getTime() + (n + 1) * 53 * 60_000), () => reportSubmissionService.create(viewer(reporter.id), {
      targetType: 'POST', targetId: spam.post.id, reasonCode: 'SPAM', description: n === 0 ? 'Quảng cáo yêu cầu đặt cọc ngoài hệ thống.' : undefined,
    }));
    spamReports.push(Number(created.data.id));
  }
  const reviewedAt = clock.at(-1, '09:40');
  await stampAt(reviewedAt, async () => {
    await adminReportService.updateStatus(admin, spamReports[0], 'RESOLVED');
    await socialInteractionService.hidePost(ctx.adminId, spam.post.id);
  });
  await db.execute(sql`UPDATE reports SET resolved_at = ${await at('reports', 'resolved_at', reviewedAt)}, updated_at = ${await at('reports', 'updated_at', reviewedAt)} WHERE id = ${spamReports[0]}`);
  await db.execute(sql`UPDATE posts SET hidden_at = ${await at('posts', 'hidden_at', reviewedAt)} WHERE id = ${spam.post.id}`);

  // 2. A rude comment under a post of the second featured account, reported by him (open).
  const [post] = (await db.execute(sql`SELECT id, published_at FROM posts WHERE author_id = ${featured.id} AND type = 'FREE' AND deleted_at IS NULL ORDER BY published_at DESC LIMIT 1`)).rows as Array<{ id: string; published_at: Date }>;
  if (post) {
    const commentedAt = new Date(Math.min(clock.now.getTime() - 4 * 3_600_000, new Date(post.published_at).getTime() + 3 * 3_600_000));
    if (commentedAt.getTime() > new Date(post.published_at).getTime()) {
      const comment = await stampAt(commentedAt, () => socialInteractionService.createComment(viewer(offender.id), Number(post.id),
        'Đánh dở mà cũng khoe, bớt đăng lên cho đỡ ồn đi.', uuidFor('hz-rude-comment')));
      await stampAt(new Date(commentedAt.getTime() + 90 * 60_000), () => reportSubmissionService.create(viewer(featured.id), {
        targetType: 'COMMENT', targetId: comment.comment.id, reasonCode: 'HARASSMENT', description: 'Bình luận xúc phạm.',
      }));
    }
  }
  await db.execute(sql`UPDATE report_evidence e SET captured_at = r.created_at FROM reports r WHERE r.id = e.report_id`);

  // 3. Money: owners and the second featured account ask for payouts / withdrawals.
  const owner = (key: string) => ctx.owners.get(key)!;
  const requests: PayoutRequestPlan[] = [
    { userId: owner('owner1'), type: 'OWNER_PAYOUT', target: 1_500_000, day: -8, final: 'PAID' },
    { userId: owner('owner3'), type: 'OWNER_PAYOUT', target: 1_000_000, day: -1, final: 'PENDING' },
    { userId: owner('owner2'), type: 'OWNER_PAYOUT', target: 2_000_000, day: -3, final: 'PAID' },
    { userId: featured.id, type: 'WITHDRAWAL', target: 300_000, day: -1, final: 'PENDING' },
  ];
  const done = await submitPayoutRequests(ctx, requests, 100);

  const open = await db.execute(sql`SELECT COUNT(*) FILTER (WHERE status = 'OPEN') AS open, COUNT(*) AS total FROM reports`);
  const row = open.rows[0] as { open: string; total: string };
  ctx.log(`Admin/chủ sân bổ sung: báo cáo tổng ${row.total} (${row.open} chờ xử lý), rút tiền thêm ${Object.entries(done).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
