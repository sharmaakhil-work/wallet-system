# Wallet System

A wallet service with a small web UI: create a wallet, credit and debit it, browse and sort the history, export it as CSV. Built with Node.js, Express and MongoDB.

The interesting part is what it does when things go wrong:

- **Money is exact.** Amounts are stored as integer paise. Rupee decimals are parsed from their text, never multiplied as floats, so `0.1 + 0.2` is `0.3`.
- **A wallet cannot be overdrawn.** The balance check is part of the update itself. Fire 30 debits of ₹100 at a ₹1,000 wallet at the same time and exactly 10 succeed.
- **A retry never charges twice.** Send an `Idempotency-Key` with a credit or debit. Repeating the request returns the first result, even when 20 copies arrive together.
- **The ledger always adds up.** The balance and its transaction record are written in one database transaction.

| Wallet | Transactions |
|---|---|
| ![Wallet page with balance and transaction form](docs/wallet.jpg) | ![Transaction history table](docs/transactions.jpg) |

## Run it

You need Node.js 22 or newer, and no database. This starts the app with an in-memory MongoDB (the first run downloads a MongoDB binary):

```sh
git clone https://github.com/sharmaakhil-work/wallet-system.git
cd wallet-system
npm install
npm run demo      # http://localhost:5000
```

To use your own MongoDB, copy `.env.example` to `.env`, set `MONGO_URI` and run `npm start`. It must be a replica set, because transactions need one. Atlas clusters already are.

On macOS, AirPlay Receiver may hold port 5000. Use `PORT=5050 npm run demo` instead.

## Tests

```sh
npm test
```

The tests run against a real single-node MongoDB replica set, not mocks. `tests/moneySafety.test.js` covers parallel debits, parallel credits, duplicate keys and rounding.

## How a transaction works

1. Look up the idempotency key. If it was already used for the same request, return that result. If it was used for a different one, answer `422`.
2. Update the wallet with one conditional write: subtract the amount only where the balance is large enough.
3. Insert the transaction record with the resulting balance.

All three steps run in one MongoDB transaction. If two requests hit the same wallet at once, MongoDB rejects one and the driver runs it again from step 1, so it sees the other's result. A unique index on `(walletId, idempotencyKey)` is the last line of defence.

A debit that fails for insufficient balance is not recorded, so the same key can be tried again later.

## API

Amounts are in rupees with at most 2 decimal places.

### `POST /setup`

```json
{ "name": "Household", "balance": 1000 }
```

`201`

```json
{
  "id": "67cf46733ed311d4f4a5c0ba",
  "balance": 1000,
  "name": "Household",
  "date": "2025-03-10T20:07:15.693Z",
  "transactionId": "67cf46733ed311d4f4a5c0bc"
}
```

### `GET /wallet/:id`

Returns the wallet, in the same shape without `transactionId`.

### `POST /transact/:walletId`

A positive amount is a credit, a negative one is a debit. The `Idempotency-Key` header is optional: 8 to 64 letters, digits, hyphens or underscores.

```sh
curl -X POST http://localhost:5000/transact/67cf46733ed311d4f4a5c0ba \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: order-1042-payment' \
  -d '{"amount": -200.50, "description": "Groceries"}'
```

`201`

```json
{
  "balance": 799.5,
  "transactionId": "67cf48cc3ed311d4f4a5c0c2",
  "amount": 200.5,
  "description": "Groceries",
  "type": "DEBIT",
  "date": "2025-03-11T12:00:00.000Z"
}
```

A replayed response also carries the header `Idempotent-Replayed: true`.

| Status | Meaning |
|---|---|
| `400` | Invalid input, or insufficient balance |
| `404` | Wallet not found |
| `422` | The key was already used for a different transaction |
| `429` | More than 100 transactions on one wallet in 15 minutes |

### `GET /transactions`

| Query | Values | Default |
|---|---|---|
| `walletId` | required | |
| `skip` | 0 or more | `0` |
| `limit` | 1 to 100 | `10` |
| `sort_by` | `date`, `amount` | `date` |
| `sort_order` | `asc`, `desc` | `desc` |

Returns `{ "data": [...], "totalRecords": 50 }`.

## Limits

- There is no authentication. Anyone with a wallet ID can use that wallet.
- The rate limiter counts in memory, so each server process has its own count.
- Wallets created before amounts moved to paise are not migrated.
