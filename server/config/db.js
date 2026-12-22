const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set.');
  }

  mongoose.set('strictQuery', true);

  // If MONGO_URI omits a database path (e.g. Atlas default string ending in "/"),
  // default explicitly to "smart_study_planner" instead of MongoDB's "test" database.
  const hasDbNameInUri = /^mongodb(\+srv)?:\/\/[^/]+\/[^/?]+/.test(mongoUri);
  const options = { autoIndex: true };
  if (!hasDbNameInUri) {
    options.dbName = 'smart_study_planner';
  }

  const conn = await mongoose.connect(mongoUri, options);

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
