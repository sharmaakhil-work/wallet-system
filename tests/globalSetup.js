const { MongoMemoryReplSet } = require('mongodb-memory-server');

// Transactions need a replica set, so the tests run against a real one-node replica set.
module.exports = async () => {
  const replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.TEST_MONGO_URI = replSet.getUri();
  return () => replSet.stop();
};
