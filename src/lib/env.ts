import "server-only";

import { z } from "zod";

const serverEnvironmentSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  REDIS_URL: z.string().url().optional(),
  OLLAMA_BASE_URL: z.string().url().optional(),
  OLLAMA_MODEL: z.string().min(1).optional(),
  SESSION_SECRET: z.string().min(32).optional(),
  DOCUMENT_STORAGE_PATH: z.string().min(1).optional(),
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
  GOOGLE_CLIENT_SECRET: z.string().min(1).optional(),
});

export type ServerEnvironment = z.infer<typeof serverEnvironmentSchema>;

export function getServerEnvironment(): ServerEnvironment {
  return serverEnvironmentSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
    OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL,
    OLLAMA_MODEL: process.env.OLLAMA_MODEL,
    SESSION_SECRET: process.env.SESSION_SECRET,
    DOCUMENT_STORAGE_PATH: process.env.DOCUMENT_STORAGE_PATH,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  });
}

export function getConfiguredServices() {
  const databaseUrl = z.string().url().safeParse(process.env.DATABASE_URL);
  const redisUrl = z.string().url().safeParse(process.env.REDIS_URL);
  const ollamaBaseUrl = z.string().url().safeParse(process.env.OLLAMA_BASE_URL);
  const ollamaModel = z.string().min(1).safeParse(process.env.OLLAMA_MODEL);
  return {
    database: databaseUrl.success ? "configured" : "not_configured",
    redis: redisUrl.success ? "configured" : "not_configured",
    ollama: ollamaBaseUrl.success && ollamaModel.success ? "configured" : "not_configured",
  } as const;
}
