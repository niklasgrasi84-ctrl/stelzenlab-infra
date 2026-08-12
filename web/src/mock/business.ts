/**
 * MOCK DATA — demo business KPIs. Replace via services/business once a
 * real data source (Supabase views, billing provider, CRM) is connected.
 */
import type { BusinessMetric } from "@/types";

const trend = (base: number, points: number, growth: number) =>
  Array.from({ length: points }, (_, i) => Math.round(base * (1 + growth * (i / points))));

export const mockBusinessMetrics: BusinessMetric[] = [
  { key: "mrr", label: "MRR", value: 18400, unit: "currency", currency: "EUR", changePct: 8.2, trend: trend(15000, 12, 0.35) },
  { key: "revenue", label: "Revenue (30d)", value: 21200, unit: "currency", currency: "EUR", changePct: 6.4, trend: trend(17000, 12, 0.3) },
  { key: "new_leads", label: "New Leads (30d)", value: 42, unit: "count", changePct: 12.1, trend: trend(28, 12, 0.4) },
  { key: "conversion_rate", label: "Conversion Rate", value: 0.24, unit: "percent", changePct: 3.5, trend: trend(0.19, 12, 0.25) },
  { key: "active_customers", label: "Active Customers", value: 19, unit: "count", changePct: 5.6, trend: trend(14, 12, 0.35) },
  { key: "pipeline_value", label: "Pipeline Value", value: 15900, unit: "currency", currency: "EUR", changePct: -2.1, trend: trend(17500, 12, -0.08) },
];
