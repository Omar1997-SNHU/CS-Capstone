const mongoose = require('mongoose');

const host  = process.env.DB_HOST || '127.0.0.1';
const port  = process.env.DB_PORT || '27017';
const dbName = process.env.DB_NAME || 'travlr';
const dbURI = `mongodb://${host}:${port}/${dbName}`;

// Connection pool: up to 10 simultaneous connections; 5s server selection timeout
const CONNECTION_OPTIONS = {
  maxPoolSize:            10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS:        45000
};

const connect = () => {
  mongoose.connect(dbURI, CONNECTION_OPTIONS).catch(err => {
    console.error('[DB] Initial connection failed:', err.message);
  });
};

mongoose.connection.on('connected', () => {
  console.log(`[DB] Connected to ${dbURI} (pool: ${CONNECTION_OPTIONS.maxPoolSize})`);
});

mongoose.connection.on('error', err => {
  console.error('[DB] Connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('[DB] Disconnected — retrying in 5s…');
  setTimeout(connect, 5000);   // auto-reconnect
});

// Graceful shutdown helpers
const gracefulShutdown = async (signal) => {
  await mongoose.connection.close();
  console.log(`[DB] Connection closed via ${signal}`);
};

if (process.platform === 'win32') {
  const readline = require('readline');
  readline.createInterface({ input: process.stdin, output: process.stdout })
    .on('SIGINT', () => process.emit('SIGINT'));
}

process.once('SIGUSR2', async () => {
  await gracefulShutdown('nodemon restart');
  process.kill(process.pid, 'SIGUSR2');
});

process.on('SIGINT',  async () => { await gracefulShutdown('SIGINT');  process.exit(0); });
process.on('SIGTERM', async () => { await gracefulShutdown('SIGTERM'); process.exit(0); });

connect();

require('./travlr');
require('./user');

module.exports = mongoose;