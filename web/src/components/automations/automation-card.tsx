import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPercent, formatRelativeTime } from "@/lib/format";
import type { Automation, AutomationStatus } from "@/types";
import { Zap } from "lucide-react";

const statusVariant: Record<AutomationStatus, React.ComponentProps<typeof Badge>["variant"]> = {
  active: "success",
  paused: "warning",
  error: "danger",
  not_configured: "default",
};
const statusLabel: Record<AutomationStatus, string> = {
  active: "Active",
  paused: "Paused",
  error: "Error",
  not_configured: "Not configured",
};

export function AutomationCard({ automation }: { automation: Automation }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-subtle">
            <Zap className="size-4" />
          </div>
          <p className="text-sm font-medium text-foreground">{automation.name}</p>
        </div>
        <Badge variant={statusVariant[automation.status]}>{statusLabel[automation.status]}</Badge>
      </div>
      <p className="text-sm text-muted">{automation.description}</p>
      <p className="text-xs text-subtle">Trigger: {automation.trigger}</p>
      <div className="mt-1 flex items-center gap-5 border-t border-border pt-3 text-xs">
        <div>
          <p className="text-subtle">Last run</p>
          <p className="text-foreground">{automation.lastRunAt ? formatRelativeTime(automation.lastRunAt) : "—"}</p>
        </div>
        <div>
          <p className="text-subtle">Success rate</p>
          <p className="text-foreground">{automation.successRate != null ? formatPercent(automation.successRate) : "—"}</p>
        </div>
        <div>
          <p className="text-subtle">Runs (30d)</p>
          <p className="text-foreground">{automation.runsLast30d ?? "—"}</p>
        </div>
      </div>
    </Card>
  );
}
