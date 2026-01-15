 // @ts-nocheck
import React, { useEffect, useState } from "react";
import { useExtensionState } from "../../context/ExtensionStateContext.js";
import { AgenticaClient } from "../../services/AgenticaClient.js";

interface AgenticaUpgradeModalProps {
  /** Currently selected plan ID, if any */
  currentPlan?: string;
  /** Callback to close the modal */
  onClose: () => void;
}

/**
 * Modal that fetches available Agentica plans (using the models endpoint as a stub),
 * allows the user to select a plan, and performs an upgrade via the Agentica API.
 */
export default function AgenticaUpgradeModal({
  currentPlan,
  onClose,
}: AgenticaUpgradeModalProps) {
  const { providerSettings, updateProviderSettings } = useExtensionState();
  const settings = providerSettings.agentica;

  const [plans, setPlans] = useState<{ id: string; name: string; price: string }[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>(currentPlan);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  // Fetch plans on mount or when API key changes
  useEffect(() => {
    if (!settings?.apiKey) {
      setError("Please log in to view plans.");
      return;
    }
    setLoading(true);
    const client = new AgenticaClient(settings);
    client
      .getModels()
      .then(models => {
        // Transform model IDs into demo plan objects
        const demoPlans = models.map(id => ({
          id,
          name: id.replace("agentica-", "").toUpperCase(),
          price: "$?. / month", // placeholder price
        }));
        setPlans(demoPlans);
        setLoading(false);
      })
      .catch(e => {
        setError(e.message ?? "Failed to load plans.");
        setLoading(false);
      });
  }, [settings?.apiKey]);

  const handleUpgrade = async () => {
    if (!selectedPlan) return;
    setUpdating(true);
    setError(null);
    setMessage(null);
    try {
      const client = new AgenticaClient(settings);
      const resultMsg = await client.upgradePlan(selectedPlan);
      // Update provider settings with new planId
      updateProviderSettings("agentica", { ...settings, planId: selectedPlan });
      setMessage(resultMsg);
    } catch (e: any) {
      setError(e.message ?? "Upgrade failed.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} style={backdropStyle}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={modalStyle}>
        <h2>Upgrade / Change Plan</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        {message && <p style={{ color: "green" }}>{message}</p>}
        {loading ? (
          <p>Loading plans…</p>
        ) : (
          <ul>
            {plans.map(plan => (
              <li key={plan.id} style={planItemStyle}>
                <label>
                  <input
                    type="radio"
                    name="agentica-plan"
                    value={plan.id}
                    checked={selectedPlan === plan.id}
                    onChange={() => setSelectedPlan(plan.id)}
                  />
                  <strong>{plan.name}</strong> – {plan.price}
                </label>
              </li>
            ))}
          </ul>
        )}
        <div style={{ marginTop: "1rem" }}>
          <button
            onClick={handleUpgrade}
            disabled={!selectedPlan || updating}
            style={buttonStyle}
          >
            {updating ? "Upgrading…" : "Upgrade"}
          </button>
          <button onClick={onClose} style={{ ...buttonStyle, marginLeft: "0.5rem", backgroundColor: "#777" }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* Inline styles to avoid external CSS dependencies for this demo component */
const backdropStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(0,0,0,0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalStyle: React.CSSProperties = {
  backgroundColor: "#fff",
  padding: "1.5rem",
  borderRadius: "8px",
  maxWidth: "400px",
  width: "100%",
  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
};

const planItemStyle: React.CSSProperties = {
  marginBottom: "0.5rem",
};

const buttonStyle: React.CSSProperties = {
  padding: "0.5rem 1rem",
  backgroundColor: "#0066ff",
  color: "#fff",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};