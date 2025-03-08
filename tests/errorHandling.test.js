const request = require("supertest");
const app = require("../server");

describe("Error Handling Tests", () => {

  let walletId;
  // Create a wallet first to get a valid walletId
  beforeAll(async () => {
    const walletResponse = await request(app)
    .post("/setup")
    .send({ name: "Test User", balance: 500 });

    walletId = walletResponse.body.id; // Store the wallet ID
  });

  test("GET /wallet/:id → should return 400 for invalid Mongo ID", async () => {
    const response = await request(app).get("/wallet/invalidId");
    expect(response.status).toBe(400);
  });

  test("POST /transact/:walletId → should return 400 for missing amount", async () => {
    const response = await request(app).post(`/transact/${walletId}`).send({});
    expect(response.status).toBe(400);
    expect(response.body.errors[0].msg).toBe("Amount is required");
  });

  test("POST /transact/:walletId → should return 400 for non-numeric amount", async () => {
    const response = await request(app)
      .post("/transact/validWalletId")
      .send({ amount: "invalid", description: "Test" });

    expect(response.status).toBe(400);
  });
});
