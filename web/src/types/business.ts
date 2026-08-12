export interface BusinessMetric {
  key: string;
  label: string;
  value: number;
  unit: "currency" | "percent" | "count";
  currency?: string;
  changePct?: number;
  trend?: number[];
}
