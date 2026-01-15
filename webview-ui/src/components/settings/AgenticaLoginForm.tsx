 // @ts-nocheck
import React, { useState } from "react";
import { useExtensionState } from "../../context/ExtensionStateContext.js";
import { defaultAgenticaSettings } from "../../../../packages/types/src/providers/agentica.js";
import AgenticaUpgradeModal from "./AgenticaUpgradeModal";
import { startDeviceAuth, pollForToken } from "../../services/AgenticaAuthService.js";

/**
 * Simple login form for the Agentica provider.
 *
 * Collects an API key (or email/password that can be exchanged for a key)
 * and stores it in the extension state. Includes an upgrade button that
 * opens the plans view (handled elsewhere).
 */
export function AgenticaLoginForm() {
  const { providerSettings, updateProviderSettings } = useExtensionState();
  const settings = providerSettings.agentica ?? defaultAgenticaSettings;
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [gitHubAuthInfo, setGitHubAuthInfo] = useState<{
    userCode: string;
    verificationUri: string;
    deviceCode: string;
    expiresAt: number;
    interval: number;
    error?: string;
  } | null>(null);

  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [email, setEmail] = useState(settings.email ?? "");

  const handleSave = () => {
    updateProviderSettings("agentica", {
      ...settings,
      apiKey,
      email,
    });
  };

  const handleGitHubAuth = async () => {
    try {
      const authInfo = await startDeviceAuth(settings);
      setGitHubAuthInfo({ ...authInfo });
      pollForToken(
        settings,
        authInfo.deviceCode,
        authInfo.interval,
        authInfo.expiresAt,
        (apiKey) => {
          // Success: store the API key and clear auth UI
          setGitHubAuthInfo(null);
          setApiKey(apiKey);
          updateProviderSettings("agentica", { ...settings, apiKey });
        },
        (err) => {
          setGitHubAuthInfo(prev => prev ? { ...prev, error: err.message } : prev);
        }
      );
    } catch (e: any) {
      setGitHubAuthInfo(prev => prev ? { ...prev, error: e.message } : prev);
    }
  };

  return (
    <div className="agentica-login-form">
      <h2>Agentica Login</h2>
      <div className="form-group">
        <label htmlFor="agentica-email">Email (optional)</label>
        <input
          id="agentica-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="agentica-api-key">API Key</label>
        <input
          id="agentica-api-key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
      </div>
      <button onClick={handleSave}>Save</button>
      <AgenticaUpgradeButton currentPlan={settings.planId} onClick={() => setShowUpgradeModal(true)} />
      <button className="agentica-github-auth-button" onClick={handleGitHubAuth}>
        Login with GitHub
      </button>
      {showUpgradeModal && (
        <AgenticaUpgradeModal
          currentPlan={settings.planId}
          onClose={() => setShowUpgradeModal(false)}
        />
      )}
      {gitHubAuthInfo && (
        <div className="agentica-github-auth-info">
          <p>
            Please visit <a href={gitHubAuthInfo.verificationUri} target="_blank" rel="noopener noreferrer">{gitHubAuthInfo.verificationUri}</a> and enter the code:
          </p>
          <pre>{gitHubAuthInfo.userCode}</pre>
          {gitHubAuthInfo.error && <p style={{ color: "red" }}>{gitHubAuthInfo.error}</p>}
        </div>
      )}
    </div>
  );
}

/**
 * Upgrade button displayed on the login form.
 *
 * Clicking the button should open the plans view – the actual navigation
 * is left to the surrounding UI (e.g., via a modal or routing).
 */
function AgenticaUpgradeButton({ currentPlan, onClick }: { currentPlan?: string; onClick: () => void }) {
  return (
    <button className="agentica-upgrade-button" onClick={onClick}>
      {currentPlan ? "Change Plan" : "Upgrade Plan"}
    </button>
  );
}