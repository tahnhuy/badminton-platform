import { sql } from 'drizzle-orm';
import { db } from '../../index';
import { socialInteractionService } from '../../../services/social/SocialInteractionService';
import { COMMENTS, REACTIONS } from '../data/social';
import { EXTRA_COMMENTS } from '../data/horizon';
import type { SeedPlayer } from '../context';
import { uuidFor } from './ids';
import type { Random } from './random';
import { at, stampAt } from './stamp';

export interface EngageOptions {
  /** Inclusive ranges of comments and reactions to add. */
  comments: [number, number];
  reactions: [number, number];
  /** Key that keeps client request ids unique per call site. */
  idPrefix: string;
}

/**
 * Comments and reactions from `pool` on a post, through the real Social service. Every row is
 * dated after the post was published and never later than `latest`; people who signed up after
 * the post (and its author) do not engage with it.
 */
export async function engagePost(random: Random, postId: number, postedAt: Date, author: SeedPlayer, pool: SeedPlayer[], latest: number, options: EngageOptions): Promise<{ comments: number; reactions: number }> {
  const engaged = pool.filter(p => p.id !== author.id && p.joinedAt.getTime() < postedAt.getTime());
  const sentences = [...COMMENTS, ...EXTRA_COMMENTS];
  let comments = 0;
  let reactions = 0;
  for (const [n, commenter] of random.sample(engaged, random.int(...options.comments)).entries()) {
    const when = new Date(Math.min(latest, postedAt.getTime() + random.int(10, 12 * 60) * 60_000));
    if (when.getTime() <= postedAt.getTime()) continue;
    await stampAt(when, () => socialInteractionService.createComment({ id: commenter.id, role: 'PLAYER' }, postId, random.pick(sentences), uuidFor(`${options.idPrefix}-comment-${postId}-${n}`)));
    comments += 1;
  }
  for (const reactor of random.sample(engaged, random.int(...options.reactions))) {
    const when = new Date(Math.min(latest, postedAt.getTime() + random.int(5, 24 * 60) * 60_000));
    if (when.getTime() <= postedAt.getTime()) continue;
    await stampAt(when, () => socialInteractionService.setReaction({ id: reactor.id, role: 'PLAYER' }, postId, random.pick(REACTIONS)));
    // post_reactions has a composite key (no id): date the row explicitly.
    await db.execute(sql`UPDATE post_reactions SET created_at = ${await at('post_reactions', 'created_at', when)}, updated_at = ${await at('post_reactions', 'updated_at', when)}
      WHERE post_id = ${postId} AND user_id = ${reactor.id}`);
    reactions += 1;
  }
  return { comments, reactions };
}
