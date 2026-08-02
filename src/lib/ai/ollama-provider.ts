import "server-only";

import { getServerEnvironment } from "@/lib/env";
import { AIProviderUnavailableError, type AIGenerationOptions, type AIMessage, type AIProvider } from "@/lib/ai/types";
import { z } from "zod";

type OllamaGenerateResponse = { response?: string };
type OllamaEmbeddingResponse = { embedding?: number[] };

export class OllamaProvider implements AIProvider {
  private readonly baseUrl: string;
  private readonly model: string;

  constructor() {
    const environment = getServerEnvironment();
    if (!environment.OLLAMA_BASE_URL || !environment.OLLAMA_MODEL) throw new AIProviderUnavailableError();
    this.baseUrl = environment.OLLAMA_BASE_URL.replace(/\/$/, "");
    this.model = environment.OLLAMA_MODEL;
  }

  async generate(messages: AIMessage[], options: AIGenerationOptions = {}) {
    const prompt = messages.map((message) => `${message.role.toUpperCase()}: ${message.content}`).join("\n\n");
    const response = await this.request<OllamaGenerateResponse>("/api/generate", { model: this.model, prompt, stream: false, options: { temperature: options.temperature, num_predict: options.maxTokens } });
    if (!response.response) throw new AIProviderUnavailableError("Ollama returned an empty response.");
    return response.response;
  }

  async structuredGenerate<T>(messages: AIMessage[], schema: z.ZodType<T>, options?: AIGenerationOptions) {
    const output = await this.generate([...messages, { role: "system", content: "Return only valid JSON. Do not infer missing facts; use null or not_found as instructed." }], options);
    let parsed: unknown;
    try { parsed = JSON.parse(output); } catch { throw new AIProviderUnavailableError("Ollama returned invalid JSON for a structured task."); }
    return schema.parse(parsed);
  }

  async embed(input: string) {
    const response = await this.request<OllamaEmbeddingResponse>("/api/embeddings", { model: this.model, prompt: input });
    if (!response.embedding) throw new AIProviderUnavailableError("Ollama did not return an embedding.");
    return response.embedding;
  }

  classify<T>(messages: AIMessage[], schema: z.ZodType<T>) { return this.structuredGenerate(messages, schema); }

  private async request<T>(path: string, body: unknown): Promise<T> {
    try {
      const response = await fetch(`${this.baseUrl}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new AIProviderUnavailableError(`Ollama request failed with ${response.status}.`);
      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof AIProviderUnavailableError) throw error;
      throw new AIProviderUnavailableError("Unable to reach Ollama.");
    }
  }
}
