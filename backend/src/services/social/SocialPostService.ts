import { AppError } from '../../errors/AppError';
import { videoConfig } from '../../shared/config/video-config';
import type { PreparedVideo } from '../../contracts/PrivateMediaService';
import { db } from '../../db';
import { posts } from '../../db/schema/social';
import { TransactionRetryError, ValidationError } from '../../errors/AppError';
import { logger } from '../../shared/logging/logger';
import { socialConfig } from '../../shared/config/social-config';
import { privateMediaService } from '../media/PrivateMediaService';
import { recruitmentPort } from '../matchmaking/RecruitmentService';
import { socialRepository, PostRow } from '../../repositories/social/SocialRepository';
import { postVisibility, SocialViewer } from './post-visibility';
import { blockedCounterpartIds } from '../matchmaking/block-port.registry';
import {
  POST_BODY_MAX, POST_TITLE_MAX, assertSocialEnabled, canonicalHash, charLength, clientIdConflict,
  contentEmpty, contentTooLong, forbidden, imageLimit, notEditable, postNotFound, rateLimited, sha256Hex, trimOrNull,
} from './social-common';
import { REACTION_TYPES } from '../../validation/social';
import type { CreatePostPayload, EditPostPayload, FeedQuery } from '../../validation/social';
import type { UploadedImage } from '../../contracts/PrivateMediaService';
import type { BookingAction, RecruitmentCardProjection, RecruitmentDraftInput } from '../../contracts/RecruitmentPort';
import type { TransactionContext } from '../../contracts/TransactionContext';
import { tournamentResultCards, type TournamentResultCard } from '../../contracts/TournamentResultCardPort';

// SOC-03 (free post create/edit/delete) and SOC-05 (feed/detail) — Social Tech Design
// §7.2, §7.3, §7.5, §7.6, §8, §9, §13.

const IMAGE_CODE = { invalidImageCode: 'SOCIAL_IMAGE_INVALID' };
const MAX_IMAGES = 4;

export interface PostCard {
  id: number;
  type: string;
  title: string | null;
  body: string | null;
  background?: string | null;
  author: { id: number; displayName: string | null; avatarUrl: string | null; skillLevel: { id: number; name: string } | null };
  isAuthor: boolean;
  publishedAt: Date | null;
  editedAt: Date | null;
  isEdited: boolean;
  createdAt: Date;
  videos: { id: number; url: string; posterUrl: string; position: number; durationSeconds: number | null; width: number | null; height: number | null }[];
  images: { id: number; url: string; position: number }[];
  reactions: { counts: Record<string, number>; total: number; viewerReaction: string | null };
  commentCount: number;
  recruitment: RecruitmentCardProjection | null;
  /** Only for `TOURNAMENT_RESULT` posts (derived from the tournament). */
  tournamentResult?: TournamentResultCard | null;
}

function validateBackground(type: string, background: string | null, body: string | null, imageCount: number) {
  if (background && (type !== 'FREE' || !body || charLength(body) > 300 || imageCount > 0)) {
    throw new ValidationError('Nền mẫu chỉ dành cho bài chia sẻ có chữ, tối đa 300 ký tự và không kèm ảnh', [{ field: 'background', code: 'invalid_value' }]);
  }
}

function emptyCounts(): Record<string, number> {
  return Object.fromEntries(REACTION_TYPES.map(type => [type, 0]));
}

function projectionFor(projection: RecruitmentCardProjection | undefined): RecruitmentCardProjection | null {
  return projection && projection.access !== 'NONE' ? projection : null;
}

function freeCreationHash(body: string | null, imageHashes: string[], background: string | null = null): string {
  // Canonical initial payload (§13): type, trimmed body/title, publish intent, recruitment,
  // ordered image hashes. Free posts have no title, publish intent or recruitment.
  return canonicalHash({ v: 1, type: 'FREE', title: null, body, publish: null, recruitment: null, images: imageHashes, ...(background ? { background } : {}) });
}

export class SocialPostService {
  // -------------------------------------------------------------- cards

