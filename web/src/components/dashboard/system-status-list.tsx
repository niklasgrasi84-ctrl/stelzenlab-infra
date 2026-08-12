import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusLabel } from "@/components/ui/status";
import type { IntegrationDefinition } from "@/types";

export function SystemStatusList({ integrations }: { integrations: IntegrationDefinition[] }) {
  const core = integrations.filter((i) =>
    ["hermes", "twentyCrm", "supabase", "n8n", "infrastructure"].includes(i.key)
  );

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>System Status</CardTitle>
        <Link href="/settings/integrations" className="text-xs font-medium text-accent hover:underline">
          Manage
        </Link>
      </CardHeader>
      <CardContent className="flex flex-col divide-y divide-border">
        {core.map((integration) => (
          <div key={integration.key} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
            <span className="text-sm text-foreground">{integration.name}</span>
            <StatusLabel status={integration.status} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
