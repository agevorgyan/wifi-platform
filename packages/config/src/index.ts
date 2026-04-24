export const env = {
  DATABASE_URL: process.env.DATABASE_URL ?? '',
  JWT_SECRET: process.env.JWT_SECRET ?? '',
  MIKROTIK_HOST: process.env.MIKROTIK_HOST ?? '',
  MIKROTIK_USER: process.env.MIKROTIK_USER ?? '',
  MIKROTIK_PASS: process.env.MIKROTIK_PASS ?? '',
  NODE_ENV: process.env.NODE_ENV ?? 'development',
} as const;
