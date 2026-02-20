import { z } from "zod";
import dotenvFlow from "dotenv-flow";

const stage = process.env.APP_STAGE ?? process.env.NODE_ENV;
dotenvFlow.config({ node_env: stage });

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "staging", "production"])
		.default("development"),
	APP_STAGE: z
		.enum(["development", "test", "staging", "production"])
		.optional(),
	PORT: z.coerce.number().int().positive().default(3000),
	API_PREFIX: z.string().default("/api"),
	API_VERSION: z.string().default("v1"),
	API_SUPPORTED_VERSIONS: z.string().default("v1"),
	API_VERSION_HEADER_NAME: z.string().default("X-API-Version"),
	API_VERSION_STRICT: z.string().default("false"),
	CORS_ORIGINS: z.string().default(""),
	LOG_LEVEL: z
		.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"])
		.default("info"),
	BACKEND_BUILD_SHA: z.string().optional(),
});

function parseBoolean(value: string): boolean {
	return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

function parseCsv(value: string): string[] {
	return value
		.split(",")
		.map((item) => item.trim())
		.filter(Boolean);
}

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
	const details = parsedEnv.error.issues
		.map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
		.join("; ");

	throw new Error(`Invalid environment configuration: ${details}`);
}

const rawEnv = parsedEnv.data;

const apiPrefix = rawEnv.API_PREFIX.startsWith("/")
	? rawEnv.API_PREFIX
	: `/${rawEnv.API_PREFIX}`;
const supportedApiVersions = parseCsv(rawEnv.API_SUPPORTED_VERSIONS);

if (!supportedApiVersions.includes(rawEnv.API_VERSION)) {
	throw new Error(
		`API_VERSION (${rawEnv.API_VERSION}) must be included in API_SUPPORTED_VERSIONS (${rawEnv.API_SUPPORTED_VERSIONS})`,
	);
}

export const env = Object.freeze({
	nodeEnv: rawEnv.NODE_ENV,
	appStage: rawEnv.APP_STAGE ?? rawEnv.NODE_ENV,
	port: rawEnv.PORT,
	apiPrefix,
	apiVersion: rawEnv.API_VERSION,
	supportedApiVersions,
	apiVersionHeaderName: rawEnv.API_VERSION_HEADER_NAME,
	apiVersionStrict: parseBoolean(rawEnv.API_VERSION_STRICT),
	corsOrigins: parseCsv(rawEnv.CORS_ORIGINS),
	logLevel: rawEnv.LOG_LEVEL,
	backendBuildSha: rawEnv.BACKEND_BUILD_SHA?.trim() || "",
	startedAt: new Date().toISOString(),
});

export type AppEnv = typeof env;
