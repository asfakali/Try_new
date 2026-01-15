/**
 * Agentica provider type definitions.
 *
 * This file defines the settings schema for the Agentica provider,
 * including the fields required for authentication and plan management.
 *
 * The definitions are deliberately minimal to avoid pulling in the full
 * Agentica UI or branding. They can be expanded later as needed.
 */

import type { ProviderName } from "../provider-settings.js";

/**
 * Settings specific to the Agentica provider.
 *
 * - `apiKey`: The secret API key obtained after logging in.
 * - `planId`: Identifier of the currently selected subscription plan.
 * - `email`: Optional user email for display purposes.
 */
export interface AgenticaProviderSettings {
	/** The provider name – always "agentica". */
	provider: ProviderName;
	/** API key used for authenticating requests to Agentica. */
	apiKey: string;
	/** Currently selected plan identifier. */
	planId?: string;
	/** Optional user email for UI display. */
	email?: string;
}

/**
 * Default settings for a newly added Agentica provider.
 *
 * The `apiKey` is empty until the user logs in.
 */
export const defaultAgenticaSettings: AgenticaProviderSettings = {
	provider: "agentica",
	apiKey: "",
	planId: undefined,
	email: undefined,
};

/**
 * List of model identifiers supported by Agentica.
 *
 * This list can be extended when new models become available.
 */
export const agenticaModelIds = [
	"agentica-llama-2-7b",
	"agentica-llama-2-13b",
	"agentica-mistral-7b",
] as const;

/**
 * Type representing a supported model identifier.
 */
export type AgenticaModelId = (typeof agenticaModelIds)[number];