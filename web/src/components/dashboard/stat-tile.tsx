import { Card } from "@/components/ui/card";
import { DemoBadge } from "@/components/ui/status";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  demo = true,
  accent = false,
  className,
}: {
  label: string;
  value: string;
  demo?: boolean;
  accent?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col gap-2 p-5", className)}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        {demo && <DemoBadge />}
      </div>
      <p className={cn("text-2xl font-semibold tracking-tight", accent ? "text-accent" : "text-foreground")}>
        {value}
      </p>
    </Card>
  );
}
