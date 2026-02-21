import { z } from 'zod';
import { config } from 'dotenv';
import { SignOptions } from 'jsonwebtoken';

// Load environment-specific .env file based on NODE_ENV
const envFile = process.env.NODE_ENV === 'test' ? '.env.test' : '.env';
config({ path: envFile, debug: true });

const postgresUrlSchema = z
  .string()
  .trim()
  .refine((val) => val.startsWith('postgres://') || val.startsWith('postgresql://'), {
    message: 'DATABASE_URL must start with "postgres://" or "postgresql://"',
  });

const durationSchema = z
  .string()
  .trim()
  .regex(/^\d+[smhd]$/, {
    message: 'Duration must be like "30s", "15m", "1h", "7d"',
  }) as z.ZodType<SignOptions['expiresIn']>;

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  API_PREFIX: z.string().default('/api'),
  API_VERSION: z.string().default('v1'),
  API_SUPPORTED_VERSIONS: z.string().default('v1'),
  API_VERSION_HEADER_NAME: z.string().default('X-API-Version'),
  API_VERSION_STRICT: z.string().default('false'),
  CORS_ORIGINS: z.string().default(''),
  DEVICE_SESSION_MAX_PER_USER: z.coerce.number().int().positive().default(10),
  SWITCH_USER_ENABLED: z.string().default('true'),
  SWITCH_USER_REQUIRE_REASON: z.string().default('true'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  BACKEND_BUILD_SHA: z.string().optional(),

  // Database Configuration
  DATABASE_URL: postgresUrlSchema,

  // JWT Configuration
  JWT_SECRET: z.string().trim().min(10),
  JWT_ACCESS_EXPIRES_IN: durationSchema,
  JWT_REFRESH_EXPIRES_IN: durationSchema,
});

function parseBoolean(value: string): boolean {
  return ['1', 'true', 'yes', 'on'].includes(value.trim().toLowerCase());
}

function parseCsv(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Environment variable validation failed:\n');

  if (parsedEnv.error instanceof z.ZodError) {
    for (const issue of parsedEnv.error.issues) {
      console.error(`• ${issue.path.join('.')}: ${issue.message}`);
    }
  } else {
    console.error(parsedEnv.error);
  }

  process.exit(1); // Exit with failure
}

const rawEnv = parsedEnv.data;

const apiPrefix = rawEnv.API_PREFIX.startsWith('/') ? rawEnv.API_PREFIX : `/${rawEnv.API_PREFIX}`;
const supportedApiVersions = parseCsv(rawEnv.API_SUPPORTED_VERSIONS);

if (!supportedApiVersions.includes(rawEnv.API_VERSION)) {
  throw new Error(
    `API_VERSION (${rawEnv.API_VERSION}) must be included in API_SUPPORTED_VERSIONS (${rawEnv.API_SUPPORTED_VERSIONS})`
  );
}

export const env = Object.freeze({
  runtime: {
    nodeEnv: rawEnv.NODE_ENV,
    port: rawEnv.PORT,
    startedAt: new Date().toISOString(),
  },
  api: {
    prefix: apiPrefix,
    version: rawEnv.API_VERSION,
    supportedVersions: supportedApiVersions,
    versionHeaderName: rawEnv.API_VERSION_HEADER_NAME,
    versionStrict: parseBoolean(rawEnv.API_VERSION_STRICT),
    corsOrigins: parseCsv(rawEnv.CORS_ORIGINS),
  },
  auth: {
    deviceSessionMaxPerUser: rawEnv.DEVICE_SESSION_MAX_PER_USER,
    switchUserEnabled: parseBoolean(rawEnv.SWITCH_USER_ENABLED),
    switchUserRequireReason: parseBoolean(rawEnv.SWITCH_USER_REQUIRE_REASON),
  },
  logging: {
    level: rawEnv.LOG_LEVEL,
  },
  build: {
    backendBuildSha: rawEnv.BACKEND_BUILD_SHA?.trim() || '',
  },
  database: {
    url: rawEnv.DATABASE_URL,
  },
  jwt: {
    secret: rawEnv.JWT_SECRET,
    accessExpiresIn: rawEnv.JWT_ACCESS_EXPIRES_IN,
    refreshExpiresIn: rawEnv.JWT_REFRESH_EXPIRES_IN,
  },
});

export type AppEnv = typeof env;
