import { AgenticaProviderSettings } from "../../../packages/types/src/providers/agentica.js";

/**
 * Simple client for communicating with the Agentica API.
 *
 * The current implementation provides only the methods required by the UI
 * components (e.g., `getModels` is used as a stub for fetching plans).
 * Additional methods can be added later (e.g., chat completions, plan upgrades).
 */
export class AgenticaClient {
  private baseUrl: string = "https://api.agentica.ai/v1";
  private settings: AgenticaProviderSettings;

  constructor(settings: AgenticaProviderSettings) {
    this.settings = settings;
  }

  /** Build the Authorization header using the stored API key. */
  private getAuthHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (this.settings.apiKey) {
      headers["Authorization"] = `Bearer ${this.settings.apiKey}`;
    }
    return headers;
  }

  /** Helper to perform a POST request and parse JSON response. */
  private async post<T>(endpoint: string, body: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Agentica API error ${response.status}: ${errorText || response.statusText}`
      );
    }

    return (await response.json()) as T;
  }

  /** Helper to perform a GET request and parse JSON response. */
  private async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Agentica API error ${response.status}: ${errorText || response.statusText}`
      );
    }

    return (await response.json()) as T;
  }

  /**
   * Fetch the list of models (used as a placeholder for the list of plans).
   *
   * The real Agentica API would expose a `/v1/plans` endpoint; until that
   * exists we reuse the models list as a stand‑in.
   *
   * @returns An array of model IDs (strings).
   */
  async getModels(): Promise<string[]> {
    // Expected response shape: { data: [{ id: "model‑xyz" }, ...] }
    const result = await this.get<{ data: { id: string }[] }>("/models");
    return result.data.map((m) => m.id);
  }

  /**
   * Placeholder for a chat completion request.
   *
   * @param modelId The model to use.
   * @param messages Array of chat messages.
   * @returns The completion text.
   */
  async chatCompletion(
    modelId: string,
    messages: { role: string; content: string }[]
  ): Promise<string> {
    const payload = {
      model: modelId,
      messages,
    };
    const response = await this.post<{ choices: { message: { content: string } }[] }>(
      "/chat/completions",
      payload
    );
    return response.choices[0].message.content;
  }

  /**
   * Placeholder for upgrading/downgrading a plan.
   *
   * @param planId The target plan identifier.
   * @returns Confirmation message or throws on error.
   */
  async upgradePlan(planId: string): Promise<string> {
    const payload = { planId };
    const response = await this.post<{ success: boolean; message: string }>(
      "/plans/upgrade",
      payload
    );
    if (!response.success) {
      throw new Error(`Plan upgrade failed: ${response.message}`);
    }
    return response.message;
  }
}