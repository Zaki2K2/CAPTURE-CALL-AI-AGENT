import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/capture_mvp'),
  CORS_ORIGIN: z.string().default('*'),
  LOG_LEVEL: z.string().default('info'),
  ZAPIER_CALL_ENDED_WEBHOOK_URL: z.string().optional().default(''),
  VAPI_WEBHOOK_SECRET: z.string().optional().default(''),
  CALENDLY_WEBHOOK_SIGNING_KEY: z.string().optional().default(''),
  WEBHOOK_SECURITY_ENABLED: z.coerce.boolean().default(false)
});

export const env = envSchema.parse(process.env);
