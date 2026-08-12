import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency, formatRelativeTime } from "@/lib/format";
import type { Lead } from "@/types";
import { Users } from "lucide-react";
import { StageBadge } from "./stage-badge";

export function LeadsList({ leads }: { leads: Lead[] }) {
  if (leads.length === 0) {
    return <EmptyState icon={Users} title="No leads yet." description="New leads will show up here as they come in." />;
  }

  return (
    <Card className="divide-y divide-border overflow-hidden">
      {leads.map((lead) => (
        <div key={lead.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">{lead.company}</p>
            <p className="truncate text-xs text-muted">{lead.name}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:shrink-0">
            <StageBadge stage={lead.stage} />
            <div className="min-w-24">
              <p className="text-subtle">Last contact</p>
              <p className="text-foreground">{formatRelativeTime(lead.lastContactAt)}</p>
            </div>
            <div className="min-w-32">
              <p className="text-subtle">Next action</p>
              <p className="truncate text-foreground">{lead.nextAction ?? "—"}</p>
            </div>
            <div className="min-w-20 text-right sm:text-left">
              <p className="text-subtle">Value</p>
              <p className="font-medium text-foreground">{formatCurrency(lead.value, lead.currency)}</p>
            </div>
          </div>
        </div>
      ))}
    </Card>
  );
}