  /** Batched projection of a page (no N+1): authors, images, reactions, comments, recruitment. */
  async buildCards(rows: readonly PostRow[], viewer: SocialViewer, reader: TransactionContext | typeof db = db): Promise<PostCard[]> {
    if (rows.length === 0) return [];
    const ids = rows.map(row => row.id);
    const authorIds = [...new Set(rows.map(row => row.authorId))];
    const matchFindingIds = rows.filter(row => row.type === 'MATCH_FINDING').map(row => row.id);
    const resultRows = rows.filter(row => row.type === 'TOURNAMENT_RESULT' && row.tournamentId)
      .map(row => ({ id: row.id, authorId: row.authorId, tournamentId: row.tournamentId! }));
    const resultCards = resultRows.length > 0
      ? await (tournamentResultCards()?.getCards(resultRows, reader as TransactionContext) ?? Promise.resolve(new Map<number, TournamentResultCard>()))
      : new Map<number, TournamentResultCard>();
    const [authors, images, videos, counts, mine, comments, recruitment] = await Promise.all([
      socialRepository.findAuthors(authorIds, reader),
      socialRepository.findActiveImages(ids, reader),
      socialRepository.findActiveVideos(ids, reader),
      socialRepository.reactionCounts(ids, reader),
      socialRepository.viewerReactions(ids, viewer.id, reader),
      socialRepository.commentCounts(ids, reader),
      recruitmentPort.getCardProjection(matchFindingIds, viewer.id, reader as TransactionContext),
    ]);
    return rows.map(row => {
      const author = authors.find((a: any) => a.id === row.authorId);
      const reactionCounts = emptyCounts();
      let total = 0;
      for (const c of counts.filter((c: any) => c.postId === row.id)) {
        reactionCounts[c.type] = Number(c.n);
        total += Number(c.n);
      }
      return {
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        background: row.background ?? null,
        author: {
          id: row.authorId,
          displayName: author?.displayName ?? null,
          avatarUrl: author?.avatarUrl ?? null,
          skillLevel: author?.skillLevelId ? { id: author.skillLevelId, name: author.skillName } : null,
        },
        isAuthor: row.authorId === viewer.id,
        publishedAt: row.publishedAt,
        editedAt: row.editedAt,
        isEdited: row.editedAt !== null,
        createdAt: row.createdAt,
        images: images
          .filter((image: any) => image.postId === row.id)
          .map((image: any) => ({ id: image.mediaId, url: `/api/v1/media/${image.mediaId}`, position: image.position })),
        videos: videos.filter(video => video.postId === row.id).map(video => ({ id: video.mediaId, url: `/api/v1/media/${video.mediaId}`, posterUrl: `/api/v1/media/${video.mediaId}/poster`, position: video.position, durationSeconds: video.durationSeconds, width: video.width, height: video.height })),
        reactions: { counts: reactionCounts, total, viewerReaction: mine.find((m: any) => m.postId === row.id)?.type ?? null },
        commentCount: Number(comments.find((c: any) => c.postId === row.id)?.n ?? 0),
        // Tiered by Matchmaking (§24.9); a NONE tier never reaches a card.
        recruitment: projectionFor(recruitment.get(row.id)),
        ...(row.type === 'TOURNAMENT_RESULT' ? { tournamentResult: resultCards.get(row.id) ?? null } : {}),
      };
    });
  }

  // ---------------------------------------------------------- feed/detail

