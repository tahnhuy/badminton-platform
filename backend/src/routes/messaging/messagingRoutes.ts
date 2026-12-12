import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { parseContentMedia } from '../../middleware/content-media-upload.middleware';
import { privateMediaService } from '../../services/media/PrivateMediaService';
import { messagingService } from '../../services/messaging/MessagingService';
import { messagingController } from '../../controllers/messaging/MessagingController';
import {
  playerSearchQuerySchema,
  conversationListQuerySchema,
  conversationIdParamSchema,
  createDirectConversationBodySchema,
  createGroupConversationBodySchema,
  addGroupMembersBodySchema,
  updateGroupConversationBodySchema,
  removeGroupMemberParamSchema,
  editMessageBodySchema,
  blockPlayerBodySchema,
  blockPlayerParamSchema,
  messagesHistoryQuerySchema,
  messagesSyncQuerySchema,
  markReadBodySchema,
  messageIdParamSchema,
  mediaIdParamSchema,
  messageReactionBodySchema,
} from '../../validation/messaging';

const router = Router();
const playerGuard = [authenticate, requireRole('PLAYER')] as const;

// Player search for starting 1-1 or group conversations
router.get(
  '/players/search',
  ...playerGuard,
  validate({ query: playerSearchQuerySchema }),
  (req, res, next) => messagingController.searchPlayers(req, res, next)
);

// Conversation management
router.get(
  '/conversations',
  ...playerGuard,
  validate({ query: conversationListQuerySchema }),
  (req, res, next) => messagingController.listConversations(req, res, next)
);
router.get('/conversations/unread-summary', ...playerGuard, (req, res, next) =>
  messagingController.getUnreadSummary(req, res, next)
);
router.post(
  '/conversations/direct',
  ...playerGuard,
  validate({ body: createDirectConversationBodySchema }),
  (req, res, next) => messagingController.openOrCreateDirectConversation(req, res, next)
);
router.post(
  '/conversations/group',
  ...playerGuard,
  validate({ body: createGroupConversationBodySchema }),
  (req, res, next) => messagingController.createGroupConversation(req, res, next)
);
router.get(
  '/conversations/:id',
  ...playerGuard,
  validate({ params: conversationIdParamSchema }),
  (req, res, next) => messagingController.getConversationDetail(req, res, next)
);
router.patch(
  '/conversations/:id',
  ...playerGuard,
  validate({ params: conversationIdParamSchema, body: updateGroupConversationBodySchema }),
  (req, res, next) => messagingController.updateGroupConversation(req, res, next)
);
router.post(
  '/conversations/:id/members',
  ...playerGuard,
  validate({ params: conversationIdParamSchema, body: addGroupMembersBodySchema }),
  (req, res, next) => messagingController.addGroupMembers(req, res, next)
);
router.delete(
  '/conversations/:id/members/:userId',
  ...playerGuard,
  validate({ params: removeGroupMemberParamSchema }),
  (req, res, next) => messagingController.removeGroupMember(req, res, next)
);
router.post(
  '/conversations/:id/leave',
  ...playerGuard,
  validate({ params: conversationIdParamSchema }),
  (req, res, next) => messagingController.leaveGroupConversation(req, res, next)
);
router.post(
  '/conversations/:id/dissolve',
  ...playerGuard,
  validate({ params: conversationIdParamSchema }),
  (req, res, next) => messagingController.dissolveGroupConversation(req, res, next)
);
router.post(
  '/conversations/:id/typing',
  ...playerGuard,
  validate({ params: conversationIdParamSchema }),
  (req, res, next) => messagingController.recordTyping(req, res, next)
);
router.get(
  '/conversations/:id/messages',
  ...playerGuard,
  validate({ params: conversationIdParamSchema, query: messagesHistoryQuerySchema }),
  (req, res, next) => messagingController.listMessagesHistory(req, res, next)
);
router.get(
  '/conversations/:id/sync',
  ...playerGuard,
  validate({ params: conversationIdParamSchema, query: messagesSyncQuerySchema }),
  (req, res, next) => messagingController.syncConversation(req, res, next)
);
router.post(
  '/conversations/:id/messages',
  ...playerGuard,
  validate({ params: conversationIdParamSchema }),
  parseContentMedia('messaging'),
  (req, res, next) => messagingController.sendMessage(req, res, next)
);
router.post(
  '/conversations/:id/read',
  ...playerGuard,
  validate({ params: conversationIdParamSchema, body: markReadBodySchema }),
  (req, res, next) => messagingController.markConversationRead(req, res, next)
);

// Message actions and reactions
router.put(
  '/messages/:id',
  ...playerGuard,
  validate({ params: messageIdParamSchema, body: editMessageBodySchema }),
  (req, res, next) => messagingController.editMessage(req, res, next)
);
router.delete(
  '/messages/:id',
  ...playerGuard,
  validate({ params: messageIdParamSchema }),
  (req, res, next) => messagingController.recallMessage(req, res, next)
);
router.post(
  '/messages/:id/hide',
  ...playerGuard,
  validate({ params: messageIdParamSchema }),
  (req, res, next) => messagingController.hideMessageForMe(req, res, next)
);
router.put(
  '/messages/:id/reaction',
  ...playerGuard,
  validate({ params: messageIdParamSchema, body: messageReactionBodySchema }),
  (req, res, next) => messagingController.setMessageReaction(req, res, next)
);
router.delete(
  '/messages/:id/reaction',
  ...playerGuard,
  validate({ params: messageIdParamSchema }),
  (req, res, next) => messagingController.removeMessageReaction(req, res, next)
);

privateMediaService.registerResolver('message-video', (media, viewer) => media.kind === 'VIDEO' ? messagingService.canReadVideo(media.id, viewer.id, viewer.role) : Promise.resolve(false));

// Private media download (delegates to mediaRoutes via next() when mediaId is not a message attachment)
router.get(
  '/media/:id',
  authenticate,
  (req, res, next) => req.params.id === 'video-settings' ? next('route') : validate({ params: mediaIdParamSchema })(req, res, next),
  (req, res, next) => messagingController.downloadMedia(req, res, next)
);

// Presence heartbeat
router.post('/presence/heartbeat', ...playerGuard, (req, res, next) =>
  messagingController.recordHeartbeat(req, res, next)
);

// Player block management
router.get('/blocks', ...playerGuard, (req, res, next) =>
  messagingController.listBlocks(req, res, next)
);
router.post(
  '/blocks',
  ...playerGuard,
  validate({ body: blockPlayerBodySchema }),
  (req, res, next) => messagingController.blockPlayer(req, res, next)
);
router.delete(
  '/blocks/:playerId',
  ...playerGuard,
  validate({ params: blockPlayerParamSchema }),
  (req, res, next) => messagingController.unblockPlayer(req, res, next)
);

export default router;
