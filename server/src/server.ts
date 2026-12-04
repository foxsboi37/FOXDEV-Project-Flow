import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, '0.0.0.0', () => {
  console.log('');
  console.log('======================================');
  console.log('  FOXDEV ProjectFlow API');
  console.log('======================================');
  console.log(`  Environment: ${env.NODE_ENV}`);
  console.log(`  Port:        ${env.PORT}`);
  console.log(`  Health:      http://localhost:${env.PORT}/api/health`);
  console.log('======================================');
  console.log('');
});

const shutdown = (signal: string) => {
  console.log(`${signal} received. Shutting down API server...`);

  server.close((error) => {
    if (error) {
      console.error('Error while shutting down:', error);
      process.exit(1);
    }

    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
