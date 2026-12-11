import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';
import { buildApp } from './app.js';

const currentDir = dirname(fileURLToPath(import.meta.url));
// Load monorepo root .env first, then allow package-local .env overrides if present.
dotenv.config({ path: resolve(currentDir, '../../../.env') });
dotenv.config({ path: resolve(currentDir, '../.env'), override: true });

const envSchema = z.object({
  HOST: z.string().default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

const env = envSchema.parse(process.env);
const app = await buildApp({ corsOrigin: env.CORS_ORIGIN });

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Shutting down API server');
  try {
    await app.close();
    process.exit(0);
  } catch (error) {
    app.log.error(error, 'Error during server shutdown');
    process.exit(1);
  }
};

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: env.HOST, port: env.PORT });
} catch (error) {
  app.log.error(error, 'Failed to start API server');
  process.exit(1);
}
