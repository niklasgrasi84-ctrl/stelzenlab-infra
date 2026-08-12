import { Badge } from "@/components/ui/badge";
import type { PipelineStage } from "@/types";

const stageConfig: Record<PipelineStage, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
  new: { label: "New", variant: "default" },
  contacted: { label: "Contacted", variant: "info" },
  interested: { label: "Interested", variant: "accent" },
  appointment: { label: "Appointment", variant: "accent" },
  proposal: { label: "Proposal", variant: "warning" },
  customer: { label: "Customer", variant: "success" },
  lost: { label: "Lost", variant: "danger" },
};

export const pipelineStages: PipelineStage[] = [
  "new",
  "contacted",
  "interested",
  "appointment",
  "proposal",
  "customer",
  "lost",
];

export function StageBadge({ stage }: { stage: PipelineStage }) {
  const cfg = stageConfig[stage];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}

export function stageLabel(stage: PipelineStage) {
  return stageConfig[stage].label;
}
