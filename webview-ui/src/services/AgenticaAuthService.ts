import { AgenticaProviderSettings } from "../../../packages/types/src/providers/agentica.js";

/**
 * Service to handle GitHub Device Authorization flow for Agentica.
 * This is a simplified placeholder implementation. It assumes the Agentica API
 * provides `/auth/device` to obtain a device code and `/auth/token` to poll for
 * the access token.
 *
 * The functions return minimal data needed by the UI. In a production version
 * you would add proper error handling, retry logic, and secure storage of the
 * obtained API key.
 */
export interface DeviceAuthResponse {
  device_code: string;
  user_code: string;
  verification_uri: string;
  expires_in: number; // seconds
  interval: number; // seconds between polls
}

/**
 * Initiates the device flow and returns the user code and verification URI.
 * The caller can display these to the user.
 */
export async function startDeviceAuth(
  settings: AgenticaProviderSettings
): Promise<{ userCode: string; verificationUri: string; deviceCode: string; expiresAt: number; interval: number }> {
  const response = await fetch(`${BASE_URL}/auth/device`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ client_id: "kilocode-webview" }),
  });

  if (!response.ok) {
    const txt = await response.text();
    throw new Error(`Device auth request failed: ${txt || response.statusText}`);
  }

  const data: DeviceAuthResponse = await response.json();

  const now = Date.now();
  return {
    userCode: data.user_code,
    verificationUri: data.verification_uri,
    deviceCode: data.device_code,
    expiresAt: now + data.expires_in * 1000,
    interval: data.interval,
  };
}

/**
 * Polls the token endpoint until a token is issued or the device code expires.
 * Calls `onSuccess` with the received API key.
 */
export async function pollForToken(
  settings: AgenticaProviderSettings,
  deviceCode: string,
  intervalSec: number,
  expiresAt: number,
  onSuccess: (apiKey: string) => void,
  onError: (err: Error) => void
): Promise<void> {
  const poll = async () => {
    try {
      const resp = await fetch(`${BASE_URL}/auth/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ device_code: deviceCode, client_id: "kilocode-webview" }),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(`Token poll failed: ${txt || resp.statusText}`);
      }

      const result = await resp.json();

      // Expected shape: { access_token?: string, error?: string }
      if (result.access_token) {
        onSuccess(result.access_token);
        return; // stop polling
      }

      if (result.error && result.error !== "authorization_pending") {
        // Any error other than pending means we should abort
        throw new Error(`Auth error: ${result.error}`);
      }

      // Still pending – schedule next poll
      const now = Date.now();
      if (now < expiresAt) {
        setTimeout(poll, intervalSec * 1000);
      } else {
        throw new Error("Device code expired");
      }
    } catch (e) {
      onError(e as Error);
    }
  };

  // Start first poll after the specified interval
  setTimeout(poll, intervalSec * 1000);
}

/** Base URL for Agentica API */
const BASE_URL = "https://api.agentica.ai/v1";