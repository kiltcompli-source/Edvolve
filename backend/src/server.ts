import app from './app';
import { config } from './config';
import http from 'http';

const server = http.createServer(app);

server.listen(config.port, () => {
  console.log(`[Server] Running in ${config.nodeEnv} mode on http://localhost:${config.port}`);
});

// Handle uncaught exceptions and unhandled rejections
process.on('uncaughtException', (err: Error) => {
  console.error('[Process] Uncaught Exception thrown:', err);
  gracefulShutdown(1);
});

process.on('unhandledRejection', (reason: unknown) => {
  console.error('[Process] Unhandled Rejection at promise:', reason);
  gracefulShutdown(1);
});

// Termination signals
process.on('SIGTERM', () => {
  console.log('[Process] SIGTERM received. Shutting down gracefully...');
  gracefulShutdown(0);
});

process.on('SIGINT', () => {
  console.log('[Process] SIGINT received. Shutting down gracefully...');
  gracefulShutdown(0);
});

function gracefulShutdown(code: number): void {
  server.close(() => {
    console.log('[Server] HTTP server closed.');
    process.exit(code);
  });

  // Force close after 10 seconds if connections are hanging
  setTimeout(() => {
    console.error('[Process] Could not close connections in time, forcefully shutting down');
    process.exit(code);
  }, 10000);
}
