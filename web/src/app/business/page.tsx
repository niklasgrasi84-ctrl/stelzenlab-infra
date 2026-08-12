import type { Metadata } from "next";
import { MetricTile } from "@/components/business/metric-tile";
import { getBusinessProvider } from "@/services/business/business.service";

export const metadata: Metadata = { title: "Business" };

export default async function BusinessPage() {
  const metrics = await getBusinessProvider().getMetrics();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Business</h1>
        <p className="mt-1 text-muted">Company performance at a glance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => (
          <MetricTile key={metric.key} metric={metric} />
        ))}
      </div>
    </div>
  );
}
