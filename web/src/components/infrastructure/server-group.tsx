import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusLabel } from "@/components/ui/status";
import { Server } from "lucide-react";
import type { InfraServer, InfraService } from "@/types";

const environmentLabel: Record<InfraServer["environment"], string> = {
  production: "Production",
  development: "Development",
  ai: "AI Server",
};

export function ServerGroup({ server, services }: { server: InfraServer; services: InfraService[] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-elevated text-subtle">
            <Server className="size-4" />
          </div>
          <div>
            <CardTitle>{server.name}</CardTitle>
            <p className="text-xs text-subtle">{environmentLabel[server.environment]}</p>
          </div>
        </div>
        <StatusLabel status={server.status} />
      </CardHeader>
      <CardContent className="flex flex-col divide-y divide-border pt-0">
        {services.length === 0 ? (
          <p className="py-3 text-sm text-subtle">No services on this server yet.</p>
        ) : (
          services.map((service) => (
            <div key={service.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm text-foreground">{service.name}</p>
                {service.description && <p className="text-xs text-subtle">{service.description}</p>}
              </div>
              <StatusLabel status={service.status} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
