const { closeDB } = require("../config/db");

afterAll(async () => {
  await closeDB(); // Ensures MongoDB is closed after all tests finish
});
