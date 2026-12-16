import dotenv from 'dotenv';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// Additive, repeatable local fixture. Never resets accounts, ratings or database state.
dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });
const email = process.argv[2];
if (!email) throw new Error('Usage: node scripts/seed-rating-demo.mjs <existing-player-email>');
const url = new URL(process.env.DATABASE_URL);
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.pathname !== '/badminton_db') {
  throw new Error('This fixture only supports the local badminton_db database');
}
const client = new pg.Client({ connectionString: url.toString() });
await client.connect();
try {
  await client.query('BEGIN');
  await client.query("SELECT pg_advisory_xact_lock(hashtext('seed-rating-demo:' || $1))", [email.toLowerCase()]);
  const { rows: [actor] } = await client.query("SELECT u.id, p.skill_level_id FROM users u JOIN player_profiles p ON p.user_id=u.id WHERE lower(u.email)=lower($1) AND u.role='PLAYER' AND u.status='ACTIVE' AND u.deleted_at IS NULL", [email]);
  if (!actor) throw new Error('An existing active Player with a profile is required');
  const players = [actor.id];
  for (const [index, name] of ['Minh Anh', 'Quốc Bảo', 'Gia Linh'].entries()) {
    const demoEmail = `rating-demo-${actor.id}-${index + 1}@example.invalid`;
    const hash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
    const { rows: [user] } = await client.query("INSERT INTO users (email,password_hash,role,status) VALUES ($1,$2,'PLAYER','ACTIVE') ON CONFLICT (email) DO UPDATE SET email=EXCLUDED.email RETURNING id", [demoEmail, hash]);
    await client.query('INSERT INTO player_profiles (user_id,full_name,skill_level_id) VALUES ($1,$2,$3) ON CONFLICT (user_id) DO NOTHING', [user.id, `[Demo đánh giá] ${name}`, actor.skill_level_id]);
    players.push(user.id);
  }
  const links = [];
  for (const version of [1, 2]) {
    const digest = createHash('sha256').update(`rating-demo:${actor.id}:v${version}`).digest('hex');
    const key = `${digest.slice(0,8)}-${digest.slice(8,12)}-4${digest.slice(13,16)}-a${digest.slice(17,20)}-${digest.slice(20,32)}`;
    const existing = await client.query('SELECT mm.match_id, r.id AS request_id FROM posts p JOIN matchmaking_requests r ON r.post_id=p.id JOIN matchmaking_matches mm ON mm.matchmaking_request_id=r.id WHERE p.author_id=$1 AND p.client_request_id=$2', [actor.id, key]);
    if (existing.rowCount) { links.push({ version, ...existing.rows[0], reused: true }); continue; }
    const start = new Date(Date.now() - (version === 1 ? 48 : 24) * 3600000).toISOString();
    const end = new Date(Date.parse(start) + 2 * 3600000).toISOString();
    const title = `[Demo đánh giá] Buổi giao lưu ${version === 2 ? 'kèo mới' : 'đấu đôi'} đã hoàn tất`;
    const { rows: [post] } = await client.query("INSERT INTO posts (author_id,type,title,body,published_at,client_request_id,creation_hash) VALUES ($1,'MATCH_FINDING',$2,$3,$4,$5,$6) RETURNING id", [actor.id, title, 'Dữ liệu mẫu để thử đánh giá kỹ năng và thái độ sau buổi chơi.', start, key, digest]);
    const { rows: [province] } = await client.query('SELECT code FROM administrative_provinces ORDER BY code LIMIT 1');
    if (version === 2 && !province) throw new Error('Local province catalog must be initialized');
    const { rows: [request] } = await client.query(`INSERT INTO matchmaking_requests
      (player_id,flow_version,post_id,match_type,min_skill_level_id,max_skill_level_id,status,start_at,duration_minutes,capacity,min_players,companion_count,recruitment_count,recruitment_open,fee_model,collection_method,base_fee,venue_source,province_code,closure_revision,preferred_date,preferred_start_time,preferred_end_time,match_duration_minutes)
      VALUES ($1,$2,$3,$4,$5,$5,'MATCHED',$6,120,$7,$7,0,$8,$9,$10,$11,$12,$13,$14,$15,($6::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,($6::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::time,($16::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh')::time,120) RETURNING id`,
      [actor.id, version, post.id, version === 2 ? 'GROUP' : 'DOUBLES', actor.skill_level_id, start, version === 1 ? 4 : null, version === 2 ? 3 : null, version === 2 ? false : null, version === 2 ? 'FIXED' : null, version === 2 ? 'DIRECT' : null, version === 2 ? 0 : null, version === 2 ? 'NONE' : null, version === 2 ? province.code : null, version === 2 ? 1 : 0, end]);
    const { rows: [match] } = await client.query("INSERT INTO matches (match_type,status,scheduled_at,started_at,completed_at) VALUES ($1,'COMPLETED',$2,$2,$3) RETURNING id", [version === 2 ? 'GROUP' : 'DOUBLES', start, end]);
    for (const [index, playerId] of players.entries()) {
      await client.query("INSERT INTO match_players (match_id,player_id,team_no,status,joined_at) VALUES ($1,$2,$3,'ACTIVE',$4)", [match.id, playerId, index < 2 ? 1 : 2, start]);
      if (index > 0) await client.query("INSERT INTO matchmaking_invitations (request_id,created_by,player_id,kind,status,expires_at,responded_at,closed_revision) VALUES ($1,$2,$3,'INVITE','ACCEPTED',$4,$4,$5)", [request.id, actor.id, playerId, start, version === 2 ? 1 : null]);
    }
    await client.query("INSERT INTO matchmaking_matches (matchmaking_request_id,match_id,status,matched_at) VALUES ($1,$2,'MATCHED',$3)", [request.id, match.id, start]);
    links.push({ version, match_id: match.id, request_id: request.id, reused: false });
  }
  await client.query('COMMIT');
  console.log(JSON.stringify({ playerId: actor.id, matches: links }, null, 2));
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally { await client.end(); }
