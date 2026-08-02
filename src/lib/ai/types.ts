import { z } from "zod";

export type AIMessage = { role: "system" | "user" | "assistant"; content: string };

export type AIGenerationOptions = { temperature?: number; maxTokens?: number };

export interface AIProvider {
  generate(messages: AIMessage[], options?: AIGenerationOptions): Promise<string>;
  structuredGenerate<T>(messages: AIMessage[], schema: z.ZodType<T>, options?: AIGenerationOptions): Promise<T>;
  embed(input: string): Promise<number[]>;
  classify<T>(messages: AIMessage[], schema: z.ZodType<T>): Promise<T>;
}

export class AIProviderUnavailableError extends Error {
  constructor(message = "AI provider is not configured or unavailable.") {
    super(message);
    this.name = "AIProviderUnavailableError";
  }
}
