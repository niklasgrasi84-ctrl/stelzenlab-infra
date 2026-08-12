import Link from "next/link";
import { StatusLabel } from "@/components/ui/status";
import type { IntegrationStatus } from "@/types";

/**
 * The canonical "this integration isn't live yet" banner, per the
 * connected/disconnected/not_configured/error/coming_soon status model.
 * Shown above demo data so it's never mistaken for a real connection.
 */
export function IntegrationStatusBanner({
  name,
  status,
  publicEndpoint,
}: {
  name: string;
  status: IntegrationStatus;
  publicEndpoint?: string;
}) {
  if (status === "connected") return null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">{name}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <StatusLabel status={status} />
            {publicEndpoint && <span className="text-xs text-subtle">· {publicEndpoint}</span>}
          </div>
        </div>
      </div>
      <Link
        href="/settings/integrations"
        className="text-xs font-medium text-accent hover:underline sm:shrink-0"
      >
        Configure integration
      </Link>
    </div>
  );
}