  async listFeed(viewer: SocialViewer, query: FeedQuery) {
    const asOf = query.asOf ? new Date(query.asOf) : new Date();
    const recruitmentFilterActive = Boolean(query.matchType || query.date || query.timeFrom || query.timeTo
      || query.city || query.ward || query.district || query.skillLevelId !== undefined || query.hasOpenSlots);
    const recruitmentCondition = recruitmentPort.feedFilterSql(posts.id, {
      matchType: query.matchType,
      date: query.date,
      timeFrom: query.timeFrom,
      timeTo: query.timeTo,
      city: query.city,
      district: query.district,
      ward: query.ward,
      skillLevelId: query.skillLevelId,
      hasOpenSlots: query.hasOpenSlots,
      includeEnded: query.includeEnded ?? false,
      asOf,
    });
    const blockedAuthors = await blockedCounterpartIds(viewer.id);
    if (query.authorId !== undefined && query.authorId !== viewer.id && blockedAuthors.has(query.authorId)) {
      return {
        items: [],
        meta: {
          page: query.page,
          limit: query.limit,
          total: 0,
          totalPages: 0,
          asOf: asOf.toISOString(),
        },
      };
    }
    const { rows, total } = await socialRepository.findFeedPage({
      asOf,
      authorId: query.authorId,
      excludeMatchFinding: query.authorId !== undefined,
      type: query.type,
      recruitmentCondition,
      recruitmentFilterActive,
      excludeAuthorIds: [...blockedAuthors],
      // "Sắp diễn ra" is a Matchmaking discovery order; omitting `sort` keeps the
      // published_at DESC order for existing clients.
      orderSql: query.sort === 'upcoming' ? recruitmentPort.feedOrderSql(posts.id) : undefined,
      page: query.page, limit: query.limit,
    });
    const visible = await postVisibility.filterVisible(rows, viewer, undefined, blockedAuthors);
    const cards = await this.buildCards(rows.filter(row => visible.has(row.id)), viewer);
    return {
      items: cards,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: query.limit > 0 ? Math.ceil(total / query.limit) : 0,
        asOf: asOf.toISOString(),
      },
    };
  }

  async getPost(viewer: SocialViewer, postId: number): Promise<PostCard> {
    const row = await socialRepository.findPost(postId);
    if (!row) throw postNotFound();
    const visible = await postVisibility.filterVisible([row], viewer);
    if (!visible.has(row.id)) throw postNotFound();
    const [card] = await this.buildCards([row], viewer);
    return card;
  }

  // ------------------------------------------------------------- create

  async create(viewer: SocialViewer, payload: CreatePostPayload, files: readonly UploadedImage[], videos: readonly PreparedVideo[] = []): Promise<{ replay: boolean; post: PostCard }> {
    if (files.length && videos.length) throw new AppError('MEDIA_ATTACHMENT_MIXED', 400, 'Chọn ảnh hoặc video.');
    if (payload.type === 'MATCH_FINDING') {
      validateBackground(payload.type, payload.background ?? null, null, files.length + videos.length);
      return this.createMatchFinding(viewer, payload, files, videos);
    }
    for (const field of ['title', 'publish', 'recruitment'] as const) {
      if (payload[field] !== undefined && payload[field] !== null) {
        throw new ValidationError('Bài viết tự do không có trường này', [{ field, code: 'unrecognized_keys' }]);
      }
    }
    await assertSocialEnabled();
    const body = trimOrNull(payload.body);
    if (body && charLength(body) > POST_BODY_MAX) throw contentTooLong(POST_BODY_MAX);
    if (files.length > MAX_IMAGES) throw imageLimit();
    if (!body && files.length + videos.length === 0) throw contentEmpty();
    const background = payload.background ?? null;
    validateBackground(payload.type, background, body, files.length + videos.length);
    if (files.length && videos.length) throw new AppError('MEDIA_ATTACHMENT_MIXED', 400, 'Chọn ảnh hoặc video.');
    const creationHash = videos.length ? canonicalHash({ type: 'FREE', body, background, videos: videos.map(v => v.sourceHash) }) : freeCreationHash(body, files.map(file => sha256Hex(file.buffer)), background);
    const config = await socialConfig.get();

    const outcome = await privateMediaService.transaction(async tx => {
      // users(10) → posts(100) (§24.7.3). Recheck the key after waiting, before quota.
      await socialRepository.lockUser(viewer.id, tx);
      const existing = await socialRepository.findPostByClientRequest(viewer.id, payload.clientRequestId, tx);
      if (existing) {
        const visible = await postVisibility.filterVisible([existing], viewer, tx);
        if (!visible.has(existing.id)) throw postNotFound();
        if (existing.creationHash !== creationHash) throw clientIdConflict();
        return { replay: true, postId: existing.id };
      }
      const quota = await socialRepository.freePostQuota(viewer.id, tx);
      if (quota.used >= config.freePostsPerDay) {
        logger.warn('Social quota rejected', { userId: viewer.id, quotaKey: 'SOCIAL_FREE_POSTS_PER_DAY' });
        throw rateLimited(quota.secondsToReset, `Bạn đã đăng tối đa ${config.freePostsPerDay} bài trong hôm nay`);
      }
      const stored = await privateMediaService.storeImages(files, viewer.id, tx, IMAGE_CODE);
      const storedVideos = await privateMediaService.storeVideos(videos, viewer.id, tx);
      const postId = await socialRepository.insertPost({
        authorId: viewer.id, type: 'FREE', body, background, clientRequestId: payload.clientRequestId, creationHash,
      }, tx);
      await socialRepository.insertImages(postId, stored.map((media, index) => ({ mediaId: media.id, position: index + 1 })), tx);
      await socialRepository.insertVideos(postId, storedVideos.map((media, index) => ({ mediaId: media.id, position: index + 1 })), tx);
      return { replay: false, postId };
    });
    return { replay: outcome.replay, post: await this.getPost(viewer, outcome.postId) };
  }

  /**
   * SOC-04 canonical MATCH_FINDING creation (Social Tech Design §7.2, §13; Matchmaking §24.7.3
   * "Create match-finding post": users(10) → posts(100, new row) → requests(30, new row)).
   * Post, images and recruitment commit together or not at all; media files are removed on
   * rollback by PrivateMediaService.transaction.
   */
  private async createMatchFinding(viewer: SocialViewer, payload: CreatePostPayload, files: readonly UploadedImage[], videos: readonly PreparedVideo[] = []): Promise<{ replay: boolean; post: PostCard }> {
    // Gates (§24.10): Social off → SOCIAL_DISABLED here; Matchmaking off → MATCHMAKING_DISABLED
    // from RecruitmentPort.createForPost (replays are resolved before it).
    await assertSocialEnabled();
    const title = trimOrNull(payload.title);
    if (title && charLength(title) > POST_TITLE_MAX) throw contentTooLong(POST_TITLE_MAX);
    const body = trimOrNull(payload.body);
    if (body && charLength(body) > POST_BODY_MAX) throw contentTooLong(POST_BODY_MAX);
    if (files.length > MAX_IMAGES) throw imageLimit();
    if (payload.recruitment === undefined || payload.recruitment === null) {
      throw new ValidationError('Thiếu thông tin tìm kèo', [{ field: 'recruitment', code: 'required' }]);
    }
    const draft = payload.recruitment as RecruitmentDraftInput;
    const publish = payload.publish === true;
    // Shared validation; time-independent so an identical retry hashes identically later.
    const normalized = await recruitmentPort.validateDraft(viewer.id, draft, undefined, { checkLeadTime: false });
    const creationHash = canonicalHash({
      v: 1, type: 'MATCH_FINDING', title, body, publish, recruitment: normalized, images: files.map(file => sha256Hex(file.buffer)), ...(videos.length ? { videos: videos.map(v => v.sourceHash) } : {}),
    });

    const outcome = await privateMediaService.transaction(async tx => {
      // users(10) first; recheck the key after waiting, authorize, then compare the immutable hash,
      // all before the open-post limit and any insert.
      await socialRepository.lockUser(viewer.id, tx);
      const existing = await socialRepository.findPostByClientRequest(viewer.id, payload.clientRequestId, tx);
      if (existing) {
        const visible = await postVisibility.filterVisible([existing], viewer, tx);
        if (!visible.has(existing.id)) throw postNotFound();
        if (existing.creationHash !== creationHash) throw clientIdConflict();
        return { replay: true, postId: existing.id };
      }
      if (!normalized.modern) throw new ValidationError('Biểu mẫu tìm người chơi đã thay đổi, vui lòng tải lại trang', [{ field: 'recruitment.modelVersion', code: 'unsupported_version' }]);
      const stored = await privateMediaService.storeImages(files, viewer.id, tx, IMAGE_CODE);
      const storedVideos = await privateMediaService.storeVideos(videos, viewer.id, tx);
      const postId = await socialRepository.insertMatchFindingPost({
        authorId: viewer.id, title, body, clientRequestId: payload.clientRequestId, creationHash,
      }, tx);
      // Recruitment validation, open-post limit, lead time, host schedule and publish guards
      // run here; any failure rolls back post, images and media.
      await recruitmentPort.createForPost({ postId, hostId: viewer.id, draft, publish }, tx);
      await socialRepository.insertImages(postId, stored.map((media, index) => ({ mediaId: media.id, position: index + 1 })), tx);
      await socialRepository.insertVideos(postId, storedVideos.map((media, index) => ({ mediaId: media.id, position: index + 1 })), tx);
      return { replay: false, postId };
    });
    return { replay: outcome.replay, post: await this.getPost(viewer, outcome.postId) };
  }

  // --------------------------------------------------------------- edit

  async edit(viewer: SocialViewer, postId: number, payload: EditPostPayload, files: readonly UploadedImage[], videos: readonly PreparedVideo[] = []): Promise<PostCard> {
    await assertSocialEnabled();
    await privateMediaService.transaction(async tx => {
      // users(10) → posts(100) (§24.7.3). New media_files rows reference the editor's USERS
      // row (owner_id FK): take that KEY SHARE lock before the post lock so the implicit FK
      // lock never waits behind a transaction that holds the user and waits for this post
      // (e.g. the same author's comment: users FOR UPDATE → posts FOR SHARE).
      await socialRepository.lockUsers([{ id: viewer.id, mode: 'key share' }], tx);
      const post = await socialRepository.lockPost(postId, 'update', tx);
      await this.authorizeAuthor(post, viewer, tx);
      if (post!.deletedAt || post!.hiddenAt) throw notEditable();

      let title = this.editedPostTitle(post, payload);
      const body = payload.body === undefined ? post!.body : trimOrNull(payload.body);
      if (body && charLength(body) > POST_BODY_MAX) throw contentTooLong(POST_BODY_MAX);
      // A tournament result post edits only its text; the card comes from the tournament (§4.3b).
      if (post!.type === 'TOURNAMENT_RESULT' && (files.length > 0 || videos.length > 0 || (payload.keepVideoIds?.length ?? 0) > 0 || (payload.keepImageIds?.length ?? 0) > 0 || payload.background)) {
        throw new ValidationError('Bài kết quả giải chỉ sửa được nội dung', [{ field: 'body', code: 'invalid_value' }]);
      }

      const current = await socialRepository.findActiveImages([postId], tx);
      const currentMedia = current.map((image: any) => image.mediaId as number);
      const keep: number[] = payload.keepImageIds ?? currentMedia;
      if (new Set(keep).size !== keep.length || keep.some(id => !currentMedia.includes(id))) {
        throw new ValidationError('Ảnh giữ lại không thuộc bài viết', [{ field: 'keepImageIds', code: 'invalid_value' }]);
      }
      if (keep.length + files.length > MAX_IMAGES) throw imageLimit();
      const currentVideos = await socialRepository.findActiveVideos([postId], tx);
      const videoIds = currentVideos.map(v => v.mediaId);
      const keepVideos = payload.keepVideoIds ?? videoIds;
      if (new Set(keepVideos).size !== keepVideos.length || keepVideos.some(id => !videoIds.includes(id))) {
        throw new ValidationError('Video giữ lại không thuộc bài viết', [{ field: 'keepVideoIds', code: 'invalid_value' }]);
      }
      if ((keep.length + files.length) && (keepVideos.length + videos.length)) throw new AppError('MEDIA_ATTACHMENT_MIXED', 400, 'Chọn ảnh hoặc video.');
      // Existing videos can be retained even when uploads are disabled or limits lowered.
      if (videos.length) await videoConfig.assertAllowed(keepVideos.length + videos.length);

      const background = payload.background === undefined ? post!.background ?? null : payload.background;
      validateBackground(post!.type, background, body, keep.length + files.length + keepVideos.length + videos.length);
      if (post!.type === 'FREE' && !body && keep.length + files.length + keepVideos.length + videos.length === 0) throw contentEmpty();

      const stored = await privateMediaService.storeImages(files, viewer.id, tx, IMAGE_CODE);
      const storedVideos = await privateMediaService.storeVideos(videos, viewer.id, tx);
      const desiredVideos = [...keepVideos, ...storedVideos.map(v => v.id)].map((mediaId, index) => ({ mediaId, position: index + 1 }));
      const detachVideos = currentVideos.filter(v => !desiredVideos.some(d => d.mediaId === v.mediaId && d.position === v.position));
      const insertVideos = desiredVideos.filter(d => !currentVideos.some(v => v.mediaId === d.mediaId && v.position === d.position));
      const desired = [...keep, ...stored.map(media => media.id)].map((mediaId, index) => ({ mediaId, position: index + 1 }));
      // Rows removed or moved are detached (media kept, §13.2); moved/new rows are inserted
      // after the detach so the active-position unique index never conflicts.
      const detach = current.filter((row: any) => !desired.some(d => d.mediaId === row.mediaId && d.position === row.position));
      const insert = desired.filter(d => !current.some((row: any) => row.mediaId === d.mediaId && row.position === d.position));
      const changed = background !== (post!.background ?? null) || body !== post!.body || title !== post!.title || detach.length > 0 || insert.length > 0 || detachVideos.length > 0 || insertVideos.length > 0;
      if (!changed) return;
      const now = new Date();
      await socialRepository.detachVideos(detachVideos.map(v => v.id), now, tx);
      await socialRepository.insertVideos(postId, insertVideos, tx);
      await socialRepository.detachImages(detach.map((row: any) => row.id), now, tx);
      await socialRepository.insertImages(postId, insert, tx);
      // published_at never changes on edit (feed position is kept).
      await socialRepository.updatePostContent(postId, { body, title, background, editedAt: now }, tx);
    });
    return this.getPost(viewer, postId);
  }

  private editedPostTitle(post: PostRow | null, payload: { body?: string | null | undefined; background?: "forest" | "ocean" | "sunset" | "berry" | "midnight" | "confetti" | null | undefined; title?: string | null | undefined; keepImageIds?: number[] | undefined; }) {
    let title = post!.title;
    if (payload.title !== undefined) {
      if (post!.type !== 'MATCH_FINDING') {
        if (payload.title !== null) throw new ValidationError('Bài viết tự do không có tiêu đề', [{ field: 'title', code: 'unrecognized_keys' }]);
      } else {
        title = trimOrNull(payload.title);
        if (title && charLength(title) > POST_TITLE_MAX) throw contentTooLong(POST_TITLE_MAX);
      }
    }
    return title;
  }

  // ------------------------------------------------------------- delete

  async delete(viewer: SocialViewer, postId: number, bookingAction: BookingAction = 'KEEP'): Promise<{ id: number; deleted: true }> {
    // Allowed while SOCIAL_FEED_ENABLED is false (§8.10, §24.10 "author deletion via
    // cancellation"). Setting deleted_at writes no FK column, so no USERS lock is implied.
    for (;;) {
      try {
        return await db.transaction(async tx => {
          // The type and author never change: decide the path on an unlocked read.
          const snapshot = await socialRepository.findPost(postId, tx);
          if (snapshot?.type === 'MATCH_FINDING') return this.deleteMatchFinding(tx, viewer, snapshot, bookingAction);
          // FREE: posts(100) only.
          const post = await socialRepository.lockPost(postId, 'update', tx);
          await this.authorizeAuthor(post, viewer, tx);
          if (!post!.deletedAt) await socialRepository.softDeletePost(postId, new Date(), tx);
          return { id: postId, deleted: true as const };
        });
      } catch (error) {
        // The recruitment lock set changed while waiting (§24.7.1 rule 3): nothing was written.
        if (error instanceof TransactionRetryError) continue;
        throw error;
      }
    }
  }

  /**
   * SOC-04 author deletion (Social Tech Design §8; Matchmaking §24.4, §24.7.3): the active
   * recruitment is cancelled with AUTHOR_DELETED first — users(10) → requests(30) →
   * invitations(40) → matches(50) — and only then is the post locked (rank 100) and soft
   * deleted, in the same transaction. Locking the post first would invert that order.
   */
  private async deleteMatchFinding(tx: TransactionContext, viewer: SocialViewer, snapshot: PostRow, bookingAction: BookingAction) {
    await this.authorizeAuthor(snapshot, viewer, tx);
    if (!snapshot.deletedAt) await recruitmentPort.cancelForAuthorDeletion(snapshot.id, viewer.id, bookingAction, tx);
    const post = await socialRepository.lockPost(snapshot.id, 'update', tx);
    if (!post!.deletedAt) await socialRepository.softDeletePost(snapshot.id, new Date(), tx);
    return { id: snapshot.id, deleted: true as const };
  }

  /** Author-only action: other Players get 403 on a visible post, otherwise 404. */
  private async authorizeAuthor(post: PostRow | null, viewer: SocialViewer, tx: TransactionContext): Promise<void> {
    if (!post) throw postNotFound();
    if (post.authorId === viewer.id && viewer.role === 'PLAYER') return;
    const visible = await postVisibility.filterVisible([post], viewer, tx);
    throw visible.has(post.id) ? forbidden() : postNotFound();
  }
}

export const socialPostService = new SocialPostService();
