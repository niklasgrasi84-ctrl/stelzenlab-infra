import { StatusLabel } from "@/components/ui/status";
import type { IntegrationDefinition } from "@/types";

export function IntegrationRow({ integration }: { integration: IntegrationDefinition }) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{integration.name}</p>
        <p className="mt-0.5 text-sm text-muted">{integration.description}</p>
        {integration.publicEndpoint && (
          <p className="mt-1.5 truncate font-mono text-xs text-subtle">{integration.publicEndpoint}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {integration.requiredEnvVars.map((v) => (
            <code key={v} className="rounded-md bg-elevated px-2 py-0.5 text-[11px] text-subtle">
              {v}
            </code>
          ))}
        </div>
      </div>
      <div className="shrink-0 sm:text-right">
        <StatusLabel status={integration.status} />
      </div>
    </div>
  );
}
