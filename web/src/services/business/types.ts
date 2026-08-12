import type { BusinessMetric, IntegrationStatus } from "@/types";

export interface BusinessProvider {
  readonly key: string;
  getMetrics(): Promise<BusinessMetric[]>;
  getStatus(): IntegrationStatus;
}
