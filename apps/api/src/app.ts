import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { securityHeaders } from './middlewares/security.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { adminContentRouter, publicContentRouter } from './modules/content/content.routes.js';
import { adminSaisinesRouter, publicSaisinesRouter } from './modules/saisines/saisines.routes.js';
import { newsletterRouter } from './modules/newsletter/newsletter.routes.js';
import { auditRouter } from './modules/audit/audit.routes.js';
import { assistantRouter } from './modules/assistant/assistant.routes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(securityHeaders);
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'igter-api' });
  });

  app.use(
    '/media',
    (_req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(env.publicUploadDir)
  );

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/public', publicContentRouter);
  app.use('/api/admin/contents', adminContentRouter);
  app.use('/api/saisines', publicSaisinesRouter);
  app.use('/api/admin/saisines', adminSaisinesRouter);
  app.use('/api/newsletter', newsletterRouter);
  app.use('/api/audit', auditRouter);
  app.use('/api/assistant', assistantRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'Route API introuvable.' });
  });

  app.use(errorHandler);

  return app;
}
