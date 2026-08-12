import type { Metadata } from "next";
import { Workflow } from "lucide-react";
import { AutomationCard } from "@/components/automations/automation-card";
import { IntegrationStatusBanner } from "@/components/integrations/integration-status-banner";
import { EmptyState } from "@/components/ui/empty-state";
import { getAutomationProvider } from "@/services/automation/automation.service";
import { getIntegration } from "@/config/integrations";

export const metadata: Metadata = { title: "Automations" };

export default async function AutomationsPage() {
  const automations = await getAutomationProvider().getAutomations();
  const integration = getIntegration("n8n")!;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Automations</h1>
        <p className="mt-1 text-muted">Workflows running across Stelzen Lab.</p>
      </div>

      <IntegrationStatusBanner name={integration.name} status={integration.status} publicEndpoint={integration.publicEndpoint} />

      {automations.length === 0 ? (
        <EmptyState
          icon={Workflow}
          title="No automations yet."
          description="Workflows you connect through n8n will show up here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {automations.map((automation) => (
            <AutomationCard key={automation.id} automation={automation} />
          ))}
        </div>
      )}
    </div>
  );
}
