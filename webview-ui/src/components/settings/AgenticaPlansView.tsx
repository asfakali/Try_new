import React, { useEffect, useState } from "react";
import { useExtensionState } from "../../context/ExtensionStateContext.js";
import { AgenticaClient } from "../../services/AgenticaClient.js";

/**
 * Plans view for the Agentica provider.
 *
 * This component fetches the list of available plans (simulated here
 * by using the model list endpoint) and allows the user to select a
 * plan. The selected plan ID is stored in the provider settings.
 *
 * In a full implementation the backend would expose a dedicated
 * `/v1/plans` endpoint; for now we reuse the models list as a stub.
 */
export function AgenticaPlansView() {
  const { providerSettings, updateProviderSettings } = useExtensionState();
  const settings = providerSettings.agentica;

  const [plans, setPlans] = useState<string[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string | undefined>(
    settings?.planId,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!settings?.apiKey) {
      setError("Please log in to view plans.");
      return;
    }
    setLoading(true);
    const client = new AgenticaClient(settings);
    client
      .getModels() // placeholder for real plans endpoint
      .then((models) => {
        setPlans(models);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message ?? "Failed to load plans.");
        setLoading(false);
      });
  }, [settings?.apiKey]);

  const handleSelect = (planId: string) => {
    setSelectedPlan(planId);
    updateProviderSettings("agentica", { ...settings, planId });
  };

  if (error) {
    return <div className="agentica-plans-view error">{error}</div>;
  }

  return (
    <div className="agentica-plans-view">
      <h3>Agentica Plans</h3>
      {loading ? (
        <p>Loading plans…</p>
      ) : (
        <ul>
          {plans.map((plan) => (
            <li key={plan}>
              <label>
                <input
                  type="radio"
                  name="agentica-plan"
                  value={plan}
                  checked={selectedPlan === plan}
                  onChange={() => handleSelect(plan)}
                />
                {plan}
              </label>
            </li>
          ))}
        </ul>
      )}
      <button
        onClick={() => {
          // Placeholder: in a real UI this would close the modal
          console.log("Plan selection saved:", selectedPlan);
        }}
        disabled={!selectedPlan}
      >
        Save Plan
      </button>
    </div>
  );
}