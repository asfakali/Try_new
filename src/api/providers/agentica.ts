/**
 * Minimal API handler for the Agentica provider.
 *
 * Provides functions to interact with Agentica's backend for chat
 * completions and model listings. These can be expanded later
 * to include streaming, billing, and other endpoints.
 */

import type { AgenticaProviderSettings } from "../../packages/types/src/providers/agentica.js";

/**
 * Generic request helper for Agentica.
 *
 * @param settings - Provider settings containing the API key.
 * @param endpoint - API endpoint (e.g., "/v1/chat/completions").
 * @param body - Request payload.
 * @returns Parsed JSON response.
 */
export async function callAgentica(
  settings: AgenticaProviderSettings,
  endpoint: string,
  body: Record<string, unknown>,
): Promise<unknown> {
  if (!settings.apiKey) {
    throw new Error("Agentica API key missing – please log in first.");
  }

  const response = await fetch(`https://api.agentica.ai${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Agentica request failed ${response.status}: ${text}`);
  }

  return response.json();
}

/**
 * Retrieve the list of models available to the authenticated user.
 *
 * @param settings - Provider settings with a valid API key.
 * @returns Array of model identifiers.
 */
export async function listAgenticaModels(
  settings: AgenticaProviderSettings,
): Promise<string[]> {
  const result = await callAgentica(settings, "/v1/models", {});
  // Expected shape: { data: [{ id: string }, …] }
  return (result as any).data?.map((m: any) => m.id) ?? [];
}