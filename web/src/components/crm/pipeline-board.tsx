import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import type { Lead } from "@/types";
import { pipelineStages, stageLabel } from "./stage-badge";

export function PipelineBoard({ leads }: { leads: Lead[] }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {pipelineStages.map((stage) => {
        const stageLeads = leads.filter((l) => l.stage === stage);
        const stageValue = stageLeads.reduce((sum, l) => sum + l.value, 0);
        return (
          <div key={stage} className="flex w-64 shrink-0 flex-col gap-3">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-foreground">{stageLabel(stage)}</p>
                <Badge variant="default">{stageLeads.length}</Badge>
              </div>
              {stageValue > 0 && <p className="text-xs text-subtle">{formatCurrency(stageValue)}</p>}
            </div>
            <div className="flex flex-col gap-2.5">
              {stageLeads.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border px-3 py-6 text-center text-xs text-subtle">
                  No leads
                </div>
              ) : (
                stageLeads.map((lead) => (
                  <div key={lead.id} className="rounded-lg border border-border bg-surface p-3.5 transition-colors hover:border-border-strong">
                    <p className="text-sm font-medium text-foreground">{lead.company}</p>
                    <p className="mt-0.5 text-xs text-muted">{lead.name}</p>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span className="text-subtle">{lead.nextAction ?? "—"}</span>
                      <span className="font-medium text-foreground">{formatCurrency(lead.value, lead.currency)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
