import { sql } from 'drizzle-orm';
import { db } from '../../index';
import { socialPostService } from '../../../services/social/SocialPostService';
import { EXTRA_POSTS, eventPosts, horizonConversations } from '../data/horizon';
import { EMPTY_WALLET_KEY, FEATURED_PLAYER_KEY, MAIN_PLAYER_KEY } from '../data/people';
import { engagePost } from '../lib/engage';
import { pastAt, shortDate } from '../lib/horizon';
import { uuidFor } from '../lib/ids';
import { createRandom, type Random } from '../lib/random';
import { stampAt } from '../lib/stamp';
import type { SeedContext, SeedPlayer } from '../context';
import { seedConversations } from './09-messaging';
import { PLANS } from './16-horizon-tournaments';

/** The feed is filled back this many days, so every day from here to today has at least one post. */
const FEED_DAYS = 44;

/**
 * Social and messaging for the extended demo. Posts, comments, reactions and messages are things
 * that already happened, so they stop at the moment the seed runs; what carries the story to the
 * end of the timeline is their content: announcements and chats about the tournaments, games
 * and bookings scheduled until 31/01/2027.
 *
 * - One feed post on every day of the last six weeks that had none (a few more by the featured
 *   accounts), each with comments and reactions from people who had signed up by then.
 * - Announcement posts of the upcoming tournaments, by organisers and entrants.
 * - Chats of the second featured account, plus two group chats that talk every day.
 */
type PublishFn = (author: SeedPlayer, body: string, background: string | undefined, postedAt: Date, key: string, heavy?: boolean) => Promise<void>;

async function seedEmptyDayPosts(
  ctx: SeedContext,
  random: Random,
  people: SeedPlayer[],
  covered: Set<string>,
  main: SeedPlayer,
  featured: SeedPlayer,
  publish: PublishFn,
): Promise<void> {
  const { clock } = ctx;
  const featuredDays = new Set([-20, -13, -8, -2]);
  const mainDays = new Set([-35, -27, -16, -6]);
  let next = 0;
  for (let day = -FEED_DAYS; day <= 0; day += 1) {
    const postedAt = day === 0
      ? clock.minutesFromNow(-random.int(25, 200))
      : pastAt(clock, day, `${String(random.int(7, 22)).padStart(2, '0')}:${random.pick(['10', '25', '45', '55'])}`);
    const preferred = featuredDays.has(day) ? featured : mainDays.has(day) ? main : undefined;
    if (covered.has(clock.date(day)) && !preferred) continue;
    const author = pickAuthor(random, people, postedAt, preferred);
    if (!author) continue;
    const post = EXTRA_POSTS[next % EXTRA_POSTS.length];
    next += 1;
    await publish(author, post.body, post.background, postedAt, `gap-${day}`);
  }
}

export async function seedHorizonCommunity(ctx: SeedContext): Promise<void> {
  const { clock } = ctx;
  const random = createRandom(20270204);
  const main = ctx.players.get(MAIN_PLAYER_KEY)!;
  const featured = ctx.players.get(FEATURED_PLAYER_KEY)!;
  const blocker = ctx.players.get('player36')!;
  const people = [...ctx.players.values()].filter(p => p.active && p.key !== EMPTY_WALLET_KEY);
  // player36 blocked the main account: keep them away from each other's posts.
  const sees = (viewer: SeedPlayer, author: SeedPlayer) => !((viewer.id === blocker.id && author.id === main.id) || (viewer.id === main.id && author.id === blocker.id));
  const latest = clock.now.getTime() - 5 * 60_000;

  const covered = new Set(((await db.execute(sql`
    SELECT DISTINCT ((published_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)::text AS d FROM posts
    WHERE type = 'FREE' AND deleted_at IS NULL AND hidden_at IS NULL AND published_at IS NOT NULL`)).rows as Array<{ d: string }>).map(r => r.d));

  let posts = 0;
  let comments = 0;
  let reactions = 0;
  const publish: PublishFn = async (author, body, background, postedAt, key, heavy = false) => {
    const created = await stampAt(postedAt, () => socialPostService.create({ id: author.id, role: 'PLAYER' }, {
      type: 'FREE', body, background: background ?? null, clientRequestId: uuidFor(`hz-post-${key}`),
    } as never, []));
    posts += 1;
    const pool = people.filter(p => sees(p, author) && sees(author, p));
    const result = await engagePost(random, created.post.id, postedAt, author, pool, latest, {
      comments: heavy ? [3, 7] : [0, 4], reactions: heavy ? [8, 18] : [3, 12], idPrefix: `hz-${key}`,
    });
    comments += result.comments;
    reactions += result.reactions;
  };

  await seedEmptyDayPosts(ctx, random, people, covered, main, featured, publish);

  // ---------------------------------------------------------------- announcements of what is coming
  const dateOf = (key: string) => {
    const plan = PLANS.find(p => p.key === key)!;
    return plan.start === plan.end ? shortDate(clock, plan.start) : `${shortDate(clock, plan.start)}–${shortDate(clock, plan.end)}`;
  };
  const announcements = eventPosts({ xmas: dateOf('h2'), eve: dateOf('h3'), jan8: dateOf('h4'), friends: dateOf('h5'), jan16: dateOf('h6'), jan28: dateOf('h8') });
  for (const [n, post] of announcements.entries()) {
    const author = ctx.players.get(post.author)!;
    const postedAt = post.daysAgo === 0 ? clock.minutesFromNow(-random.int(30, 150)) : pastAt(clock, -post.daysAgo, post.hhmm);
    if (author.joinedAt.getTime() >= postedAt.getTime()) continue;
    await publish(author, post.body, post.background, postedAt, `event-${n}`, true);
  }

  // ---------------------------------------------------------------- chats
  await seedConversations(ctx, horizonConversations(), 'hz-message');

  ctx.log(`Cộng đồng mở rộng: ${posts} bài viết (đủ mọi ngày trong ${FEED_DAYS} ngày qua, thêm thông báo giải đấu và kèo sắp diễn ra), ${comments} bình luận, ${reactions} cảm xúc; 7 hội thoại mới (2 nhóm chat nhắn mỗi ngày)`);
}

/** A random active player that had signed up an hour before the post (or the preferred one). */
function pickAuthor(random: Random, people: SeedPlayer[], postedAt: Date, preferred?: SeedPlayer): SeedPlayer | undefined {
  if (preferred && preferred.joinedAt.getTime() < postedAt.getTime() - 3_600_000) return preferred;
  const candidates = people.filter(p => p.key !== FEATURED_PLAYER_KEY && p.key !== MAIN_PLAYER_KEY && p.joinedAt.getTime() < postedAt.getTime() - 3_600_000);
  return candidates.length > 0 ? random.pick(candidates) : undefined;
}
