import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  ALLOWED_ORIGINS: z
    .string()
    .default('http://localhost:8081,http://localhost:19006,http://localhost:3000'),
  MAGMA_API_BASE_URL: z.string().url().default('https://vsi.esdm.go.id/data'),
  MAGMA_APP_ID: z.string().default('PLACEHOLDER_APP_ID'),
  MAGMA_SECRET_KEY: z.string().default('PLACEHOLDER_SECRET_KEY'),
  MAGMA_BEARER_TOKEN: z.string().optional().default(''),
  // Hard minimum 60 seconds (well above MAGMA Hackathon minimum of 3 seconds)
  POLL_INTERVAL_SECONDS: z.coerce.number().int().min(60).max(86400).default(300),
  CACHE_TTL_SECONDS: z.coerce.number().int().min(60).max(86400).default(600),
  ENABLE_PUBLIC_GEOHAZARD_LIVE: z
    .string()
    .default('true')
    .transform((v) => v.toLowerCase() !== 'false'),
  ENABLE_OPEN_METEO_LIVE: z
    .string()
    .default('true')
    .transform((v) => v.toLowerCase() !== 'false'),
  FIREBASE_SERVICE_ACCOUNT_PATH: z.string().optional().default(''),
  FIREBASE_SERVICE_ACCOUNT_BASE64: z.string().optional().default(''),
  ADMIN_API_KEY: z.string().optional().default(''),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsed.data;

const hasRealMagmaCredentials =
  Boolean(rawEnv.MAGMA_BEARER_TOKEN) ||
  (Boolean(rawEnv.MAGMA_APP_ID) &&
    Boolean(rawEnv.MAGMA_SECRET_KEY) &&
    !rawEnv.MAGMA_APP_ID.startsWith('PLACEHOLDER') &&
    !rawEnv.MAGMA_SECRET_KEY.startsWith('PLACEHOLDER'));

export const env = {
  ...rawEnv,
  allowedOriginsList: rawEnv.ALLOWED_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  hasRealMagmaCredentials,
};
