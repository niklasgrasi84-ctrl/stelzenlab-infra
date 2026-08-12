import type { InfraServer, InfraService } from "../../types/domain.js";
import type { IntegrationStatus } from "../../types/integration.js";

/**
 * Deliberately read-only. Dangerous operations (restart/deploy/exec —
 * see section 24/25) are NOT part of this interface at all; they don't
 * exist anywhere in this backend yet. When they're added, they must be
 * separately permission-gated (`infrastructure.manage`), separately
 * audited, and confirmation-required — never bolted onto this provider
 * as an afterthought.
 */
export interface InfrastructureProvider {
  readonly key: "mock" | "infra-api";
  getServers(): Promise<InfraServer[]>;
  getServices(): Promise<InfraService[]>;
  getStatus(): IntegrationStatus;
}
