/** Additive local-only fixtures for manual regression cases 5–10. No reset or deletion.
 * Run from backend: npx tsx src/scripts/seed-matchmaking-manual.ts
 * Each invocation creates an isolated run. Manifest is printed and saved under /tmp.
 */
import '../app'; // Register real cross-module providers, without starting workers.
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { passwordHasher } from '../services/auth/password-hasher';
import { and, asc, eq, sql } from 'drizzle-orm';
import { db, pool, users, skillLevels, matchmakingRequests, matchmakingMatches, matches, matchmakingInvitations, bookings, courts, facilities } from '../db';
import { ensureSeedPlayerProfile } from '../db/seed/lib/survey';
import { socialPostService } from '../services/social/SocialPostService';
import { applicationService } from '../services/matchmaking/ApplicationService';
import { matchInvitationService } from '../services/matchmaking/MatchInvitationService';
import { recruitmentLifecycleService } from '../services/matchmaking/RecruitmentLifecycleService';
import { recruitmentFeeService } from '../services/matchmaking/RecruitmentFeeService';
import { recruitmentBillService } from '../services/matchmaking/RecruitmentBillService';
import { walletService } from '../services/payments/WalletService';
import { paymentService } from '../services/payments/payment.service';
import { findProvince, locationCatalog } from '../shared/locations/catalog';
import { posts } from '../db/schema/social';
import type { RecruitmentV2Draft } from '../contracts/RecruitmentV2';

async function ensureManualSeedAccounts(run: string, password: string): Promise<Record<string, { id: number; email: string }>> {
  const hash = await passwordHasher.hash(password);
  const accounts: Record<string, { id: number; email: string }> = {};
  for (const key of ['host', 'editor', 'member', 'other']) {
    const email = `manual-${key}-${run}@smashpro.vn`;
    const [existing] = await db.select().from(users).where(eq(users.email, email));
    const user = existing ?? (await db.insert(users).values({ email, passwordHash: hash, role: 'PLAYER', status: 'ACTIVE', emailVerifiedAt: new Date() }).returning())[0];
    accounts[key] = { id: user.id, email };
    if (existing && !(await passwordHasher.verify(password, existing.passwordHash))) {
      await db.update(users).set({ passwordHash: hash }).where(eq(users.id, existing.id));
    }
    await ensureSeedPlayerProfile(db, { userId: user.id, fullName: `Test ${key} ${run}`, levelCode: 'AVERAGE' });
    if (!existing) await walletService.credit({ userId: user.id, amount: '3000000', entryType: 'TOP_UP' });
  }
  return accounts;
}

