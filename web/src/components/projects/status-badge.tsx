import { Badge } from "@/components/ui/badge";
import type { ProjectStatus } from "@/types";

const statusConfig: Record<ProjectStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
  planning: { label: "Planning", variant: "info" },
  active: { label: "Active", variant: "success" },
  exploration: { label: "Exploration", variant: "accent" },
  paused: { label: "Paused", variant: "warning" },
  done: { label: "Done", variant: "default" },
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = statusConfig[status];
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
