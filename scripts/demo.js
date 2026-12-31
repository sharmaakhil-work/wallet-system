// Runs the app against a throwaway in-memory MongoDB, so no database setup is needed.
const { MongoMemoryReplSet } = require('mongodb-memory-server');
const app = require('../app');
const { connectDB, closeDB } = require('../config/db');

const PORT = process.env.PORT || 5000;

const start = async () => {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await connectDB(replSet.getUri());
  const server = app.listen(PORT, () => {
    console.log(`Demo running on http://localhost:${PORT} (data is lost on exit)`);
  });

  const stop = async () => {
    server.close();
    await closeDB();
    await replSet.stop();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
