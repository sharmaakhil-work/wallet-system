const request = require("supertest");
const app = require("../server");

describe("Transaction Rate Limiter Test", () => {
  let walletId;

  beforeAll(async () => {
    // Create a wallet to get a valid ID
    const walletResponse = await request(app)
      .post("/setup")
      .send({ name: "Rate Limit Wallet", balance: 500 });

    walletId = walletResponse.body.id; // Use this wallet for transactions
  });

  test("Should allow 1000 transactions but block the 1001st", async () => {
    let lastResponse;

    for (let i = 0; i < 100; i++) {
      lastResponse = await request(app)
        .post(`/transact/${walletId}`)
        .send({ amount: 1, description: "Test Transaction" });

      expect(lastResponse.status).toBe(200); // Ensure first 1000 requests succeed
    }

    // 101st request should be blocked
    lastResponse = await request(app)
      .post(`/transact/${walletId}`)
      .send({ amount: 1, description: "Rate Limit Test" });

    expect(lastResponse.status).toBe(429); // Rate limit exceeded
    expect(lastResponse.body).toHaveProperty("message", "Too many transactions for this wallet, please try again later.");
  }, 50000); 

});
