import type { BusinessMetric } from "../../types/domain.js";

/** No live business-metrics source is defined yet — always mock, same swap point as every other domain once one exists. */
export async function getBusinessMetrics(): Promise<BusinessMetric[]> {
  return [
    { key: "mrr", label: "MRR", value: 18400, unit: "currency", currency: "EUR", changePct: 8.2 },
    { key: "active_customers", label: "Active Customers", value: 19, unit: "count", changePct: 5.6 },
    { key: "pipeline_value", label: "Pipeline Value", value: 15900, unit: "currency", currency: "EUR", changePct: -2.1 },
  ];
}
