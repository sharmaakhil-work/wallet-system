const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");

describe("Wallet API Tests", () => {
  let walletId,nonExistentId;

  test("POST /setup → should create a new wallet", async () => {
    const response = await request(app)
      .post("/setup")
      .send({ name: "John Doe", balance: 100 });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body.balance).toBe(100);
    walletId = response.body.id;
    nonExistentId = new mongoose.Types.ObjectId().toString(); 
  });

  test("POST /setup → should reject missing name", async () => {
    const response = await request(app)
      .post("/setup")
      .send({ balance: 50 });

    expect(response.status).toBe(400);
    expect(response.body.errors[0].msg).toBe("Wallet name is required");
  });

  test("GET /wallet/:id → should return wallet details", async () => {
    const response = await request(app).get(`/wallet/${walletId}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("id", walletId);
    expect(response.body).toHaveProperty("balance");
  });

  test("GET /wallet/:id → should return 400 for invalid wallet id", async () => {
    const response = await request(app).get("/wallet/invalidId");

    expect(response.status).toBe(400);
  });

  test("GET /wallet/:id → should return 404 for non-existent wallet", async () => {
    const response = await request(app).get(`/wallet/${nonExistentId}`);

    expect(response.status).toBe(404);
  });

  test("POST /setup → should reject a negative balance", async () => {
    const response = await request(app).post("/setup").send({ name: "Debt", balance: -1 });

    expect(response.status).toBe(400);
    expect(response.body.errors[0].msg).toBe("Balance cannot be negative");
  });
});