async function main() {
  const url = new URL(process.env.DATABASE_URL || process.env.DIRECT_URL || '');
  if (process.env.NODE_ENV !== 'development' || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('Manual seed requires NODE_ENV=development and a local database');
  }
  const run = process.env.MANUAL_SEED_RUN || Date.now().toString(36);
  if (!/^[a-z0-9]+$/.test(run)) throw new Error('Invalid MANUAL_SEED_RUN');
  const password = '123456';
  const accounts = await ensureManualSeedAccounts(run, password);
  const host = accounts.host.id, member = accounts.member.id;
  const levels = await db.select().from(skillLevels).orderBy(asc(skillLevels.rank));
  const ward = locationCatalog.wards.find(w => w.provinceCode === '79')!;
  const estimate = { court: '200000', shuttle: '0', other: '0', count: 2 };
  const cases: Record<string, { requestId: number; postId: number; startAt: string; [key: string]: unknown }> = {};
  let slot = 1;
  async function create(key: string, overrides: Partial<RecruitmentV2Draft> = {}, author = host) {
    // Different future dates avoid schedule conflicts between fixtures.
    const day = new Date(Date.now() + slot++ * 86400000).toISOString().slice(0, 10);
    const draft: RecruitmentV2Draft = { modelVersion: 2, startAt: `${day}T19:00:00+07:00`, durationMinutes: 120,
      recruitmentCount: 3, provinceCode: '79', wardCode: ward.code, minSkillLevelId: levels[0].id,
      maxSkillLevelId: levels.at(-1)!.id, feeModel: 'ACTUAL', collectionMethod: 'DIRECT', precollect: estimate,
      court: { kind: 'EXTERNAL', name: `Sân ngoài test ${run}`, address: `123 Test, ${ward.name}` }, ...overrides };
    const title = `[Manual ${run}] ${key}`;
    const [existing] = await db.select({ request: matchmakingRequests, postId: posts.id }).from(posts)
      .innerJoin(matchmakingRequests, eq(matchmakingRequests.postId, posts.id)).where(eq(posts.title, title));
    if (existing) {
      cases[key] = { requestId: existing.request.id, postId: existing.postId, startAt: existing.request.startAt.toISOString(), hostId: author };
      return existing.request.id;
    }
    const result = await socialPostService.create({ id: author, role: 'PLAYER' }, { type: 'MATCH_FINDING', title, body: 'Dữ liệu test thủ công case 5–10', publish: true, clientRequestId: randomUUID(), recruitment: draft }, []);
    const requestId = result.post.recruitment!.requestId;
    cases[key] = { requestId, postId: result.post.id, startAt: draft.startAt, hostId: author };
    console.log(`Created ${key}: request=${requestId}`);
    return requestId;
  }
  async function joinAndClose(id: number, author = host) {
    const [r] = await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, id));
    if (r.status === 'MATCHED') return;
    const application = await applicationService.create(member, id, r.version, '100000');
    await applicationService.decide(author, application!.id, 'ACCEPTED');
    await recruitmentLifecycleService.close(author, id);
  }
  async function pay(id: number) {
    const f = await recruitmentFeeService.read(member, id);
    const share = f.shares.find(s => s.kind === 'MEMBER')!;
    if (share.remaining === '0') return;
    const op = await recruitmentFeeService.charge(member, id, share.id, 'WALLET', { expectedVersion: f.version, amount: '100000', clientRequestId: randomUUID() });
    if (op.status !== 'SUCCEEDED') throw new Error(`Payment failed: ${JSON.stringify(op)}`);
  }
  async function past(id: number, days: number) {
    const [r] = await db.select().from(matchmakingRequests).where(eq(matchmakingRequests.id, id));
    const startAt = r.startAt < new Date() ? r.startAt : new Date(Date.now() - days * 86400000);
    // Historical fixture: normal creation/membership/payment, then align both clocks.
    await db.transaction(async tx => {
      await tx.update(matchmakingRequests).set({ startAt, expiresAt: startAt }).where(eq(matchmakingRequests.id, id));
      const [link] = await tx.select().from(matchmakingMatches).where(eq(matchmakingMatches.matchmakingRequestId, id));
      if (link) await tx.update(matches).set({ scheduledAt: startAt, startedAt: startAt,
        completedAt: new Date(startAt.getTime() + r.durationMinutes * 60000), status: 'COMPLETED' }).where(eq(matches.id, link.matchId));
    });
    return startAt.toISOString();
  }

  const early = await create('6a-future-finalize'); await joinAndClose(early);
  const stale = await create('6b-stale-version'); await joinAndClose(stale);
  const refund = await create('7-refunded', { collectionMethod: 'WALLET' }); await joinAndClose(refund); await pay(refund);
  cases['7-refunded'].startAt = await past(refund, 2);
  const f = await recruitmentFeeService.read(host, refund);
  if (!f.finalizedAt) {
    const bill = await recruitmentBillService.save(host, refund, { expectedVersion: f.version, court: '120000', shuttle: '0', other: '0', count: 2 });
    await recruitmentBillService.finalize(host, refund, { expectedVersion: bill.version });
  }
  await recruitmentFeeService.processPending();
  const after = await recruitmentFeeService.read(member, refund);
  if (after.shares[0].paid !== '60000' || after.shares[0].refundPending !== '0') throw new Error('Refund fixture did not reach net 60000');
  const ended = await create('8-ended-unpaid', {}, accounts.other.id); await joinAndClose(ended, accounts.other.id);
  cases['8-ended-unpaid'].startAt = await past(ended, 1);
  await create('5a-precollect', {}, accounts.editor.id);
  await create('5c-external-ward', {}, accounts.editor.id);

  // Booking fixture uses a real active court and the normal wallet payment service.
  const bookingDate = new Date(Date.now() + slot++ * 86400000).toISOString().slice(0, 10);
  const [existingBooking] = await db.select().from(bookings).where(eq(bookings.bookingCode, `MANUAL-${run}`));
  const [venue] = await db.select({ courtId: courts.id, name: facilities.name, city: facilities.city })
    .from(courts).innerJoin(facilities, eq(courts.facilityId, facilities.id))
    .where(and(eq(facilities.status, 'ACTIVE'), eq(courts.status, 'ACTIVE'),
      existingBooking ? eq(courts.id, existingBooking.courtId) : undefined, sql`NOT EXISTS (
      SELECT 1 FROM bookings b WHERE b.court_id = ${courts.id} AND b.booking_date = ${bookingDate}
      AND b.status IN ('PENDING_PAYMENT', 'CONFIRMED') AND b.start_time < '21:00' AND b.end_time > '19:00'
      AND b.booking_code <> ${`MANUAL-${run}`}
    )`)).orderBy(asc(courts.id)).limit(1);
  if (!venue) throw new Error('An ACTIVE facility/court with a free fixture interval is required');
  const province = findProvince(venue.city);
  if (!province) throw new Error(`Cannot resolve booking city: ${venue.city}`);
  const booking = existingBooking ?? (await db.insert(bookings).values({ playerId: accounts.editor.id, courtId: venue.courtId, bookingDate,
    startTime: '19:00', endTime: '21:00', unitPrice: '100000', totalAmount: '200000', status: 'PENDING_PAYMENT',
    bookingCode: `MANUAL-${run}`, expiresAt: new Date(Date.now() + 10 * 60000) }).returning())[0];
  if (booking.status === 'PENDING_PAYMENT') await paymentService.createBookingPayment({ bookingId: booking.id, actorId: accounts.editor.id, provider: 'WALLET' });
  await create('5b-booking', { startAt: `${booking.bookingDate}T19:00:00+07:00`, provinceCode: province.code, wardCode: null, court: { kind: 'BOOKING', bookingId: booking.id } }, accounts.editor.id);
  cases['5b-booking'].bookingId = booking.id;
  cases['5b-booking'].facility = venue.name;

  const apply = await create('10-pending-application', {}, accounts.other.id);
  const pending = await db.select().from(matchmakingInvitations).where(eq(matchmakingInvitations.playerId, member));
  if (!pending.some(m => m.requestId === apply)) await applicationService.create(member, apply, 1, '100000');
  const invite = await create('10-pending-invitation', {}, accounts.other.id);
  if (!pending.some(m => m.requestId === invite)) await matchInvitationService.sendInvitation(accounts.other.id, invite, member);
  const manifest = { run, createdAt: new Date().toISOString(), password, accounts, cases };
  const output = `/tmp/matchmaking-manual-${run}.json`;
  writeFileSync(output, JSON.stringify(manifest, null, 2));
  console.log(JSON.stringify(manifest, null, 2));
  console.log(`Manifest: ${output}`);
}
main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => pool.end());
