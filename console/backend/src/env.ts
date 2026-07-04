import 'dotenv/config';
import { z } from 'zod';

export const env = z
  .object({
    // Cloud Run のデフォルトに寄せる（未設定時の事故回避）
    PORT: z.coerce.number().int().min(1).max(65535).default(8080),
    DATABASE_URL: z.string(),
    FIREBASE_PROJECT_ID: z.string(),
    NODE_ENV: z
      .enum(['local', 'development', 'staging', 'production'])
      .default('development'),
  })
  .parse(process.env);
