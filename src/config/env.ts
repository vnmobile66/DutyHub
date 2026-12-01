import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGIN: z.string().default('*'),
  INITIAL_HR_EMAIL: z.string().email().optional().or(z.literal('')),
  INITIAL_HR_PASSWORD: z.string().min(12).optional().or(z.literal('')),
  INITIAL_HR_EMPLOYEE_CODE: z.string().min(1).default('HR001')
});

export const env = schema.parse(process.env);
