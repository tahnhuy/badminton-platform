/** Manual, selective cleanup. Never imported by startup, migrations, seeds or deployment. */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import type { PoolClient } from 'pg';
import { pool } from '../db';

type Target = { host: string; port: string; database: string };
export interface CleanupManifest {
  version: 1; generatedAt: string; target: Target; cutoff: string;
  eligible: { requestId: number; postId: number; matchIds: number[]; invitationIds: number[]; fingerprint: string }[];
  blocked: { requestId: number; reasons: string[] }[];
}
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ids = (values: unknown[]) => values.map(value => { const id = Number(value); if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Mã dữ liệu vượt giới hạn an toàn'); return id; });

export async function planMatchmakingCleanup(client: PoolClient, target: Target, cutoff: string, onlyIds?: number[]): Promise<CleanupManifest> {
  if (!/(Z|[+-]\d{2}:\d{2})$/.test(cutoff) || !Number.isFinite(Date.parse(cutoff))) throw new Error('Mốc cắt phải là thời điểm có múi giờ hợp lệ');
  const manifest: CleanupManifest = { version: 1, generatedAt: new Date().toISOString(), target, cutoff, eligible: [], blocked: [] };
  const candidates = await client.query(`SELECT r.id, r.post_id FROM matchmaking_requests r JOIN posts p ON p.id=r.post_id
    WHERE r.flow_version=1 AND p.type='MATCH_FINDING' AND r.created_at AT TIME ZONE 'UTC' < $1::timestamptz AND ($2::bigint[] IS NULL OR r.id=ANY($2::bigint[])) ORDER BY r.id`, [cutoff, onlyIds ?? null]);
  for (const r of candidates.rows) {
    const requestId = ids([r.id])[0]; const postId = ids([r.post_id])[0];
    const linked = await client.query('SELECT match_id FROM matchmaking_matches WHERE matchmaking_request_id=$1 ORDER BY match_id', [requestId]);
    const matchIds = ids(linked.rows.map(row => row.match_id));
    const invitations = await client.query('SELECT id FROM matchmaking_invitations WHERE request_id=$1 ORDER BY id', [requestId]);
    const invitationIds = ids(invitations.rows.map(row => row.id));
    const checks = await client.query(`SELECT
      EXISTS (SELECT 1 FROM matchmaking_requests WHERE id=$1 AND booking_id IS NOT NULL) OR EXISTS (SELECT 1 FROM matches WHERE id=ANY($3::bigint[]) AND booking_id IS NOT NULL) AS booking,
      EXISTS (SELECT 1 FROM tournament_matches WHERE match_id=ANY($3::bigint[])) AS tournament,
      EXISTS (SELECT 1 FROM player_ratings WHERE match_id=ANY($3::bigint[])) AS rating,
      EXISTS (SELECT 1 FROM match_games WHERE match_id=ANY($3::bigint[])) AS score,
      EXISTS (SELECT 1 FROM matchmaking_request_conversations WHERE request_id=$1) AS chat,
      EXISTS (SELECT 1 FROM matchmaking_bills WHERE request_id=$1) OR EXISTS (SELECT 1 FROM matchmaking_booking_links WHERE request_id=$1) AS modern_history,
      EXISTS (SELECT 1 FROM match_booking_cancellation_jobs WHERE request_id=$1 OR match_id=ANY($3::bigint[])) AS job,
      EXISTS (SELECT 1 FROM matchmaking_matches WHERE match_id=ANY($3::bigint[]) AND matchmaking_request_id<>$1) AS other_session,
      EXISTS (SELECT 1 FROM post_images WHERE post_id=$2) AS media,
      EXISTS (SELECT 1 FROM post_videos WHERE post_id=$2) AS video,
      EXISTS (SELECT 1 FROM comment_reactions cr JOIN post_comments c ON c.id=cr.comment_id WHERE c.post_id=$2) AS comment_reaction,
      EXISTS (SELECT 1 FROM reports WHERE reported_post_id=$2 OR reported_comment_id IN (SELECT id FROM post_comments WHERE post_id=$2)) AS report,
      EXISTS (SELECT 1 FROM wallet_ledger_entries WHERE (reference_type IN ('MATCHMAKING_FEE','MATCHMAKING_REQUEST','MATCHMAKING') AND reference_id=$1)
        OR (reference_type='MATCH' AND reference_id=ANY($3::bigint[]))) AS money`, [requestId, postId, matchIds]);
    const labels: Record<string, string> = { booking: 'Có lịch đặt sân hoặc tiền sân', tournament: 'Có trận thuộc giải đấu', rating: 'Có lịch sử đánh giá', score: 'Có kết quả thi đấu', chat: 'Có nhóm trò chuyện liên kết', modern_history: 'Có bảng phí hoặc lịch sử sân mới', job: 'Có công việc hủy/hoàn liên quan', other_session: 'Trận được tham chiếu từ buổi khác', media: 'Có ảnh cần xét riêng để giữ tệp dùng chung', video: 'Có video hoặc liên kết video lịch sử cần giữ', comment_reaction: 'Có cảm xúc bình luận cần giữ', report: 'Có lịch sử báo cáo', money: 'Có lịch sử ví' };
    const reasons = Object.entries(checks.rows[0]).filter(([, blocked]) => blocked).map(([key]) => labels[key]);
    if (reasons.length) { manifest.blocked.push({ requestId, reasons }); continue; }
    // Hash complete rows, including allowed child rows. A new application, edit or
    // comment since preview invalidates approval instead of silently expanding it.
    const data = await client.query(`SELECT
      (SELECT to_jsonb(r) FROM matchmaking_requests r WHERE id=$1) AS request,
      (SELECT to_jsonb(p) FROM posts p WHERE id=$2) AS post,
      (SELECT jsonb_agg(to_jsonb(i) ORDER BY i.id) FROM matchmaking_invitations i WHERE request_id=$1) AS invitations,
      (SELECT jsonb_agg(to_jsonb(l) ORDER BY l.id) FROM matchmaking_matches l WHERE matchmaking_request_id=$1) AS links,
      (SELECT jsonb_agg(to_jsonb(m) ORDER BY m.id) FROM matches m WHERE id=ANY($3::bigint[])) AS matches,
      (SELECT jsonb_agg(to_jsonb(mp) ORDER BY mp.match_id,mp.player_id) FROM match_players mp WHERE match_id=ANY($3::bigint[])) AS players,
      (SELECT jsonb_agg(to_jsonb(c) ORDER BY c.id) FROM post_comments c WHERE post_id=$2) AS comments,
      (SELECT jsonb_agg(to_jsonb(pr) ORDER BY pr.user_id) FROM post_reactions pr WHERE post_id=$2) AS reactions`, [requestId, postId, matchIds]);
    manifest.eligible.push({ requestId, postId, matchIds, invitationIds, fingerprint: digest(data.rows[0]) });
  }
  return manifest;
}

export async function applyMatchmakingCleanup(client: PoolClient, approved: CleanupManifest, target: Target) {
  if (approved.version !== 1 || digest(approved.target) !== digest(target)) throw new Error('Bản xem trước không thuộc cơ sở dữ liệu đích');
  const selected = approved.eligible.map(row => row.requestId); if (!selected.length) return 0;
  // Maintenance command only: bound transaction, all known mutation tables locked
  // so new dependencies cannot appear between verification and deletion.
  await client.query('LOCK TABLE matchmaking_requests, matchmaking_invitations, matchmaking_matches, matches, match_players, posts, post_comments, post_reactions, post_videos, comment_reactions IN SHARE ROW EXCLUSIVE MODE');
  const current = await planMatchmakingCleanup(client, target, approved.cutoff, selected);
  if (!current.eligible.length && !current.blocked.length) {
    const remaining = await client.query('SELECT id FROM matchmaking_requests WHERE id=ANY($1::bigint[])', [selected]);
    if (!remaining.rowCount) return 0;
  }
  if (current.blocked.length || digest(current.eligible) !== digest(approved.eligible)) throw new Error('Dữ liệu hoặc phụ thuộc đã đổi từ lúc xem trước. Dừng và lập bản xem trước mới.');
  const postIds = current.eligible.map(row => row.postId); const matchIds = current.eligible.flatMap(row => row.matchIds);
  await client.query('DELETE FROM post_reactions WHERE post_id=ANY($1::bigint[])', [postIds]);
  await client.query('DELETE FROM post_comments WHERE post_id=ANY($1::bigint[])', [postIds]);
  await client.query('DELETE FROM matchmaking_invitations WHERE request_id=ANY($1::bigint[])', [selected]);
  await client.query('DELETE FROM match_players WHERE match_id=ANY($1::bigint[])', [matchIds]);
  await client.query('DELETE FROM matchmaking_matches WHERE matchmaking_request_id=ANY($1::bigint[])', [selected]);
  await client.query('DELETE FROM matchmaking_requests WHERE id=ANY($1::bigint[])', [selected]);
  await client.query('DELETE FROM matches WHERE id=ANY($1::bigint[])', [matchIds]);
  await client.query("DELETE FROM posts WHERE id=ANY($1::bigint[]) AND type='MATCH_FINDING'", [postIds]);
  return selected.length;
}

async function main() {
  const args = process.argv.slice(2); const get = (key: string) => { const index = args.indexOf(key); return index >= 0 ? args[index + 1] : undefined; };
  const url = new URL(process.env.DATABASE_URL || process.env.DIRECT_URL || '');
  const target = { host: url.hostname, port: url.port || '5432', database: decodeURIComponent(url.pathname.slice(1)) };
  const apply = get('--apply'); const client = await pool.connect();
  try {
    if (apply) {
      if (get('--confirm-database') !== target.database) throw new Error('Cần xác nhận chính xác tên cơ sở dữ liệu đích');
      const backup = get('--backup-file'); if (!backup || statSync(backup).size === 0) throw new Error('Cần đường dẫn bản sao lưu đã kiểm tra trước khi thực hiện');
      const manifest = JSON.parse(readFileSync(apply, 'utf8')) as CleanupManifest;
      await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
      const count = await applyMatchmakingCleanup(client, manifest, target); await client.query('COMMIT');
      console.log(`Đã dọn ${count} kèo trong tập được duyệt. Giữ nguyên tài khoản, sân, Cộng đồng, giải đấu, tài chính, trò chuyện và tệp.`);
    } else {
      const cutoff = get('--before'); const out = get('--out'); if (!cutoff || !out) throw new Error('Xem trước: npm run matchmaking:cleanup -- --before <thời điểm ISO có múi giờ> --out <tệp ngoài Git>');
      await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const manifest = await planMatchmakingCleanup(client, target, cutoff); await client.query('COMMIT');
      writeFileSync(out, `${JSON.stringify(manifest, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
      console.log(JSON.stringify({ target, eligible: manifest.eligible.length, blocked: manifest.blocked.length, previewFile: out }));
    }
  } catch (e) { await client.query('ROLLBACK'); throw e; }
  finally { client.release(); }
}
if (require.main === module) main().catch(e => { console.error(e instanceof Error ? e.message : 'Không thể dọn dữ liệu'); process.exitCode = 1; }).finally(() => pool.end());
