import { sql } from 'drizzle-orm';
import { db } from '../../index';
import { messagingService } from '../../../services/messaging/MessagingService';
import { CONVERSATIONS, type ConversationScript } from '../data/messages';
import { MAIN_PLAYER_KEY } from '../data/people';
import { at, stampAt } from '../lib/stamp';
import { uuidFor } from '../lib/ids';
import type { SeedContext } from '../context';

/** Direct and group chats through the real Messaging service, with replies, reactions and unread lines. */
export async function seedMessaging(ctx: SeedContext): Promise<void> {
  await seedConversations(ctx, CONVERSATIONS);
}

async function seedConversationLines(
  ctx: SeedContext,
  conversationId: number,
  script: ConversationScript,
  index: number,
  startedAt: Date,
  latest: number,
  idPrefix: string,
): Promise<number> {
  let count = 0;
  for (const [n, line] of script.lines.entries()) {
    const sentAt = new Date(startedAt.getTime() + line.min * 60_000);
    if (sentAt.getTime() > latest) continue;
    const sender = ctx.players.get(line.from)!.id;
    const sent = await stampAt(sentAt, () => messagingService.sendMessage(sender, conversationId, {
      text: line.text, parentId: null, clientMessageId: uuidFor(`${idPrefix}-${index}-${n}`), images: [], files: [],
    }));
    count += 1;
    if (line.react) {
      const reactedAt = new Date(Math.min(latest, sentAt.getTime() + 3 * 60_000));
      await messagingService.setMessageReaction(ctx.players.get(line.react.by)!.id, sent.message.id, line.react.type);
      await db.execute(sql`UPDATE message_reactions SET created_at = ${await at('message_reactions', 'created_at', reactedAt)}, updated_at = ${await at('message_reactions', 'updated_at', reactedAt)}
        WHERE message_id = ${sent.message.id}`);
    }
  }
  return count;
}

async function alignConversationHistory(
  ctx: SeedContext,
  conversationId: number,
  script: ConversationScript,
  mainId: number,
  startedAt: Date,
): Promise<void> {
  const unread = new Map<number, number>();
  if (script.unreadForMain) unread.set(mainId, script.unreadForMain);
  for (const [key, n] of Object.entries(script.unreadFor ?? {})) unread.set(ctx.players.get(key)!.id, n);
  const unreadCase = unread.size > 0
    ? sql`CASE cm.user_id ${sql.join([...unread].map(([id, n]) => sql`WHEN ${id} THEN ${n}`), sql` `)} ELSE 0 END`
    : sql`0`;

  await db.execute(sql`
    UPDATE conversations c SET created_at = ${await at('conversations', 'created_at', startedAt)},
      last_message_at = (SELECT MAX(created_at) FROM messages m WHERE m.conversation_id = c.id)
    WHERE c.id = ${conversationId}`);
  await db.execute(sql`
    UPDATE conversation_members cm SET
      joined_at = ${await at('conversation_members', 'joined_at', startedAt)},
      first_sent_at = (SELECT MIN(created_at) FROM messages m WHERE m.conversation_id = cm.conversation_id AND m.sender_id = cm.user_id),
      updated_at = COALESCE((SELECT MAX(created_at) FROM messages m WHERE m.conversation_id = cm.conversation_id), ${await at('conversation_members', 'updated_at', startedAt)}),
      last_read_seq = GREATEST(0, (SELECT last_seq FROM conversations c WHERE c.id = cm.conversation_id)
        - ${unreadCase})
    WHERE cm.conversation_id = ${conversationId}`);
}

/** Plays `scripts` through the Messaging service; `unreadForMain` leaves the demo account's inbox badge. */
export async function seedConversations(ctx: SeedContext, scripts: ConversationScript[], idPrefix = 'message'): Promise<void> {
  const latest = ctx.clock.now.getTime() - 2 * 60_000;
  const main = ctx.players.get(MAIN_PLAYER_KEY)!;
  let messages = 0;
  for (const [index, script] of scripts.entries()) {
    const ids = script.members.map(key => ctx.players.get(key));
    if (ids.some(p => !p || !p.active)) throw new Error(`Conversation ${index}: unknown or inactive member`);
    const [creator, ...others] = ids.map(p => p!.id);
    const startedAt = ctx.clock.at(-script.startedDaysAgo, script.startHour);

    const conversationId = await stampAt(startedAt, async () => script.kind === 'DIRECT'
      ? (await messagingService.openOrCreateDirectConversation(creator, others[0])).conversation.id
      : (await messagingService.createGroupConversation(creator, script.title!, others)).id);

    messages += await seedConversationLines(ctx, conversationId, script, index, startedAt, latest, idPrefix);
    await alignConversationHistory(ctx, conversationId, script, main.id, startedAt);
  }
  const unreadRows = await db.execute(sql`
    SELECT COUNT(*) AS n FROM conversation_members cm JOIN messages m ON m.conversation_id = cm.conversation_id
    WHERE cm.user_id = ${main.id} AND m.seq > cm.last_read_seq AND m.sender_id <> ${main.id}`);
  ctx.log(`Tin nhắn: ${scripts.length} hội thoại, ${messages} tin; tài khoản demo chính có ${(unreadRows.rows[0] as { n: string }).n} tin chưa đọc`);
}
