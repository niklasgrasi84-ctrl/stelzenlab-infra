import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { IntegrationRow } from "@/components/integrations/integration-row";
import { getIntegrations } from "@/config/integrations";
import type { IntegrationCategory } from "@/types";

export const metadata: Metadata = { title: "Integrations" };

const categoryOrder: IntegrationCategory[] = ["ai", "database", "crm", "automation", "infrastructure", "productivity"];
const categoryLabel: Record<IntegrationCategory, string> = {
  ai: "AI",
  database: "Database",
  crm: "CRM",
  automation: "Automation",
  infrastructure: "Infrastructure",
  productivity: "Productivity",
};

export default function IntegrationsPage() {
  const integrations = getIntegrations();

  return (
    <div className="flex flex-col gap-6">
      <Link href="/settings" className="flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-foreground">
        <ArrowLeft className="size-3.5" /> Settings
      </Link>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Integrations</h1>
        <p className="mt-1 max-w-2xl text-muted">
          Every external system Stelzen Lab OS can connect to. Nothing here is faked — set the listed environment
          variables in your deployment and the corresponding status flips from <span className="text-foreground">Not configured</span> to{" "}
          <span className="text-foreground">Connected</span> automatically, with no code changes.
        </p>
      </div>

      {categoryOrder.map((category) => {
        const items = integrations.filter((i) => i.category === category);
        if (items.length === 0) return null;
        return (
          <Card key={category} className="overflow-hidden">
            <CardHeader className="border-b border-border">
              <CardTitle className="text-xs font-semibold uppercase tracking-wide text-subtle">
                {categoryLabel[category]}
              </CardTitle>
            </CardHeader>
            <div className="divide-y divide-border">
              {items.map((integration) => (
                <IntegrationRow key={integration.key} integration={integration} />
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
