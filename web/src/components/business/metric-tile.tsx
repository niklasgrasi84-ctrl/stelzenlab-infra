import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/ui/sparkline";
import { DemoBadge } from "@/components/ui/status";
import { formatCurrency, formatPercent } from "@/lib/format";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BusinessMetric } from "@/types";

function formatValue(metric: BusinessMetric) {
  if (metric.unit === "currency") return formatCurrency(metric.value, metric.currency);
  if (metric.unit === "percent") return formatPercent(metric.value);
  return new Intl.NumberFormat("de-DE").format(metric.value);
}

export function MetricTile({ metric }: { metric: BusinessMetric }) {
  const positive = (metric.changePct ?? 0) >= 0;
  const TrendIcon = positive ? TrendingUp : TrendingDown;

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{metric.label}</p>
        <DemoBadge />
      </div>
      <p className="text-2xl font-semibold tracking-tight text-foreground">{formatValue(metric)}</p>
      {metric.changePct != null && (
        <div className={cn("flex items-center gap-1 text-xs font-medium", positive ? "text-success" : "text-danger")}>
          <TrendIcon className="size-3.5" />
          {positive ? "+" : ""}
          {metric.changePct.toFixed(1)}%
          <span className="font-normal text-subtle">vs. last period</span>
        </div>
      )}
      {metric.trend && <Sparkline points={metric.trend} positive={positive} />}
    </Card>
  );
}
