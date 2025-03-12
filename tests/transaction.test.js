const request = require("supertest");
const app = require("../server");
const mongoose = require("mongoose");

describe("Transaction API Tests", () => {
  let walletId;

  beforeAll(async () => {
    const walletResponse = await request(app)
      .post("/setup")
      .send({ name: "Alice", balance: 500 });

    walletId = walletResponse.body.id;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  test("POST /transact/:walletId → should process a credit transaction", async () => {
    const response = await request(app)
      .post(`/transact/${walletId}`)
      .send({ amount: 50, description: "Deposit" });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("transactionId");
    expect(response.body.balance).toBe(550);
  });

  test("POST /transact/:walletId → should process a debit transaction", async () => {
    const response = await request(app)
      .post(`/transact/${walletId}`)
      .send({ amount: -100, description: "Withdrawal" });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("transactionId");
    expect(response.body.balance).toBe(450);
  });

  test("POST /transact/:walletId → should prevent overdraft", async () => {
    const response = await request(app)
      .post(`/transact/${walletId}`)
      .send({ amount: -1000, description: "Overdraft Test" });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message", "Insufficient balance");
  });

  test("GET /transactions → should fetch wallet transactions", async () => {
    const response = await request(app).get(`/transactions?walletId=${walletId}`);

    expect(response.status).toBe(200);
    expect(response.body["data"].length).toBeGreaterThanOrEqual(2);
  });
});
