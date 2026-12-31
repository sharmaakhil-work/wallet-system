const request = require('supertest');
const app = require('../app');
const Transaction = require('../models/transaction');

const setup = async (balance) =>
  (await request(app).post('/setup').send({ name: 'Safety', balance })).body.id;

const transact = (walletId, body, key) => {
  const req = request(app).post(`/transact/${walletId}`);
  if (key) req.set('Idempotency-Key', key);
  return req.send(body);
};

const balanceOf = async (walletId) => (await request(app).get(`/wallet/${walletId}`)).body.balance;

// The wallet balance must always equal the sum of its transactions.
const ledger = async (walletId) => {
  const rows = await Transaction.find({ walletId });
  return { count: rows.length, sum: rows.reduce((total, t) => total + t.type * t.amountPaise, 0) / 100 };
};

const countByStatus = (responses) =>
  responses.reduce((counts, r) => ({ ...counts, [r.status]: (counts[r.status] || 0) + 1 }), {});

describe('Precision', () => {
  test('0.1 + 0.2 is exactly 0.3', async () => {
    const id = await setup(0.1);
    const response = await transact(id, { amount: 0.2 });
    expect(response.body.balance).toBe(0.3);
  });

  test('many small amounts add up with no drift', async () => {
    const id = await setup(0);
    for (let i = 0; i < 30; i++) await transact(id, { amount: 0.01 });
    expect(await balanceOf(id)).toBe(0.3);
  });

  test.each([[0.001, 'Amount cannot have more than 2 decimal places'], [0, 'Amount cannot be zero']])(
    'rejects %p', async (amount, message) => {
      const response = await transact(await setup(1), { amount });
      expect(response.status).toBe(400);
      expect(response.body.errors[0].msg).toBe(message);
    }
  );
});

describe('Concurrent transactions', () => {
  test('30 parallel debits of 100 against 1000: exactly 10 succeed', async () => {
    const id = await setup(1000);
    const responses = await Promise.all(Array.from({ length: 30 }, () => transact(id, { amount: -100 })));

    expect(countByStatus(responses)).toEqual({ 201: 10, 400: 20 });
    expect(await balanceOf(id)).toBe(0);
    expect(await ledger(id)).toEqual({ count: 11, sum: 0 });
  });

  test('parallel credits are never lost', async () => {
    const id = await setup(0);
    const responses = await Promise.all(Array.from({ length: 30 }, () => transact(id, { amount: 1.1 })));

    expect(countByStatus(responses)).toEqual({ 201: 30 });
    expect(await balanceOf(id)).toBe(33);
    expect(await ledger(id)).toEqual({ count: 31, sum: 33 });
  });
});

describe('Idempotency-Key', () => {
  test.each([['debit', -40, 60], ['credit', 40, 140]])(
    'a retried %s moves money once and returns the first result', async (_, amount, balance) => {
      const id = await setup(100);
      const first = await transact(id, { amount, description: 'Order 1' }, 'order-0001');
      const retry = await transact(id, { amount, description: 'Order 1' }, 'order-0001');

      expect(retry.status).toBe(201);
      expect(retry.body).toEqual(first.body);
      expect(first.headers['idempotent-replayed']).toBeUndefined();
      expect(retry.headers['idempotent-replayed']).toBe('true');
      expect(await balanceOf(id)).toBe(balance);
    }
  );

  test('20 parallel requests with one key move money once', async () => {
    const id = await setup(100);
    const responses = await Promise.all(
      Array.from({ length: 20 }, () => transact(id, { amount: -100 }, 'parallel-key'))
    );

    expect(countByStatus(responses)).toEqual({ 201: 20 });
    expect(new Set(responses.map((r) => r.body.transactionId)).size).toBe(1);
    expect(await ledger(id)).toEqual({ count: 2, sum: 0 });
  });

  test('the same key with a different amount is refused', async () => {
    const id = await setup(100);
    await transact(id, { amount: -10 }, 'reused-key');
    const response = await transact(id, { amount: -20 }, 'reused-key');

    expect(response.status).toBe(422);
    expect(await balanceOf(id)).toBe(90);
  });

  test('keys are scoped to one wallet', async () => {
    const [a, b] = [await setup(10), await setup(10)];
    await transact(a, { amount: -5 }, 'shared-key');
    await transact(b, { amount: -5 }, 'shared-key');

    expect(await balanceOf(a)).toBe(5);
    expect(await balanceOf(b)).toBe(5);
  });

  test('a failed debit does not use up its key', async () => {
    const id = await setup(10);
    expect((await transact(id, { amount: -50 }, 'retry-later')).status).toBe(400);
    await transact(id, { amount: 100 });
    expect((await transact(id, { amount: -50 }, 'retry-later')).status).toBe(201);
  });

  test('the database itself refuses a duplicate key', async () => {
    const id = await setup(10);
    const row = { walletId: id, amountPaise: 1, balancePaise: 1, type: 1, idempotencyKey: 'index-check' };
    await Transaction.create(row);
    await expect(Transaction.create(row)).rejects.toMatchObject({ code: 11000 });
  });

  test('rejects a malformed key', async () => {
    expect((await transact(await setup(10), { amount: 1 }, 'bad key!')).status).toBe(400);
  });
});

describe('GET /transactions sorting', () => {
  test('sorts by amount across pages', async () => {
    const id = await setup(5);
    for (const amount of [3, 9, 1, 7]) await transact(id, { amount });

    const page = (skip) =>
      request(app).get(`/transactions?walletId=${id}&sort_by=amount&sort_order=asc&limit=2&skip=${skip}`);
    const amounts = [...(await page(0)).body.data, ...(await page(2)).body.data].map((t) => t.amount);
    expect(amounts).toEqual([1, 3, 5, 7]);
  });
});
