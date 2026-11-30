import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { ensureDatabaseExists, verifyConnection } from './config/database.js';
import { initializeSchema } from './models/index.js';
import { ensureAdminSeed } from './scripts/seedAdmin.js';

let server = null;

/**
 * Controlled Application Startup Sequence
 */
async function startServer() {
  console.log('====================================================');
  console.log(`Starting Water Purifier Backend in [${env.NODE_ENV}] mode...`);
  console.log('====================================================');

  try {
    // 1. Ensure MySQL database exists (creates it if missing)
    await ensureDatabaseExists();

    // 2. Verify connection to the target database
    await verifyConnection();

    // 3. Initialize models, associations, and perform controlled non-destructive sync
    await initializeSchema();

    // 4. Ensure master admin account is seeded and authorized
    await ensureAdminSeed();

    // 5. Start HTTP Server
    server = http.createServer(app);
    server.listen(env.PORT, '0.0.0.0', () => {
      console.log('====================================================');
      console.log(`🚀 Server successfully listening on http://0.0.0.0:${env.PORT}`);
      console.log(`Local Access: http://localhost:${env.PORT}/health`);
      console.log(`Network Access: http://192.168.0.249:${env.PORT}/health`);
      console.log('====================================================');
    });

  } catch (error) {
    console.error('FATAL: Database initialization failed. Server will NOT start.');
    console.error('Error details:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

startServer();
