import { it, expect, vi } from 'vitest';
import request from 'supertest';
import { eq } from 'drizzle-orm';
import { app } from '../app';
import { db, withdrawalPins } from '../db';
import { createTestUser } from './test-helpers';
import { walletPayoutService } from '../services/payments/WalletPayoutService';
import { walletRepository } from '../repositories/wallet/WalletRepository';
import { withdrawalPinHasher } from '../services/auth/withdrawal-pin-hasher';
const bank = { bankCode: 'MB', accountNumber: '0123456789', accountName: 'NGUYEN VAN A' };
const pin = { withdrawalPin: '284691', withdrawalPinConfirm: '284691' };
for (const role of ['PLAYER', 'COURT_OWNER'] as const) it(`requires a PIN on the first bank and preserves it on later banks for ${role}`, async () => {
  const user = await createTestUser({ role });
  const add = (body: Record<string, unknown>) => request(app).post('/api/v1/wallet/bank-accounts').set('x-user-id', String(user.id)).send(body);
  expect((await add(bank)).body.error.code).toBe('WALLET_PIN_NOT_SET');
  expect(await walletRepository.listBankAccounts(user.id)).toHaveLength(0);
  expect((await add({ ...bank, ...pin, withdrawalPinConfirm: '999999' })).status).toBe(400);
  expect((await add({ ...bank, withdrawalPin: '123456', withdrawalPinConfirm: '123456' })).body.error.code).toBe('WALLET_PIN_WEAK');
  expect(await db.select().from(withdrawalPins).where(eq(withdrawalPins.userId, user.id))).toHaveLength(0);
  expect((await add({ ...bank, ...pin })).status).toBe(201);
  const [stored] = await db.select().from(withdrawalPins).where(eq(withdrawalPins.userId, user.id));
  expect(await withdrawalPinHasher.verify(pin.withdrawalPin, stored.pinHash)).toBe(true);
  expect((await add({ ...bank, accountNumber: '9999999999' })).status).toBe(201);
  expect((await add({ ...bank, accountNumber: '8888888888', withdrawalPin: '593817', withdrawalPinConfirm: '593817' })).status).toBe(201);
  const [after] = await db.select().from(withdrawalPins).where(eq(withdrawalPins.userId, user.id));
  expect(after.pinHash).toBe(stored.pinHash);
});
it('rolls back initial PIN creation when saving the bank fails', async () => {
  const user = await createTestUser({ role: 'PLAYER' });
  const spy = vi.spyOn(walletRepository, 'createBankAccount').mockRejectedValueOnce(new Error('Bank save failed'));
  try { await expect(walletPayoutService.createBankAccount(user.id, { ...bank, ...pin })).rejects.toThrow('Bank save failed'); }
  finally { spy.mockRestore(); }
  expect(await db.select().from(withdrawalPins).where(eq(withdrawalPins.userId, user.id))).toHaveLength(0);
  expect(await walletRepository.listBankAccounts(user.id)).toHaveLength(0);
});
it('serializes concurrent initial bank requests without overwriting the first PIN', async () => {
  const user = await createTestUser({ role: 'PLAYER' });
  await Promise.all([
    walletPayoutService.createBankAccount(user.id, { ...bank, ...pin }),
    walletPayoutService.createBankAccount(user.id, { ...bank, accountNumber: '9999999999', withdrawalPin: '593817', withdrawalPinConfirm: '593817' }),
  ]);
  const rows = await db.select().from(withdrawalPins).where(eq(withdrawalPins.userId, user.id));
  expect(rows).toHaveLength(1);
  expect(await walletRepository.listBankAccounts(user.id)).toHaveLength(2);
});
