import { createApp } from './app.js';
import { env } from './config/env.js';
import { processEmailQueueBatch } from './infrastructure/emailQueue.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`[igter-api] Serveur demarre sur le port ${env.PORT} (${env.NODE_ENV})`);
});

let emailTimer: NodeJS.Timeout | null = null;
if (env.NODE_ENV !== 'test') {
  emailTimer = setInterval(() => {
    processEmailQueueBatch().catch((err) => {
      console.error('[igter-api] Erreur file dattente e-mails :', err);
    });
  }, 60_000);
}

process.on('SIGTERM', () => {
  if (emailTimer) clearInterval(emailTimer);
  server.close(() => process.exit(0));
});
