import type { Metadata } from "next";
import { ServerGroup } from "@/components/infrastructure/server-group";
import { IntegrationStatusBanner } from "@/components/integrations/integration-status-banner";
import { getInfrastructureProvider } from "@/services/infrastructure/infrastructure.service";
import { getIntegration } from "@/config/integrations";

export const metadata: Metadata = { title: "Infrastructure" };

export default async function InfrastructurePage() {
  const provider = getInfrastructureProvider();
  const [servers, services] = await Promise.all([provider.getServers(), provider.getServices()]);
  const integration = getIntegration("infrastructure")!;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Infrastructure</h1>
        <p className="mt-1 text-muted">Servers and services powering Stelzen Lab.</p>
      </div>

      <IntegrationStatusBanner name={integration.name} status={integration.status} publicEndpoint={integration.publicEndpoint} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {servers.map((server) => (
          <ServerGroup key={server.id} server={server} services={services.filter((s) => s.serverId === server.id)} />
        ))}
      </div>
    </div>
  );
}
