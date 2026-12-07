import 'dotenv/config';
import { z } from 'zod';
import path from 'node:path';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL est requis pour MySQL'),
  SESSION_SECRET: z
    .string()
    .min(32, 'SESSION_SECRET doit contenir au moins 32 caracteres')
    .default('dev-only-change-me-session-secret-min-32-chars'),
  SESSION_INACTIVITY_MINUTES: z.coerce.number().int().positive().default(30),
  TOTP_ISSUER: z.string().default('IGTER-RDC'),
  PRIVATE_STORAGE_PATH: z.string().default('./storage/private/saisines'),
  PUBLIC_UPLOAD_PATH: z.string().default('./storage/public/media'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default('ne-pas-repondre@igter.gouv.cd'),
  ATTRIBUTION_SLA_BUSINESS_DAYS: z.coerce.number().int().positive().default(5),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Configuration invalide (.env) :', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === 'production' &&
  parsed.data.SESSION_SECRET.startsWith('dev-only-')
) {
  console.error('SESSION_SECRET de developpement interdit en production.');
  process.exit(1);
}

export const env = {
  ...parsed.data,
  privateStorageDir: path.resolve(process.cwd(), parsed.data.PRIVATE_STORAGE_PATH),
  publicUploadDir: path.resolve(process.cwd(), parsed.data.PUBLIC_UPLOAD_PATH),
};
