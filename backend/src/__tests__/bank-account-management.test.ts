import { it, expect } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../app';
import { db, walletHolds } from '../db';
import { createTestUser } from './test-helpers';
import { walletPayoutService } from '../services/payments/WalletPayoutService';
import { walletRepository } from '../repositories/wallet/WalletRepository';
const details = { bankCode: 'MB', accountNumber: '0123456789', accountName: 'NGUYEN VAN A', withdrawalPin: '284691', withdrawalPinConfirm: '284691' };
for (const role of ['PLAYER', 'COURT_OWNER'] as const) it(`manages bank accounts and blocks held destinations for ${role}`, async () => {
  const user = await createTestUser({ role });
  const other = await createTestUser({ role });
  const first = await walletPayoutService.createBankAccount(user.id, details);
  const second = await walletPayoutService.createBankAccount(user.id, { ...details, accountNumber: '9876543210' });
  const call = (method: 'put' | 'delete' | 'patch', id: number, body = {}, actor = user.id) => request(app)[method](`/api/v1/wallet/bank-accounts/${id}${method === 'patch' ? '/default' : ''}`).set('x-user-id', String(actor)).send(body);
  expect(first.isDefault).toBe(true);
  expect(second.isDefault).toBe(false);
  expect((await call('delete', first.id, {}, other.id)).status).toBe(404);
  let response = await call('patch', second.id);
  expect(response.status).toBe(200);
  expect(response.body.data.filter((a: { isDefault: boolean }) => a.isDefault).map((a: { id: number }) => a.id)).toEqual([second.id]);
  const payout = await walletRepository.createPayoutRequest({ userId: user.id, requestType: role === 'PLAYER' ? 'WITHDRAWAL' : 'OWNER_PAYOUT', amount: '50000.00', bankAccountId: second.id, expiresAt: new Date(Date.now() + 600000) });
  const [hold] = await db.insert(walletHolds).values({ userId: user.id, amount: '50000.00', status: 'HELD' }).returning();
  await walletRepository.setPayoutHold(payout.id, hold.id);
  for (const method of ['delete', 'put'] as const) {
    response = await call(method, second.id, { bankCode: 'VCB', accountNumber: '11112222', accountName: 'UPDATED' });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('WALLET_BANK_ACCOUNT_FUNDS_HELD');
    expect(response.body.error.message).toContain('50.000');
    expect(response.body.error.message).toContain(`#${payout.id}`);
  }
  expect(await walletRepository.listBankAccounts(user.id)).toHaveLength(2);
  await db.update(walletHolds).set({ status: 'RELEASED' }).where(eq(walletHolds.id, hold.id));
  response = await call('put', second.id, { bankCode: 'VCB', accountNumber: '11112222', accountName: 'UPDATED' });
  expect(response.status).toBe(200);
  const edited = response.body.data.find((a: { bankCode: string }) => a.bankCode === 'VCB');
  expect(edited.isDefault).toBe(true);
  expect((await walletRepository.findBankAccount(second.id))?.bankCode).toBe('MB');
  expect((await walletPayoutService.listMine(user.id))[0]).toMatchObject({ bankAccountId: second.id, bankAccount: { bankCode: 'MB', accountNumber: second.accountNumber } });
  response = await call('delete', edited.id);
  expect(response.status).toBe(200);
  expect(response.body.data).toHaveLength(1);
  expect(response.body.data[0]).toMatchObject({ id: first.id, isDefault: true });
  expect((await call('delete', edited.id)).status).toBe(404);
  expect((await call('delete', first.id)).body.data).toEqual([]);
  // A previously removed number may be added again.
  expect((await walletPayoutService.createBankAccount(user.id, details)).isDefault).toBe(true);
});
